begin;
-- An account's shard balance is the sum of its signed receipts. No shard
-- quantities in player saves, guest imports or developer gifts are trusted.
create table private.ascension_shards (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  kind text not null,
  milestone text,
  amount integer not null,
  created_at timestamptz not null default clock_timestamp(),
  primary key(user_id,request_id),
  unique(user_id,kind,milestone),
  check ((kind in ('shard10','shard30','shard60','promotion'))=(milestone is null)),
  check ((kind='promotion' and amount in (-10,-25,-75,-150)) or
         (kind='shard10' and amount=10) or (kind='shard30' and amount=30) or
         (kind='shard60' and amount=60) or (kind in ('shard_daily','shard_elite') and amount=2) or
         (kind in ('shard_weekly','shard_club') and amount=10) or
         (kind='shard_monthly' and amount=20) or (kind='shard_community' and amount=15) or
         (kind='shard_tower' and amount=5))
);
alter table private.ascension_shards enable row level security;
revoke all on private.ascension_shards from public,anon,authenticated,service_role;

-- Existing ST receipt rules plus the three fixed shard offers. No real-money grants.
alter table private.seeker_token_ledger drop constraint seeker_token_entry_check,
  add constraint seeker_token_entry_check check (
    (kind = 'credit' and amount in (100,550,1200,2600,7000)
      and credit_ref is not null and request_id is null) or
    (credit_ref is null and request_id is not null and (
      (kind in ('energy','stone') and amount < 0) or
      (kind = 'reward' and amount in (10,25,50,100)) or
      (kind = 'boost' and amount = -100) or
      (kind in ('scanner_aurora','scanner_solar') and amount = -200) or
      (kind in ('border_tide','border_ember') and amount = -250) or
      (kind in ('arena_sky','arena_reef') and amount = -400) or
      (kind in ('banner_dawn','banner_night') and amount = -300) or
      (kind='shard10' and amount=-100) or (kind='shard30' and amount=-250) or
      (kind='shard60' and amount=-450)
    ))
  );

create function private.ascension_balance(p_user uuid)
returns integer language sql stable security invoker set search_path='' as $$
  select coalesce(sum(amount),0)::integer from private.ascension_shards where user_id=p_user
$$;

-- The caller validates the monster and expected revision. This debit and
-- the promotion share one transaction. There is no paid/free split.
create function private.ascension_spend(p_user uuid,p_cost integer,p_request_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  if p_user is null or p_request_id is null or p_cost is null or p_cost not in (10,25,75,150) then
    raise exception 'Invalid Ascension debit' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||p_user::text,0));
  if private.ascension_balance(p_user)<p_cost or exists(
     select 1 from private.seeker_token_ledger where user_id=p_user and request_id=p_request_id
  ) then return false; end if;
  insert into private.ascension_shards(user_id,request_id,kind,amount)
  values (p_user,p_request_id,'promotion',-p_cost) on conflict do nothing;
  return found;
end
$$;

-- Older clients reject unknown receipt kinds. Preserve their balance/version
-- and omit the new rows only in their history. The new shop shows every ST debit.
alter function private.seeker_snapshot(uuid) rename to ascension_wallet_base;
create function private.seeker_snapshot(p_user uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  with old as (select private.ascension_wallet_base(p_user) as wallet)
  select jsonb_set(wallet,'{history}',coalesce((
    select jsonb_agg(h.entry order by h.n)
    from jsonb_array_elements(wallet->'history') with ordinality h(entry,n)
    where h.entry->>'kind' not in ('shard10','shard30','shard60')
  ),'[]'::jsonb)) from old
$$;

-- Championship and Tower are offline battles. Check the prerequisite chain
-- in the synced save, never a submitted score. Each win/floor has a lifetime
-- claim number. Restoring a previous save cannot reset those claim numbers.
create function private.ascension_pve(p_user uuid)
returns table(championships bigint,floors bigint) language plpgsql stable security invoker set search_path='' as $$
declare
  d jsonb;
  medals jsonb;
  wins bigint;
  champions bigint;
  tower bigint;
begin
  championships:=0;
  floors:=0;
  begin
    select payload->'data' into d from public.player_saves
      where user_id=p_user and schema_version=45 and payload @> '{"format":"monster-hunter","version":45}';
    medals:=(d->>'monsterRegionBossMedals')::jsonb;
    wins:=((d->>'monsterHunterMissions')::jsonb->>'lifetimeWins')::bigint;
    champions:=(d->>'monsterChampionshipWins')::bigint;
    tower:=coalesce(((d->>'monsterDiscoveryExpansion')::jsonb->>'towerBest')::bigint,0);
    if d->>'monsterRegionProgress'='4' and medals @> '[0,1,2,3]' and jsonb_array_length(medals)=4
       and champions between 1 and 9007199254740991 and tower between 0 and 9007199254740991
       and wins between champions+tower+4 and 9007199254740991 then
      championships:=champions;
      floors:=tower;
    end if;
  exception when data_exception then
    -- A malformed legacy save must not interrupt the scanner or the ST wallet.
    championships:=0; floors:=0;
  end;
  return next;
end
$$;

create function private.ascension_goals(p_user uuid,p_hunt boolean)
returns table(id text,title text,description text,amount integer,progress integer,goal integer,claimed boolean,milestone text)
language plpgsql stable security invoker set search_path='' as $$
declare
  today date:=(statement_timestamp() at time zone 'UTC')::date;
  monday date:=date_trunc('week',today::timestamp)::date;
  month_start date:=date_trunc('month',today::timestamp)::date;
  hunt_week integer:=community_hunts.current_week();
  ds integer; ws integer; ms integer;
  dv integer:=0; wv integer:=0; mv integer:=0;
  boss integer;
  cups bigint;
  floors bigint;
  cup_claims integer; floor_claims integer;
  cup_week integer; floor_week integer;
begin
  select count(*) filter(where r.scan_day=today),count(*) filter(where r.scan_day>=monday),
    count(*) filter(where r.scan_day>=month_start)
    into ds,ws,ms from private.scanner_random_receipts r
    where r.user_id=p_user and r.scan_day between least(monday,month_start) and today;
  -- The verified battle service predates repository migrations and is absent
  -- on some installations. Offline client win counters never qualify here.
  if to_regclass('private.verified_battle_results') is not null then
    select count(*) filter(where completed_at>=today::timestamp at time zone 'UTC'),
           count(*) filter(where completed_at>=monday::timestamp at time zone 'UTC'),
           count(*) filter(where completed_at>=month_start::timestamp at time zone 'UTC')
    into dv,wv,mv from private.verified_battle_results
    where user_id=p_user and won and battle_type in ('standard','rival')
      and completed_at>=least(monday,month_start)::timestamp at time zone 'UTC'
      and completed_at<=statement_timestamp();
  end if;
  select exists(select from hunter_clubs.boss_attempts a
      join hunter_clubs.boss_weeks b using(club_id,week_number)
      where a.hunter_id=p_user and a.week_number=hunt_week and a.damage>0 and b.health=0
  )::integer into boss;
  select v.championships,v.floors into cups,floors from private.ascension_pve(p_user) v;

  select count(*) filter(where kind='shard_elite'),count(*) filter(where kind='shard_tower'),
    count(*) filter(where kind='shard_elite' and created_at>=monday::timestamp at time zone 'UTC'),
    count(*) filter(where kind='shard_tower' and created_at>=monday::timestamp at time zone 'UTC')
    into cup_claims,floor_claims,cup_week,floor_week
    from private.ascension_shards where user_id=p_user and kind in ('shard_elite','shard_tower');

  return query
    select g.key,g.label,g.details,g.units,least(g.target,g.done),g.target,
           g.finished or s.request_id is not null,g.receipt
      from (values
        ('shard_daily','Daily mission','Complete 5 scans'||case when dv>0 then ' or 3 verified wins ('||least(dv,3)||'/3)' else '' end||
           '. Resets at midnight UTC.',2,case when dv>=3 then 5 else ds end,5,false,today::text),
        ('shard_weekly','Weekly mission','Complete 20 scans'||case when wv>0 then ' or 12 verified wins ('||least(wv,12)||'/12)' else '' end||
           '. Resets Monday at 00:00 UTC.',10,case when wv>=12 then 20 else ws end,20,false,monday::text),
        ('shard_monthly','Monthly mission','Complete 50 scans'||case when mv>0 then ' or 25 verified wins ('||least(mv,25)||'/25)' else '' end||
           ' this month (UTC).',20,case when mv>=25 then 50 else ms end,50,false,month_start::text),
        ('shard_elite','Elite trainers','Win the Grand Championship. Claim once per victory, up to 5 per week ('||
           cup_week||'/5). Extra wins carry over.',2,(cups>cup_claims)::integer,1,cup_week>=5,(cup_claims+1)::text),
        ('shard_tower','Battle Tower','Clear floor '||((floor_claims+1)*5)||'. Claim every 5 floors, twice per week ('||
           floor_week||'/2). Extra milestones carry over.',5,greatest(0,least(5,floors-floor_claims*5))::integer,5,
           floor_week>=2,((floor_claims+1)*5)::text),
        ('shard_club','Club boss','Deal damage and help defeat this week’s Seeker Club boss.',10,boss,1,false,hunt_week::text),
        ('shard_community','Community Hunt','Contribute a qualifying scan to a successful hunt. Once per 4-week hunt cycle.',
           15,p_hunt::integer,1,false,(hunt_week/4)::text)
      ) g(key,label,details,units,done,target,finished,receipt)
      left join private.ascension_shards s on s.user_id=p_user and s.kind=g.key and s.milestone=g.receipt;
end
$$;

create function private.ascension_snapshot(p_user uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  with base as materialized (select private.ascension_wallet_base(p_user) wallet)
  select wallet||jsonb_build_object(
    'shards',private.ascension_balance(p_user),
    'shardRewards',(select jsonb_agg(to_jsonb(g)-'milestone' order by
      array_position(array['shard_daily','shard_weekly','shard_monthly','shard_elite','shard_tower','shard_club','shard_community'],g.id))
      from private.ascension_goals(p_user,wallet->'rewards' @> '[{"id":"community","progress":1}]'::jsonb) g)
  ) from base
$$;

create function private.scanborn_ascension_wallet(p_expected_user uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare hunter uuid:=scanborn_gifting.require_user();
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||hunter::text,0));
  perform private.seeker_check_in(hunter);
  return private.ascension_snapshot(hunter);
end
$$;

create function private.scanborn_ascension_shop(
  p_expected_user uuid,p_action text,p_item text,p_request_id uuid,p_expected_version bigint,p_club uuid
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  hunter uuid:=scanborn_gifting.require_user();
  price integer:=case p_item when 'shard10' then 100 when 'shard30' then 250 when 'shard60' then 450 end;
  units integer:=case p_item when 'shard10' then 10 when 'shard30' then 30 when 'shard60' then 60 end;
  is_goal boolean:=p_item in ('shard_daily','shard_weekly','shard_monthly','shard_elite','shard_tower','shard_club','shard_community');
  previous text;
  latest bigint;
  available integer;
  destination text;
  result text;
  hunt boolean:=false;
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  if p_request_id is null or p_action is null or p_item is null or p_expected_version is null or
     p_expected_version not between 0 and 9007199254740991 or
     (price is not null and (p_action<>'spend' or p_club is not null)) or
     (is_goal and (p_action<>'claim' or p_club is not null)) then
    raise exception 'Invalid shop request' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||hunter::text,0));
  select kind into previous from private.ascension_shards where user_id=hunter and request_id=p_request_id;
  if found then
    if previous<>p_item or previous='promotion' then raise exception 'Request mismatch' using errcode='22023'; end if;
    return private.ascension_snapshot(hunter)||'{"status":"replayed"}'::jsonb;
  end if;

  if price is null and not is_goal then
    result:=private.scanborn_shop_action(hunter,p_action,p_item,p_request_id,p_expected_version,p_club)->>'status';
    return private.ascension_snapshot(hunter)||jsonb_build_object('status',result);
  end if;

  if exists(select from private.seeker_token_ledger where user_id=hunter and request_id=p_request_id) then
    raise exception 'Request mismatch' using errcode='22023';
  end if;
  select version,balance into latest,available from private.seeker_token_ledger
    where user_id=hunter order by version desc limit 1;
  if coalesce(latest,0)<>p_expected_version then
    return private.ascension_snapshot(hunter)||'{"status":"changed"}'::jsonb;
  end if;

  if is_goal then
    if p_item='shard_community' then
      select progress=goal into hunt from private.seeker_objectives(hunter) where id='community';
    end if;
    select g.amount,g.milestone into units,destination from private.ascension_goals(hunter,hunt) g
      where g.id=p_item and g.progress=g.goal and not g.claimed;
    if not found then return private.ascension_snapshot(hunter)||'{"status":"unavailable"}'::jsonb; end if;
    result:='claimed';
  else
    if coalesce(available,0)<price then return private.ascension_snapshot(hunter)||'{"status":"insufficient"}'::jsonb; end if;
    insert into private.seeker_token_ledger(user_id,version,kind,amount,balance,request_id)
      values (hunter,p_expected_version+1,p_item,-price,available-price,p_request_id);
    result:='spent';
  end if;
  insert into private.ascension_shards(user_id,request_id,kind,amount,milestone)
    values(hunter,p_request_id,p_item,units,destination);
  return private.ascension_snapshot(hunter)||jsonb_build_object('status',result);
end
$$;

create function public.scanborn_ascension_wallet(p_expected_user uuid)
returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_ascension_wallet(p_expected_user)
$$;
create function public.scanborn_ascension_shop(
  p_expected_user uuid,p_action text,p_item text,p_request_id uuid,p_expected_version bigint,p_club uuid
) returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_ascension_shop(p_expected_user,p_action,p_item,p_request_id,p_expected_version,p_club)
$$;
revoke all on function private.ascension_balance(uuid),private.ascension_spend(uuid,integer,uuid),
  private.ascension_wallet_base(uuid),private.seeker_snapshot(uuid),private.ascension_goals(uuid,boolean),
  private.ascension_pve(uuid),private.ascension_snapshot(uuid),private.scanborn_ascension_wallet(uuid),
  public.scanborn_ascension_wallet(uuid),private.scanborn_ascension_shop(uuid,text,text,uuid,bigint,uuid),
  public.scanborn_ascension_shop(uuid,text,text,uuid,bigint,uuid)
  from public,anon,authenticated,service_role;
grant execute on function private.scanborn_ascension_wallet(uuid),public.scanborn_ascension_wallet(uuid),
  private.scanborn_ascension_shop(uuid,text,text,uuid,bigint,uuid),public.scanborn_ascension_shop(uuid,text,text,uuid,bigint,uuid)
  to authenticated;

-- Ascensions are bound to the original account and individual. A restored
-- pre-Ascension save cannot undo a purchase or move it to another monster.
create table private.ascension_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  barcode text not null,
  species text not null,
  family text not null,
  original_rarity text not null,
  from_rarity text not null,
  to_rarity text not null,
  price integer not null,
  request_id uuid not null,
  promoted_at timestamptz not null default clock_timestamp(),
  revision bigint not null,
  primary key(user_id,barcode,to_rarity),
  unique(user_id,request_id),
  check ((from_rarity,to_rarity,price) in (('Common','Uncommon',10),('Uncommon','Rare',25),
    ('Rare','Epic',75),('Epic','Legendary',150)))
);
create table private.ascension_trials (
  user_id uuid primary key references auth.users(id) on delete cascade,
  barcode text not null,
  species text not null,
  family text not null,
  ticket uuid not null default gen_random_uuid(),
  started_at timestamptz not null default clock_timestamp()
);
alter table private.ascension_history enable row level security;
alter table private.ascension_trials enable row level security;
revoke all on private.ascension_history,private.ascension_trials from public,anon,authenticated,service_role;

create function private.ascension_form(p_entry jsonb, h private.ascension_history)
returns jsonb language sql stable security invoker set search_path='' set timezone='UTC' as $$
  select p_entry||jsonb_build_object('rarity',(h).to_rarity,'originalRarity',(h).original_rarity,
    'ascendedAt',(h).promoted_at);
$$;

-- Runs before scanborn_bind_radiants so both features agree on current rarity.
create function private.scanborn_bind_ascension()
returns trigger language plpgsql security definer set search_path='' as $$
declare
  members jsonb;
  saved jsonb;
  member record;
  h private.ascension_history;
  updated jsonb;
  changed boolean:=false;
begin
  if tg_op='UPDATE' and new.user_id=old.user_id then
    if new.payload#>'{data,monsterCollection}' is not distinct from old.payload#>'{data,monsterCollection}' then
      return new;
    end if;
    if auth.uid()=new.user_id and pg_input_is_valid(old.payload#>>'{data,monsterCollection}','jsonb') then
      saved:=(old.payload#>>'{data,monsterCollection}')::jsonb;
    end if;
  end if;
  if not coalesce(pg_input_is_valid(new.payload#>>'{data,monsterCollection}','jsonb'),false) then return new; end if;
  members:=(new.payload#>>'{data,monsterCollection}')::jsonb;
  if jsonb_typeof(members) is distinct from 'array' then return new; end if;
  if jsonb_typeof(saved) is distinct from 'array' then saved:='[]'::jsonb; end if;

  -- A client cannot promote a monster by changing only its saved rarity.
  if exists (
    select 1 from jsonb_array_elements(saved) prev(m)
      join jsonb_array_elements(members) incoming(n) on prev.m->>'barcode'=incoming.n->>'barcode'
    where prev.m->>'rarity' in ('Common','Uncommon','Rare','Epic','Legendary','Mythical')
      and prev.m->>'rarity'<>incoming.n->>'rarity'
      and prev.m->>'familyId'=incoming.n->>'familyId'
      and not exists (select 1 from private.ascension_history a
        where a.user_id=new.user_id and a.barcode=prev.m->>'barcode')
  ) then
    raise exception 'A rarity upgrade requires Ascension' using errcode='23514';
  end if;
  if not jsonb_path_exists(members,'$[*].originalRarity') and not jsonb_path_exists(members,'$[*].ascendedAt')
      and not exists(select from private.ascension_history where user_id=new.user_id) then return new; end if;

  for member in
    select c.*,a.h from (
      select value,ordinality,count(*) over (partition by value->>'barcode') as copies
      from jsonb_array_elements(members) with ordinality
    ) c left join lateral (
      select x as h from private.ascension_history x where x.user_id=new.user_id and x.barcode=c.value->>'barcode'
      order by x.price desc limit 1
    ) a on true where c.value ?| array['originalRarity','ascendedAt'] or (a.h).user_id is not null
  loop
    h:=member.h;
    if h.user_id is null or member.copies<>1 or h.family is distinct from member.value->>'familyId'
       or h.species is distinct from (case when member.value->>'name'='Luminala' then 'Luminox' else member.value->>'name' end)
       or member.value->>'rarity' not in (h.original_rarity,h.to_rarity,'Uncommon','Rare','Epic')
       or array_position(array['Common','Uncommon','Rare','Epic','Legendary'],member.value->>'rarity')>
          array_position(array['Common','Uncommon','Rare','Epic','Legendary'],h.to_rarity) then
      raise exception 'Invalid Ascension identity' using errcode='23514';
    end if;
    updated:=private.ascension_form(member.value,h);
    if updated is distinct from member.value then
      members:=jsonb_set(members,array[(member.ordinality-1)::text],updated);
      changed:=true;
    end if;
  end loop;
  if changed then new.payload:=jsonb_set(new.payload,'{data,monsterCollection}',to_jsonb(members::text)); end if;
  return new;
end
$$;
revoke all on function private.ascension_form(jsonb,private.ascension_history),
  private.scanborn_bind_ascension() from public,anon,authenticated,service_role;
create trigger scanborn_bind_ascension before insert or update of user_id,payload on public.player_saves
 for each row execute function private.scanborn_bind_ascension();

-- The existing PvE engine plays locally. Check the ticket, species, turn
-- sequence and damage accounting before accepting a completed solo fight.
create function private.ascension_win(p_proof jsonb,p_species text)
returns boolean language plpgsql immutable security invoker set search_path='' as $$
declare
  turns integer;
  remaining integer;
  maximum integer;
  hit integer;
  action text;
begin
  if jsonb_typeof(p_proof) is distinct from 'object' or octet_length(p_proof::text)>65536
     or p_proof->>'species' is distinct from (case when p_species='Luminox' then 'Luminala' else p_species end)
     or p_proof->'enemyHP' is distinct from '0'::jsonb
     or jsonb_typeof(p_proof->'moves') is distinct from 'array'
     or jsonb_typeof(p_proof->'damage') is distinct from 'array' then return false; end if;
  foreach action in array array['turns','playerMaxHP','playerHP','enemyMaxHP'] loop
    if jsonb_typeof(p_proof->action) is distinct from 'number' or p_proof->>action !~ '^[1-9][0-9]{0,4}$' then
      return false;
    end if;
  end loop;
  maximum:=(p_proof->>'enemyMaxHP')::int;
  remaining:=maximum;
  turns:=jsonb_array_length(p_proof->'moves');
  if turns not between 3 and 2000 or (p_proof->>'turns')::int<>turns or jsonb_array_length(p_proof->'damage')<>turns
     or maximum not between 100 and 9999 or (p_proof->>'playerMaxHP')::int not between 100 and 9999
     or (p_proof->>'playerHP')::int>(p_proof->>'playerMaxHP')::int then return false; end if;
  for i in 0..turns-1 loop
    action:=p_proof->'moves'->>i;
    if action is null or action not in ('attack','role','defend','tactics','field','special','surge','skip')
      or jsonb_typeof(p_proof->'damage'->i) is distinct from 'number'
      or p_proof->'damage'->>i !~ '^-?[0-9]{1,5}$' then return false; end if;
    hit:=(p_proof->'damage'->>i)::int;
    if hit>ceil(maximum*0.08) + (case when action in ('attack','role','special','surge')
        then ceil(maximum*0.40) else 0 end) then return false; end if;
    remaining:=remaining-hit;
    if remaining<0 or remaining>maximum or (remaining=0 and i<turns-1) then return false; end if;
  end loop;
  return remaining=0 and hit>0 and action in ('attack','role','special','surge');
end
$$;
revoke all on function private.ascension_win(jsonb,text) from public,anon,authenticated,service_role;

create function private.scanborn_ascend(
  p_expected_user uuid,p_barcode text,p_from text,p_expected_revision bigint,
  p_request_id uuid,p_action text,p_ticket uuid,p_proof jsonb
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  hunter uuid:=scanborn_gifting.require_user();
  saved public.player_saves%rowtype;
  history private.ascension_history;
  trial private.ascension_trials;
  entry jsonb;
  monsters jsonb;
  pos integer;
  matches integer;
  species text;
  next_tier text;
  cost integer;
  min_level integer;
  min_wins integer;
  trained integer:=0;
  stat text;
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  select n,c,l,w into next_tier,cost,min_level,min_wins from (values
    ('Common','Uncommon',10,20,10),('Uncommon','Rare',25,40,25),
    ('Rare','Epic',75,70,75),('Epic','Legendary',150,100,150)) rule(r,n,c,l,w)
    where r=p_from;
  if next_tier is null or p_expected_revision is null or p_expected_revision<1 or p_request_id is null
     or p_barcode is null or length(trim(p_barcode)) not between 1 and 256 or p_action is null or not (
       (p_action='begin' and p_from='Epic' and p_ticket is null and p_proof is null) or
       (p_action='promote' and p_from<>'Epic' and p_ticket is null and p_proof is null) or
       (p_action='finish' and p_from='Epic' and p_ticket is not null and p_proof is not null)) then
    raise exception 'Invalid Ascension request' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||hunter::text,0));
  select * into history from private.ascension_history where user_id=hunter and request_id=p_request_id;
  if found then
    if history.barcode<>p_barcode or history.from_rarity<>p_from or p_action='begin' then
      raise exception 'Request mismatch' using errcode='22023';
    end if;
    return jsonb_build_object('status','replayed','revision',history.revision,'rarity',history.to_rarity);
  end if;
  if to_regprocedure('private.scanborn_assert_no_pending_wild(uuid)') is not null then
    perform private.scanborn_assert_no_pending_wild(hunter);
  end if;
  select * into saved from public.player_saves where user_id=hunter for update;
  if not found or saved.schema_version<>45 or saved.payload->>'format' is distinct from 'monster-hunter'
     or saved.payload->'version' is distinct from '45'::jsonb or
     jsonb_typeof(saved.payload#>'{data,monsterCollection}') is distinct from 'string' then
    raise exception 'Save your collection first' using errcode='22023';
  end if;
  if saved.revision<>p_expected_revision then raise exception 'Refresh your save' using errcode='40001'; end if;
  monsters:=(saved.payload#>>'{data,monsterCollection}')::jsonb;
  if jsonb_typeof(monsters) is distinct from 'array' then raise exception 'Invalid collection' using errcode='22023'; end if;
  select count(*),min(ordinality-1) into matches,pos from jsonb_array_elements(monsters) with ordinality m
    where m.value->>'barcode'=p_barcode;
  if matches<>1 then raise exception 'Select one owned monster' using errcode='22023'; end if;
  entry:=monsters->pos;
  species:=case when entry->>'name'='Luminala' then 'Luminox' else entry->>'name' end;
  if jsonb_typeof(entry->'barcode') is distinct from 'string' or entry->>'rarity' is distinct from p_from
     or coalesce(entry->>'donated','false')<>'false'
     or (p_from='Epic' and coalesce(entry->>'reserved','false')<>'false')
     or entry->>'familyId' like 'myth%' or p_barcode like 'MYTHICAL-%'
     or private.radiant_species(entry->>'familyId',species) is not true
     or (saved.payload#>>'{data,monsterDiscoveryExpansion}')::jsonb#>>'{expedition,barcode}'=p_barcode then
    raise exception 'Monster unavailable' using errcode='22023';
  end if;
  if jsonb_typeof(entry->'level') is distinct from 'number' or entry->>'level' !~ '^[0-9]{1,3}$'
     or jsonb_typeof(entry->'masteryWins') is distinct from 'number' or entry->>'masteryWins' !~ '^[0-9]{1,16}$'
     or (entry->>'level')::numeric not between min_level and 100
     or (entry->>'masteryWins')::numeric not between min_wins and 9007199254740991 then
    return '{"status":"requirements"}'::jsonb;
  end if;
  if p_from='Epic' then
    -- 150 victories guarantee Inseparable (5 points per win, threshold 500).
    foreach stat in array array['hp','attack','defence','specialAttack','specialDefence','speed'] loop
      if entry->'statTraining' ? stat then
        if jsonb_typeof(entry->'statTraining'->stat) is distinct from 'number'
          or entry->'statTraining'->>stat !~ '^([0-9]|10)$' then return '{"status":"requirements"}'::jsonb; end if;
        trained:=trained+(entry->'statTraining'->>stat)::int;
      end if;
    end loop;
    if trained<>30 then return '{"status":"requirements"}'::jsonb; end if;
  end if;
  if private.ascension_balance(hunter)<cost then return '{"status":"insufficient"}'::jsonb; end if;
  if p_action='begin' then
    insert into private.ascension_trials(user_id,barcode,species,family) values(hunter,p_barcode,species,entry->>'familyId')
      on conflict(user_id) do update set barcode=excluded.barcode,species=excluded.species,
        family=excluded.family,ticket=excluded.ticket,started_at=excluded.started_at returning * into trial;
    return jsonb_build_object('status','trial','ticket',trial.ticket);
  elsif p_action='finish' then
    select * into trial from private.ascension_trials where user_id=hunter for update;
    if not found or trial.ticket<>p_ticket or trial.barcode<>p_barcode or trial.species<>species
       or trial.family<>entry->>'familyId' or trial.started_at<clock_timestamp()-interval '1 day'
       or private.ascension_win(p_proof,species) is not true then return '{"status":"trial_required"}'::jsonb; end if;
    delete from private.ascension_trials where user_id=hunter;
  end if;
  -- The Legendary Crest is forged and consumed in this transaction only.
  -- Balances are fungible. There is no limit on the shop-funded share.
  if private.ascension_spend(hunter,cost,p_request_id) is not true then
    raise exception 'Shard balance changed' using errcode='40001';
  end if;
  insert into private.ascension_history(user_id,barcode,species,family,original_rarity,
      from_rarity,to_rarity,price,request_id,revision)
    values(hunter,p_barcode,species,entry->>'familyId',coalesce(entry->>'originalRarity',p_from),
      p_from,next_tier,cost,p_request_id,saved.revision+1) returning * into history;
  if entry->'radiant'='true'::jsonb then
    update private.radiant_entitlements set rarity=next_tier
      where user_id=hunter and barcode=p_barcode and rarity=p_from;
    if not found then raise exception 'Radiant entitlement missing' using errcode='23514'; end if;
  end if;
  monsters:=jsonb_set(monsters,array[pos::text],private.ascension_form(entry,history));
  update public.player_saves set payload=jsonb_set(payload,'{data,monsterCollection}',to_jsonb(monsters::text)),
    revision=revision+1,updated_at=clock_timestamp()
    where user_id=hunter and revision=p_expected_revision returning * into saved;
  if not found or (saved.payload#>>'{data,monsterCollection}')::jsonb is distinct from monsters then
    raise exception 'Promotion could not be verified' using errcode='40001';
  end if;
  return jsonb_build_object('status','promoted','revision',saved.revision,'rarity',next_tier);
end
$$;
create function public.scanborn_ascend(
  p_expected_user uuid,p_barcode text,p_from text,p_expected_revision bigint,
  p_request_id uuid,p_action text,p_ticket uuid,p_proof jsonb
) returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_ascend(p_expected_user,p_barcode,p_from,p_expected_revision,p_request_id,p_action,p_ticket,p_proof)
$$;
revoke all on function public.scanborn_ascend(uuid,text,text,bigint,uuid,text,uuid,jsonb),
  private.scanborn_ascend(uuid,text,text,bigint,uuid,text,uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.scanborn_ascend(uuid,text,text,bigint,uuid,text,uuid,jsonb),
  private.scanborn_ascend(uuid,text,text,bigint,uuid,text,uuid,jsonb) to authenticated;
commit;
