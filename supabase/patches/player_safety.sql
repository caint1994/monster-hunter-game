-- Reviewed rollout patch; do not run against production without explicit approval.
-- Only a verified account can submit a category-only report about its own recent
-- completed squad match or current club. No saves, gameplay rules or existing RPCs change.
begin;
create schema scanborn_safety;
revoke all on schema scanborn_safety from public, anon, authenticated, service_role;
grant usage on schema scanborn_safety to authenticated;

create table scanborn_safety.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references auth.users(id) on delete cascade,
  context_kind text not null check (context_kind in ('battle','club')),
  context_id uuid not null,
  subject_user uuid references auth.users(id) on delete set null,
  category text not null check (category in ('inappropriate_name','unsafe_behaviour','other_safety')),
  created_at timestamptz not null default clock_timestamp(),
  status text not null default 'open' check (status in ('open','reviewing','closed')),
  reviewed_at timestamptz,
  resolution text check (resolution in ('no_action','action_taken','referred')),
  check ((status = 'closed' and reviewed_at is not null and resolution is not null)
      or (status <> 'closed' and resolution is null)),
  unique (reporter, context_kind, context_id, category)
);
create index safety_report_rate on scanborn_safety.reports(reporter,created_at desc);
create index safety_review_queue on scanborn_safety.reports(status,created_at);
alter table scanborn_safety.reports enable row level security;
revoke all on scanborn_safety.reports from public,anon,authenticated,service_role;

-- The private function needs owner access to existing private match/club rows.
-- No account identifiers, invitation codes, email addresses or save data leave it.
create function scanborn_safety.contexts()
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare u uuid := auth.uid(); matches jsonb; club jsonb;
begin
  if u is null or not exists(select 1 from auth.users where id=u
    and email_confirmed_at is not null and not coalesce(is_anonymous,false)
    and deleted_at is null and (banned_until is null or banned_until<=now())) then
    raise exception 'Verified active account required' using errcode='42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('kind','battle','id',m.id,'mode',m.mode,
    'channel',m.channel,'time',m.deadline,
    'name',left(coalesce(a.alias,'Seeker'),24)) order by m.deadline desc,m.id),'[]'::jsonb)
    into matches from (
      select r.id,r.mode,r.channel,r.deadline,case when r.a=u then r.b else r.a end as opponent
      from seeker_arena.squad_rooms r
      where (r.a=u or r.b=u) and r.b is not null and r.phase='done'
        and r.deadline>=now()-interval '24 hours'
      order by r.deadline desc,r.id limit 20
    ) m left join seeker_arena.squad_players a on a.uid=m.opponent;
  select jsonb_build_object('kind','club','id',c.id,'name',left(c.name,32)) into club
    from hunter_clubs.members member join hunter_clubs.clubs c on c.id=member.club_id
    where member.hunter_id=u;
  return case when club is null then matches else jsonb_build_array(club)||matches end;
end $fn$;

create function scanborn_safety.submit(p_kind text,p_context uuid,p_category text)
returns uuid language plpgsql security definer set search_path='' as $fn$
declare u uuid:=auth.uid(); opponent uuid; receipt uuid;
begin
  if u is null or not exists(select 1 from auth.users where id=u
    and email_confirmed_at is not null and not coalesce(is_anonymous,false)
    and deleted_at is null and (banned_until is null or banned_until<=now())) then
    raise exception 'Verified active account required' using errcode='42501';
  end if;
  if p_kind is null or p_kind not in ('battle','club') or p_context is null
    or p_category is null or p_category not in ('inappropriate_name','unsafe_behaviour','other_safety') then
    raise exception 'Invalid safety report' using errcode='22023';
  end if;
  -- Serialize requests per reporter (including duplicates and daily rate checks).
  perform pg_advisory_xact_lock(hashtextextended(u::text,250176));
  if p_kind='battle' then
    select case when r.a=u then r.b else r.a end into opponent from seeker_arena.squad_rooms r
    where r.id=p_context and (r.a=u or r.b=u) and r.b is not null and r.phase='done'
      and r.deadline>=now()-interval '24 hours';
    if opponent is null or opponent=u then
      raise exception 'Report context unavailable' using errcode='42501';
    end if;
  elsif not exists(select 1 from hunter_clubs.members m where m.hunter_id=u and m.club_id=p_context) then
    raise exception 'Report context unavailable' using errcode='42501';
  end if;
  select id into receipt from scanborn_safety.reports where reporter=u and context_kind=p_kind
    and context_id=p_context and category=p_category;
  if receipt is not null then return receipt; end if;
  if (select count(*) from scanborn_safety.reports where reporter=u and
      created_at>=now()-interval '24 hours')>=5 then
    raise exception 'Report limit reached' using errcode='P0001';
  end if;
  insert into scanborn_safety.reports(reporter,context_kind,context_id,subject_user,category)
    values(u,p_kind,p_context,opponent,p_category) returning id into receipt;
  return receipt;
end $fn$;

revoke all on all functions in schema scanborn_safety from public,anon,authenticated,service_role;
grant execute on function scanborn_safety.contexts(),scanborn_safety.submit(text,uuid,text) to authenticated;

create function public.scanborn_safety_contexts()
returns jsonb language sql security invoker set search_path='' as $fn$
  select scanborn_safety.contexts()
$fn$;
create function public.scanborn_safety_report(p_kind text,p_context uuid,p_category text)
returns uuid language sql security invoker set search_path='' as $fn$
  select scanborn_safety.submit(p_kind,p_context,p_category)
$fn$;
revoke all on function public.scanborn_safety_contexts(), public.scanborn_safety_report(text,uuid,text)
  from public,anon,authenticated,service_role;
grant execute on function public.scanborn_safety_contexts(),public.scanborn_safety_report(text,uuid,text)
  to authenticated;
commit;
