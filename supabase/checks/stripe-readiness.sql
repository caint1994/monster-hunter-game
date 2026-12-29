-- Read-only operator check. Run as the migration owner in a controlled
-- environment. It displays no account, order, charge or session identifiers.
-- A clean result does not approve live payments or test external services.
with policy as (
  select exists(select 1 from scanborn_payments.settings where accept_orders) as accepting_orders,
         exists(select 1 from scanborn_payments.settings where reviewed_until>statement_timestamp()) as current_policy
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
  select count(*)::integer as current_approvals from scanborn_payments.purchase_grants
    where revoked_at is null and adult_verified_until>statement_timestamp()
), orders as (
  select count(*) filter (where session_id is not null and credited_at is null and expired_at is null and refunded_before_credit_at is null)::integer as outstanding,
         count(*) filter (where session_id is not null and credited_at is null and expired_at is null and refunded_before_credit_at is null and
           (session_expires_at is null or session_expires_at<=statement_timestamp()))::integer as overdue,
         count(*) filter (where requested_at is not null and credited_at is null and expired_at is null and refunded_before_credit_at is null)::integer as requested,
         count(*) filter (where review_st>0)::integer as shortfalls,
         count(*) filter (where risk_hold)::integer as payment_holds,
         count(*) filter (where risk_flag is not null)::integer as risk_flags,
         count(*) filter (where rapid_spend)::integer as rapid_orders,
         count(*) filter (where high_spend)::integer as high_value_orders
    from scanborn_payments.orders
)
select * from policy cross join privileges cross join approvals cross join orders;
