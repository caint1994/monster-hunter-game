-- Reproduces the already-installed gifting foundation using synthetic test data.
-- The completion migration must upgrade these objects without deleting them.
create schema scanborn_gifting;
revoke all on schema scanborn_gifting from public, anon, authenticated;
create table scanborn_gifting.developers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table scanborn_gifting.gifts (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id),
  recipient_id uuid not null references auth.users(id),
  request_id uuid not null,
  rewards jsonb not null check (jsonb_typeof(rewards)='array' and jsonb_array_length(rewards) between 1 and 50 and octet_length(rewards::text)<=65536),
  message text not null default '' check (char_length(message)<=1000),
  created_at timestamptz not null default now(),
  claimed_at timestamptz check (claimed_at is null or claimed_at>=created_at),
  unique(sender_id,request_id)
);
alter table scanborn_gifting.developers enable row level security;
alter table scanborn_gifting.gifts enable row level security;
revoke all on all tables in schema scanborn_gifting from public, anon, authenticated;
create function public.scanborn_gift_access() returns boolean language sql stable security definer set search_path='' as $$
  select auth.uid() is not null and exists(select 1 from scanborn_gifting.developers where user_id=auth.uid());
$$;
create function public.scanborn_send_gift(p_email text,p_rewards jsonb,p_message text,p_request_id uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare recipient uuid; gift_id uuid;
begin
  if not public.scanborn_gift_access() then raise exception 'Developer access required' using errcode='42501'; end if;
  select id into recipient from auth.users where lower(email)=lower(trim(p_email)) and email_confirmed_at is not null;
  if recipient is null then raise exception 'Verified recipient not found'; end if;
  insert into scanborn_gifting.gifts(sender_id,recipient_id,rewards,message,request_id)
    values(auth.uid(),recipient,p_rewards,coalesce(p_message,''),p_request_id)
    on conflict(sender_id,request_id) do nothing returning id into gift_id;
  if gift_id is null then select id into gift_id from scanborn_gifting.gifts where sender_id=auth.uid() and request_id=p_request_id; end if;
  return gift_id;
end;
$$;
create function public.scanborn_pending_gifts() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'rewards',rewards,'message',message,'created_at',created_at) order by created_at),'[]'::jsonb)
  from scanborn_gifting.gifts where recipient_id=auth.uid() and auth.uid() is not null and claimed_at is null;
$$;
revoke all on function public.scanborn_gift_access(),public.scanborn_send_gift(text,jsonb,text,uuid),public.scanborn_pending_gifts() from public,anon;
grant execute on function public.scanborn_gift_access(),public.scanborn_send_gift(text,jsonb,text,uuid),public.scanborn_pending_gifts() to authenticated;
