-- Staged beta patch. Do not apply to production without reviewed approval.
-- Only match admission is changed; existing matches, saves and rating settings stay intact.
begin;

create table scanborn_safety.player_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker uuid not null references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  context_id uuid not null,
  mode text not null check(mode in ('casual','competitive')),
  channel text not null check(channel in ('friend','online')),
  battle_time timestamptz not null,
  created_at timestamptz not null default clock_timestamp(),
  unique(blocker,blocked),
  check(blocker<>blocked)
);
create index player_blocks_reverse on scanborn_safety.player_blocks(blocked,blocker);
alter table scanborn_safety.player_blocks enable row level security;
revoke all on scanborn_safety.player_blocks from public,anon,authenticated,service_role;

-- Private, owner-only predicate. It cannot be used by a player to probe
-- another player's block list. Existing arena SECURITY DEFINER owners must
-- have access to this helper and its table (verified at rollout).
create function scanborn_safety.pair_blocked(p_a uuid,p_b uuid)
returns boolean language sql stable security invoker set search_path='' as $fn$
  select exists(select 1 from scanborn_safety.player_blocks b
    where (b.blocker=p_a and b.blocked=p_b) or (b.blocker=p_b and b.blocked=p_a))
$fn$;
revoke all on function scanborn_safety.pair_blocked(uuid,uuid)
  from public,anon,authenticated,service_role;

-- Do not add a public identity lookup. A caller can select only their own
-- active or recent completed squad match and can remove only their own block.
create function scanborn_safety.manage_blocks(p_action text,p_context uuid,p_expected uuid)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare u uuid:=auth.uid(); opponent uuid; battle seeker_arena.squad_rooms%rowtype; choices jsonb; own_blocks jsonb;
begin
  if u is null or u is distinct from p_expected or not exists(select 1 from auth.users
    where id=u and email_confirmed_at is not null and not coalesce(is_anonymous,false)
      and deleted_at is null and (banned_until is null or banned_until<=now())) then
    raise exception 'Verified active account required' using errcode='42501';
  end if;
  if p_action is null or p_action not in ('list','block','unblock')
     or (p_action='list' and p_context is not null)
     or (p_action<>'list' and p_context is null) then
    raise exception 'Invalid blocking request' using errcode='22023';
  end if;
  if p_action in ('block','unblock') then
    -- Same transaction locks as each existing admission function, always
    -- acquired in this order. Once a block commits, subsequent joins and
    -- searches in either API must observe it. Active matches are untouched.
    perform pg_advisory_xact_lock(271910,1);
    perform pg_advisory_xact_lock(271912,1);
  end if;
  if p_action='block' then
    select r.* into battle from seeker_arena.squad_rooms r
    where r.id=p_context and (r.a=u or r.b=u) and r.b is not null
      and r.phase in ('active','done') and r.deadline>=now()-interval '24 hours';
    if not found then raise exception 'Battle unavailable' using errcode='42501'; end if;
    opponent:=case when battle.a=u then battle.b else battle.a end;
    if opponent is null or opponent=u then raise exception 'Battle unavailable' using errcode='42501'; end if;
    if not exists(select 1 from scanborn_safety.player_blocks b where b.blocker=u and b.blocked=opponent) then
      if (select count(*) from scanborn_safety.player_blocks b where b.blocker=u)>=200 then
        raise exception 'Block list is full. Remove an existing block or contact support.' using errcode='P0001';
      end if;
      insert into scanborn_safety.player_blocks(blocker,blocked,context_id,mode,channel,battle_time)
      values(u,opponent,battle.id,battle.mode,battle.channel,battle.deadline)
      on conflict(blocker,blocked) do nothing;
    end if;
  elsif p_action='unblock' then
    delete from scanborn_safety.player_blocks b where b.id=p_context and b.blocker=u;
  end if;
  -- No aliases, user IDs, invitation codes or other players' blocks. We
  -- purposely identify the encounter by time, format and channel instead.
  select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'mode',m.mode,'channel',m.channel,
    'phase',m.phase,'time',m.deadline) order by (m.phase='active') desc,m.deadline desc,m.id),'[]'::jsonb)
    into choices from (
      select r.id,r.mode,r.channel,r.phase,r.deadline
      from seeker_arena.squad_rooms r where (r.a=u or r.b=u) and r.b is not null
        and r.phase in ('active','done') and r.deadline>=now()-interval '24 hours'
        and not exists(select 1 from scanborn_safety.player_blocks b
          where b.blocker=u and b.blocked=case when r.a=u then r.b else r.a end)
      order by (r.phase='active') desc,r.deadline desc,r.id limit 20
    ) m;
  select coalesce(jsonb_agg(jsonb_build_object('id',b.id,'mode',b.mode,'channel',b.channel,
    'time',b.battle_time,'blockedAt',b.created_at) order by b.created_at desc,b.id),'[]'::jsonb)
    into own_blocks from scanborn_safety.player_blocks b where b.blocker=u;
  return jsonb_build_object('choices',choices,'blocked',own_blocks);
end $fn$;

create function public.scanborn_player_blocks(p_action text,p_context uuid,p_expected uuid)
returns jsonb language sql security invoker set search_path='' as $fn$
  select scanborn_safety.manage_blocks(p_action,p_context,p_expected)
$fn$;
revoke all on function scanborn_safety.manage_blocks(text,uuid,uuid),public.scanborn_player_blocks(text,uuid,uuid)
  from public,anon,authenticated,service_role;
grant execute on function scanborn_safety.manage_blocks(text,uuid,uuid),public.scanborn_player_blocks(text,uuid,uuid)
  to authenticated;

-- Preserve the existing implementations and grants; fail atomically if the
-- reviewed admission locks or either query anchor has drifted. Test with both
-- existing real arena engines, not a replacement matching engine.
do $migration$
declare fn regprocedure; src text; dst text; body text; lock_fragment text; owner_ok boolean;
begin
 for fn,lock_fragment in select * from (values
   ('seeker_arena.play(text,jsonb)'::regprocedure,'if action in (''friend'',''ranked'',''join'') then perform pg_advisory_xact_lock(271910,1); end if;'),
   ('seeker_arena.play_squad(text,jsonb)'::regprocedure,'if action in (''friend'',''join'',''online'') then perform pg_advisory_xact_lock(271912,1); end if;')
 ) as functions(f,l) loop
   select prosecdef and proowner=(select proowner from pg_proc where oid='scanborn_safety.pair_blocked(uuid,uuid)'::regprocedure)
     into owner_ok from pg_proc where oid=fn;
   if owner_ok is distinct from true then raise exception 'Unexpected arena function owner or security: %',fn; end if;
   body:=pg_get_functiondef(fn);
   if (length(body)-length(replace(body,lock_fragment,'')))<>length(lock_fragment) then
     raise exception 'Admission lock contract changed: %',fn;
   end if;
   for src,dst in select s,d from (values
     ('seeker_arena.play(text,jsonb)'::regprocedure,
       'and q.phase=''waiting'' and q.a<>u and q.deadline>clock_timestamp()',
       'and q.phase=''waiting'' and q.a<>u and q.deadline>clock_timestamp() and not scanborn_safety.pair_blocked(u,q.a)'),
     ('seeker_arena.play(text,jsonb)'::regprocedure,
       'where q.ranked and q.phase=''waiting'' and q.mode=arena_mode and q.a<>u',
       'where q.ranked and q.phase=''waiting'' and q.mode=arena_mode and q.a<>u and not scanborn_safety.pair_blocked(u,q.a)'),
     ('seeker_arena.play_squad(text,jsonb)'::regprocedure,
       'and r.a<>u and r.deadline>clock_timestamp() for update of r',
       'and r.a<>u and r.deadline>clock_timestamp() and not scanborn_safety.pair_blocked(u,r.a) for update of r'),
     ('seeker_arena.play_squad(text,jsonb)'::regprocedure,
       'where r.channel=''online'' and r.mode=mode and r.phase=''waiting'' and r.a<>u and r.deadline>clock_timestamp()',
       'where r.channel=''online'' and r.mode=mode and r.phase=''waiting'' and r.a<>u and r.deadline>clock_timestamp() and not scanborn_safety.pair_blocked(u,r.a)')
   ) as changes(f,s,d) where f=fn loop
     if (length(body)-length(replace(body,src,'')))<>length(src) then
       raise exception 'Admission query contract changed: %',fn;
     end if;
     body:=replace(body,src,dst);
   end loop;
   execute body;
 end loop;
end $migration$;
commit;
