-- Closed-beta family Arena access. Install only after separate operator approval.
-- The initial rollout remains OFF to preserve the existing closed tester cohort.
-- Activation requires reviewed grants and known-contact pairs, not self-asserted age.
begin;
create schema scanborn_family;
revoke all on schema scanborn_family from public,anon,authenticated,service_role;
grant usage on schema scanborn_family to authenticated;
create table scanborn_family.rollout (
  singleton boolean primary key check(singleton),
  enforced boolean not null
);
insert into scanborn_family.rollout values(true,false);
create table scanborn_family.arena_reviews (
  user_id uuid primary key references auth.users(id) on delete cascade,
  allow_online boolean not null default false,
  reviewed_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null,
  check(expires_at>reviewed_at)
);
create table scanborn_family.known_pairs (
  a uuid not null references scanborn_family.arena_reviews(user_id) on delete cascade,
  b uuid not null references scanborn_family.arena_reviews(user_id) on delete cascade,
  reviewed_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null,
  primary key(a,b),
  check(a<b),
  check(expires_at>reviewed_at)
);
create index known_pairs_b on scanborn_family.known_pairs(b,a);
alter table scanborn_family.rollout enable row level security;
alter table scanborn_family.arena_reviews enable row level security;
alter table scanborn_family.known_pairs enable row level security;
revoke all on all tables in schema scanborn_family from public,anon,authenticated,service_role;

-- Policy edits and matchmaking share both existing admission locks. The
-- owner can safely change review permissions in a transaction, even if an
-- invitation is being accepted concurrently. No active match is changed.
create function scanborn_family.lock_policy_write()
returns trigger language plpgsql security invoker set search_path='' as $fn$
begin
 perform pg_advisory_xact_lock(271910,1);
 perform pg_advisory_xact_lock(271912,1);
 return null;
end $fn$;
create trigger family_policy_write before insert or update or delete or truncate on scanborn_family.rollout for each statement execute function scanborn_family.lock_policy_write();
create trigger family_review_write before insert or update or delete or truncate on scanborn_family.arena_reviews for each statement execute function scanborn_family.lock_policy_write();
create trigger family_pair_write before insert or update or delete or truncate on scanborn_family.known_pairs for each statement execute function scanborn_family.lock_policy_write();

-- Missing rollout singleton is fail-closed. Only the explicit off row
-- retains legacy closed-testing behavior. Never use user-editable metadata.
create function scanborn_family.enforced()
returns boolean language sql stable security invoker set search_path='' as $fn$
 select coalesce((select r.enforced from scanborn_family.rollout r where r.singleton),true)
$fn$;
create function scanborn_family.review_valid(p_user uuid,p_online boolean)
returns boolean language sql stable security invoker set search_path='' as $fn$
 select exists(select 1 from scanborn_family.arena_reviews r join auth.users a on a.id=r.user_id
 where r.user_id=p_user and r.expires_at>now()
   and (not p_online or r.allow_online)
   and a.email_confirmed_at is not null and not coalesce(a.is_anonymous,false)
   and a.deleted_at is null and (a.banned_until is null or a.banned_until<=now()))
$fn$;
create function scanborn_family.entry_allowed(p_user uuid,p_channel text)
returns boolean language sql stable security invoker set search_path='' as $fn$
 select case
  when p_channel not in ('friend','online') or p_user is null or p_channel is null then false
  when not scanborn_family.enforced() then true
  when p_channel='online' then scanborn_family.review_valid(p_user,true)
  else scanborn_family.review_valid(p_user,false) and exists(
    select 1 from scanborn_family.known_pairs k
    where (k.a=p_user or k.b=p_user) and k.expires_at>now()
      and scanborn_family.review_valid(case when k.a=p_user then k.b else k.a end,false))
 end
$fn$;
create function scanborn_family.pair_allowed(p_a uuid,p_b uuid,p_channel text)
returns boolean language sql stable security invoker set search_path='' as $fn$
 select case
  when p_a is null or p_b is null or p_a=p_b or p_channel not in ('friend','online') or p_channel is null then false
  when not scanborn_family.enforced() then true
  when p_channel='online' then scanborn_family.review_valid(p_a,true) and scanborn_family.review_valid(p_b,true)
  else scanborn_family.review_valid(p_a,false) and scanborn_family.review_valid(p_b,false)
    and exists(select 1 from scanborn_family.known_pairs k
      where k.a=least(p_a,p_b) and k.b=greatest(p_a,p_b) and k.expires_at>now())
 end
$fn$;

-- Read-only own-account status. No age, dates of birth, pair identities,
-- account identifiers or moderator notes are returned or accepted.
create function scanborn_family.my_access(p_expected uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $fn$
declare u uuid:=auth.uid();
begin
 if u is null or u is distinct from p_expected or not exists(select 1 from auth.users
   where id=u and email_confirmed_at is not null and not coalesce(is_anonymous,false)
   and deleted_at is null and (banned_until is null or banned_until<=now())) then
   raise exception 'Verified active account required' using errcode='42501';
 end if;
 return jsonb_build_object('enforced',scanborn_family.enforced(),
   'friend',scanborn_family.entry_allowed(u,'friend'),'online',scanborn_family.entry_allowed(u,'online'));
end $fn$;
create function public.scanborn_family_access(p_expected uuid)
returns jsonb language sql stable security invoker set search_path='' as $fn$
 select scanborn_family.my_access(p_expected)
$fn$;
revoke all on all functions in schema scanborn_family from public,anon,authenticated,service_role;
revoke all on function public.scanborn_family_access(uuid) from public,anon,authenticated,service_role;
grant execute on function scanborn_family.my_access(uuid),public.scanborn_family_access(uuid) to authenticated;

-- Modify only known admission checks, public leaderboard projection and the
-- squad waiting-poll extension. Existing name filtering wrappers and player
-- blocking query fragments are preserved. Install after the reviewed blocking
-- patch, which checks the original admission-lock fragments.
do $migration$
declare fn regprocedure; src text; dst text; body text; owner_ok boolean;
begin
 for fn in select f from (values
   ('seeker_arena.play(text,jsonb)'::regprocedure),
   ('seeker_arena.play_squad(text,jsonb)'::regprocedure)
 ) as functions(f) loop
  select prosecdef and proowner=(select proowner from pg_proc where oid='scanborn_family.entry_allowed(uuid,text)'::regprocedure)
  into owner_ok from pg_proc where oid=fn;
  if owner_ok is distinct from true then raise exception 'Unexpected arena owner/security: %',fn; end if;
  body:=pg_get_functiondef(fn);
  for src,dst in select s,d from (values
   ('seeker_arena.play(text,jsonb)'::regprocedure,
    $old$if action in ('friend','ranked','join') then perform pg_advisory_xact_lock(271910,1); end if;$old$,
    $new$if action in ('friend','ranked','join') then
    perform pg_advisory_xact_lock(271910,1);
    if not scanborn_family.entry_allowed(u,case when action='ranked' then 'online' else 'friend' end) then
      raise exception 'This Arena access needs review. See Families and safe play.' using errcode='42501'; end if;
  end if;$new$),
   ('seeker_arena.play(text,jsonb)'::regprocedure,
    $old$where q.code=upper(trim(arg->>'code')) and not q.ranked and q.mode=arena_mode$old$,
    $new$where q.code=upper(trim(arg->>'code')) and not q.ranked and q.mode=arena_mode and scanborn_family.pair_allowed(u,q.a,'friend')$new$),
   ('seeker_arena.play(text,jsonb)'::regprocedure,
    $old$and abs((case when arena_mode='unlimited' then h.unlimited_rating else h.rating end)$old$,
    $new$and scanborn_family.pair_allowed(u,q.a,'online')
          and abs((case when arena_mode='unlimited' then h.unlimited_rating else h.rating end)$new$),
   ('seeker_arena.play(text,jsonb)'::regprocedure,
    $old$mine:=d.a=u;$old$,
    $new$if scanborn_family.enforced() then board:='[]'::jsonb; my_rank:=null; end if;
  mine:=d.a=u;$new$),
   ('seeker_arena.play_squad(text,jsonb)'::regprocedure,
    $old$if action in ('friend','join','online') then perform pg_advisory_xact_lock(271912,1); end if;$old$,
    $new$if action in ('friend','join','online') then
    perform pg_advisory_xact_lock(271912,1);
    if not scanborn_family.entry_allowed(u,case when action='online' then 'online' else 'friend' end) then
      raise exception 'This Arena access needs review. See Families and safe play.' using errcode='42501'; end if;
  end if;$new$),
   ('seeker_arena.play_squad(text,jsonb)'::regprocedure,
    $old$where r.code=upper(trim(arg->>'code')) and r.channel='friend' and r.mode=mode and r.phase='waiting'$old$,
    $new$where r.code=upper(trim(arg->>'code')) and r.channel='friend' and r.mode=mode and r.phase='waiting' and scanborn_family.pair_allowed(u,r.a,'friend')$new$),
   ('seeker_arena.play_squad(text,jsonb)'::regprocedure,
    $old$and (mode='competitive' or jsonb_array_length(r.ta)=jsonb_array_length(team))$old$,
    $new$and scanborn_family.pair_allowed(u,r.a,'online')
        and (mode='competitive' or jsonb_array_length(r.ta)=jsonb_array_length(team))$new$),
   ('seeker_arena.play_squad(text,jsonb)'::regprocedure,
    $old$if d.phase='waiting' and d.channel='online' and d.a=u and action='read' then$old$,
    $new$if d.phase='waiting' and d.channel='online' and d.a=u and action='read' and scanborn_family.entry_allowed(u,'online') then$new$),
   ('seeker_arena.play_squad(text,jsonb)'::regprocedure,
    $old$own:=u=d.a;$old$,
    $new$if scanborn_family.enforced() then board:='[]'::jsonb; rank:=null; end if;
  own:=u=d.a;$new$)
  ) as edits(f,s,d) where f=fn loop
   if (length(body)-length(replace(body,src,'')))<>length(src) then
     raise exception 'Family Arena contract changed: %',fn;
   end if;
   body:=replace(body,src,dst);
  end loop;
  execute body;
 end loop;
end $migration$;
commit;
