-- Club tournaments are private to the club. They have no inventory, XP,
-- currency, save or competitive rating writes. A single server clock and a
-- club lock also let the next visitor catch up after a quiet week.
begin;

create function hunter_clubs.cup_now()
returns timestamptz language sql volatile set search_path='' as $$
  select clock_timestamp()
$$;

-- The profile key, unlike the account ID, expires on leaving the club. Never
-- persist nicknames or return the account ID. A returning member cannot take
-- a second seat, keep their old access, or move their entry to another club.
create table hunter_clubs.cups (
  club_id uuid references hunter_clubs.clubs(id) on delete cascade,
  week date check (extract(isodow from week)=1),
  round_no integer not null default 0 check (round_no between 0 and 5),
  rounds integer not null default 0 check (rounds between 0 and 5),
  finished boolean not null default false,
  champion uuid,
  primary key (club_id,week)
);
create index cup_pending on hunter_clubs.cups(club_id,week) where not finished;

create table hunter_clubs.cup_entries (
  club_id uuid,
  week date,
  hunter_id uuid not null references auth.users(id) on delete cascade,
  profile uuid,
  squad jsonb,
  seed integer check (seed between 1 and 30),
  primary key (club_id,week,profile),
  foreign key (club_id,week) references hunter_clubs.cups on delete cascade,
  unique (hunter_id,week)
);
create index cup_current_squads on hunter_clubs.cup_entries(club_id,week) where squad is not null;

create table hunter_clubs.cup_matches (
  club_id uuid,
  week date,
  round_no integer check (round_no between 1 and 5),
  slot integer check (slot between 1 and 16),
  a uuid, b uuid,
  winner uuid,
  reason text,
  primary key (club_id,week,round_no,slot),
  foreign key (club_id,week) references hunter_clubs.cups on delete cascade
);

-- Profiles and scores are sufficient for history. The private combat state
-- exists only while the owner has a live turn to take.
create table hunter_clubs.cup_legs (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  week date not null,
  round_no integer not null check (round_no between 0 and 5),
  profile uuid not null,
  opponent uuid not null check (profile<>opponent),
  game jsonb,
  result text check (result in ('Victory','Draw','Defeat')),
  turns integer,
  margin numeric,
  conceded boolean not null default false,
  finished_at timestamptz,
  foreign key (club_id,week,profile) references hunter_clubs.cup_entries on delete cascade,
  check ((result is null)=(game is not null))
);
create unique index cup_one_leg on hunter_clubs.cup_legs(club_id,week,round_no,profile)
  where round_no>0;
create unique index cup_one_friendly on hunter_clubs.cup_legs(profile)
  where round_no=0 and game is not null;
create index cup_active on hunter_clubs.cup_legs(club_id,week,profile) where game is not null;
create index cup_recent on hunter_clubs.cup_legs(profile,finished_at desc);
create index cup_titles on hunter_clubs.cups(club_id,week desc) where champion is not null;
alter table hunter_clubs.cups enable row level security;
alter table hunter_clubs.cup_entries enable row level security;
alter table hunter_clubs.cup_matches enable row level security;
alter table hunter_clubs.cup_legs enable row level security;
revoke all on hunter_clubs.cups,hunter_clubs.cup_entries,hunter_clubs.cup_matches,
  hunter_clubs.cup_legs from public,anon,authenticated,service_role;

create function hunter_clubs.cup_format(w date)
returns text language sql immutable strict set search_path='' as $$
  select (array['open','underdog','elemental','allstar'])[1+((w-date '2026-12-28')/7)%4]
$$;

create function hunter_clubs.cup_visible(u uuid,c uuid)
returns table(id uuid,nickname text) language sql stable set search_path='' as $$
  select p.id,case when hunter_clubs.hub_label_ok(m.display_name,'player')
             then m.display_name else 'Seeker' end
  from hunter_clubs.members m join hunter_clubs.hub_profiles p using(hunter_id)
  where m.club_id=c and (m.hunter_id=u or (
    not exists(select 1 from hunter_clubs.hub_mutes x
      where (x.listener=u and x.speaker=m.hunter_id) or (x.listener=m.hunter_id and x.speaker=u))
    and hunter_clubs.hub_allowed(m.hunter_id,c,true)))
$$;

-- Called only after locking the club. Each round has its own fixed UTC
-- window. Reading a future round cannot erase an opponent's chance to play.
create function hunter_clubs.cup_advance(c uuid,w date,t timestamptz)
returns void language plpgsql set search_path='' set timezone='UTC' as $$
declare
  cup hunter_clubs.cups%rowtype;
  pair hunter_clubs.cup_matches%rowtype;
  eligible uuid[];
  positions integer[]:=array[1,2];
  n integer;
  d integer;
  pick uuid;
  why text;
  expired boolean;
begin
  if t<(w+2)::timestamptz then return; end if;
  select * into cup from hunter_clubs.cups where club_id=c and week=w;
  if not found or cup.finished then return; end if;
  -- Normal turns and spectator reads need no reseeding or roster-wide
  -- eligibility checks unless there is a match ready to settle.
  if cup.round_no>0 and t<(w+2+cup.round_no)::timestamptz and not exists(
    select from hunter_clubs.cup_matches m
    join hunter_clubs.cup_legs la on la.club_id=c and la.week=w and la.round_no=cup.round_no
      and la.profile=m.a and la.result is not null
    join hunter_clubs.cup_legs lb on lb.club_id=c and lb.week=w and lb.round_no=cup.round_no
      and lb.profile=m.b and lb.result is not null
    where m.club_id=c and m.week=w and m.round_no=cup.round_no and m.winner is null
  ) then return; end if;

  select coalesce(array_agg(e.profile order by random()),'{}') into eligible
    from hunter_clubs.cup_entries e join hunter_clubs.hub_profiles p on p.id=e.profile
    join hunter_clubs.members m on m.hunter_id=p.hunter_id and m.club_id=e.club_id
    where e.club_id=c and e.week=w and hunter_clubs.hub_allowed(m.hunter_id,c,true);
  if cup.round_no=0 then
    n:=cardinality(eligible);
    if n<2 then
      update hunter_clubs.cups set finished=true where club_id=c and week=w;
      return;
    end if;
    -- The random draw doubles as the final tie-break. Fold each bracket
    -- into its mirror to distribute byes across different halves.
    update hunter_clubs.cup_entries set seed=array_position(eligible,profile)
      where club_id=c and week=w;
    while cardinality(positions)<n loop
      d:=2*cardinality(positions)+1;
      select array_agg(x order by ord,side) into positions
        from unnest(positions) with ordinality p(i,ord)
        cross join lateral (values (i,1),(d-i,2)) z(x,side);
    end loop;
    cup.rounds:=case cardinality(positions) when 2 then 1 when 4 then 2
      when 8 then 3 when 16 then 4 else 5 end;
    cup.round_no:=1;
    insert into hunter_clubs.cup_matches(club_id,week,round_no,slot,a,b)
      select c,w,1,i,eligible[positions[2*i-1]],eligible[positions[2*i]]
      from generate_series(1,cardinality(positions)/2) i;
  end if;

  loop
    expired:=t>=(w+2+cup.round_no)::timestamptz;
    for pair in
      select m.* from hunter_clubs.cup_matches m
      where m.club_id=c and m.week=w and m.round_no=cup.round_no and m.winner is null
        and (expired or m.b is null or 2=(
          select count(*) from hunter_clubs.cup_legs l
          where l.club_id=c and l.week=w and l.round_no=m.round_no
            and l.profile in (m.a,m.b) and l.result is not null))
    loop
      -- A real, completed leg beats inactivity. A concession never earns
      -- a win. With no result, prefer an active player from a prior round.
      select p.id, case when pair.b is null then 'bye'
        when l.result is not null and not l.conceded then 'played' else 'idle' end
      into pick,why
      from unnest(array[pair.a,pair.b]) p(id)
      left join hunter_clubs.cup_entries e on e.club_id=c and e.week=w and e.profile=p.id
      left join hunter_clubs.cup_legs l on l.club_id=c and l.week=w and l.profile=p.id
        and l.round_no=cup.round_no
      where p.id is not null
      order by (p.id=any(eligible)) desc,
        case when l.conceded then -1 when l.result='Victory' then 3
             when l.result='Draw' then 2 when l.result='Defeat' then 1 else 0 end desc,
        case when not l.conceded then l.margin end desc nulls last,
        case when not l.conceded then l.turns end asc nulls last,
        (l.result is null and exists(select from hunter_clubs.cup_legs prior
          where prior.club_id=c and prior.week=w and prior.profile=p.id
             and prior.round_no>0 and prior.result is not null and not prior.conceded)) desc,
        e.seed,p.id limit 1;
      update hunter_clubs.cup_matches set winner=pick,reason=why
        where club_id=c and week=w and round_no=cup.round_no and slot=pair.slot;
    end loop;

    if expired then
      delete from hunter_clubs.cup_legs where club_id=c and week=w
        and round_no=cup.round_no and game is not null;
    end if;
    if cup.round_no=cup.rounds then
      select winner into pick from hunter_clubs.cup_matches
        where club_id=c and week=w and round_no=cup.round_no and slot=1;
      if pick is not null then
        cup.finished:=true;
        -- Seeding may carry a bracket past two forfeits. It must never
        -- award a title to someone who conceded the final itself.
        if pick=any(eligible) and not exists(select from hunter_clubs.cup_legs
            where club_id=c and week=w and profile=pick and round_no=cup.round_no
              and conceded) and exists(select from hunter_clubs.cup_legs
            where club_id=c and week=w and profile=pick and round_no>0
              and result is not null and not conceded) then
          cup.champion:=pick;
        end if;
      end if;
      exit;
    end if;
    exit when not expired;
    insert into hunter_clubs.cup_matches(club_id,week,round_no,slot,a,b)
      select c,w,cup.round_no+1,(a.slot+1)/2,a.winner,b.winner
      from hunter_clubs.cup_matches a join hunter_clubs.cup_matches b
        on b.club_id=c and b.week=w and b.round_no=cup.round_no and b.slot=a.slot+1
      where a.club_id=c and a.week=w and a.round_no=cup.round_no and a.slot%2=1;
    cup.round_no:=cup.round_no+1;
  end loop;
  update hunter_clubs.cups set round_no=cup.round_no,rounds=cup.rounds,
    finished=cup.finished,champion=cup.champion where club_id=c and week=w
      and (round_no,rounds,finished) is distinct from (cup.round_no,cup.rounds,cup.finished);
end $$;

-- Retain the current champion's title until the next real title win.
-- The existing board still works unchanged when the title is absent.
alter function hunter_clubs.hub_state(uuid,uuid) rename to hub_progress_state;
create function hunter_clubs.hub_state(u uuid,c uuid)
returns jsonb language sql stable set search_path='' as $$
  with title as (
    select champion from hunter_clubs.cups
    where club_id=c and champion is not null order by week desc limit 1
  )
  select hunter_clubs.hub_progress_state(u,c) || coalesce((
    select jsonb_build_object('championId',champion) from title
    where hunter_clubs.hub_allowed(u,c,true)
      and exists(select from hunter_clubs.cup_visible(u,c) where id=champion)
  ),'{}')
$$;

create function hunter_clubs.cup_board(c uuid,w date,me uuid,names jsonb)
returns jsonb language sql stable set search_path='' as $$
  with title as (
    select champion from hunter_clubs.cups
    where club_id=c and champion is not null order by week desc limit 1
  ), wins as (
    select winner,count(*) as total,count(*) filter(where week=w) as weekly
    from hunter_clubs.cup_matches where club_id=c and reason='played' group by winner
  ), career as materialized (
    select k.profile,names->>k.profile::text as nickname,k.profile=me as you,
      coalesce(k.profile=(select champion from title),false) as champion,
      coalesce(v.weekly,0) as weekly,coalesce(v.total,0) as total,
      (select count(*) from hunter_clubs.cups s where s.club_id=c and s.champion=k.profile) as titles
    from (select distinct profile from hunter_clubs.cup_entries
           where club_id=c and names ? profile::text) k left join wins v on v.winner=k.profile
  ), weekly as (
    select r.*,hunter_clubs.cup_public(e.squad) as team,e.seed,
      exists(select from hunter_clubs.cup_matches m where m.club_id=c and m.week=w
        and e.profile in (m.a,m.b) and m.winner<>e.profile) as eliminated,
      (select count(*) from hunter_clubs.cup_legs l where l.club_id=c and l.week=w
         and l.profile=e.profile and l.round_no>0 and l.result='Victory') as victories,
      coalesce((select s.champion=e.profile from hunter_clubs.cups s
                where s.club_id=c and s.week=w),false) as won
    from hunter_clubs.cup_entries e join career r using(profile)
    where e.club_id=c and e.week=w
  ), bracket as (
    select m.round_no,m.slot,m.b is null as bye,m.reason,m.winner is not null as done,
      case when m.reason='played' and names ? m.a::text and names ? m.b::text
                and la.result=lb.result then
        case when la.conceded or lb.conceded then 'concession'
             when la.margin<>lb.margin then 'margin'
             when la.turns<>lb.turns then 'turns' else 'seed' end
        end as decider,
      case when names ? m.a::text then m.a end as a,
      case when names ? m.b::text then m.b end as b,
      case when names ? m.winner::text then m.winner end as winner,
      case when names ? m.a::text then la.result end as a_result,
      case when names ? m.b::text then lb.result end as b_result
    from hunter_clubs.cup_matches m
    left join hunter_clubs.cup_legs la on la.club_id=c and la.week=w
      and la.round_no=m.round_no and la.profile=m.a
    left join hunter_clubs.cup_legs lb on lb.club_id=c and lb.week=w
      and lb.round_no=m.round_no and lb.profile=m.b
    where m.club_id=c and m.week=w
  ), recent as (
    select * from hunter_clubs.cup_legs where profile=me and club_id=c
      and result is not null and names ? opponent::text
    order by finished_at desc,id desc limit 20
  )
  select jsonb_build_object(
    'players',coalesce((select jsonb_agg(jsonb_build_object('id',profile,'name',nickname,'you',you,
      'team',team,'wins',weekly,'champion',champion,'eliminated',eliminated)
      order by weekly desc,won desc,victories desc,seed,nickname,profile) from weekly),'[]'),
    'allTime',coalesce((select jsonb_agg(jsonb_build_object('id',profile,'name',nickname,'you',you,
      'wins',total,'titles',titles,'champion',champion)
      order by titles desc,total desc,nickname,profile) from career),'[]'),
    'bracket',coalesce((select jsonb_agg(jsonb_build_object('round',round_no,'slot',slot,
      'a',a,'b',b,'winner',winner,'bye',bye,'done',done,'reason',reason,'decider',decider,'aResult',a_result,'bResult',b_result)
      order by round_no,slot) from bracket),'[]'),
    'trophies',coalesce((select jsonb_agg(jsonb_build_object('week',week,'format',hunter_clubs.cup_format(week),
      'id',champion,'name',names->>champion::text,'you',champion=me) order by week desc)
      from hunter_clubs.cups where club_id=c and names ? champion::text),'[]'),
    'history',coalesce((select jsonb_agg(jsonb_build_object('week',week,'round',round_no,
      'opponent',names->>opponent::text,'result',result,'turns',turns)
      order by finished_at desc,id desc) from recent),'[]'))
$$;

create function hunter_clubs.cup(p_expected uuid,p_club uuid,p_action text,p_arg jsonb)
returns jsonb language plpgsql security definer set search_path='' set timezone='UTC' set datestyle='ISO, YMD' as $$
declare
  u uuid:=auth.uid();
  me uuid;
  t timestamptz;
  w date;
  old_week date;
  cup hunter_clubs.cups%rowtype;
  entry hunter_clubs.cup_entries%rowtype;
  leg hunter_clubs.cup_legs%rowtype;
  fmt text;
  names jsonb;
  other uuid;
  other_team jsonb;
  r integer;
  game_state jsonb;
  dto jsonb;
  applied boolean:=false;
  locked boolean:=false;
  signup boolean;
  expected_fields text[];
begin
  if u is null or u is distinct from p_expected or p_club is null then
    raise exception 'Club access required.' using errcode='42501';
  end if;
  expected_fields:=case
    when p_action in ('read','roster') then '{}'::text[]
    when p_action='enter' then array['week','ids']
    when p_action='challenge' then array['week','opponent','ranked','round']
    when p_action='move' then array['week','id','seq','move'] end;
  if expected_fields is null or jsonb_typeof(p_arg) is distinct from 'object'
     or octet_length(p_arg::text)>8192 or not (p_arg ?& expected_fields)
     or p_arg-expected_fields<>'{}' or (
       cardinality(expected_fields)>0 and
       coalesce(p_arg->>'week','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
     or (p_action='enter' and jsonb_typeof(p_arg->'ids')<>'array')
     or (p_action='challenge' and (
       jsonb_typeof(p_arg->'ranked')<>'boolean' or jsonb_typeof(p_arg->'round')<>'number'
       or (p_arg->>'round') !~ '^[0-5]$'
       or ((p_arg->>'ranked')='true')=((p_arg->>'round')='0')))
     or (p_action='move' and (
       jsonb_typeof(p_arg->'seq')<>'number' or (p_arg->>'seq') !~ '^[0-9]{1,6}$'
       or jsonb_typeof(p_arg->'move')<>'string' or length(p_arg->>'move') not between 1 and 128)) then
    raise exception 'Invalid cup action.' using errcode='22023';
  end if;
  begin
    if cardinality(expected_fields)>0 then perform (p_arg->>'week')::date; end if;
    if p_action='challenge' then
      other:=coalesce(p_arg->>'opponent','')::uuid;
      r:=(p_arg->>'round')::integer;
    elsif p_action='move' then perform coalesce(p_arg->>'id','')::uuid; end if;
  exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
    raise exception 'Invalid cup request.' using errcode='22023';
  end;

  -- Same policy and account lock order as HQ and weekend raids. Every
  -- action, including resume, must see a current, eligible membership.
  perform pg_advisory_xact_lock_shared(271910,1);
  perform pg_advisory_xact_lock_shared(271912,1);
  perform pg_advisory_xact_lock(hashtextextended(u::text,20261210));
  select p.id into me from hunter_clubs.members m join hunter_clubs.hub_profiles p using(hunter_id)
    where m.hunter_id=u and m.club_id=p_club for key share of p;
  if me is null then raise exception 'Club access required.' using errcode='42501'; end if;
  perform id from hunter_clubs.clubs where id=p_club for no key update;
  if not found or hunter_clubs.hub_allowed(u,p_club,true) is not true then
    raise exception 'Club access required.' using errcode='42501';
  end if;
  t:=hunter_clubs.cup_now();
  w:=greatest(date '2026-12-28',date_trunc('week',t)::date);
  fmt:=hunter_clubs.cup_format(w);
  signup:=t<(w+2)::timestamptz;
  select jsonb_object_agg(id::text,nickname) into names from hunter_clubs.cup_visible(u,p_club);

  -- No cron or player-submitted clock. Registration creates a cup and
  -- each later request settles every due round exactly once under lock.
  for old_week in select week from hunter_clubs.cups
      where club_id=p_club and week<=w and not finished order by week loop
    perform hunter_clubs.cup_advance(p_club,old_week,t);
  end loop;
  update hunter_clubs.cup_entries set squad=null
    where club_id=p_club and week<w and squad is not null;
  delete from hunter_clubs.cup_legs where club_id=p_club and week<w and game is not null;
  select * into entry from hunter_clubs.cup_entries where hunter_id=u and week=w;
  locked:=found and entry.profile<>me;
  if p_action='enter' and signup and p_arg->>'week'=w::text and entry.profile is null then
    if (select count(*) from hunter_clubs.cup_entries where club_id=p_club and week=w)>=30 then
      raise exception 'Tournament full.' using errcode='22023';
    end if;
    insert into hunter_clubs.cups(club_id,week) values(p_club,w) on conflict do nothing;
    insert into hunter_clubs.cup_entries(club_id,week,hunter_id,profile,squad)
      values(p_club,w,u,me,hunter_clubs.cup_team(u,fmt,p_arg->'ids'));
    applied:=true;
  end if;

  -- Pause a hidden ranked game without granting a fresh attempt or
  -- preventing unrelated friendlies. If visibility returns, first finish
  -- any friendly already in progress. Only one leg is playable at a time.
  if p_action='move' and exists(select from hunter_clubs.cup_legs
      where id=(p_arg->>'id')::uuid and profile=me and game is not null
        and not (names ? opponent::text)) then
    raise exception 'Opponent unavailable.' using errcode='42501';
  end if;
  delete from hunter_clubs.cup_legs where profile=me and round_no=0 and game is not null
    and not (names ? opponent::text);
  select * into leg from hunter_clubs.cup_legs
    where profile=me and club_id=p_club and week=w and game is not null
      and names ? opponent::text order by round_no limit 1;
  if p_action='challenge' and p_arg->>'week'=w::text then
    if entry.profile is distinct from me or other=me or not (names ? other::text) then
      raise exception 'Opponent unavailable.' using errcode='42501';
    end if;
    select squad into other_team from hunter_clubs.cup_entries
      where club_id=p_club and week=w and profile=other;
    if not found then raise exception 'Opponent unavailable.' using errcode='42501'; end if;
    if leg.id is null and (r=0 or not exists(select from hunter_clubs.cup_legs
        where club_id=p_club and week=w and round_no=r and profile=me)) then
      if r>0 and not exists(
        select from hunter_clubs.cup_matches m join hunter_clubs.cups d using(club_id,week)
        where m.club_id=p_club and m.week=w and m.round_no=r and d.round_no=r
          and m.winner is null and not d.finished
          and ((m.a=me and m.b=other) or (m.b=me and m.a=other))
      ) then
        raise exception 'Not your current opponent.' using errcode='42501';
      end if;
      insert into hunter_clubs.cup_legs(club_id,week,round_no,profile,opponent,game)
        values(p_club,w,r,me,other,hunter_clubs.cup_start(entry.squad,other_team))
        returning * into leg;
      applied:=true;
    end if;
  elsif p_action='move' and p_arg->>'week'=w::text and leg.id=(p_arg->>'id')::uuid
     and leg.game->'eventSeq'=p_arg->'seq' then
    game_state:=hunter_clubs.cup_turn(leg.game,p_arg->>'move');
    applied:=true;
    leg.game:=game_state;
    if game_state->>'phase'='done' then
      update hunter_clubs.cup_legs set game=null,result=game_state->>'result',
        turns=(game_state->>'turn')::integer,margin=hunter_clubs.cup_margin(game_state),
        conceded=coalesce((game_state->>'conceded')::boolean,false),finished_at=t
        where id=leg.id;
      if leg.round_no>0 then
        perform hunter_clubs.cup_advance(p_club,w,t);
      else
        -- Unlimited unranked challenges, bounded storage.
        delete from hunter_clubs.cup_legs where id in (
          select id from hunter_clubs.cup_legs where profile=me and round_no=0
          order by finished_at desc,id desc offset 12);
      end if;
    else
      update hunter_clubs.cup_legs set game=game_state where id=leg.id;
    end if;
  end if;
  if leg.id is not null and names ? leg.opponent::text then
    dto:=hunter_clubs.cup_view(leg.game)||jsonb_build_object(
      'id',leg.id,'opponent',names->>leg.opponent::text,'ranked',leg.round_no>0);
  end if;

  select * into cup from hunter_clubs.cups where club_id=p_club and week=w;
  return hunter_clubs.cup_board(p_club,w,me,names)||jsonb_build_object(
    'week',w,'format',fmt,'now',t,'drawAt',(w+2)::timestamptz,'endsAt',(w+7)::timestamptz,
    'roundEndsAt',case when cup.round_no>0 and not cup.finished then (w+2+cup.round_no)::timestamptz end,
    'status',case when signup then 'signup' when coalesce(cup.rounds,0)=0 then 'insufficient'
       when cup.finished then 'finished' else 'active' end,
    'round',coalesce(cup.round_no,0),'rounds',coalesce(cup.rounds,0),
    'locked',locked,'applied',applied,'match',dto,
    'roster',case when p_action='roster' then hunter_clubs.cup_roster(u,fmt) else '[]'::jsonb end);
end $$;

create function public.scanborn_club_cup(
  p_expected uuid,p_club uuid,p_action text,p_arg jsonb default '{}'
) returns jsonb language sql security invoker set search_path='' as $$
  select hunter_clubs.cup(p_expected,p_club,p_action,p_arg)
$$;
revoke all on function hunter_clubs.cup_now(),hunter_clubs.cup_format(date),
  hunter_clubs.cup_visible(uuid,uuid),hunter_clubs.cup_advance(uuid,date,timestamptz),
  hunter_clubs.hub_state(uuid,uuid),hunter_clubs.hub_progress_state(uuid,uuid),
  hunter_clubs.cup_board(uuid,date,uuid,jsonb),
  hunter_clubs.cup(uuid,uuid,text,jsonb),public.scanborn_club_cup(uuid,uuid,text,jsonb)
  from public,anon,authenticated,service_role;
grant execute on function hunter_clubs.cup(uuid,uuid,text,jsonb),
  public.scanborn_club_cup(uuid,uuid,text,jsonb) to authenticated;
commit;
