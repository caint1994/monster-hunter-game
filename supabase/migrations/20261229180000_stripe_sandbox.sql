-- Stripe test mode only. A paid order is itself one sandbox credit. There is
-- no separate balance write, spending path or call into the real ST ledger.
begin;

-- Keep definer functions out of exposed schemas. The API role needs no new
-- privileges on the game's private schema or on any underlying table.
create schema scanborn_sandbox;
revoke all on schema scanborn_sandbox from public, anon, authenticated, service_role;
grant usage on schema scanborn_sandbox to service_role;

create table private.stripe_test_orders (
  order_id uuid primary key,
  -- Preserve consumed IDs after account deletion, without retaining the owner.
  user_id uuid references auth.users(id) on delete set null,
  pack text not null,
  pence integer generated always as (case pack
    when 'st_100' then 99 when 'st_550' then 499 when 'st_1200' then 999
    when 'st_2600' then 1999 when 'st_7000' then 4999 end) stored not null,
  units integer generated always as (case pack
    when 'st_100' then 100 when 'st_550' then 550 when 'st_1200' then 1200
    when 'st_2600' then 2600 when 'st_7000' then 7000 end) stored not null,
  session_id text unique check (
    octet_length(session_id) <= 255 and session_id ~ '^cs_test_[A-Za-z0-9_-]+$'),
  status text not null default 'pending'
    check (status in ('pending','failed','expired','cancelled','paid')),
  created_at timestamptz not null default clock_timestamp(),
  paid_at timestamptz,
  check (session_id is not null or status = 'pending'),
  check ((status = 'paid') = (paid_at is not null))
);
create index stripe_test_orders_history
  on private.stripe_test_orders (user_id, created_at desc, order_id desc);
alter table private.stripe_test_orders enable row level security;
revoke all on private.stripe_test_orders from public, anon, authenticated, service_role;

-- All four operations take the same per-account lock. This serializes rate
-- checks, retries and simultaneous deliveries for different orders. Hold a
-- share lock on the verified account until this transaction ends.
create function scanborn_sandbox.lock_account(p_user uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from auth.users where id = p_user
    and email_confirmed_at is not null and not coalesce(is_anonymous, false)
    and deleted_at is null and (banned_until is null or banned_until <= now())
    for share;
  if not found then
    raise exception 'Active verified account required' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('stripe-test:' || p_user::text, 0));
end
$$;

create function scanborn_sandbox.receipt(o private.stripe_test_orders)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('orderId', o.order_id, 'pack', o.pack,
                            'status', o.status, 'sessionId', o.session_id)
$$;

create function scanborn_sandbox.balance(p_user uuid)
returns bigint language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(units),0) from private.stripe_test_orders
    where user_id = p_user and status = 'paid'
$$;

create function scanborn_sandbox.new_order(p_user uuid, p_order uuid, p_pack text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare o private.stripe_test_orders;
begin
  perform scanborn_sandbox.lock_account(p_user);
  if p_order is null or p_pack is null
     or p_pack not in ('st_100','st_550','st_1200','st_2600','st_7000') then
    raise exception 'Invalid test order' using errcode = '22023';
  end if;
  select * into o from private.stripe_test_orders where order_id = p_order;
  if found then
    if o.user_id is distinct from p_user or o.pack <> p_pack then
      raise exception 'Test order mismatch' using errcode = '22023';
    end if;
    return scanborn_sandbox.receipt(o);
  end if;
  if (select count(*) from private.stripe_test_orders
      where user_id = p_user and created_at >= now() - interval '10 minutes') >= 20 then
    raise exception 'Too many test orders' using errcode = '54000';
  end if;
  insert into private.stripe_test_orders (order_id, user_id, pack)
    values (p_order, p_user, p_pack) on conflict (order_id) do nothing returning * into o;
  if not found then
    raise exception 'Test order mismatch' using errcode = '22023';
  end if;
  return scanborn_sandbox.receipt(o);
end
$$;

create function scanborn_sandbox.attach(p_user uuid, p_order uuid, p_pack text, p_session text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare o private.stripe_test_orders;
begin
  perform scanborn_sandbox.lock_account(p_user);
  if p_session is null or octet_length(p_session) > 255
     or p_session !~ '^cs_test_[A-Za-z0-9_-]+$' then
    raise exception 'Invalid test session' using errcode = '22023';
  end if;
  select * into o from private.stripe_test_orders
    where order_id = p_order and user_id = p_user and pack = p_pack for update;
  if not found or (o.session_id is not null and o.session_id <> p_session) then
    raise exception 'Test order mismatch' using errcode = '22023';
  end if;
  if o.session_id is null then
    begin
      update private.stripe_test_orders set session_id = p_session
        where order_id = p_order returning * into o;
    exception when unique_violation then
      raise exception 'Test session already attached' using errcode = '22023';
    end;
  end if;
  return scanborn_sandbox.receipt(o);
end
$$;

-- The Edge Function authenticates Stripe and verifies test mode and GBP.
-- Resolve the recipient from the stored order, never from the event payload.
create function scanborn_sandbox.apply_event(
  p_order uuid, p_pack text, p_session text, p_status text, p_amount integer
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  buyer uuid;
  o private.stripe_test_orders;
begin
  if p_status is null or p_status not in ('paid','failed','expired','cancelled') then
    raise exception 'Invalid test event' using errcode = '22023';
  end if;
  select user_id into buyer from private.stripe_test_orders where order_id = p_order;
  if not found then
    raise exception 'Test order mismatch' using errcode = '22023';
  end if;
  perform scanborn_sandbox.lock_account(buyer);
  select * into o from private.stripe_test_orders
    where order_id = p_order and user_id = buyer and pack = p_pack
      and session_id = p_session and pence = p_amount for update;
  if not found then
    raise exception 'Test event mismatch' using errcode = '22023';
  end if;

  -- A decline can be retried. Explicit cancellation wins over the expiry
  -- notification sent by Stripe. A confirmed payment can never be reversed.
  if o.status <> 'paid' and o.status <> p_status and (
    p_status = 'paid' or p_status = 'cancelled'
    or (p_status = 'expired' and o.status <> 'cancelled')
    or (p_status = 'failed' and o.status = 'pending')
  ) then
    update private.stripe_test_orders
      set status = p_status, paid_at = case when p_status = 'paid' then clock_timestamp() end
      where order_id = p_order returning * into o;
  end if;
  return jsonb_build_object('status', o.status, 'balance', scanborn_sandbox.balance(buyer));
end
$$;

create function scanborn_sandbox.wallet(p_user uuid, p_order uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform scanborn_sandbox.lock_account(p_user);
  return jsonb_build_object(
    'balance', scanborn_sandbox.balance(p_user),
    'order', (select scanborn_sandbox.receipt(o) from private.stripe_test_orders o
              where o.user_id = p_user and o.order_id = p_order),
    'history', (select coalesce(jsonb_agg(jsonb_build_object(
      'orderId', h.order_id, 'pack', h.pack, 'status', h.status, 'createdAt', h.created_at
    ) order by h.created_at desc, h.order_id desc), '[]'::jsonb)
      from (select order_id, pack, status, created_at from private.stripe_test_orders
            where user_id = p_user order by created_at desc, order_id desc limit 10) h)
  );
end
$$;

revoke all on all functions in schema scanborn_sandbox from public, anon, authenticated, service_role;
grant execute on function
  scanborn_sandbox.new_order(uuid,uuid,text),
  scanborn_sandbox.attach(uuid,uuid,text,text),
  scanborn_sandbox.apply_event(uuid,text,text,text,integer),
  scanborn_sandbox.wallet(uuid,uuid) to service_role;

create function public.scanborn_test_order(p_user uuid, p_order uuid, p_pack text)
returns jsonb language sql security invoker set search_path = '' as $$
  select scanborn_sandbox.new_order(p_user, p_order, p_pack)
$$;
create function public.scanborn_test_attach(p_user uuid, p_order uuid, p_pack text, p_session text)
returns jsonb language sql security invoker set search_path = '' as $$
  select scanborn_sandbox.attach(p_user, p_order, p_pack, p_session)
$$;
create function public.scanborn_test_event(
  p_order uuid, p_pack text, p_session text, p_status text, p_amount integer
) returns jsonb language sql security invoker set search_path = '' as $$
  select scanborn_sandbox.apply_event(p_order, p_pack, p_session, p_status, p_amount)
$$;
create function public.scanborn_test_wallet(p_user uuid, p_order uuid default null)
returns jsonb language sql security invoker set search_path = '' as $$
  select scanborn_sandbox.wallet(p_user, p_order)
$$;

revoke all on function
  public.scanborn_test_order(uuid,uuid,text),
  public.scanborn_test_attach(uuid,uuid,text,text),
  public.scanborn_test_event(uuid,text,text,text,integer),
  public.scanborn_test_wallet(uuid,uuid) from public, anon, authenticated, service_role;
grant execute on function
  public.scanborn_test_order(uuid,uuid,text),
  public.scanborn_test_attach(uuid,uuid,text,text),
  public.scanborn_test_event(uuid,text,text,text,integer),
  public.scanborn_test_wallet(uuid,uuid) to service_role;
commit;
