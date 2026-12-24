-- Reviewed staging patch; do not apply without separate operator approval.
-- Requires the installed reporting, name, blocking and family Arena patches.
-- No existing membership, gift, reward, save or auth-setting data is edited.
begin;

-- One private block relation covers both Arena and club sources. Existing
-- rows retain their original fields. A random membership reference is only
-- shared with eligible current club mates; it is not an auth user ID and
-- is rotated when membership changes.
alter table scanborn_safety.player_blocks
  add column context_kind text not null default 'battle',
  alter column mode drop not null,
  alter column channel drop not null,
  add constraint player_block_context_shape check(
    (context_kind='battle' and mode is not null and channel is not null)
    or (context_kind='club' and mode is null and channel is null));
alter table hunter_clubs.members add column safety_ref uuid not null default gen_random_uuid();
create unique index hunter_club_safety_ref on hunter_clubs.members(safety_ref);
create function scanborn_safety.rotate_club_ref()
returns trigger language plpgsql security invoker set search_path='' as $fn$
begin
 if new.club_id is distinct from old.club_id then new.safety_ref:=gen_random_uuid(); end if;
 return new;
end $fn$;
revoke all on function scanborn_safety.rotate_club_ref() from public,anon,authenticated,service_role;
create trigger club_member_safety_ref before update of club_id on hunter_clubs.members
 for each row execute function scanborn_safety.rotate_club_ref();

-- The block predicate and family review tables remain private. Club membership
-- requires every other current member to be an eligible pair when enforcement
-- is active, and no block in either direction even in closed testing.
create function scanborn_safety.club_access(p_user uuid,p_club uuid)
returns boolean language sql stable security invoker set search_path='' as $fn$
 select p_user is not null
   and (not scanborn_family.enforced() or scanborn_family.review_valid(p_user,false))
   and not exists(select 1 from hunter_clubs.members m where m.club_id=p_club
     and m.hunter_id<>p_user and (
       scanborn_safety.pair_blocked(p_user,m.hunter_id)
       or (scanborn_family.enforced() and not scanborn_family.pair_allowed(p_user,m.hunter_id,'friend'))))
$fn$;
create function scanborn_safety.gift_note(p_sender uuid,p_recipient uuid,p_note text)
returns text language sql stable security invoker set search_path='' as $fn$
 select case when scanborn_family.enforced() or scanborn_safety.pair_blocked(p_sender,p_recipient)
 then '' else p_note end
$fn$;
revoke all on function scanborn_safety.club_access(uuid,uuid),scanborn_safety.gift_note(uuid,uuid,text)
 from public,anon,authenticated,service_role;

-- The club block manager validates the current membership both ways. It
-- never accepts a user identifier, and stops listing roster names once
-- the shared club is restricted. Blocks survive leaving a club.
create function scanborn_safety.manage_club_blocks(p_action text,p_context uuid,p_expected uuid)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare u uuid:=auth.uid(); clan uuid; target_user uuid; member_time timestamptz; choices jsonb; own_blocks jsonb;
begin
 if u is null or u is distinct from p_expected or not exists(select 1 from auth.users
   where id=u and email_confirmed_at is not null and not coalesce(is_anonymous,false)
     and deleted_at is null and (banned_until is null or banned_until<=now())) then
   raise exception 'Verified active account required' using errcode='42501';
 end if;
 if p_action is null or p_action not in ('list','block','unblock')
    or (p_action='list' and p_context is not null)
    or (p_action<>'list' and p_context is null) then
   raise exception 'Invalid club block request' using errcode='22023';
 end if;
 if p_action in ('block','unblock') then
   perform pg_advisory_xact_lock(271910,1);
   perform pg_advisory_xact_lock(271912,1);
 end if;
 select m.club_id into clan from hunter_clubs.members m where m.hunter_id=u;
 if p_action='block' then
   select m.hunter_id,m.joined_at into target_user,member_time from hunter_clubs.members m
   where m.club_id=clan and m.safety_ref=p_context and m.hunter_id<>u;
   if target_user is null then raise exception 'Club member unavailable' using errcode='42501'; end if;
   if not exists(select 1 from scanborn_safety.player_blocks b where b.blocker=u and b.blocked=target_user) then
     if not scanborn_safety.club_access(u,clan) then
       raise exception 'Club member unavailable' using errcode='42501';
     end if;
     if (select count(*) from scanborn_safety.player_blocks b where b.blocker=u)>=200 then
       raise exception 'Block list is full. Remove an existing block or contact support.' using errcode='P0001';
     end if;
     insert into scanborn_safety.player_blocks(blocker,blocked,context_id,context_kind,mode,channel,battle_time)
     values(u,target_user,clan,'club',null,null,member_time)
     on conflict(blocker,blocked) do nothing;
   end if;
 elsif p_action='unblock' then
   delete from scanborn_safety.player_blocks b where b.id=p_context and b.blocker=u and b.context_kind='club';
 end if;
 choices:='[]'::jsonb;
 if clan is not null and scanborn_safety.club_access(u,clan) then
   select coalesce(jsonb_agg(jsonb_build_object('id',m.safety_ref,
     'name',scanborn_safety.shared_name(m.display_name,'player'),'joinedAt',m.joined_at)
       order by m.joined_at,m.safety_ref),'[]'::jsonb) into choices from (
     select x.safety_ref,x.display_name,x.joined_at from hunter_clubs.members x
     where x.club_id=clan and x.hunter_id<>u order by x.joined_at,x.safety_ref limit 200
   ) m;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',b.id,'joinedAt',b.battle_time,'blockedAt',b.created_at)
   order by b.created_at desc,b.id),'[]'::jsonb) into own_blocks
 from scanborn_safety.player_blocks b where b.blocker=u and b.context_kind='club';
 return jsonb_build_object('choices',choices,'blocked',own_blocks);
end $fn$;
create function public.scanborn_club_blocks(p_action text,p_context uuid,p_expected uuid)
returns jsonb language sql security invoker set search_path='' as $fn$
 select scanborn_safety.manage_club_blocks(p_action,p_context,p_expected)
$fn$;
revoke all on function scanborn_safety.manage_club_blocks(text,uuid,uuid),public.scanborn_club_blocks(text,uuid,uuid)
 from public,anon,authenticated,service_role;
grant execute on function scanborn_safety.manage_club_blocks(text,uuid,uuid),public.scanborn_club_blocks(text,uuid,uuid)
 to authenticated;

-- Exact guarded source edits retain existing private definer checks, wrapper
-- grants, name projections, reward settlement, and gift CAS/idempotency.
do $migration$
declare fn regprocedure; expected_definer boolean; src text; dst text; body text; owner_ok boolean;
begin
 for fn,expected_definer in select f,s from (values
  ('scanborn_safety.manage_blocks(text,uuid,uuid)'::regprocedure,true),
  ('hunter_clubs.manage(text,text,text)'::regprocedure,true),
  ('hunter_clubs.club_state(uuid)'::regprocedure,false),
  ('hunter_clubs.play_boss(text,text,integer,text)'::regprocedure,true),
  ('hunter_clubs.invite_reward(text,text)'::regprocedure,true),
  ('scanborn_gifting.send_gift(text,jsonb,text,uuid)'::regprocedure,true),
  ('scanborn_gifting.pending_gifts()'::regprocedure,true),
  ('scanborn_gifting.gift_history(timestamptz,uuid,integer)'::regprocedure,true)
 ) as functions(f,s) loop
  select prosecdef=expected_definer and proowner=(select proowner from pg_proc where oid='scanborn_safety.club_access(uuid,uuid)'::regprocedure)
    into owner_ok from pg_proc where oid=fn;
  if owner_ok is distinct from true then raise exception 'Unexpected club/gift owner or security: %',fn; end if;
  body:=pg_get_functiondef(fn);
  for src,dst in select s,d from (values
   ('scanborn_safety.manage_blocks(text,uuid,uuid)'::regprocedure,
    $old$delete from scanborn_safety.player_blocks b where b.id=p_context and b.blocker=u;$old$,
    $new$delete from scanborn_safety.player_blocks b where b.id=p_context and b.blocker=u and b.context_kind='battle';$new$),
   ('scanborn_safety.manage_blocks(text,uuid,uuid)'::regprocedure,
    $old$into own_blocks from scanborn_safety.player_blocks b where b.blocker=u;$old$,
    $new$into own_blocks from scanborn_safety.player_blocks b where b.blocker=u and b.context_kind='battle';$new$),
   ('hunter_clubs.manage(text,text,text)'::regprocedure,
    $old$select 1 from auth.users where id = hunter and email_confirmed_at is not null$old$,
    $new$select 1 from auth.users where id = hunter and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null and (banned_until is null or banned_until<=now())$new$),
   ('hunter_clubs.manage(text,text,text)'::regprocedure,
    $old$if action = 'read' then return hunter_clubs.club_state(hunter); end if;
  if action is null or action not in ('create', 'join', 'leave', 'discover') then
    raise exception 'Unknown club action' using errcode = '22023';
  end if;$old$,
    $new$if action is null or action not in ('read','create','join','leave','discover') then
    raise exception 'Unknown club action' using errcode = '22023';
  end if;
  -- All membership changes take the existing policy/block mutexes in the
  -- same order. Reads and contributions share them, without serializing
  -- unrelated reads. Hold through the membership/eligibility check and write.
  if action in ('create','join','leave') then
    perform pg_advisory_xact_lock(271910,1);
    perform pg_advisory_xact_lock(271912,1);
  else
    perform pg_advisory_xact_lock_shared(271910,1);
    perform pg_advisory_xact_lock_shared(271912,1);
  end if;
  if action='read' then
    select club_id into active_club from hunter_clubs.members where hunter_id=hunter;
    if not scanborn_safety.club_access(hunter,active_club) then
      return jsonb_build_object('restricted',true,'member',active_club is not null);
    end if;
    return hunter_clubs.club_state(hunter);
  end if;$new$),
   ('hunter_clubs.manage(text,text,text)'::regprocedure,
    $old$if action in ('create', 'join') then
    if active_club is not null then$old$,
    $new$if action in ('create', 'join') then
    if not scanborn_safety.club_access(hunter,null) then
      raise exception 'Club access needs review. See Families and safe play.' using errcode='42501';
    end if;
    if active_club is not null then$new$),
   ('hunter_clubs.manage(text,text,text)'::regprocedure,
    $old$select 1 from hunter_clubs.members where club_id = active_club
      ) then$old$,
    $new$select 1 from hunter_clubs.members where club_id = active_club
      ) or not scanborn_safety.club_access(hunter,active_club) then$new$),
   ('hunter_clubs.manage(text,text,text)'::regprocedure,
    $old$if active_club is null then return to_jsonb('no_club'::text); end if;$old$,
    $new$if active_club is null or not scanborn_safety.club_access(hunter,active_club) then
    return to_jsonb('no_club'::text); end if;$new$),
   ('hunter_clubs.club_state(uuid)'::regprocedure,
    $old$'kind', event.kind, 'actor', event.actor_name, 'occurredAt', event.occurred_at$old$,
    $new$'kind', event.kind, 'actor', case when event.actor_name is not null then 'A Seeker' end, 'occurredAt', event.occurred_at$new$),
   ('hunter_clubs.play_boss(text,text,integer,text)'::regprocedure,
    $old$select 1 from auth.users where id = hunter and email_confirmed_at is not null$old$,
    $new$select 1 from auth.users where id = hunter and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null and (banned_until is null or banned_until<=now())$new$),
   ('hunter_clubs.play_boss(text,text,integer,text)'::regprocedure,
    $old$if action <> 'read' then
    -- Use the same account lock as club membership changes.$old$,
    $new$perform pg_advisory_xact_lock_shared(271910,1);
  perform pg_advisory_xact_lock_shared(271912,1);
  if action <> 'read' then
    -- Use the same account lock as club membership changes.$new$),
   ('hunter_clubs.play_boss(text,text,integer,text)'::regprocedure,
    $old$if club is null then return null; end if;$old$,
    $new$if club is null or not scanborn_safety.club_access(hunter,club) then return null; end if;$new$),
   ('hunter_clubs.invite_reward(text,text)'::regprocedure,
    $old$select 1 from auth.users where id = hunter and email_confirmed_at is not null$old$,
    $new$select 1 from auth.users where id = hunter and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null and (banned_until is null or banned_until<=now())$new$),
   ('hunter_clubs.invite_reward(text,text)'::regprocedure,
    $old$perform pg_advisory_xact_lock(hashtextextended(hunter::text, 20261211));$old$,
    $new$perform pg_advisory_xact_lock_shared(271910,1);
  perform pg_advisory_xact_lock_shared(271912,1);
  perform pg_advisory_xact_lock(hashtextextended(hunter::text, 20261211));$new$),
   ('hunter_clubs.invite_reward(text,text)'::regprocedure,
    $old$select 1 from hunter_clubs.clubs where invite_code = value$old$,
    $new$select 1 from hunter_clubs.clubs c where c.invite_code = value
      and scanborn_safety.club_access(hunter,c.id)
      and (not scanborn_family.enforced() or exists(select 1 from hunter_clubs.members m where m.club_id=c.id))$new$),
   ('scanborn_gifting.send_gift(text,jsonb,text,uuid)'::regprocedure,
    $old$-- Serialize duplicate sends before randomizing: retries return the same draw.$old$,
    $new$-- Policy and block changes must commit before any subsequent new send.
  perform pg_advisory_xact_lock_shared(271910,1);
  perform pg_advisory_xact_lock_shared(271912,1);
  -- Serialize duplicate sends before randomizing: retries return the same draw.$new$),
   ('scanborn_gifting.send_gift(text,jsonb,text,uuid)'::regprocedure,
    $old$select id into recipient from auth.users where lower(auth.users.email) = recipient_email$old$,
    $new$-- A prior successful request still returns its existing receipt above.
  -- Do not issue new gifts during the all-ages review. Existing gifts can
  -- still be read/claimed, and the existing revision guard is untouched.
  if scanborn_family.enforced() then
    raise exception 'New developer gifts are paused during family safety review. Existing gifts can still be claimed.' using errcode='P0001';
  end if;
  select id into recipient from auth.users where lower(auth.users.email) = recipient_email$new$),
   ('scanborn_gifting.send_gift(text,jsonb,text,uuid)'::regprocedure,
    $old$if recipient is null then raise exception 'Verified recipient not found' using errcode = '22023'; end if;$old$,
    $new$if recipient is null or scanborn_safety.pair_blocked(sender,recipient) then
    raise exception 'Verified recipient not found' using errcode = '22023'; end if;$new$),
   ('scanborn_gifting.pending_gifts()'::regprocedure,
    $old$'message',message,$old$,
    $new$'message',scanborn_safety.gift_note(sender_id,recipient_id,message),$new$),
   ('scanborn_gifting.gift_history(timestamptz,uuid,integer)'::regprocedure,
    $old$'message',p.message,$old$,
    $new$'message',scanborn_safety.gift_note(p.sender_id,p.recipient_id,p.message),$new$)
  ) as edits(f,s,d) where f=fn loop
   if (length(body)-length(replace(body,src,'')))<>length(src) then
     raise exception 'Club/gift function contract changed: %',fn;
   end if;
   body:=replace(body,src,dst);
  end loop;
  execute body;
 end loop;
end $migration$;
commit;
