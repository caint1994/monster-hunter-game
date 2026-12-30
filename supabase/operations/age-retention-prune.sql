-- Disposable fixture only. First inspect age-retention-review.sql.
-- Requires deliberate confirmation scoped to this transaction. See docs/age-retention.md.
do $prune$
begin
  if current_user is distinct from (
    select pg_catalog.pg_get_userbyid(relowner) from pg_catalog.pg_class
    where oid = 'scanborn_payments.age_checks'::regclass
  ) or current_setting('scanborn.age_prune_fixture', true) is distinct from pg_current_xact_id()::text then
    raise exception 'Owner and explicit fixture confirmation required' using errcode = '42501';
  end if;
  perform 1 from scanborn_payments.settings
    where singleton and not accept_orders and age_reviewed_until is null and not kws_id_only
    for share nowait;
  if not found then
    raise exception 'Close both checkout and age checks first' using errcode = '55000';
  end if;

  -- Fail rather than interrupt another operator, callback or check in flight.
  lock table scanborn_payments.age_checks, scanborn_payments.kws_receipts in exclusive mode nowait;
  -- Under the gateway's normal timestamps a stale row can never be in a
  -- protected 24-hour start window or have a live 15-minute attempt.
  if exists (select 1 from scanborn_payments.age_checks
    where window_start > changed_at or deadline > changed_at + interval '15 minutes') then
    raise exception 'Inconsistent attempt timing, review required' using errcode = '55000';
  end if;
  perform scanborn_payments.prune_age_checks();
end
$prune$;
