-- Phase 5F. Preserve the first deployment's UTC day across retries. Earlier
-- receipts establish product history but cannot earn retroactive egg progress.
begin;
set local lock_timeout = '3s';
set local statement_timeout = '30s';

create table if not exists private.scanborn_incubation_rollout (
  singleton boolean primary key default true check (singleton),
  starts_on date not null
);
alter table private.scanborn_incubation_rollout enable row level security;
revoke all on private.scanborn_incubation_rollout from public, anon, authenticated, service_role;
insert into private.scanborn_incubation_rollout (starts_on)
  values ((statement_timestamp() at time zone 'UTC')::date)
  on conflict (singleton) do nothing;

create or replace function private.scanborn_incubation_days()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  hunter constant uuid := auth.uid();
  today constant date := (statement_timestamp() at time zone 'UTC')::date;
  first_day date;
  expansion jsonb;
  origins jsonb;
  collection jsonb;
  ledger jsonb;
begin
  if hunter is null or not exists (
    select from auth.users u where u.id=hunter and u.email_confirmed_at is not null
      and u.is_anonymous is false and u.deleted_at is null
      and (u.banned_until is null or u.banned_until <= statement_timestamp())
  ) then
    raise exception 'Verified account required' using errcode='42501';
  end if;
  select starts_on into strict first_day from private.scanborn_incubation_rollout;

  -- The v45 snapshot stores each of these fields as a JSON string. An account
  -- need not have a snapshot for its registered scanner receipts to count.
  select (d->>'monsterDiscoveryExpansion')::jsonb, (d->>'monsterCollection')::jsonb,
         (d->>'monsterRewardBarcodes')::jsonb
    into expansion, collection, ledger
    from (select payload->'data' d from public.player_saves where user_id=hunter) s;
  origins := expansion->'scanOrigins';

  return (
    with receipts as materialized (
      -- The v3 primary key is (user_id, barcode, scan_day). Every row is one
      -- acceptance, including interrupted grants and secure wild encounters.
      select r.barcode, r.reward_code, r.scan_day
        from private.scanner_random_receipts r where r.user_id=hunter
    ), monsters as (
      select m from jsonb_array_elements(
        case when jsonb_typeof(collection)='array' then collection else '[]' end) m
    ), held(code) as (
      -- Mirror uniqueDiscoveryCount, including donated monsters and duplicate
      -- training. A lone scanOrigins entry is not a saved discovery.
      select m->>'barcode' from monsters
      union all select code from monsters cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(m->'scannerReceipts')='array' then m->'scannerReceipts' else '[]' end) code
      union all select jsonb_array_elements_text(
        case when jsonb_typeof(ledger)='array' then ledger else '[]' end)
      union all select jsonb_object_keys(
        case when jsonb_typeof(expansion->'claims')='object' then expansion->'claims' else '{}' end)
      union all select jsonb_array_elements_text(
        case when jsonb_typeof(expansion->'resolvedWildEncounters')='array'
             then expansion->'resolvedWildEncounters' else '[]' end)
      union all select expansion->>'pendingWildBarcode'
    ), discoveries as (
      -- A lost grant counts as a scan, but cannot make its product familiar.
      -- Date held account rewards by their own receipt, using the server's
      -- physical barcode even if the local origin is missing. Only imported
      -- guest and legacy discoveries predate account history.
      select coalesce(a.barcode,origins->>h.code,h.code) as barcode,
             min(coalesce(a.scan_day,'-infinity'::date)) as first_seen
        from held h left join receipts a on a.reward_code=h.code
        where h.code ~ '^[0-9]{13}$' group by 1
    ), scans as materialized (
      select r.scan_day, r.barcode, coalesce(d.first_seen < r.scan_day,false) as repeated
        from receipts r left join discoveries d on d.barcode=r.barcode
        where r.scan_day between first_day and today
    ), qualified as (
      select scan_day from scans where scan_day < today
        group by scan_day having count(*) >= 3 and bool_and(repeated)
        order by scan_day desc limit 25
    ), repeats as (
      select barcode from scans where scan_day=today and repeated order by barcode limit 3
    )
    select jsonb_build_object(
      'day',to_char(today,'YYYY-MM-DD'),
      'qualified',coalesce((select jsonb_agg(to_char(scan_day,'YYYY-MM-DD') order by scan_day)
                              from qualified),'[]'::jsonb),
      'repeats',coalesce((select jsonb_agg(barcode order by barcode) from repeats),'[]'::jsonb),
      'newProduct',exists(select from scans where scan_day=today and not repeated)
    )
  );
end;
$$;

create or replace function public.scanborn_incubation_days()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.scanborn_incubation_days();
$$;
revoke all on function private.scanborn_incubation_days(), public.scanborn_incubation_days()
  from public, anon, authenticated, service_role;
grant execute on function private.scanborn_incubation_days(), public.scanborn_incubation_days()
  to authenticated;
commit;
