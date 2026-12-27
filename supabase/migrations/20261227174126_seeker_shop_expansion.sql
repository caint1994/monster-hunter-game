-- ST remains an account ledger. Only validated objectives can issue free ST.
-- Pack fulfilment remains owner-only. No checkout endpoint or payment grants.
begin;

alter table private.seeker_token_ledger
  add column reward_key text,
  add column banner_club uuid,
  drop constraint seeker_token_ledger_check,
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
      (kind in ('banner_dawn','banner_night') and amount = -300)
    ))
  ),
  add constraint seeker_reward_key_check check ((kind='reward')=(reward_key is not null)),
  add constraint seeker_club_key_check check ((kind in ('banner_dawn','banner_night'))=(banner_club is not null));
create unique index seeker_single_style on private.seeker_token_ledger(user_id,kind)
  where kind in ('scanner_aurora','scanner_solar','border_tide','border_ember','arena_sky','arena_reef');
create index seeker_boost_expiry on private.seeker_token_ledger(user_id,created_at desc) where kind='boost';

-- Personal ownership is the original purchase receipt. Equipment never enters a portable save.
create table private.seeker_loadout (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot text not null check (slot in ('scanner','border','arena')),
  item text not null check (split_part(item,'_',1)=slot),
  primary key(user_id,slot)
);
create table private.seeker_banners (
  club_id uuid not null references hunter_clubs.clubs(id) on delete cascade,
  item text not null check (item in ('banner_dawn','banner_night')),
  selected boolean not null default false,
  primary key(club_id,item)
);
create unique index seeker_selected_banner on private.seeker_banners(club_id) where selected;
alter table private.seeker_loadout enable row level security;
alter table private.seeker_banners enable row level security;
revoke all on private.seeker_loadout,private.seeker_banners from public,anon,authenticated,service_role;

-- Older tabs understand three receipt kinds. Preserve their exact contract and full balance.
create or replace function private.scanborn_seeker_wallet(p_expected_user uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare hunter uuid:=scanborn_gifting.require_user();
begin
  if hunter is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  return (
    select jsonb_build_object(
      'balance',coalesce((array_agg(balance order by version desc))[1],0),
      'version',coalesce(max(version),0),
      'history',coalesce(jsonb_agg(jsonb_build_object('kind',kind,'amount',amount,'at',created_at)
        order by version desc) filter(where kind in ('credit','energy','stone')),'[]'::jsonb))
    from (select balance,version,kind,amount,created_at from private.seeker_token_ledger
      where user_id=hunter order by version desc limit 10) recent
  );
end
$$;

-- Free ST. Only the shop RPCs call these helpers, after checking the account
-- and taking its wallet lock. No progress or amounts come from the save.
create table private.seeker_checkins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_day date not null,
  streak integer not null check (streak between 1 and 7)
);
create table private.seeker_claims (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement text not null check (achievement in ('streak','weekly','monthly','club','community')),
  period date not null,
  claimed_at timestamptz,
  primary key (user_id,achievement,period),
  check (claimed_at is not null or achievement='streak')
);
alter table private.seeker_checkins enable row level security;
alter table private.seeker_claims enable row level security;
revoke all on private.seeker_checkins, private.seeker_claims from public,anon,authenticated,service_role;

create function private.seeker_check_in(p_user uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare
  today date := (statement_timestamp() at time zone 'UTC')::date;
  new_streak integer;
begin
  insert into private.seeker_checkins as c (user_id,last_day,streak)
  values (p_user,today,1)
  on conflict (user_id) do update set last_day=today,
    streak=case when c.last_day=today-1 and c.streak<7 then c.streak+1 else 1 end
  where c.last_day<today
  returning streak into new_streak;
  -- Store each completed run so a player can collect after day seven,
  -- even if the next run has started or the player misses a day.
  if new_streak=7 then
    insert into private.seeker_claims (user_id,achievement,period)
    values (p_user,'streak',today) on conflict do nothing;
  end if;
end;
$$;

create function private.seeker_objectives(p_user uuid)
returns table (id text,title text,description text,progress integer,goal integer,amount integer,claimed boolean,period date)
language plpgsql stable security invoker set search_path='' as $$
declare
  today date := (statement_timestamp() at time zone 'UTC')::date;
  monday date := date_trunc('week',today::timestamp)::date;
  month_start date := date_trunc('month',today::timestamp)::date;
  active_week integer := community_hunts.current_week();
  cycle_week integer := active_week - active_week % 4;
  hunt_start timestamp;
  hunt_goal integer;
  cycle_start date;
  pending date;
  run integer;
  scans integer;
  collector integer;
  boss_days integer;
  contribution integer;
begin
  select min(c.period) into pending from private.seeker_claims c
    where c.user_id=p_user and c.achievement='streak' and c.claimed_at is null;
  select c.streak into run from private.seeker_checkins c
    where c.user_id=p_user and c.last_day=today;
  -- Each receipt is issued once for an accepted, energy-backed account scan.
  select count(*) filter (where r.scan_day>=monday),
         count(distinct r.barcode) filter (where r.scan_day>=month_start)
    into scans,collector
    from private.scanner_random_receipts r
    where r.user_id=p_user and r.scan_day between least(monday,month_start) and today;
  select count(distinct a.battle_day) into boss_days
    from hunter_clubs.boss_attempts a
    where a.hunter_id=p_user and a.damage>0 and a.battle_day between month_start and today;

  -- Match the existing four-week hunt rotation, including completed weeks
  -- in this cycle. A discovery submission alone is insufficient. Match the
  -- hunter's own receipt during that hunt, by physical or duplicate reward code.
  select s.starts_at at time zone 'UTC',s.goal into hunt_start,hunt_goal
    from community_hunts.schedule s;
  cycle_start := (hunt_start + cycle_week * interval '7 days')::date;
  select exists (
    select 1 from community_hunts.discoveries d
    where d.hunter_id=p_user and d.week_number between cycle_week and active_week
      and exists (
        select 1 from private.scanner_random_receipts r
        where r.user_id=p_user and d.barcode in (r.barcode,r.reward_code)
          and r.scan_day between (hunt_start + d.week_number * interval '7 days')::date and today
          and r.scan_day < hunt_start + (d.week_number+1) * interval '7 days'
      )
      and exists (
        select 1 from community_hunts.discoveries total
        where total.week_number=d.week_number offset (hunt_goal-1) limit 1
      )
  )::integer into contribution;

  return query
    select r.id,r.title,r.description,least(r.progress,r.goal),r.goal,r.amount,
           c.claimed_at is not null,r.period
    from (values
      ('streak','7-day streak','Sign in on 7 consecutive UTC days. Repeat every 7 days.',
        case when pending is null then coalesce(run,0) else 7 end,7,10,coalesce(pending,today)),
      ('weekly','Weekly scan mission','Complete 10 scans. Resets Monday at 00:00 UTC.',
        scans,10,25,monday),
      ('monthly','Monthly collector','Scan 30 different barcodes this month (UTC).',
        collector,30,50,month_start),
      ('club','Club challenger','Damage a Seeker Club boss on 3 different days this month (UTC).',
        boss_days,3,50,month_start),
      ('community','Community Hunt','Contribute a qualifying scan to a successful Community Hunt. Once per 4-week hunt cycle.',
        contribution,1,25,cycle_start)
    ) as r(id,title,description,progress,goal,amount,period)
    left join private.seeker_claims c
      on c.user_id=p_user and c.achievement=r.id and c.period=r.period;
end;
$$;

create function private.seeker_rewards(p_user uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_agg(to_jsonb(o)-'period' order by
    array_position(array['streak','weekly','monthly','club','community'],o.id))
  from private.seeker_objectives(p_user) o;
$$;

create function private.seeker_claim(p_user uuid,p_item text)
returns integer language plpgsql security invoker set search_path='' as $$
declare
  reward integer;
  earned date;
begin
  select o.amount,o.period into reward,earned from private.seeker_objectives(p_user) o
    where o.id=p_item and o.progress=o.goal and not o.claimed;
  if not found then return 0; end if;
  insert into private.seeker_claims as c (user_id,achievement,period,claimed_at)
    values (p_user,p_item,earned,statement_timestamp())
    on conflict (user_id,achievement,period) do update set claimed_at=excluded.claimed_at
    where c.claimed_at is null;
  return case when found then reward else 0 end;
end;
$$;
revoke all on function private.seeker_check_in(uuid), private.seeker_objectives(uuid),
  private.seeker_rewards(uuid), private.seeker_claim(uuid,text) from public,anon,authenticated,service_role;

-- This helper is only called after the parent RPC has verified and locked the account.
create function private.seeker_snapshot(p_user uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  with recent as (
    select * from private.seeker_token_ledger where user_id=p_user order by version desc limit 10
  ), membership as (
    select club_id from hunter_clubs.members where hunter_id=p_user and club_id is not null
  )
  select jsonb_build_object(
    'balance',coalesce((select balance from recent order by version desc limit 1),0),
    'version',coalesce((select max(version) from recent),0),
    'history',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'amount',amount,'at',created_at)
      order by version desc) from recent),'[]'::jsonb),
    'owned',coalesce((select jsonb_agg(kind order by kind) from private.seeker_token_ledger where user_id=p_user
      and kind in ('scanner_aurora','scanner_solar','border_tide','border_ember','arena_sky','arena_reef')),'[]'::jsonb),
    'equipped',coalesce((select jsonb_object_agg(slot,item) from private.seeker_loadout where user_id=p_user),'{}'::jsonb),
    'serverTime',clock_timestamp(),
    'boostUntil',(select max(created_at)+interval '1 hour' from private.seeker_token_ledger
       where user_id=p_user and kind='boost' and created_at>statement_timestamp()-interval '1 hour'),
    'club',(select jsonb_build_object('id',m.club_id,
       'leader',(select h.hunter_id=p_user from hunter_clubs.members h where h.club_id=m.club_id order by h.joined_at,h.hunter_id limit 1),
       'owned',coalesce((select jsonb_agg(item order by item) from private.seeker_banners where club_id=m.club_id),'[]'::jsonb),
       'banner',(select item from private.seeker_banners where club_id=m.club_id and selected)) from membership m),
    'rewards',private.seeker_rewards(p_user)
  )
$$;
revoke all on function private.seeker_snapshot(uuid) from public,anon,authenticated,service_role;

create function private.scanborn_shop_wallet(p_expected_user uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare hunter uuid:=scanborn_gifting.require_user();
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||hunter::text,0));
  perform private.seeker_check_in(hunter);
  return private.seeker_snapshot(hunter);
end
$$;

create function private.scanborn_shop_action(
  p_expected_user uuid,p_action text,p_item text,p_request_id uuid,p_expected_version bigint,p_club uuid
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  hunter uuid:=scanborn_gifting.require_user();
  previous private.seeker_token_ledger%rowtype;
  latest bigint;
  available integer;
  delta integer;
  slot_name text;
  is_default boolean:=p_item in ('default_scanner','default_border','default_arena','default_banner');
  is_banner boolean:=p_item in ('banner_dawn','banner_night','default_banner');
  is_style boolean:=p_item in ('scanner_aurora','scanner_solar','border_tide','border_ember','arena_sky','arena_reef');
  leader uuid;
  result text;
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  if p_item is null or p_action is null or p_request_id is null or p_expected_version is null or
     p_expected_version not between 0 and 9007199254740991 or is_banner<>(p_club is not null) or not (
      (p_action='claim' and p_item in ('streak','weekly','monthly','club','community')) or
      (p_action='spend' and (is_style or p_item in ('energy','stone','boost','banner_dawn','banner_night'))) or
      (p_action='equip' and (is_style or is_banner or is_default))) then
    raise exception 'Invalid shop request' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||hunter::text,0));
  select * into previous from private.seeker_token_ledger where user_id=hunter and request_id=p_request_id;
  if found then
    if p_action='equip' or coalesce(previous.reward_key,previous.kind)<>p_item or previous.banner_club is distinct from p_club then
      raise exception 'Request mismatch' using errcode='22023';
    end if;
    return private.seeker_snapshot(hunter)||'{"status":"replayed"}'::jsonb;
  end if;
  select version,balance into latest,available from private.seeker_token_ledger
    where user_id=hunter order by version desc limit 1;
  if coalesce(latest,0)<>p_expected_version then return private.seeker_snapshot(hunter)||'{"status":"changed"}'::jsonb; end if;
  available:=coalesce(available,0);

  -- Existing redemptions keep the scanner's free recharge and the separate Krakenor reward.
  if p_item in ('energy','stone') then
    result:=private.scanborn_spend_tokens(hunter,p_item,p_request_id,p_expected_version)->>'status';
    return private.seeker_snapshot(hunter)||jsonb_build_object('status',result);
  end if;
  if is_banner then
    -- Match the club membership lock, then serialize two members buying the same banner.
    perform pg_advisory_xact_lock(hashtextextended(hunter::text,20261210));
    perform 1 from hunter_clubs.clubs c join hunter_clubs.members m on m.club_id=c.id
      where c.id=p_club and m.hunter_id=hunter for update of c,m;
    if not found then return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb; end if;
  end if;

  if p_action='equip' then
    if is_banner then
      select hunter_id into leader from hunter_clubs.members where club_id=p_club order by joined_at,hunter_id limit 1;
      if leader is distinct from hunter or (not is_default and not exists
        (select 1 from private.seeker_banners where club_id=p_club and item=p_item)) then
        return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb;
      end if;
      update private.seeker_banners set selected=false where club_id=p_club and selected;
      if not is_default then update private.seeker_banners set selected=true where club_id=p_club and item=p_item; end if;
    elsif is_default then
      delete from private.seeker_loadout where user_id=hunter and slot=split_part(p_item,'_',2);
    else
      if not exists(select 1 from private.seeker_token_ledger where user_id=hunter and kind=p_item) then
        return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb;
      end if;
      slot_name:=split_part(p_item,'_',1);
      insert into private.seeker_loadout(user_id,slot,item) values(hunter,slot_name,p_item)
        on conflict(user_id,slot) do update set item=excluded.item;
    end if;
    return private.seeker_snapshot(hunter)||'{"status":"equipped"}'::jsonb;
  end if;

  if p_action='claim' then
    delta:=private.seeker_claim(hunter,p_item);
    if coalesce(delta,0)<=0 then return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb; end if;
    result:='claimed';
  else
    if (is_style and exists(select 1 from private.seeker_token_ledger where user_id=hunter and kind=p_item)) or
       (is_banner and exists(select 1 from private.seeker_banners where club_id=p_club and item=p_item)) then
      return private.seeker_snapshot(hunter)||'{"status":"owned"}'::jsonb;
    end if;
    if p_item='boost' and exists(select 1 from private.seeker_token_ledger where user_id=hunter and kind='boost'
       and created_at>clock_timestamp()-interval '1 hour') then
      return private.seeker_snapshot(hunter)||'{"status":"active"}'::jsonb;
    end if;
    delta:=case split_part(p_item,'_',1) when 'scanner' then -200 when 'border' then -250
      when 'arena' then -400 when 'banner' then -300 when 'boost' then -100 end;
    if available+delta<0 then return private.seeker_snapshot(hunter)||'{"status":"insufficient"}'::jsonb; end if;
    if is_banner then insert into private.seeker_banners(club_id,item) values(p_club,p_item); end if;
    result:='spent';
  end if;

  insert into private.seeker_token_ledger(user_id,version,kind,amount,balance,request_id,reward_key,banner_club)
    values(hunter,p_expected_version+1,case when p_action='claim' then 'reward' else p_item end,
      delta,available+delta,p_request_id,case when p_action='claim' then p_item end,p_club);
  return private.seeker_snapshot(hunter)||jsonb_build_object('status',result);
end
$$;
create function public.scanborn_shop_wallet(p_expected_user uuid)
returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_shop_wallet(p_expected_user)
$$;
create function public.scanborn_shop_action(
  p_expected_user uuid,p_action text,p_item text,p_request_id uuid,p_expected_version bigint,p_club uuid
) returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_shop_action(p_expected_user,p_action,p_item,p_request_id,p_expected_version,p_club)
$$;

revoke all on function private.scanborn_shop_wallet(uuid),public.scanborn_shop_wallet(uuid),
  private.scanborn_shop_action(uuid,text,text,uuid,bigint,uuid),
  public.scanborn_shop_action(uuid,text,text,uuid,bigint,uuid)
  from public,anon,authenticated,service_role;
grant execute on function private.scanborn_shop_wallet(uuid),public.scanborn_shop_wallet(uuid),
  private.scanborn_shop_action(uuid,text,text,uuid,bigint,uuid),
  public.scanborn_shop_action(uuid,text,text,uuid,bigint,uuid)
  to authenticated;
commit;
