-- Repeatable Upgrade Bundles. Only existing Seeker Tokens can be spent.
-- Single stones and the original three shard packs keep their current RPCs.
begin;

-- One immutable price and delivery schedule for both validation and fulfilment.
create function private.upgrade_offer(p_item text, out price integer, out units integer, out delivery text)
returns record language sql immutable strict security invoker set search_path='' as $$
  select cost, quantity, reward from (values
    ('rare3',25,3,'crystal'), ('rare6',50,6,'crystal'), ('rare12',90,12,'crystal'),
    ('rare24',170,24,'crystal'), ('rare45',300,45,'crystal'), ('rare75',450,75,'crystal'),
    ('stat3',50,3,'stat'), ('stat10',150,10,'stat'), ('stat30',400,30,'stat'),
    ('xp3000',25,4,'xp_superior'), ('xp10000',75,5,'xp_primal'),
    ('xp25000',160,5,'xp_genesis'), ('xp50000',300,10,'xp_genesis'),
    ('shard25',225,25,'shard'), ('shard75',550,75,'shard'),
    ('shard150',1000,150,'shard'), ('shard260',1650,260,'shard'),
    ('relic5',100,5,'relic'), ('relic10',180,10,'relic'), ('relic20',400,20,'relic'),
    ('stone3',2700,3,'stone'), ('stone6',5000,6,'stone')
  ) offers(item,cost,quantity,reward) where item=p_item
$$;
revoke all on function private.upgrade_offer(text) from public,anon,authenticated,service_role;

-- The existing per-account request key protects both the debit and the exact
-- selected rewards. Old receipts have neither a selection nor a save revision.
alter table private.seeker_token_ledger
  add column bundle_options jsonb,
  add column bundle_revision bigint,
  drop constraint seeker_token_entry_check,
  add constraint seeker_token_entry_check check (
    (bundle_options is null and bundle_revision is null and (
      (kind = 'credit' and amount in (100,550,1200,2600,7000)
        and credit_ref is not null and request_id is null) or
      (credit_ref is null and request_id is not null and (
        (kind in ('energy','stone') and amount < 0) or
        (kind = 'reward' and amount in (10,25,50,100)) or
        (kind = 'boost30m' and amount = -60) or
        (kind = 'boost' and amount = -100) or
        (kind = 'boost3h' and amount = -250) or
        (kind = 'boost24h' and amount = -500) or
        (kind in ('scanner_aurora','scanner_solar') and amount = -200) or
        (kind in ('border_tide','border_ember') and amount = -250) or
        (kind in ('arena_sky','arena_reef') and amount = -400) or
        (kind in ('banner_dawn','banner_night') and amount = -300) or
        (kind='shard10' and amount=-100) or (kind='shard30' and amount=-250) or
        (kind='shard60' and amount=-450)
      ))
    )) or
    (bundle_options is not null and jsonb_typeof(bundle_options)='object'
      and credit_ref is null and request_id is not null
      and (amount=-(private.upgrade_offer(kind)).price) is true
      and case when (private.upgrade_offer(kind)).delivery in ('shard','stone')
               then bundle_revision is null
               else bundle_revision is not null and bundle_revision between 2 and 9007199254740991 end)
  );

alter table private.ascension_shards
  drop constraint ascension_shards_check,
  drop constraint ascension_shards_check1,
  add constraint ascension_shards_check check (
    (kind in ('shard10','shard30','shard60','shard25','shard75','shard150','shard260','promotion'))
      = (milestone is null)),
  add constraint ascension_shards_check1 check (
    (kind='promotion' and amount in (-10,-25,-75,-150)) or
    (kind='shard10' and amount=10) or (kind='shard30' and amount=30) or
    (kind='shard60' and amount=60) or (kind='shard25' and amount=25) or
    (kind='shard75' and amount=75) or (kind='shard150' and amount=150) or
    (kind='shard260' and amount=260) or (kind in ('shard_daily','shard_elite') and amount=2) or
    (kind in ('shard_weekly','shard_club') and amount=10) or
    (kind='shard_monthly' and amount=20) or (kind='shard_community' and amount=15) or
    (kind='shard_tower' and amount=5));

-- Older clients validate receipt kinds. Keep their history fields readable and
-- give updated clients all ten recent receipts, including the new debits.
create or replace function private.ascension_wallet_base(p_user uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  with stamp as materialized (select clock_timestamp() as at),
  timer as materialized (select at,private.seeker_boost_until(p_user,at) as expiry from stamp),
  recent as (
    select *,jsonb_build_object('kind',kind,'amount',amount,'at',created_at) as receipt
      from private.seeker_token_ledger where user_id=p_user order by version desc limit 10
  ), membership as (
    select club_id from hunter_clubs.members where hunter_id=p_user and club_id is not null
  )
  select jsonb_build_object(
    'balance',coalesce((select balance from recent order by version desc limit 1),0),
    'version',coalesce((select max(version) from recent),0),
    'history',coalesce((select jsonb_agg(receipt order by version desc) from recent
       where bundle_options is null and kind not in ('boost30m','boost3h','boost24h')),'[]'::jsonb),
    'fullHistory',coalesce((select jsonb_agg(receipt order by version desc) from recent
       where bundle_options is null),'[]'::jsonb),
    'bundleHistory',coalesce((select jsonb_agg(receipt order by version desc) from recent),'[]'::jsonb),
    'owned',coalesce((select jsonb_agg(kind order by kind) from private.seeker_token_ledger where user_id=p_user
      and kind in ('scanner_aurora','scanner_solar','border_tide','border_ember','arena_sky','arena_reef')),'[]'::jsonb),
    'equipped',coalesce((select jsonb_object_agg(slot,item) from private.seeker_loadout where user_id=p_user),'{}'::jsonb),
    'serverTime',timer.at,
    'boostUntil',case when timer.expiry is not null then least(timer.expiry,timer.at+interval '1 hour') end,
    'boostExpiresAt',timer.expiry,
    'club',(select jsonb_build_object('id',m.club_id,
       'leader',(select h.hunter_id=p_user from hunter_clubs.members h where h.club_id=m.club_id order by h.joined_at,h.hunter_id limit 1),
       'owned',coalesce((select jsonb_agg(item order by item) from private.seeker_banners where club_id=m.club_id),'[]'::jsonb),
       'banner',(select item from private.seeker_banners where club_id=m.club_id and selected)) from membership m),
    'rewards',private.seeker_rewards(p_user)
  ) from timer
$$;

create function private.scanborn_upgrade_bundle(
  p_expected_user uuid, p_item text, p_options jsonb, p_request_id uuid,
  p_expected_version bigint, p_expected_revision bigint
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  hunter uuid := scanborn_gifting.require_user();
  offer record;
  stats constant text[] := array['hp','attack','defence','specialAttack','specialDefence','speed'];
  save_keys constant text[] := array['monsterCollection','monsterBestiary','monsterInventory',
    'monsterRewardBarcodes','monsterRegionProgress','monsterRegionBossMedals','monsterChampionshipWins',
    'monsterHunterEconomy','monsterHunterMissions','monsterDiscoveryExpansion'];
  previous private.seeker_token_ledger%rowtype;
  saved public.player_saves%rowtype;
  wallet jsonb;
  available integer;
  save_data jsonb;
  inventory jsonb;
  expansion jsonb;
  additions jsonb;
  claim_id text;
  stack integer;
  entry record;
  next_payload jsonb;
  next_revision bigint;
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  select * into offer from private.upgrade_offer(p_item);
  if offer.price is null or p_request_id is null or p_expected_version is null or
     p_expected_version not between 0 and 9007199254740991 or
     p_expected_revision not between 1 and 9007199254740991 or
     ((offer.delivery in ('shard','stone'))<>(p_expected_revision is null)) or
     jsonb_typeof(p_options) is distinct from 'object' then
    raise exception 'Invalid Upgrade Bundle request' using errcode='22023';
  end if;

  if offer.delivery='stat' then
    if not (p_options ?& stats) or (p_options - stats)<>'{}'::jsonb or exists(
      select from jsonb_each(p_options) where value::text !~ '^[0-9]{1,2}$'
    ) then
      raise exception 'Invalid Stat Crystal selection' using errcode='22023';
    end if;
    if (select sum(value::integer) from jsonb_each_text(p_options))<>offer.units then
      raise exception 'Incorrect Stat Crystal quantity' using errcode='22023';
    end if;
    select jsonb_object_agg('stat_'||key,value) into additions from jsonb_each(p_options) where value<>'0'::jsonb;
  elsif offer.delivery='relic' then
    if not (p_options ? 'element') or (p_options - 'element')<>'{}'::jsonb or
       (p_options->'element')::text !~ '^[0-3]$' then
      raise exception 'Invalid relic element' using errcode='22023';
    end if;
  elsif p_options<>'{}'::jsonb then
    raise exception 'Unexpected Upgrade Bundle options' using errcode='22023';
  else
    additions:=jsonb_build_object(offer.delivery,offer.units);
  end if;

  -- Same lock order as Ascension. Resolve a lost response before either
  -- version check, even if the player has subsequently used a reward.
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||hunter::text,0));
  select * into previous from private.seeker_token_ledger where user_id=hunter and request_id=p_request_id;
  if found then
    if previous.kind<>p_item or previous.bundle_options is distinct from p_options then
      raise exception 'Request mismatch' using errcode='22023';
    end if;
    return private.ascension_snapshot(hunter)||jsonb_build_object('status','replayed','revision',previous.bundle_revision);
  end if;
  if exists(select from private.ascension_shards where user_id=hunter and request_id=p_request_id) then
    raise exception 'Request mismatch' using errcode='22023';
  end if;
  wallet:=private.ascension_snapshot(hunter)||'{"revision":null}'::jsonb;
  if (wallet->>'version')::bigint<>p_expected_version then return wallet||'{"status":"changed"}'::jsonb; end if;
  available:=(wallet->>'balance')::integer;
  if available<offer.price then return wallet||'{"status":"insufficient"}'::jsonb; end if;

  if offer.delivery='shard' then
    insert into private.ascension_shards(user_id,request_id,kind,amount)
      values(hunter,p_request_id,p_item,offer.units);
  elsif offer.delivery='stone' then
    insert into private.radiant_stones(purchase_unit,user_id)
      select 'seeker:'||hunter::text||':'||p_request_id::text||':'||i,hunter from generate_series(1,offer.units) i;
  else
    if to_regprocedure('private.scanborn_assert_no_pending_wild(uuid)') is not null then
      begin
        perform private.scanborn_assert_no_pending_wild(hunter);
      exception when sqlstate '55000' then
        return wallet||'{"status":"busy"}'::jsonb;
      end;
    end if;
    select * into saved from public.player_saves where user_id=hunter for update;
    if not found or saved.revision<>p_expected_revision or saved.schema_version<>45 or
       saved.payload->>'format' is distinct from 'monster-hunter' or
       saved.payload->'version' is distinct from '45'::jsonb or
       jsonb_typeof(saved.payload->'data') is distinct from 'object' then
      return wallet||'{"status":"save_conflict"}'::jsonb;
    end if;
    save_data:=saved.payload->'data';
    if not (save_data ?& save_keys) or (save_data - save_keys)<>'{}'::jsonb or
       exists(select from jsonb_each(save_data) where jsonb_typeof(value) not in ('string','null')) then
      return wallet||'{"status":"save_conflict"}'::jsonb;
    end if;
    begin
      inventory:=coalesce((save_data->>'monsterInventory')::jsonb,'{}'::jsonb);
      expansion:=coalesce((save_data->>'monsterDiscoveryExpansion')::jsonb,'{}'::jsonb);
    exception when data_exception then
      return wallet||'{"status":"save_conflict"}'::jsonb;
    end;
    if jsonb_typeof(inventory)<>'object' or jsonb_typeof(expansion)<>'object' then
      return wallet||'{"status":"save_conflict"}'::jsonb;
    end if;
    if nullif(expansion->>'pendingWildBarcode','') is not null then return wallet||'{"status":"busy"}'::jsonb; end if;
    if exists(select from jsonb_each(inventory) where
        key not in ('potion','battery','shield','training','crystal','xp_lesser','xp_charged','xp_refined',
                    'xp_superior','xp_primal','xp_genesis','stat_hp','stat_attack','stat_defence',
                    'stat_specialAttack','stat_specialDefence','stat_speed') or value::text !~ '^[0-9]{1,4}$') then
      return wallet||'{"status":"save_conflict"}'::jsonb;
    end if;

    if offer.delivery='relic' then
      -- Existing crafting consumes individual claims. Synthetic IDs cannot
      -- collide with a scanner barcode, and a claim is never overwritten.
      expansion:='{"claims":{},"equipped":{},"eggs":{},"skins":{}}'::jsonb||expansion;
      if exists(select from jsonb_each(expansion) where key in ('claims','equipped','eggs','skins')
          and jsonb_typeof(value)<>'object') then
        return wallet||'{"status":"save_conflict"}'::jsonb;
      end if;
      additions:='{}'::jsonb;
      for i in 1..(offer.units + case when p_item='relic20' then 1 else 0 end) loop
        claim_id:='ST-'||p_request_id::text||'-'||i;
        if (expansion->'claims') ? claim_id then return wallet||'{"status":"save_conflict"}'::jsonb; end if;
        additions:=additions||jsonb_build_object(claim_id,jsonb_build_object(
          'kind',case when i>offer.units then 'key' else 'fragment' end,'element',p_options->'element'));
      end loop;
      expansion:=jsonb_set(expansion,'{claims}',(expansion->'claims')||additions);
      next_payload:=jsonb_set(saved.payload,'{data,monsterDiscoveryExpansion}',to_jsonb(expansion::text));
    else
      for entry in select * from jsonb_each_text(additions) loop
        stack:=coalesce((inventory->>entry.key)::integer,0)+entry.value::integer;
        if stack>9999 then return wallet||'{"status":"storage_full"}'::jsonb; end if;
        inventory:=inventory||jsonb_build_object(entry.key,stack);
      end loop;
      next_payload:=jsonb_set(saved.payload,'{data,monsterInventory}',to_jsonb(inventory::text));
    end if;
    if octet_length(next_payload::text)>2097152 then return wallet||'{"status":"storage_full"}'::jsonb; end if;

    update public.player_saves set payload=next_payload, revision=revision+1, updated_at=clock_timestamp()
      where user_id=hunter and revision=p_expected_revision returning * into saved;
    if not found or saved.revision<>p_expected_revision+1 or
       saved.payload#>'{data,monsterInventory}' is distinct from next_payload#>'{data,monsterInventory}' or
       saved.payload#>'{data,monsterDiscoveryExpansion}' is distinct from next_payload#>'{data,monsterDiscoveryExpansion}' then
      raise exception 'Save changed during purchase' using errcode='40001';
    end if;
    next_revision:=saved.revision;
  end if;

  insert into private.seeker_token_ledger(user_id,version,kind,amount,balance,request_id,bundle_options,bundle_revision)
    values(hunter,p_expected_version+1,p_item,-offer.price,available-offer.price,p_request_id,p_options,next_revision);
  return private.ascension_snapshot(hunter)||jsonb_build_object('status','spent','revision',next_revision);
end
$$;

create function public.scanborn_upgrade_bundle(
  p_expected_user uuid, p_item text, p_options jsonb, p_request_id uuid,
  p_expected_version bigint, p_expected_revision bigint
) returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_upgrade_bundle(p_expected_user,p_item,p_options,p_request_id,p_expected_version,p_expected_revision)
$$;
revoke all on function private.scanborn_upgrade_bundle(uuid,text,jsonb,uuid,bigint,bigint),
  public.scanborn_upgrade_bundle(uuid,text,jsonb,uuid,bigint,bigint) from public,anon,authenticated,service_role;
grant execute on function private.scanborn_upgrade_bundle(uuid,text,jsonb,uuid,bigint,bigint),
  public.scanborn_upgrade_bundle(uuid,text,jsonb,uuid,bigint,bigint) to authenticated;

notify pgrst, 'reload schema';
commit;
