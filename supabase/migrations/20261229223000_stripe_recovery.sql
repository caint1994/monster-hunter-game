-- Reconcile verified payments only. No API access, sales switch or scheduled jobs.
begin;

alter table scanborn_payments.orders
  add column payment_revision bigint not null default 0 check (payment_revision between 0 and 9007199254740991),
  add column facts jsonb not null default '[]' check (jsonb_typeof(facts)='array'),
  add column target_st integer not null default 0 check (target_st between 0 and 7000),
  add column removed_st integer not null default 0 check (removed_st between 0 and target_st),
  add column review_st integer generated always as (target_st - removed_st) stored;
create index pending_wallet_sessions on scanborn_payments.orders(order_id)
  where session_id is not null and credited_at is null;

-- Store only provider IDs, amounts and statuses. Never store the webhook body.
create table scanborn_payments.adjustments (
  order_id uuid not null references scanborn_payments.orders(order_id),
  revision bigint not null,
  facts jsonb not null,
  target_st integer not null,
  removed_st integer not null,
  wallet_delta integer not null,
  recorded_at timestamptz not null default clock_timestamp(),
  primary key (order_id,revision)
);
alter table scanborn_payments.adjustments enable row level security;
revoke all on scanborn_payments.adjustments from public,anon,authenticated,service_role;

-- Keep the installed shop constraints, including the latest bundle types.
do $patch$
declare
  prior text;
  source text := pg_get_functiondef('private.ascension_wallet_base(uuid)'::regprocedure);
  agg text := 'jsonb_agg(receipt order by version desc) from recent';
begin
  select pg_get_expr(conbin,conrelid) into strict prior from pg_constraint
    where conrelid='private.seeker_token_ledger'::regclass and conname='seeker_token_entry_check';
  alter table private.seeker_token_ledger drop constraint seeker_token_entry_check;
  execute format($ddl$
    alter table private.seeker_token_ledger add constraint seeker_token_entry_check check (
      (kind <> 'payment_adjustment' and (%s)) or
      (kind = 'payment_adjustment' and amount between -7000 and 7000 and amount <> 0
       and request_id is null and credit_ref is not null and credit_ref like 'stripe-adjust:%%'
       and bundle_options is null and bundle_revision is null)
    )$ddl$,prior);

  -- The four legacy history formats validate their receipt kinds. Keep the
  -- balance and version on the complete ledger, filtering only the arrays.
  if cardinality(string_to_array(source,agg)) <> 5 then
    raise exception 'Unexpected wallet history definition';
  end if;
  execute replace(source,agg,
    $new$jsonb_agg(receipt order by version desc) filter (where kind <> 'payment_adjustment') from recent$new$);
end
$patch$;

-- Observe the revision before reading Stripe. No database lock spans an HTTP request.
create function scanborn_payments.order_state(sid text, ref uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
  select jsonb_build_object('sessionId',session_id,'revision',payment_revision) into result
  from scanborn_payments.orders where session_id is not null and
    ((sid is null and order_id=ref) or (ref is null and session_id=sid));
  if not found then raise exception 'Unbound session' using errcode='22023'; end if;
  return result;
end
$$;

-- A private worker can page through missed Checkout deliveries. Audits also
-- include settled orders to catch missed reversals and dispute resolutions.
create function scanborn_payments.recovery_page(cursor_id uuid, page_size integer, audit boolean)
returns table (order_id uuid, session_id text)
language sql stable security definer set search_path='' as $$
  select o.order_id,o.session_id from scanborn_payments.orders o
  where o.session_id is not null and (audit or o.credited_at is null)
    and (cursor_id is null or o.order_id > cursor_id) and page_size between 1 and 100
  order by o.order_id limit (page_size + 1)
$$;

-- Only the private verifier calls this entry point with the complete, validated
-- history for one charge. Settlement and any correction commit together.
create function scanborn_payments.reconcile(ref uuid, item text, sid text, total integer,
  payment text, charge text, observed bigint, evidence jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare
  o scanborn_payments.orders;
  receipt text;
  units integer;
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
  if o.payment_revision <> observed then
    if o.credited_at is not null and o.facts=evidence then
      return case when o.review_st>0 then 'review' else 'replayed' end;
    end if;
    return 'refresh';
  end if;

  -- Missing previously observed entries must never accidentally release a hold.
  if exists (select 1 from jsonb_array_elements(o.facts) old
      where not exists (select 1 from jsonb_array_elements(evidence) fresh
        where old->>'id'=fresh->>'id' and old->>'kind'=fresh->>'kind'
          and old->>'amount'=fresh->>'amount')) then
    raise exception 'Incomplete payment history' using errcode='22023';
  end if;
  receipt := scanborn_payments.settle(ref,item,sid,total,payment,charge);
  -- A no-change observation also invalidates any older in-flight lookup.
  update scanborn_payments.orders set payment_revision=payment_revision+1 where order_id=ref;
  if evidence=o.facts then
    return case when o.review_st>0 then 'review' else receipt end;
  end if;

  -- Round down once on cumulative pence. Lost disputes retain their hold.
  -- Never remove more than one pack, even if a dispute overlaps a refund.
  select coalesce(sum(amount),0) into exposed
    from jsonb_to_recordset(evidence) as f(kind text,status text,amount integer)
    where (kind='refund' and status='succeeded') or
      (kind='dispute' and status in ('needs_response','under_review','appeal_needs_response',
                                     'appeal_under_review','lost'));
  select amount into strict units from private.seeker_token_ledger
    where user_id=o.user_id and kind='credit' and credit_ref='stripe:'||payment;
  target := (units * least(exposed,total) / total)::integer;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||o.user_id::text,0));
  select balance,version into strict available,last_version from private.seeker_token_ledger
    where user_id=o.user_id order by version desc limit 1;

  -- A shortfall stays visible for review. Replays never take later earnings,
  -- and a dispute win can release only ST that were actually withheld.
  withheld := least(target, o.removed_st + least(available,greatest(0,target-o.target_st)));
  delta := o.removed_st - withheld;
  if delta <> 0 then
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
revoke all on all functions in schema scanborn_payments from public,anon,authenticated,service_role;
commit;
