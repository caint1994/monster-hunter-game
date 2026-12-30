-- Player receipts and requests for server verification. Neither operation
-- creates a checkout, modifies the wallet or reads the test sandbox.
begin;

alter table scanborn_payments.orders add column requested_at timestamptz;
create index requested_wallet_sessions on scanborn_payments.orders(order_id)
  where requested_at is not null and session_id is not null and credited_at is null;

create function private.scanborn_purchase_history(
  p_expected_user uuid, p_before uuid default null, p_order uuid default null
) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  buyer uuid := scanborn_gifting.require_user();
  boundary timestamptz;
  empty_page constant jsonb := '{"orders":[],"next":null}';
begin
  if buyer is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  -- A cursor and a direct receipt lookup are separate operations. Resolve
  -- both inside this account so foreign IDs behave like missing ones.
  if p_before is not null then
    if p_order is not null then return empty_page; end if;
    select created_at into boundary from scanborn_payments.orders
      where user_id=buyer and order_id=p_before and session_id is not null;
    if not found then return empty_page; end if;
  end if;

  return (
    with page as materialized (
      select order_id,pack,pence,created_at,credited_at,requested_at,removed_st,review_st,facts
      from scanborn_payments.orders
      where user_id=buyer and session_id is not null
        and (p_order is null or order_id=p_order)
        and (p_before is null or (created_at,order_id)<(boundary,p_before))
      order by created_at desc,order_id desc limit 11
    ), receipts as (
      select o.created_at,o.order_id,jsonb_build_object(
        'orderId',o.order_id,'pack',o.pack,'pence',o.pence,
        'createdAt',o.created_at,'creditedAt',o.credited_at,
        'status',case
          when o.credited_at is null then 'pending'
          when o.review_st>0 then 'review'
          when f.lost then 'lost'
          when f.held then 'held'
          when f.refunded>=o.pence then 'refunded'
          when f.refunded>0 then 'partial'
          else 'delivered' end,
        'removed',o.removed_st,'review',o.review_st,'refundedPence',f.refunded,
        'requested',o.requested_at is not null and o.credited_at is null
      ) as receipt
      from (select * from page order by created_at desc,order_id desc limit 10) o
      cross join lateral (
        select coalesce(sum(amount) filter (where kind='refund' and status='succeeded'),0) as refunded,
          bool_or(kind='dispute' and status='lost') as lost,
          bool_or(kind='dispute' and status in
            ('needs_response','under_review','appeal_needs_response','appeal_under_review')) as held
        from jsonb_to_recordset(o.facts) as evidence(kind text,status text,amount integer)
      ) f
    )
    select jsonb_build_object(
      'orders',coalesce(jsonb_agg(receipt order by created_at desc,order_id desc),'[]'::jsonb),
      'next',case when (select count(*) from page)>10
                  then (array_agg(order_id order by created_at desc,order_id desc))[10] end
    ) from receipts
  );
end
$$;

-- One timestamp per order. Lock in the same account/order sequence as
-- settlement so concurrent taps and a racing webhook cannot requeue a credit.
create function private.scanborn_request_payment_check(p_expected_user uuid,p_order uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  buyer uuid := scanborn_gifting.require_user();
  queued timestamptz;
begin
  if buyer is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  perform scanborn_payments.lock_buyer(buyer);
  select requested_at into queued from scanborn_payments.orders
    where user_id=buyer and order_id=p_order and session_id is not null and credited_at is null
    for update;
  if not found then return false; end if;
  if queued is null then
    update scanborn_payments.orders set requested_at=clock_timestamp()
      where user_id=buyer and order_id=p_order;
  end if;
  return true;
end
$$;

create function public.scanborn_purchase_history(
  p_expected_user uuid, p_before uuid default null, p_order uuid default null
) returns jsonb language sql stable security invoker set search_path='' as $$
  select private.scanborn_purchase_history(p_expected_user,p_before,p_order)
$$;
create function public.scanborn_request_payment_check(p_expected_user uuid,p_order uuid)
returns boolean language sql security invoker set search_path='' as $$
  select private.scanborn_request_payment_check(p_expected_user,p_order)
$$;
revoke all on function private.scanborn_purchase_history(uuid,uuid,uuid),
  public.scanborn_purchase_history(uuid,uuid,uuid),
  private.scanborn_request_payment_check(uuid,uuid),
  public.scanborn_request_payment_check(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function private.scanborn_purchase_history(uuid,uuid,uuid),
  public.scanborn_purchase_history(uuid,uuid,uuid),
  private.scanborn_request_payment_check(uuid,uuid),
  public.scanborn_request_payment_check(uuid,uuid) to authenticated;

-- Only a trusted worker sees session IDs. Settlement automatically removes
-- the row from this queue, preserving the original request time for review.
create function scanborn_payments.requested_page(cursor_id uuid,page_size integer)
returns table(order_id uuid,session_id text)
language sql stable security definer set search_path='' as $$
  select o.order_id,o.session_id from scanborn_payments.orders o
  where o.requested_at is not null and o.credited_at is null
    and o.user_id is not null and o.session_id is not null
    and (cursor_id is null or o.order_id>cursor_id)
  order by o.order_id limit case when page_size between 1 and 100 then page_size+1 else 0 end
$$;
revoke all on function scanborn_payments.requested_page(uuid,integer)
  from public,anon,authenticated,service_role;
commit;
