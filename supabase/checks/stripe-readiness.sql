-- Read-only operator check. Run as the migration owner in a controlled
-- environment. It displays no account, order, charge or session identifiers.
-- A clean result does not approve live payments or test external services.
with policy as (
  -- A missing settings row yields no report. Never translate it to a safe pause.
  select floor(extract(epoch from statement_timestamp())*1000)::double precision as sampled_at_ms,
         accept_orders as accepting_orders,
         coalesce(reviewed_until>statement_timestamp(),false) as current_policy,
         coalesce(age_reviewed_until>statement_timestamp()+interval '1 hour',false) as age_policy_current,
         coalesce(kws_id_only,false) as kws_selected
    from scanborn_payments.settings where singleton
), receipts as (
  select count(*) filter (where state='pending')::integer as receipts_pending,
         count(*) filter (where state='sending')::integer as receipts_sending,
         count(*) filter (where lease_until<=statement_timestamp())::integer as receipts_abandoned,
         count(*) filter (where state='review')::integer as receipts_review,
         count(*) filter (where state='accepted')::integer as receipts_accepted,
         floor(extract(epoch from statement_timestamp() -
           min(created_at) filter (where state in ('pending','sending')))/60)::integer as oldest_pending_receipt_minutes
    from scanborn_payments.receipt_delivery
), support as (
  select count(*) filter (where reviewing_at is null)::integer as refund_waiting,
         count(*) filter (where reviewing_at is not null and closed_at is null)::integer as refund_reviewing,
         floor(extract(epoch from statement_timestamp() -
           min(requested_at) filter (where closed_at is null))/60)::integer as oldest_open_refund_minutes
    from scanborn_payments.refund_requests
), privileges as (
  select count(*)::integer as unsafe_api_roles from pg_roles r
    where rolname in ('anon','authenticated','service_role') and (
      has_schema_privilege(r.oid,'scanborn_payments','usage,create')
      or has_function_privilege(r.oid,'private.scanborn_credit_seeker_pack(uuid,text,text)','execute')
      or exists (select 1 from pg_proc p where p.pronamespace='scanborn_payments'::regnamespace
        and (has_function_privilege(r.oid,p.oid,'execute') or p.proconfig is null
          or not ('search_path=""'=any(p.proconfig))))
      or exists (select 1 from pg_class t where t.relnamespace='scanborn_payments'::regnamespace
        and t.relkind='r' and (not t.relrowsecurity or
          has_any_column_privilege(r.oid,t.oid,'select,insert,update,references') or
          has_table_privilege(r.oid,t.oid,'select,insert,update,delete,truncate,references,trigger')))
    )
), approvals as (
  select count(*)::integer as current_approvals from scanborn_payments.purchase_grants g
    cross join scanborn_payments.settings s
    where scanborn_payments.current_age_grant(s,g,statement_timestamp())
), queue as (
  select o.*,
         session_id is not null and credited_at is null and expired_at is null and
           refunded_before_credit_at is null as pending,
         -- Match paused_sessions. A capture on hold is a payment review,
         -- not a checkout link that an operator can still expire.
         session_id is not null and expired_at is null and credited_at is null
           and observed_payment is null as unsettled,
         session_expires_at is null or session_expires_at<=statement_timestamp() as past_deadline
    from scanborn_payments.orders o
), orders as (
  select count(*) filter (where unsettled)::integer as unsettled_links,
         count(*) filter (where unsettled and past_deadline)::integer as overdue_links,
         count(*) filter (where unsettled and user_id is null)::integer as orphaned_links,
         -- A creation response can be lost before binding. The hosted deadline
         -- is 45 minutes even though the local reservation closes after ten.
         count(*) filter (where session_id is null and created_at>statement_timestamp()-interval '45 minutes')::integer
           as recent_unbound,
         count(*) filter (where pending)::integer as outstanding,
         count(*) filter (where pending and past_deadline)::integer as overdue,
         count(*) filter (where pending and user_id is null)::integer as orphaned_outstanding,
         count(*) filter (where pending and user_id is null and past_deadline)::integer as orphaned_overdue,
         count(*) filter (where session_id is null and created_at<=statement_timestamp()-interval '10 minutes')::integer
           as stale_unbound,
         count(*) filter (where pending and requested_at is not null and user_id is not null)::integer as requested,
         floor(extract(epoch from statement_timestamp() -
           min(requested_at) filter (where pending and user_id is not null))/60)::integer as oldest_request_minutes,
         count(*) filter (where exists (
           select 1 from jsonb_to_recordset(facts) as evidence(kind text,status text)
           where kind='dispute' and status in ('needs_response','under_review','appeal_needs_response','appeal_under_review')
         ))::integer as disputed_orders,
         count(*) filter (where review_st>0)::integer as shortfalls,
         count(*) filter (where risk_hold)::integer as payment_holds,
         count(*) filter (where risk_flag is not null)::integer as risk_flags,
         count(*) filter (where rapid_spend)::integer as rapid_orders,
         count(*) filter (where high_spend)::integer as high_value_orders
    from queue
)
select * from policy cross join privileges cross join approvals cross join orders cross join support cross join receipts;
