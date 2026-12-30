-- Review only. Preserve the existing ledger, wallet locks and checkout stops.
begin;

-- Install before the first real settlement. Never infer which old credits were
-- spent from a pooled balance. Existing game rewards need no backfill.
lock table scanborn_payments.orders, private.seeker_token_ledger in share row exclusive mode;
do $preflight$
begin
  if exists (select 1 from scanborn_payments.settings where accept_orders)
     or exists (select 1 from scanborn_payments.orders where credited_at is not null) then
    raise exception 'Close checkout and review historical settlements first' using errcode='55000';
  end if;
end
$preflight$;

create table scanborn_payments.paid_sources (
  order_id uuid primary key references scanborn_payments.orders(order_id),
  user_id uuid references auth.users(id) on delete set null,
  credit_id uuid unique not null references private.seeker_token_ledger(id),
  credit_version bigint not null,
  units integer not null check (units in (100,550,1200,2600,7000)),
  spent_st integer not null default 0 check (spent_st>=0),
  withheld_st integer not null default 0 check (withheld_st>=0),
  check (spent_st+withheld_st<=units),
  unique (user_id,credit_version)
);
create index outstanding_paid_sources on scanborn_payments.paid_sources(user_id,credit_version)
  where spent_st+withheld_st<units;

-- A single purchase of an in-game item may consume several packs. A debit
-- exceeding the recorded allocations uses the remaining amount from free ST.
create table scanborn_payments.paid_spends (
  order_id uuid not null references scanborn_payments.paid_sources(order_id),
  debit_id uuid not null references private.seeker_token_ledger(id),
  units integer not null check (units between 1 and 7000),
  primary key (order_id,debit_id)
);
create index paid_spends_debit on scanborn_payments.paid_spends(debit_id);

-- The owner may identify a verified price reduction where the buyer keeps
-- the content. The refund itself and its GBP value remain in provider facts.
create table scanborn_payments.price_reductions (
  refund_id text primary key check (refund_id ~ '^re_[a-zA-Z0-9]{1,200}$'),
  order_id uuid not null references scanborn_payments.paid_sources(order_id),
  pence integer not null check (pence between 1 and 4999),
  decided_at timestamptz not null default clock_timestamp(),
  decided_by name not null default session_user
);
create index price_reductions_order on scanborn_payments.price_reductions(order_id);
alter table scanborn_payments.paid_sources enable row level security;
alter table scanborn_payments.paid_spends enable row level security;
alter table scanborn_payments.price_reductions enable row level security;
revoke all on scanborn_payments.paid_sources, scanborn_payments.paid_spends,
  scanborn_payments.price_reductions from public, anon, authenticated, service_role;

-- All normal debits use the same advisory lock, including legacy shop paths.
-- Allocate only committed inserts, in ledger order, skipping held units.
-- Never lock an order row from the spend path. Reconciliation locks an order
-- before the wallet, so doing that in reverse order could deadlock.
create function scanborn_payments.allocate_spend()
returns trigger language plpgsql security invoker set search_path='' as $$
declare
  source record;
  remaining integer := -new.amount;
  used integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||new.user_id::text,0));
  for source in
    select order_id, units-spent_st-withheld_st as unspent
    from scanborn_payments.paid_sources
    where user_id=new.user_id and credit_version<new.version and spent_st+withheld_st<units
    order by credit_version for no key update
  loop
    used := least(remaining,source.unspent);
    update scanborn_payments.paid_sources set spent_st=spent_st+used where order_id=source.order_id;
    insert into scanborn_payments.paid_spends(order_id,debit_id,units) values(source.order_id,new.id,used);
    remaining := remaining-used;
    exit when remaining=0;
  end loop;
  return new;
end
$$;
create trigger scanborn_allocate_spend after insert on private.seeker_token_ledger
  for each row when (new.amount<0 and new.kind<>'payment_adjustment')
  execute function scanborn_payments.allocate_spend();

-- Called under reconcile_checked's proof, risk and revision checks. New
-- settlements establish their own source in the same transaction as the credit.
create or replace function scanborn_payments.reconcile(ref uuid, item text, sid text, total integer,
  payment text, charge text, observed bigint, evidence jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare
  o scanborn_payments.orders;
  source scanborn_payments.paid_sources;
  receipt text;
  exposed bigint;
  target integer;
  withheld integer;
  available integer;
  last_version bigint;
  delta integer;
begin
  perform scanborn_payments.lock_buyer(
    (select user_id from scanborn_payments.orders where order_id=ref));
  select * into o from scanborn_payments.orders
    where order_id=ref and session_id=sid and pack=item and pence=total for update;
  if not found or observed is null or jsonb_typeof(evidence) is distinct from 'array'
     or (o.credited_at is not null and
        (payment is distinct from o.payment_id or charge is distinct from o.charge_id)) then
    raise exception 'Mismatched order' using errcode='22023';
  end if;
  if o.payment_revision<>observed then
    if o.credited_at is not null and o.facts=evidence then
      return case when o.review_st>0 then 'review' else 'replayed' end;
    end if;
    return 'refresh';
  end if;
  if exists (select 1 from jsonb_array_elements(o.facts) old
      where not exists (select 1 from jsonb_array_elements(evidence) fresh
        where old->>'id'=fresh->>'id' and old->>'kind'=fresh->>'kind'
          and old->>'amount'=fresh->>'amount')) then
    raise exception 'Incomplete payment history' using errcode='22023';
  end if;
  receipt := scanborn_payments.settle(ref,item,sid,total,payment,charge);
  update scanborn_payments.orders set payment_revision=payment_revision+1 where order_id=ref;
  if receipt='credited' then
    insert into scanborn_payments.paid_sources(order_id,user_id,credit_id,credit_version,units)
      select ref,user_id,id,version,amount from private.seeker_token_ledger
      where user_id=o.user_id and kind='credit' and credit_ref='stripe:'||payment;
    if not found then raise exception 'Missing paid credit' using errcode='22023'; end if;
  end if;

  -- Exclude only the exact designated refund. Disputes still hold tokens.
  select coalesce(sum(f.amount),0) into exposed
    from jsonb_to_recordset(evidence) as f(kind text,id text,status text,amount integer)
    where (f.kind='refund' and f.status='succeeded' and not exists (
      select 1 from scanborn_payments.price_reductions r
      where r.order_id=ref and r.refund_id=f.id and r.pence=f.amount))
    or (f.kind='dispute' and f.status in ('needs_response','under_review','appeal_needs_response',
                                          'appeal_under_review','lost'));
  -- The owner may have just classified an already-observed refund. Compare
  -- the resulting target as well as the provider facts before taking a fast path.
  target := (substring(item from 4)::integer * least(exposed,total) / total)::integer;
  if evidence=o.facts and target=o.target_st then
    return case when o.review_st>0 then 'review' else receipt end;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||o.user_id::text,0));
  select * into strict source from scanborn_payments.paid_sources
    where order_id=ref and user_id=o.user_id and withheld_st=o.removed_st
      and 'st_'||units::text=item for update;
  -- No collection from other packs or earned ST. A decrease first clears
  -- any shortfall, then restores only units previously removed from this pack.
  withheld := least(target,source.units-source.spent_st);
  delta := o.removed_st-withheld;
  if delta<>0 then
    select balance,version into strict available,last_version from private.seeker_token_ledger
      where user_id=o.user_id order by version desc limit 1;
    update scanborn_payments.paid_sources set withheld_st=withheld where order_id=ref;
    insert into private.seeker_token_ledger(user_id,version,kind,amount,balance,credit_ref)
      values(o.user_id,last_version+1,'payment_adjustment',delta,available+delta,
             'stripe-adjust:'||ref::text||':'||(observed+1)::text);
  end if;
  update scanborn_payments.orders set facts=evidence,target_st=target,removed_st=withheld
    where order_id=ref;
  insert into scanborn_payments.adjustments(order_id,revision,facts,target_st,removed_st,wallet_delta)
    values(ref,observed+1,evidence,target,withheld,delta);
  return case when target>withheld then 'review'
              when delta<>0 then 'adjusted' else receipt end;
end
$$;

-- Private, owner-only and idempotent. Register a verified pending refund before
-- success, or fix a completed one. Never initiate money movement or accept
-- buyer-supplied GBP/ST amounts. Keep concurrent verifiers on the revision path.
create function scanborn_payments.preserve_refund(ref uuid, refund_ref text)
returns text language plpgsql security invoker set search_path='' as $$
declare
  o scanborn_payments.orders;
  amount_pence integer;
begin
  perform scanborn_payments.lock_buyer(
    (select user_id from scanborn_payments.orders where order_id=ref));
  select * into o from scanborn_payments.orders
    where order_id=ref and credited_at is not null for update;
  if not found then raise exception 'Missing delivery' using errcode='22023'; end if;
  select f.amount into amount_pence
    from jsonb_to_recordset(o.facts) as f(kind text,id text,status text,amount integer)
    where f.kind='refund' and f.id=refund_ref and f.status in ('pending','requires_action','succeeded');
  if not found then raise exception 'Missing verified refund' using errcode='22023'; end if;
  -- Take the wallet lock before the foreign key on paid_sources, in the
  -- same order as the shop. No lock survives this transaction.
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||o.user_id::text,0));
  insert into scanborn_payments.price_reductions(order_id,refund_id,pence)
    values(ref,refund_ref,amount_pence) on conflict (refund_id) do nothing;
  if not found then
    if not exists(select 1 from scanborn_payments.price_reductions
        where refund_id=refund_ref and order_id=ref and pence=amount_pence) then
      raise exception 'Mismatched refund' using errcode='22023';
    end if;
    return 'replayed';
  end if;
  return scanborn_payments.reconcile(ref,o.pack,o.session_id,o.pence,
    o.payment_id,o.charge_id,o.payment_revision,o.facts);
end
$$;
revoke all on function scanborn_payments.allocate_spend(),
  scanborn_payments.preserve_refund(uuid,text),
  scanborn_payments.reconcile(uuid,text,text,integer,text,text,bigint,jsonb)
  from public,anon,authenticated,service_role;
commit;
