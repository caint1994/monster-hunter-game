-- Migration owner, dry run. Return counts only, even when checks are paused.
-- No rows means the expected settings or owner are missing, not a clean bill.
with checks as (
  select
    count(*) filter (where deadline > statement_timestamp())::integer as active_attempts,
    count(*) filter (where deadline <= statement_timestamp())::integer as expired_references,
    count(*) filter (where changed_at <= statement_timestamp() - interval '24 hours')::integer as stale_checks,
    count(*) filter (where state = 'declined' and changed_at > statement_timestamp() - interval '24 hours')::integer
      as protected_declines,
    count(*) filter (where starts = 3 and window_start > statement_timestamp() - interval '24 hours')::integer
      as protected_start_limits
  from scanborn_payments.age_checks
), receipts as (
  select
    count(*) filter (where expires_at > statement_timestamp())::integer as protected_receipts,
    count(*) filter (where expires_at <= statement_timestamp())::integer as expired_receipts
  from scanborn_payments.kws_receipts
), grants_for_review as (
  -- Expired approvals and revocations need a separate retention decision.
  select count(*) filter (where revoked_at is null and adult_verified_until <= statement_timestamp())::integer
      as expired_approvals,
    count(*) filter (where revoked_at is not null)::integer as revocations
  from scanborn_payments.purchase_grants
)
select (not accept_orders and age_reviewed_until is null and not kws_id_only) as switches_closed,
  checks.*, receipts.*, grants_for_review.*
from scanborn_payments.settings cross join checks cross join receipts cross join grants_for_review
where singleton and current_user = (
  select pg_catalog.pg_get_userbyid(relowner) from pg_catalog.pg_class
  where oid = 'scanborn_payments.age_checks'::regclass
);
