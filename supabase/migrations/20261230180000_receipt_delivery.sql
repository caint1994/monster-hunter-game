-- Isolated rehearsal. No scheduler, mail credentials, live destinations or
-- grants. A failed handoff never rolls back a committed payment or token credit.
begin;

-- Remember the intended recipient once, at first binding. Do not duplicate
-- the address, use a Stripe field or follow a later account email change.
create table scanborn_payments.receipt_routes (
  order_id uuid primary key references scanborn_payments.orders(order_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  recipient_tag bytea not null
);
create index receipt_routes_buyer on scanborn_payments.receipt_routes(user_id);

-- One outbox row per *original* confirmation, including a capture on hold.
-- delivery_id stays constant across retries. Each worker gets a fresh lease.
create table scanborn_payments.receipt_delivery (
  order_id uuid primary key references scanborn_payments.confirmations(order_id),
  delivery_id uuid not null unique default gen_random_uuid(),
  state text not null check (state in ('pending','sending','accepted','review')),
  created_at timestamptz not null default clock_timestamp(),
  available_at timestamptz not null default clock_timestamp(),
  attempts integer not null default 0 check (attempts between 0 and 5),
  lease_id uuid unique,
  lease_until timestamptz,
  read_at timestamptz,
  accepted_at timestamptz,
  check ((state='sending')=(lease_id is not null)),
  check ((state='sending')=(lease_until is not null)),
  check (read_at is null or state='sending'),
  check ((state='accepted')=(accepted_at is not null))
);
create index receipt_pending on scanborn_payments.receipt_delivery(available_at)
  where state='pending';
create index receipt_leases on scanborn_payments.receipt_delivery(lease_until)
  where state='sending';
alter table scanborn_payments.receipt_routes enable row level security;
alter table scanborn_payments.receipt_delivery enable row level security;
revoke all on scanborn_payments.receipt_routes,scanborn_payments.receipt_delivery
  from public,anon,authenticated,service_role;

-- The order-specific tag is still private data. Include the verification
-- timestamp so that even a re-confirmed address needs a separate review.
create function scanborn_payments.receipt_tag(ref uuid, address text, verified timestamptz)
returns bytea language sql immutable strict security invoker set search_path='' as $$
  select sha256(convert_to(ref::text||'/'||extract(epoch from verified)::text||'/'||address,'UTF8'))
  where address collate "C" ~ '^[A-Za-z0-9_+-]+([.][A-Za-z0-9_+-]+)*@scanborn[.]invalid$'
    and length(split_part(address,'@',1))<=64
$$;

create function scanborn_payments.bind_receipt_route() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.expired_at is not null then
    delete from scanborn_payments.receipt_routes where order_id=new.order_id;
  elsif old.session_id is null and new.session_id is not null
      and new.accepted_terms->>'version'='UK-01' and new.confirmed_at is not null then
    insert into scanborn_payments.receipt_routes(order_id,user_id,recipient_tag)
      select new.order_id,u.id,scanborn_payments.receipt_tag(new.order_id,u.email,u.email_confirmed_at)
      from auth.users u where u.id=new.user_id and u.deleted_at is null
        and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
        and scanborn_payments.receipt_tag(new.order_id,u.email,u.email_confirmed_at) is not null;
  end if;
  return new;
end
$$;
create trigger bind_receipt_route after update of session_id,expired_at on scanborn_payments.orders
  for each row execute function scanborn_payments.bind_receipt_route();

-- Write alongside the original document. A rollback therefore leaves neither
-- a sendable receipt nor a payment without its queue record. No backfill.
create function scanborn_payments.queue_receipt() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into scanborn_payments.receipt_delivery(order_id,state)
    values(new.order_id,case when exists (select 1 from scanborn_payments.receipt_routes
      where order_id=new.order_id) then 'pending' else 'review' end);
  return new;
end
$$;
create trigger queue_receipt after insert on scanborn_payments.confirmations
  for each row execute function scanborn_payments.queue_receipt();

create function scanborn_payments.clear_receipt_route() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  delete from scanborn_payments.receipt_routes where order_id=new.order_id;
  return new;
end
$$;
create trigger clear_receipt_route after update of state on scanborn_payments.receipt_delivery
  for each row when (new.state in ('accepted','review'))
  execute function scanborn_payments.clear_receipt_route();

-- No transaction stays open across inbox I/O. Reclaim abandoned work, bound
-- each scan and count crashes against the same attempt and time budgets.
create function scanborn_payments.claim_receipt() returns uuid
language plpgsql security definer set search_path='' as $$
declare
  job scanborn_payments.receipt_delivery;
  claimed uuid;
  stamp timestamptz := clock_timestamp();
begin
  for job in select * from scanborn_payments.receipt_delivery
    where (state='pending' and available_at<=stamp) or (state='sending' and lease_until<=stamp)
    order by case when state='pending' then available_at else lease_until end,order_id
    limit 16 for update skip locked
  loop
    if job.attempts>=5 or job.created_at<=stamp-interval '12 hours' then
      update scanborn_payments.receipt_delivery set state='review',lease_id=null,lease_until=null,read_at=null
        where order_id=job.order_id;
    else
      update scanborn_payments.receipt_delivery set state='sending',lease_id=gen_random_uuid(),
        lease_until=stamp+interval '1 minute',read_at=null,attempts=attempts+1
        where order_id=job.order_id returning lease_id into claimed;
      return claimed;
    end if;
  end loop;
  return null;
end
$$;

-- Check the original owner and the current verified mailbox at handoff. An
-- account switch, lost verification or missing route cannot redirect a receipt.
-- Never expose the payment session, account id, age evidence or case history.
create function scanborn_payments.read_receipt(ticket uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  job scanborn_payments.receipt_delivery;
  message jsonb;
begin
  select * into job from scanborn_payments.receipt_delivery
    where lease_id=ticket and state='sending' and read_at is null for update;
  if not found or job.lease_until<=clock_timestamp()+interval '10 seconds' then return null; end if;
  select jsonb_build_object('deliveryId',job.delivery_id,'to',u.email,'document',c.document)
    into message from scanborn_payments.receipt_routes r
    join scanborn_payments.confirmations c using(order_id)
    join scanborn_payments.orders o using(order_id,user_id)
    join auth.users u on u.id=r.user_id
    where r.order_id=job.order_id and u.deleted_at is null and not coalesce(u.is_anonymous,false)
      and (u.banned_until is null or u.banned_until<=clock_timestamp())
      and r.recipient_tag=scanborn_payments.receipt_tag(r.order_id,u.email,u.email_confirmed_at)
      and job.created_at>clock_timestamp()-interval '12 hours';
  if message is null then
    update scanborn_payments.receipt_delivery set state='review',lease_id=null,lease_until=null
      where lease_id=ticket;
  else
    update scanborn_payments.receipt_delivery set read_at=clock_timestamp() where lease_id=ticket;
  end if;
  return message;
end
$$;

-- "accepted" only means the simulated inbox accepted this idempotency key.
-- Retries use the same key and immutable document. Never accept caller-supplied
-- dates, addresses, provider errors or free text as stored delivery outcomes.
create function scanborn_payments.finish_receipt(ticket uuid,outcome text) returns boolean
language plpgsql security definer set search_path='' as $$
declare
  job scanborn_payments.receipt_delivery;
  stamp timestamptz;
  next_attempt timestamptz;
begin
  if outcome is null or outcome not in ('accepted','retry','review') then return false; end if;
  select * into job from scanborn_payments.receipt_delivery
    where state='sending' and lease_id=ticket and read_at is not null for update;
  stamp := clock_timestamp();
  if not found or job.lease_until<=stamp then return false; end if;
  next_attempt := stamp + (array[1,5,30,120,120])[job.attempts] * interval '1 minute';
  if outcome='retry' and (job.attempts>=5 or next_attempt>=job.created_at+interval '12 hours') then
    outcome := 'review';
  end if;
  update scanborn_payments.receipt_delivery set
    state=case when outcome='retry' then 'pending' else outcome end,
    available_at=case when outcome='retry' then next_attempt else available_at end,
    accepted_at=case when outcome='accepted' then stamp end,
    lease_id=null,lease_until=null,read_at=null
    where lease_id=ticket;
  return found;
end
$$;
revoke all on function scanborn_payments.receipt_tag(uuid,text,timestamptz),
  scanborn_payments.bind_receipt_route(),scanborn_payments.queue_receipt(),
  scanborn_payments.clear_receipt_route(),scanborn_payments.claim_receipt(),
  scanborn_payments.read_receipt(uuid),scanborn_payments.finish_receipt(uuid,text)
  from public,anon,authenticated,service_role;
commit;
