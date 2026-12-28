-- Seeker Clubs 2.0 · Club Championships
-- One side per club each week. The only persistent awards are club honours.
-- No Arena rooms, ratings, inventory, saves, rewards or progression writes.
begin;

create table hunter_clubs.war_calendar (
  singleton boolean primary key check(singleton),
  phase date
);
insert into hunter_clubs.war_calendar values (true,null);

-- Retain only aggregate results and the season's random final tie-breaker.
create table hunter_clubs.war_seasons (
  season integer check(season>0),
  club_id uuid references hunter_clubs.clubs(id) on delete cascade,
  seed uuid not null default gen_random_uuid(),
  division integer not null check(division between 1 and 5),
  points integer not null default 0,
  wins integer not null default 0,
  draws integer not null default 0,
  losses integer not null default 0,
  played integer not null default 0,
  average_sum numeric not null default 0,
  champion boolean not null default false,
  next_division integer check(next_division between 1 and 5),
  primary key (season,club_id)
);
create index war_previous on hunter_clubs.war_seasons(club_id,season desc);
create unique index war_titles on hunter_clubs.war_seasons(season) where champion;
create index war_pending_seasons on hunter_clubs.war_seasons(season) where next_division is null;
create index war_order on hunter_clubs.war_seasons(season,points desc,wins desc,average_sum desc,seed,club_id);

create table hunter_clubs.war_weeks (
  week date check(extract(isodow from week)=1),
  club_id uuid,
  season integer generated always as (1+(week-date '2026-12-28')/28) stored,
  rival uuid references hunter_clubs.clubs(id) on delete set null check(rival<>club_id),
  entrants integer not null default 0 check(entrants between 0 and 30),
  stars integer not null default 0 check(stars between 0 and 1350),
  result text check(result in ('Victory','Defeat','Draw','Idle','Bye','Inactive')),
  primary key (week,club_id),
  foreign key (season,club_id) references hunter_clubs.war_seasons on delete cascade
);
create index war_history on hunter_clubs.war_weeks(club_id,week desc);
create index war_rival on hunter_clubs.war_weeks(rival);
create index war_weekly_season on hunter_clubs.war_weeks(season,club_id);
create index war_pending_weeks on hunter_clubs.war_weeks(week) where result is null;

-- Weekly, random, non-profile target IDs. Membership changes invalidate
-- access but leave the once-per-account lock intact until the new week.
create table hunter_clubs.war_entries (
  id uuid primary key default gen_random_uuid(),
  week date not null,
  club_id uuid not null,
  hunter_id uuid not null references auth.users(id) on delete cascade,
  profile uuid not null,
  squad jsonb not null,
  position integer check(position between 1 and 30),
  unique(hunter_id,week),
  foreign key (week,club_id) references hunter_clubs.war_weeks on delete cascade
);
create index war_lineup on hunter_clubs.war_entries(week,club_id);

-- A start spends the attempt. A disconnected player can continue the same
-- fight until UTC midnight. One slot can never score more than once.
create table hunter_clubs.war_attacks (
  id uuid primary key default gen_random_uuid(),
  attacker uuid not null references hunter_clubs.war_entries(id) on delete cascade,
  target uuid not null check(attacker<>target),
  day date not null,
  slot integer not null check(slot between 1 and 3),
  game jsonb,
  result text check(result in ('Victory','Draw','Defeat','Expired')),
  unique(attacker,day,slot),
  check ((result is null)=(game is not null))
);
create unique index war_one_attack on hunter_clubs.war_attacks(attacker) where game is not null;
create index war_defence on hunter_clubs.war_attacks(target);

alter table hunter_clubs.war_calendar enable row level security;
alter table hunter_clubs.war_seasons enable row level security;
alter table hunter_clubs.war_weeks enable row level security;
alter table hunter_clubs.war_entries enable row level security;
alter table hunter_clubs.war_attacks enable row level security;
revoke all on hunter_clubs.war_calendar,hunter_clubs.war_seasons,hunter_clubs.war_weeks,
  hunter_clubs.war_entries,hunter_clubs.war_attacks from public,anon,authenticated,service_role;

create function hunter_clubs.war_division(n integer)
returns text language sql immutable strict set search_path='' as $$
  select (array['Bronze','Silver','Gold','Diamond','Master'])[n]
$$;

-- A private club gets a seasonal callsign unrelated to its name, emblem,
-- membership, invite code or discoverable identity. For public listings
-- reuse the generated directory title. Never return player-written text
-- to a different club.
create function hunter_clubs.war_label(c uuid,lot uuid)
returns text language sql stable strict set search_path='' as $$
  select case when b.mode<>'private' then hunter_clubs.hub_title(c,b.emblem,b.style)
         else 'Vanguard '||upper(left(lot::text,6)) end
  from hunter_clubs.hub_boards b where b.club_id=c
$$;

create function hunter_clubs.war_can_face(u uuid,v uuid)
returns boolean language plpgsql stable set search_path='' as $$
begin
  if u=v or exists(select 1 from hunter_clubs.hub_mutes m
    where (m.listener=u and m.speaker=v) or (m.listener=v and m.speaker=u))
    then return false; end if;
  if to_regprocedure('scanborn_safety.pair_blocked(uuid,uuid)') is not null then
    if scanborn_safety.pair_blocked(u,v) is not false then return false; end if;
  end if;
  if to_regprocedure('scanborn_family.pair_allowed(uuid,uuid,text)') is not null then
    if scanborn_family.pair_allowed(u,v,'online') is not true then return false; end if;
  end if;
  return true;
end $$;

-- Settle every outstanding week before drawing the next one, including
-- after long periods without visitors. Cross-multiply to avoid rounding
-- the weekly winner. Both clubs on zero is idle, not a points draw.
create function hunter_clubs.war_settle(w date,s integer)
returns void language plpgsql set search_path='' as $$
declare old_season integer;
begin
  with closed as (
    update hunter_clubs.war_weeks a set result=case
      when a.stars+b.stars=0 then 'Idle'
      when a.stars*b.entrants>b.stars*a.entrants then 'Victory'
      when a.stars*b.entrants<b.stars*a.entrants then 'Defeat'
      else 'Draw' end
    from hunter_clubs.war_weeks b
    where a.week<w and a.result is null and b.week=a.week and b.club_id=a.rival
    returning a.season,a.club_id,a.result,a.stars,a.entrants
  )
  update hunter_clubs.war_seasons x
    set points=x.points+case y.result when 'Victory' then 3 when 'Draw' then 1 else 0 end,
        wins=x.wins+(y.result='Victory')::int,draws=x.draws+(y.result='Draw')::int,
        losses=x.losses+(y.result='Defeat')::int,played=x.played+1,
        average_sum=x.average_sum+y.stars::numeric/y.entrants
    from closed y where x.season=y.season and x.club_id=y.club_id;
  -- A sign-up period with no subsequent visits cannot award a free win.
  update hunter_clubs.war_weeks set result='Bye' where week<w and result is null;
  delete from hunter_clubs.war_entries where week<w;
  for old_season in select distinct season from hunter_clubs.war_seasons
    where season<s and next_division is null order by season
  loop
    update hunter_clubs.war_seasons set champion=true
      where season=old_season and club_id=(
        select club_id from hunter_clubs.war_seasons
        where season=old_season and points>0
        order by points desc,wins desc,average_sum desc,seed,club_id limit 1
      );
    update hunter_clubs.war_seasons set next_division=case
        when points>=6 then least(5,division+1)
        when played>0 and points<=2 then greatest(1,division-1)
        else division end
      where season=old_season;
  end loop;
end $$;

-- Eligibility may have changed since sign-up. Only current profiles count
-- at the draw. The denominator then stays fixed even if somebody leaves.
create function hunter_clubs.war_draw(w date)
returns void language plpgsql set search_path='' as $$
declare side record; chosen uuid;
begin
  with active as (
    select e.id,row_number() over(partition by e.club_id order by e.id) as pos
    from hunter_clubs.war_entries e
    join hunter_clubs.hub_profiles p on p.id=e.profile and p.hunter_id=e.hunter_id
    join hunter_clubs.members m on m.hunter_id=e.hunter_id and m.club_id=e.club_id
    where e.week=w and hunter_clubs.hub_allowed(e.hunter_id,e.club_id,true)
  )
  update hunter_clubs.war_entries e set position=a.pos from active a where a.id=e.id;
  update hunter_clubs.war_weeks x set entrants=(
    select count(*) from hunter_clubs.war_entries e
    where e.week=w and e.club_id=x.club_id and e.position is not null)
    where x.week=w;
  update hunter_clubs.war_weeks set result='Inactive' where week=w and entrants=0;

  -- Rotate an unavoidable bye to the club waiting longest since its last
  -- one. No stars or league points are awarded for sitting out.
  if (select count(*)%2 from hunter_clubs.war_weeks where week=w and entrants>0)=1 then
    update hunter_clubs.war_weeks set result='Bye' where week=w and club_id=(
      select x.club_id from hunter_clubs.war_weeks x
      where x.week=w and x.entrants>0
      order by (select max(y.week) from hunter_clubs.war_weeks y
        where y.club_id=x.club_id and y.week<w and y.result='Bye') asc nulls first,random()
      limit 1
    );
  end if;

  -- Group similar clubs into even pools before scoring possible opponents.
  -- Each pairing then considers at most 23 alternatives, even on a very
  -- busy week. Shuffle equal seeds to avoid repeating the same pool.
  for side in
    with seeded as (
      select x.club_id,x.entrants,s.division,s.points,
        row_number() over(order by x.entrants desc,s.division desc,s.points desc,random()) as pos
      from hunter_clubs.war_weeks x join hunter_clubs.war_seasons s using(season,club_id)
      where x.week=w and x.result is null
    )
    select *,array_agg(club_id) over(partition by (pos-1)/24) as pool from seeded order by pos
  loop
    continue when exists(select 1 from hunter_clubs.war_weeks
      where week=w and club_id=side.club_id and rival is not null);
    select x.club_id into chosen
      from hunter_clubs.war_weeks x join hunter_clubs.war_seasons s using(season,club_id)
      left join (
        select rival,sum(5-(w-week)/7) as penalty from hunter_clubs.war_weeks
        where club_id=side.club_id and week between w-28 and w-7 group by rival
      ) previous on previous.rival=x.club_id
      where x.week=w and x.result is null and x.rival is null and x.club_id<>side.club_id
        and x.club_id=any(side.pool)
      order by abs(x.entrants-side.entrants)*4+abs(s.division-side.division)*3+
        abs(s.points-side.points)+coalesce(previous.penalty,0)*2,
        abs(x.entrants-side.entrants),s.seed limit 1;
    if chosen is null then raise exception 'Incomplete championship pairing.'; end if;
    update hunter_clubs.war_weeks set rival=case club_id when chosen then side.club_id else chosen end
      where week=w and club_id in (chosen,side.club_id);
  end loop;
end $$;

-- The first visitor after a boundary draws or settles once for everybody.
-- Normal reads and battles take only a shared advisory lock, so unrelated
-- clubs can play in parallel. No player-supplied timestamps or cron job.
create function hunter_clubs.war_time()
returns timestamptz language plpgsql set search_path='' set timezone='UTC' as $$
declare
  t timestamptz:=hunter_clubs.cup_now();
  w date:=greatest(date '2026-12-28',date_trunc('week',t)::date);
  period date:=w+case when t::date<w+2 then 0 else 2 end;
  ordinary boolean:=exists(select 1 from hunter_clubs.war_calendar where phase=period);
begin
  if ordinary then perform pg_advisory_xact_lock_shared(281226,1);
  else perform pg_advisory_xact_lock(281226,1); end if;
  t:=hunter_clubs.cup_now();
  w:=greatest(date '2026-12-28',date_trunc('week',t)::date);
  period:=w+case when t::date<w+2 then 0 else 2 end;
  if not exists(select 1 from hunter_clubs.war_calendar where phase=period) then
    if ordinary then
      raise exception 'New championship period. Refresh.' using errcode='40001';
    end if;
    perform hunter_clubs.war_settle(w,1+(w-date '2026-12-28')/28);
    if period>w then perform hunter_clubs.war_draw(w); end if;
    update hunter_clubs.war_calendar set phase=period;
  end if;
  return t;
end $$;

-- Do not expose raw player labels or appearance across clubs. Every read
-- and move rechecks active membership, age policy, blocks and both mutes.
create function hunter_clubs.war_rivals(u uuid,w date,c uuid)
returns table(id uuid, label text)
language sql stable set search_path='' as $$
  select e.id,'Squad '||lpad(e.position::text,2,'0')
  from hunter_clubs.war_entries e
  join hunter_clubs.hub_profiles p on p.id=e.profile and p.hunter_id=e.hunter_id
  join hunter_clubs.members m on m.hunter_id=e.hunter_id and m.club_id=e.club_id
  where e.week=w and e.club_id=c and e.position is not null
    and hunter_clubs.hub_allowed(e.hunter_id,c,true) and hunter_clubs.war_can_face(u,e.hunter_id)
$$;

create function hunter_clubs.war_board(c uuid,w date,s integer)
returns jsonb language sql stable set search_path='' as $$
  with ranks as (
    select row_number() over(order by x.points desc,x.wins desc,x.average_sum desc,x.seed,x.club_id) place,
      x.club_id,x.seed,x.division,x.points,x.wins,x.draws,x.losses
    from hunter_clubs.war_seasons x where x.season=s
  ), recent as (
    select a.season,1+((a.week-date '2026-12-28')/7)%4 as round,a.week,
      hunter_clubs.war_label(b.club_id,k.seed) as name,a.result,
      a.stars,b.stars against,a.entrants,b.entrants rivals
    from hunter_clubs.war_weeks a
    left join hunter_clubs.war_weeks b on b.week=a.week and b.club_id=a.rival
    left join hunter_clubs.war_seasons k on k.season=a.season and k.club_id=b.club_id
    where a.club_id=c and a.week<w and a.result<>'Inactive' order by a.week desc limit 12
  )
  select jsonb_build_object(
    'ladder',coalesce((select jsonb_agg(jsonb_build_object('rank',place,'you',club_id=c,
        'name',hunter_clubs.war_label(club_id,seed),'division',hunter_clubs.war_division(division),
        'points',points,'wins',wins,'draws',draws,'losses',losses) order by place)
      from ranks where place<=50 or club_id=c),'[]'),
    'trophies',coalesce((select jsonb_agg(jsonb_build_object('season',season,
        'name',hunter_clubs.war_label(club_id,seed),'you',club_id=c,'division',hunter_clubs.war_division(division))
        order by season desc) from hunter_clubs.war_seasons where champion),'[]'),
    'history',coalesce((select jsonb_agg(jsonb_build_object('season',season,'weekNo',round,'opponent',coalesce(name,'—'),
        'result',result,'stars',stars,'against',coalesce(against,0),'size',entrants,'rivals',coalesce(rivals,0))
        order by week desc) from recent),'[]'))
$$;

create function hunter_clubs.war_side(c uuid,w date,s integer,home boolean)
returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('name',case
      when home and hunter_clubs.hub_label_ok(k.name,'club') then k.name
      when home then 'Your club' else hunter_clubs.war_label(k.id,a.seed) end,
    'division',hunter_clubs.war_division(coalesce(a.division,(
      select last.next_division from hunter_clubs.war_seasons last
      where last.club_id=c and last.season<s order by last.season desc limit 1),1)),
    'points',coalesce(a.points,0),'size',coalesce(b.entrants,0),'stars',coalesce(b.stars,0))
  from hunter_clubs.clubs k
    left join hunter_clubs.war_seasons a on a.club_id=k.id and a.season=s
    left join hunter_clubs.war_weeks b on b.club_id=k.id and b.week=w
  where k.id=c
$$;

create function hunter_clubs.war_members(u uuid,c uuid,w date,signup boolean)
returns jsonb language sql stable set search_path='' as $$
  with entrants as (
    select e.id,member.nickname,e.hunter_id=u as you,hunter_clubs.cup_public(e.squad) as team,
      score.stars,score.attacks,score.wins
    from hunter_clubs.war_entries e join hunter_clubs.cup_visible(u,c) member on member.id=e.profile
      cross join lateral (
        select count(*) as attacks,count(*) filter(where result='Victory') as wins,
          coalesce(sum(case result when 'Victory' then 3 when 'Draw' then 1 else 0 end),0) as stars
        from hunter_clubs.war_attacks where attacker=e.id
      ) score
    where e.week=w and e.club_id=c and (signup or e.position is not null)
  )
  select coalesce(jsonb_agg(jsonb_build_object('name',nickname,'you',you,
    'team',team,'stars',stars,'wins',wins,'attacks',attacks)
    order by stars desc,wins desc,attacks,nickname,id),'[]') from entrants
$$;

create function hunter_clubs.war(p_expected uuid,p_club uuid,p_action text,p_arg jsonb)
returns jsonb language plpgsql security definer set search_path='' set timezone='UTC' set datestyle='ISO,YMD' as $$
declare
  u uuid:=auth.uid();
  me uuid;
  t timestamptz;
  w date;
  today date;
  s integer;
  signup boolean;
  expected_fields text[];
  entrant hunter_clubs.war_entries%rowtype;
  leg hunter_clubs.war_attacks%rowtype;
  other uuid;
  foe uuid;
  rivals jsonb;
  game_state jsonb;
  dto jsonb;
  applied boolean:=false;
  locked boolean;
  used integer:=0;
  status text;
  team jsonb;
  current_size integer;
  home_side jsonb;
  away_side jsonb;
begin
  if u is null or u is distinct from p_expected or p_club is null then
    raise exception 'Club access required.' using errcode='42501';
  end if;
  expected_fields:=case
    when p_action in ('read','roster') then '{}'::text[]
    when p_action='enter' then array['week','ids']
    when p_action='attack' then array['week','day','slot','opponent']
    when p_action='move' then array['week','id','seq','move'] end;
  if expected_fields is null or jsonb_typeof(p_arg) is distinct from 'object'
    or octet_length(p_arg::text)>8192 or not (p_arg ?& expected_fields)
    or p_arg-expected_fields<>'{}' or (
      cardinality(expected_fields)>0 and
      coalesce(p_arg->>'week','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
    or (p_action='enter' and jsonb_typeof(p_arg->'ids')<>'array')
    or (p_action='attack' and (
      coalesce(p_arg->>'day','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      or jsonb_typeof(p_arg->'slot')<>'number' or (p_arg->>'slot') !~ '^[123]$'))
    or (p_action='move' and (
      jsonb_typeof(p_arg->'seq')<>'number' or (p_arg->>'seq') !~ '^[0-9]{1,6}$'
      or jsonb_typeof(p_arg->'move')<>'string' or length(p_arg->>'move') not between 1 and 128)) then
    raise exception 'Invalid championship action.' using errcode='22023';
  end if;
  begin
    if cardinality(expected_fields)>0 then perform (p_arg->>'week')::date; end if;
    if p_action='attack' then
      perform (p_arg->>'day')::date;
      other:=coalesce(p_arg->>'opponent','')::uuid;
    elsif p_action='move' then perform coalesce(p_arg->>'id','')::uuid; end if;
  exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
    raise exception 'Invalid championship request.' using errcode='22023';
  end;

  -- Match the existing family, blocking, account and club lock order.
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
  t:=hunter_clubs.war_time();
  today:=t::date;
  w:=greatest(date '2026-12-28',date_trunc('week',t)::date);
  s:=1+(w-date '2026-12-28')/28;
  signup:=today<w+2;
  select * into entrant from hunter_clubs.war_entries where week=w and hunter_id=u;
  locked:=found and (entrant.profile<>me or entrant.club_id<>p_club);
  if locked then entrant:=null; end if;

  -- Keep registration locks for departed members without counting them
  -- towards the club limit or blocking their replacement before the draw.
  if signup then
    select count(*) into current_size from hunter_clubs.war_entries e
      join hunter_clubs.hub_profiles p on p.id=e.profile and p.hunter_id=e.hunter_id
      where e.week=w and e.club_id=p_club and hunter_clubs.hub_allowed(e.hunter_id,p_club,true);
  end if;
  if p_action='enter' and p_arg->>'week'=w::text and signup and not locked and entrant.id is null then
    if current_size>=30 then
      raise exception 'Roster full.' using errcode='22023';
    end if;
    -- A level-50 copy for attack and defence, with no appearance metadata.
    team:=hunter_clubs.cup_team(u,'allstar',p_arg->'ids')#-'{0,cupLook}';
    insert into hunter_clubs.war_seasons(season,club_id,division)
      values(s,p_club,coalesce((select next_division from hunter_clubs.war_seasons
        where season<s and club_id=p_club order by season desc limit 1),1))
      on conflict do nothing;
    current_size:=current_size+1;
    insert into hunter_clubs.war_weeks(week,club_id,entrants)
      values(w,p_club,current_size) on conflict(week,club_id) do update
      set entrants=excluded.entrants;
    insert into hunter_clubs.war_entries(week,club_id,hunter_id,profile,squad)
      values(w,p_club,u,me,team) returning * into entrant;
    applied:=true;
  end if;

  select rival,case when rival is not null then 'active' when entrants>0 then 'bye' end
    into foe,status from hunter_clubs.war_weeks where week=w and club_id=p_club;
  status:=case when signup then 'signup' else coalesce(status,'inactive') end;
  away_side:=hunter_clubs.war_side(foe,w,s,false);
  if status='active' and away_side is null then status:='bye'; foe:=null; end if;
  -- Project the same checked list for targeting, resuming, and preview.
  select coalesce(jsonb_object_agg(r.id::text,r.label),'{}') into rivals
    from hunter_clubs.war_rivals(u,w,foe) r;
  if entrant.id is not null and status='active' then
    update hunter_clubs.war_attacks set game=null,result='Expired'
      where attacker=entrant.id and game is not null and day<today;
    select count(*) into used from hunter_clubs.war_attacks
      where attacker=entrant.id and day=today;
    select * into leg from hunter_clubs.war_attacks
      where attacker=entrant.id and day=today and game is not null;
    if leg.id is not null and not (rivals ? leg.target::text) then
      if p_action='move' and leg.id=(p_arg->>'id')::uuid then
        raise exception 'Opponent unavailable.' using errcode='42501';
      end if;
      -- A hidden or departed target cannot strand the other two attempts.
      update hunter_clubs.war_attacks set game=null,result='Expired' where id=leg.id;
      leg:=null;
    end if;
  end if;
  if p_action='attack' and p_arg->>'week'=w::text and p_arg->>'day'=today::text then
    if entrant.position is null or not (rivals ? other::text) then
      raise exception 'Opponent unavailable.' using errcode='42501';
    end if;
    if leg.id is null and (p_arg->>'slot')::integer=used+1 and used<3 then
      select squad into team from hunter_clubs.war_entries
        where week=w and club_id=foe and id=other;
      if not found then raise exception 'Opponent unavailable.' using errcode='42501'; end if;
      used:=used+1;
      insert into hunter_clubs.war_attacks(attacker,target,day,slot,game)
        values(entrant.id,other,today,used,hunter_clubs.cup_start(entrant.squad,team))
        returning * into leg;
      applied:=true;
    end if;
  elsif p_action='move' and p_arg->>'week'=w::text and leg.id=(p_arg->>'id')::uuid
       and leg.game->'eventSeq'=p_arg->'seq' then
    game_state:=hunter_clubs.cup_turn(leg.game,p_arg->>'move');
    applied:=true;
    leg.game:=game_state;
    if game_state->>'phase'='done' then
      update hunter_clubs.war_attacks set game=null,result=game_state->>'result'
        where id=leg.id;
      update hunter_clubs.war_weeks
        set stars=stars+case game_state->>'result' when 'Victory' then 3 when 'Draw' then 1 else 0 end
        where club_id=p_club and week=w;
    else
      update hunter_clubs.war_attacks set game=game_state where id=leg.id;
    end if;
  end if;
  if leg.id is not null then
    dto:=hunter_clubs.cup_view(leg.game)||jsonb_build_object('clubWar',true,
      'id',leg.id,'opponent',rivals->>leg.target::text,'ranked',false);
  end if;
  home_side:=hunter_clubs.war_side(p_club,w,s,true);
  if signup then home_side:=jsonb_set(home_side,'{size}',to_jsonb(current_size)); end if;
  return hunter_clubs.war_board(p_club,w,s)||jsonb_build_object(
    'week',w,'day',today,'season',s,'weekNo',1+((w-date '2026-12-28')/7)%4,
    'now',t,'drawAt',(w+2)::timestamptz,'endsAt',(w+7)::timestamptz,
    'seasonEnd',(date '2026-12-28'+s*28)::timestamptz,
    'status',status,'used',used,'locked',locked,'applied',applied,'match',dto,
    'home',home_side,'away',away_side,
    'members',hunter_clubs.war_members(u,p_club,w,signup),
    'targets',coalesce((select jsonb_agg(jsonb_build_object(
        'id',e.id,'name',rivals->>e.id::text,'team',hunter_clubs.cup_public(e.squad),
        'attacks',score.attacks,'wins',score.wins) order by e.position)
      from hunter_clubs.war_entries e
      cross join lateral (
        select count(*) as attacks,count(*) filter(where result='Victory') as wins
        from hunter_clubs.war_attacks where target=e.id
      ) score
      where e.week=w and e.club_id=foe and rivals ? e.id::text),'[]'),
    'roster',case when p_action='roster' then hunter_clubs.cup_roster(u,'allstar') else '[]'::jsonb end);
end $$;

create function public.scanborn_club_war(
  p_expected uuid,p_club uuid,p_action text,p_arg jsonb default '{}'
) returns jsonb language sql security invoker set search_path='' as $$
  select hunter_clubs.war(p_expected,p_club,p_action,p_arg)
$$;

-- HQ displays a permanent pennant on clubs with a championship trophy.
alter function hunter_clubs.hub_state(uuid,uuid) rename to hub_cup_state;
create function hunter_clubs.hub_state(u uuid,c uuid)
returns jsonb language sql stable set search_path='' as $$
  select jsonb_set(hunter_clubs.hub_cup_state(u,c),'{club,warChampion}',to_jsonb(exists(
    select 1 from hunter_clubs.war_seasons where club_id=c and champion)))
$$;

revoke all on function hunter_clubs.hub_cup_state(uuid,uuid),hunter_clubs.hub_state(uuid,uuid),
  hunter_clubs.war_division(integer),hunter_clubs.war_label(uuid,uuid),hunter_clubs.war_can_face(uuid,uuid),
  hunter_clubs.war_settle(date,integer),hunter_clubs.war_draw(date),hunter_clubs.war_time(),
  hunter_clubs.war_rivals(uuid,date,uuid),hunter_clubs.war_board(uuid,date,integer),
  hunter_clubs.war_side(uuid,date,integer,boolean),hunter_clubs.war_members(uuid,uuid,date,boolean),
  hunter_clubs.war(uuid,uuid,text,jsonb),public.scanborn_club_war(uuid,uuid,text,jsonb)
  from public,anon,authenticated,service_role;
grant execute on function hunter_clubs.war(uuid,uuid,text,jsonb),
  public.scanborn_club_war(uuid,uuid,text,jsonb) to authenticated;
commit;
