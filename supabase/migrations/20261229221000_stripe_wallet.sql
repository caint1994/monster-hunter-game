-- Server-only Seeker Token fulfilment. No public RPCs, no grants to API roles
-- and no read or write path to the Stripe sandbox orders.
begin;

create schema scanborn_payments;
revoke all on schema scanborn_payments from public, anon, authenticated, service_role;

create table scanborn_payments.settings (
  singleton boolean primary key default true check (singleton),
  accept_orders boolean not null default false
);
insert into scanborn_payments.settings default values;

create table scanborn_payments.orders (
  order_id uuid primary key,
  user_id uuid references auth.users(id) on delete set null,
  pack text not null,
  pence integer generated always as (case pack
    when 'st_100' then 99 when 'st_550' then 499 when 'st_1200' then 999
    when 'st_2600' then 1999 when 'st_7000' then 4999 end) stored not null,
  session_id text unique check (session_id ~ '^cs_live_[a-zA-Z0-9]{1,200}$'),
  payment_id text unique check (payment_id ~ '^pi_[a-zA-Z0-9]{1,200}$'),
  charge_id text unique check (charge_id ~ '^ch_[a-zA-Z0-9]{1,200}$'),
  created_at timestamptz not null default clock_timestamp(),
  credited_at timestamptz,
  check ((payment_id is null) = (credited_at is null)),
  check ((charge_id is null) = (credited_at is null)),
  check (credited_at is null or session_id is not null)
);
create index stripe_orders_by_user on scanborn_payments.orders(user_id,created_at desc);
alter table scanborn_payments.orders enable row level security;
alter table scanborn_payments.settings enable row level security;
revoke all on all tables in schema scanborn_payments from public, anon, authenticated, service_role;

-- Lock the identity before the order in every operation, including deletion.
-- A deleted account's references remain consumed and cannot be reassigned.
create function scanborn_payments.lock_buyer(buyer uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from auth.users where id = buyer and email_confirmed_at is not null
    and not coalesce(is_anonymous,false) and deleted_at is null
    and (banned_until is null or banned_until <= now()) for share;
  if not found then
    raise exception 'Active verified account required' using errcode = '42501';
  end if;
end
$$;

create function scanborn_payments.require_open()
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from scanborn_payments.settings where singleton and accept_orders for share;
  if not found then raise exception 'Sales disabled' using errcode = '42501'; end if;
end
$$;

-- Called before creating a hosted session. The server supplies the authenticated
-- buyer and a stable order ID. The browser cannot specify a price or credit.
create function scanborn_payments.reserve(buyer uuid, ref uuid, item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  o scanborn_payments.orders;
begin
  perform scanborn_payments.require_open();
  perform scanborn_payments.lock_buyer(buyer);
  insert into scanborn_payments.orders(order_id,user_id,pack)
    values(ref,buyer,item) on conflict (order_id) do nothing;
  select * into o from scanborn_payments.orders where order_id = ref for update;
  if not found or o.user_id is distinct from buyer or o.pack is distinct from item
     or o.credited_at is not null then
    raise exception 'Order conflict' using errcode = '22023';
  end if;
  return jsonb_build_object('orderId',o.order_id,'pack',o.pack,'pence',o.pence,
                            'sessionId',o.session_id);
end
$$;

-- Bind one verified open session before its URL is given to the buyer.
create function scanborn_payments.bind_session(buyer uuid, ref uuid, item text, sid text, total integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform scanborn_payments.require_open();
  perform scanborn_payments.lock_buyer(buyer);
  update scanborn_payments.orders set session_id = sid
    where user_id = buyer and order_id = ref and pack = item and pence = total and sid is not null
      and (session_id is null or session_id = sid) and credited_at is null;
  if not found then raise exception 'Invalid session binding' using errcode = '22023'; end if;
end
$$;

-- Pausing new orders must not strand an already bound, paid order. Only the
-- verifier may call this after retrieving the canonical session and charge.
create function scanborn_payments.settle(ref uuid, item text, sid text, total integer,
                                         payment text, charge text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  o scanborn_payments.orders;
  receipt text;
begin
  perform scanborn_payments.lock_buyer(
    (select user_id from scanborn_payments.orders where order_id = ref));
  select * into o from scanborn_payments.orders
    where order_id = ref and session_id = sid and pence = total and pack = item for update;
  if not found or payment is null or charge is null then
    raise exception 'Invalid fulfilment' using errcode = '22023';
  end if;
  if o.credited_at is not null then
    if o.payment_id = payment and o.charge_id = charge then return 'replayed'; end if;
    raise exception 'Payment conflict' using errcode = '22023';
  end if;
  -- One transaction. Unique constraints cover retries with changed event IDs,
  -- payment reuse across orders and charge reuse across different accounts.
  update scanborn_payments.orders
    set payment_id = payment, charge_id = charge, credited_at = clock_timestamp()
    where order_id = ref;
  receipt := private.scanborn_credit_seeker_pack(o.user_id, o.pack, 'stripe:' || payment);
  if receipt is distinct from 'credited' then
    raise exception 'Ledger reference already used' using errcode = '22023';
  end if;
  return receipt;
end
$$;

revoke all on all functions in schema scanborn_payments from public, anon, authenticated, service_role;
commit;
