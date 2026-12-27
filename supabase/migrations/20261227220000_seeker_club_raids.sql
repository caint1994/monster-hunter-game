-- Weekend raids are separate from the weekly Abyssalord hunt, club XP and player saves.
begin;

-- Sample once, after locks, so queued turns cannot cross an event boundary.
-- Tests replace this function only in their isolated PostgreSQL database.
create function hunter_clubs.raid_now()
returns timestamptz language sql volatile set search_path='' as $$
  select clock_timestamp()
$$;
revoke all on function hunter_clubs.raid_now() from public,anon,authenticated,service_role;

create table hunter_clubs.raids (
  club_id uuid references hunter_clubs.clubs(id) on delete cascade,
  weekend date check (extract(isodow from weekend)=5),
  max_hp integer not null check (max_hp between 81667 and 1000000),
  hp integer not null check (hp between 0 and max_hp),
  rally integer not null check (rally between 0 and 6),
  ward integer not null check (ward between 0 and 6),
  revision integer not null check (revision>0),
  primary key (club_id,weekend)
);

-- One row per participating account per weekend, including after leaving
-- and rejoining. Keep totals and the next playable turn, not a log of moves.
create table hunter_clubs.raid_entries (
  weekend date,
  hunter_id uuid references auth.users(id) on delete cascade,
  club_id uuid not null,
  step integer not null check (step between 1 and 54),
  attempt integer not null check (attempt between 1 and 10),
  turn integer not null check (turn between 1 and 6),
  health integer not null check (health between 0 and 100),
  charge integer not null check (charge between 0 and 2),
  damage integer not null check (damage between 0 and 1000000),
  support integer not null check (support between 0 and step),
  last_move text not null check (last_move in ('aqua','earth','frost','surge','rally','ward')),
  revision integer not null,
  primary key (weekend,hunter_id),
  foreign key (club_id,weekend) references hunter_clubs.raids(club_id,weekend) on delete cascade
);
create index raid_standings on hunter_clubs.raid_entries(club_id,weekend,revision desc);
create index raid_personal_history on hunter_clubs.raid_entries(hunter_id,club_id,weekend desc);
alter table hunter_clubs.raids enable row level security;
alter table hunter_clubs.raid_entries enable row level security;
revoke all on hunter_clubs.raids, hunter_clubs.raid_entries from public,anon,authenticated,service_role;

create function hunter_clubs.raid_phase(hp integer, max_hp integer)
returns integer language sql immutable strict set search_path='' as $$
  select case when hp*3>max_hp*2 then 1 when hp*3>max_hp then 2 else 3 end
$$;
revoke all on function hunter_clubs.raid_phase(integer,integer) from public,anon,authenticated,service_role;

create function hunter_clubs.raid(
  p_expected uuid, p_club uuid, p_action text, p_event text, p_step integer, p_move text
) returns jsonb language plpgsql security definer set search_path='' set timezone='UTC' as $$
declare
  u uuid:=auth.uid();
  me hunter_clubs.raid_entries%rowtype;
  boss hunter_clubs.raids%rowtype;
  elements constant text[]:=array['aqua','earth','frost'];
  now_at timestamptz;
  today date;
  friday date;
  starts timestamptz;
  live boolean;
  locked boolean;
  applied boolean:=false;
  phase integer;
  hit integer:=0;
  taken integer:=0;
  participants integer;
  standings jsonb;
  history jsonb;
begin
  if u is null or u is distinct from p_expected or p_club is null then
    raise exception 'Club access required.' using errcode='42501';
  end if;
  if p_action is null or p_action not in ('read','move')
    or (p_action='read' and (p_event is not null or p_step is not null or p_move is not null))
    or (p_action='move' and (
      p_event is null or p_event !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      or p_step is null or p_step not between 0 and 54
      or p_move is null or p_move not in ('aqua','earth','frost','surge','rally','ward'))) then
    raise exception 'Invalid raid action.' using errcode='22023';
  end if;
  if p_action='move' then
    begin
      perform p_event::date;
    exception when invalid_datetime_format or datetime_field_overflow then
      raise exception 'Invalid raid date.' using errcode='22023';
    end;
  end if;

  -- Same policy and account lock order as Club HQ. A club row exists
  -- before its first raid, so simultaneous opening moves also serialize.
  -- Spectators can read together without ever starting or scaling a raid.
  perform pg_advisory_xact_lock_shared(271910,1);
  perform pg_advisory_xact_lock_shared(271912,1);
  perform pg_advisory_xact_lock(hashtextextended(u::text,20261210));
  perform p.id from hunter_clubs.members m join hunter_clubs.hub_profiles p using(hunter_id)
    where m.hunter_id=u and m.club_id=p_club for key share of p;
  if not found then raise exception 'Club access required.' using errcode='42501'; end if;
  if p_action='move' then
    perform id from hunter_clubs.clubs where id=p_club for no key update;
  else
    perform id from hunter_clubs.clubs where id=p_club for share;
  end if;
  if not found or hunter_clubs.hub_allowed(u,p_club,true) is not true then
    raise exception 'Club access required.' using errcode='42501';
  end if;

  now_at:=hunter_clubs.raid_now();
  today:=(now_at at time zone 'UTC')::date;
  friday:=today-((extract(isodow from today)::integer+2)%7);
  starts:=friday::timestamp at time zone 'UTC';
  live:=today<friday+3;
  select * into boss from hunter_clubs.raids where club_id=p_club and weekend=friday;
  if not found then
    -- Ceiling division. Club size affects difficulty only on the first accepted move.
    select 50000+(950000*least(count(*)::integer,30)+29)/30 into boss.max_hp
      from hunter_clubs.members where club_id=p_club;
    boss.hp:=boss.max_hp;
    boss.rally:=0;
    boss.ward:=0;
    boss.revision:=0;
  end if;
  select * into me from hunter_clubs.raid_entries where hunter_id=u and weekend=friday;
  locked:=found and me.club_id<>p_club;
  if me.club_id is distinct from p_club then
    me.step:=0;
    me.attempt:=1;
    me.turn:=1;
    me.health:=100;
    me.charge:=0;
    me.damage:=0;
    me.support:=0;
  end if;

  -- Compare the player's step, never the global revision. A teammate's
  -- simultaneous attack should change the target, not cancel this turn.
  if p_action='move' and live and not locked and boss.hp>0
    and p_event=to_char(friday,'YYYY-MM-DD') and p_step=me.step and me.attempt<=9
    and (p_move<>'surge' or me.charge=2)
    and (p_move<>'rally' or boss.rally<6)
    and (p_move<>'ward' or boss.ward<6) then
    applied:=true;
    phase:=hunter_clubs.raid_phase(boss.hp,boss.max_hp);
    if p_move in ('rally','ward') then
      if p_move='rally' then boss.rally:=least(6,boss.rally+3);
      else boss.ward:=least(6,boss.ward+3); end if;
      me.support:=me.support+1;
    else
      hit:=case when p_move='surge' then 6500 when p_move=elements[phase] then 3800 else 2200 end;
      if boss.rally>0 then
        hit:=hit+1500;
        boss.rally:=boss.rally-1;
      end if;
      hit:=least(boss.hp,hit);
      boss.hp:=boss.hp-hit;
      me.damage:=me.damage+hit;
      if boss.hp>0 then
        if boss.ward>0 then
          boss.ward:=boss.ward-1;
        else
          -- Both sides resolve against the pre-hit phase.
          taken:=least(me.health,(12+phase*4)*case when me.turn%3=0 then 2 else 1 end);
          me.health:=me.health-taken;
        end if;
      end if;
    end if;
    me.step:=me.step+1;
    me.charge:=case when p_move='surge' then 0 else least(2,me.charge+1) end;
    if me.turn=6 or me.health=0 then
      me.attempt:=me.attempt+1;
      me.turn:=1;
      me.health:=case when me.attempt<=9 then 100 else 0 end;
      me.charge:=0;
    else
      me.turn:=me.turn+1;
    end if;

    -- One atomic update, with a monotonic move order even for tied clocks.
    boss.revision:=boss.revision+1;
    insert into hunter_clubs.raids(club_id,weekend,max_hp,hp,rally,ward,revision)
      values(p_club,friday,boss.max_hp,boss.hp,boss.rally,boss.ward,boss.revision)
      on conflict (club_id,weekend) do update set hp=excluded.hp, rally=excluded.rally,
        ward=excluded.ward, revision=excluded.revision;
    insert into hunter_clubs.raid_entries(weekend,hunter_id,club_id,step,attempt,turn,health,
        charge,damage,support,last_move,revision)
      values(friday,u,p_club,me.step,me.attempt,me.turn,me.health,me.charge,
        me.damage,me.support,p_move,boss.revision)
      on conflict (weekend,hunter_id) do update set step=excluded.step, attempt=excluded.attempt,
        turn=excluded.turn, health=excluded.health, charge=excluded.charge, damage=excluded.damage,
        support=excluded.support, last_move=excluded.last_move, revision=excluded.revision;
  end if;

  -- Departures and mutes do not erase shared work. Only eligible current
  -- members with a safe profile may appear in a named contribution row.
  select count(*) into participants from hunter_clubs.raid_entries
    where club_id=p_club and weekend=friday;
  with visible as (
    select p.id,m.display_name,e.hunter_id=u as you,e.damage,e.support,e.step,e.last_move,e.revision
    from hunter_clubs.raid_entries e
    join hunter_clubs.members m using(club_id,hunter_id)
    join hunter_clubs.hub_profiles p using(hunter_id)
    where e.club_id=p_club and e.weekend=friday and (
      e.hunter_id=u or (
        not exists(select 1 from hunter_clubs.hub_mutes x
          where (x.listener=u and x.speaker=e.hunter_id) or (x.listener=e.hunter_id and x.speaker=u))
        and hunter_clubs.hub_allowed(e.hunter_id,p_club,true)))
    -- Bound even legacy rosters that predate the admission cap.
    order by you desc,e.revision desc limit 30
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',v.id,'name',case when hunter_clubs.hub_label_ok(v.display_name,'player')
       then v.display_name else 'Seeker' end,
    'you',v.you,'damage',v.damage,'support',v.support,'step',v.step,
    'lastMove',v.last_move) order by v.revision desc),'[]'::jsonb)
    into standings from visible v;

  select coalesce(jsonb_agg(jsonb_build_object(
    'event',to_char(h.weekend,'YYYY-MM-DD'),'won',h.hp=0,
    'damage',h.damage,'support',h.support,'step',h.step) order by h.weekend desc),'[]'::jsonb)
    into history from (
      select e.weekend,r.hp,e.damage,e.support,e.step from hunter_clubs.raid_entries e
      join hunter_clubs.raids r using(club_id,weekend)
      where e.hunter_id=u and e.club_id=p_club and e.weekend<friday
      order by e.weekend desc limit 6
    ) h;

  phase:=hunter_clubs.raid_phase(boss.hp,boss.max_hp);
  return jsonb_build_object(
    'event',to_char(friday,'YYYY-MM-DD'),'startsAt',starts,'endsAt',starts+interval '72 hours',
    'nextAt',starts+interval '168 hours','now',now_at,'open',live,'locked',locked,
    'maxHp',boss.max_hp,'hp',boss.hp,'phase',phase,'weak',elements[phase],
    'rally',boss.rally,'ward',boss.ward,'participants',participants,
    'applied',applied,'hit',hit,'taken',taken,
    'me',jsonb_build_object('step',me.step,'attempt',me.attempt,'turn',me.turn,
      'health',me.health,'charge',me.charge,'damage',me.damage,'support',me.support),
    'members',standings,'history',history);
end $$;

create function public.scanborn_club_raid(
  p_expected uuid, p_club uuid, p_action text, p_event text default null,
  p_step integer default null, p_move text default null
) returns jsonb language sql security invoker set search_path='' as $$
  select hunter_clubs.raid(p_expected,p_club,p_action,p_event,p_step,p_move)
$$;
revoke all on function hunter_clubs.raid(uuid,uuid,text,text,integer,text),
  public.scanborn_club_raid(uuid,uuid,text,text,integer,text)
  from public,anon,authenticated,service_role;
grant execute on function hunter_clubs.raid(uuid,uuid,text,text,integer,text),
  public.scanborn_club_raid(uuid,uuid,text,text,integer,text) to authenticated;
commit;
