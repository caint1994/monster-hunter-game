-- Completes the existing manually installed gifting foundation without replacing
-- developers, gifts, player saves, or the revision-controlled save writer.
-- No developer enrollment and no gifts are issued by this migration.
begin;

create schema if not exists scanborn_gifting;
revoke all on schema scanborn_gifting from public, anon, authenticated;
grant usage on schema scanborn_gifting to authenticated;
alter default privileges in schema scanborn_gifting revoke execute on functions from public;

create table if not exists scanborn_gifting.developers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists scanborn_gifting.gifts (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id),
  recipient_id uuid not null references auth.users(id),
  request_id uuid not null,
  rewards jsonb not null check (jsonb_typeof(rewards) = 'array'
    and jsonb_array_length(rewards) between 1 and 50 and octet_length(rewards::text) <= 65536),
  message text not null default '' check (char_length(message) <= 1000),
  created_at timestamptz not null default now(),
  claimed_at timestamptz check (claimed_at is null or claimed_at >= created_at),
  unique (sender_id, request_id)
);
alter table scanborn_gifting.gifts add column if not exists request_spec jsonb;
alter table scanborn_gifting.gifts add column if not exists seen_at timestamptz;
alter table scanborn_gifting.gifts add column if not exists claim_revision bigint;
alter table scanborn_gifting.developers enable row level security;
alter table scanborn_gifting.gifts enable row level security;
revoke all on all tables in schema scanborn_gifting from public, anon, authenticated;
create index if not exists scanborn_gifts_pending on scanborn_gifting.gifts (recipient_id, created_at, id)
  where claimed_at is null;
create index if not exists scanborn_gifts_received on scanborn_gifting.gifts (recipient_id, created_at desc, id desc);
create index if not exists scanborn_gifts_sent on scanborn_gifting.gifts (sender_id, created_at desc, id desc);

-- Authorization always comes from current database rows, never user_metadata,
-- a browser email comparison, or a stale JWT developer flag.
create or replace function scanborn_gifting.require_user()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare hunter uuid := auth.uid();
begin
  if hunter is null or not exists (
    select 1 from auth.users where id = hunter and email_confirmed_at is not null
      and not coalesce(is_anonymous, false) and deleted_at is null
      and (banned_until is null or banned_until <= now())
  ) then
    raise exception 'A verified, active account is required' using errcode = '42501';
  end if;
  return hunter;
end;
$$;

create or replace function scanborn_gifting.gift_access()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare hunter uuid := scanborn_gifting.require_user();
begin
  return exists (select 1 from scanborn_gifting.developers where user_id = hunter);
end;
$$;

-- Keep this catalogue aligned with script.js. Mythical families can only receive
-- Mythical rarity; the random trio uses the sixteen ordinary families.
create or replace function scanborn_gifting.catalog_data()
returns jsonb language sql immutable set search_path = '' as $$
select '{
  "bundleId":"epic_legendary_trio",
  "rarities":["Common","Uncommon","Rare","Epic","Legendary"],
  "families":[
    {"id":"fire","name":"Fire","mythical":false,"forms":["Emberfang","Blazetail","Infernodrake"]},
    {"id":"water","name":"Water","mythical":false,"forms":["Tideclaw","Riptalon","Abyssalord"]},
    {"id":"electric","name":"Electric","mythical":false,"forms":["Voltbit","Sparkstrike","Thundermaw"]},
    {"id":"nature","name":"Nature","mythical":false,"forms":["Mossback","Thornhorn","Elderbloom"]},
    {"id":"shadow","name":"Burrow","mythical":false,"forms":["Burrowbit","Cragclaw","Tremormaw"]},
    {"id":"ice","name":"Ice","mythical":false,"forms":["Frosthorn","Glacierfang","Frosttitan"]},
    {"id":"stone","name":"Stone","mythical":false,"forms":["Pebblit","Cragroller","Monolithorn"]},
    {"id":"wind","name":"Wind","mythical":false,"forms":["Zephylet","Gustrel","Tempestalon"]},
    {"id":"light","name":"Light","mythical":false,"forms":["Glimoth","Prismwing","Sunweaver"]},
    {"id":"metal","name":"Metal","mythical":false,"forms":["Rivetick","Gearmantis","Steelarchon"]},
    {"id":"venom","name":"Venom","mythical":false,"forms":["Nibblisk","Venomcoil","Scorpionyx"]},
    {"id":"cosmic","name":"Cosmic","mythical":false,"forms":["Orblet","Nebuloom","Astralume"]},
    {"id":"magma","name":"Magma","mythical":false,"forms":["Cindercub","Lavabastion","Volcanox"]},
    {"id":"smoke","name":"Smoke","mythical":false,"forms":["Sootling","Ashveil","Smokewraith"]},
    {"id":"reef","name":"Reef","mythical":false,"forms":["Finbit","Coralblade","Reefrazor"]},
    {"id":"tide","name":"Tide","mythical":false,"forms":["Bubblefin","Pearlfin","Tidalume"]},
    {"id":"mythfire","name":"Mythical Fire","mythical":true,"forms":["Lavabud","Lavarok","Lavathan"]},
    {"id":"mythwater","name":"Mythical Water","mythical":true,"forms":["Kraklet","Krakthul","Krakenor"]},
    {"id":"mythearth","name":"Mythical Earth","mythical":true,"forms":["Oakling","Oakent","Oaklord"]},
    {"id":"mythelectric","name":"Mythical Electric","mythical":true,"forms":["Voltclaw","Sparkraptor","Thundoraptor"]}
  ],
  "items":[
    {"id":"potion","name":"Healing Potion"},{"id":"battery","name":"Signal Battery"},
    {"id":"shield","name":"Shield Capsule"},{"id":"training","name":"Training Essence Crystal"},
    {"id":"crystal","name":"Rare Crystal"},{"id":"stat_hp","name":"Vitality Crystal"},
    {"id":"stat_attack","name":"Power Crystal"},{"id":"stat_defence","name":"Guardian Crystal"},
    {"id":"stat_specialAttack","name":"Elemental Crystal"},
    {"id":"stat_specialDefence","name":"Spirit Crystal"},{"id":"stat_speed","name":"Velocity Crystal"}
  ]
}'::jsonb;
$$;

create or replace function scanborn_gifting.gift_catalog()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform scanborn_gifting.require_user();
  return scanborn_gifting.catalog_data();
end;
$$;

create or replace function scanborn_gifting.normalize_rewards(input jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare reward jsonb; family jsonb; catalogue jsonb := scanborn_gifting.catalog_data();
  result jsonb := '[]'; amount text; rarity text;
begin
  if input is null or jsonb_typeof(input) <> 'array' then
    raise exception 'Rewards must be an array' using errcode = '22023';
  end if;
  if jsonb_array_length(input) not between 1 and 50 or octet_length(input::text) > 65536 then
    raise exception 'Choose between 1 and 50 rewards' using errcode = '22023';
  end if;
  for reward in select value from jsonb_array_elements(input) loop
    if jsonb_typeof(reward) <> 'object' then
      raise exception 'Invalid reward' using errcode = '22023';
    end if;
    if reward->>'type' = 'bundle' then
      if jsonb_array_length(input) <> 1 or reward <> '{"type":"bundle","id":"epic_legendary_trio"}'::jsonb then
        raise exception 'Invalid bundle' using errcode = '22023';
      end if;
      result := result || jsonb_build_array(reward);
    elsif reward->>'type' = 'monster' then
      if reward - array['type','familyId','rarity','level'] <> '{}'::jsonb then
        raise exception 'Unsupported monster fields' using errcode = '22023';
      end if;
      select value into family from jsonb_array_elements(catalogue->'families') where value->>'id' = reward->>'familyId';
      rarity := reward->>'rarity';
      if family is null or rarity is null or
        ((family->>'mythical')::boolean and rarity <> 'Mythical') or
        (not (family->>'mythical')::boolean and not (catalogue->'rarities' ? rarity)) then
        raise exception 'Unknown family or incompatible rarity' using errcode = '22023';
      end if;
      amount := coalesce(reward->>'level', '1');
      if (reward ? 'level' and jsonb_typeof(reward->'level') <> 'number') or amount !~ '^[0-9]{1,3}$' then
        raise exception 'Level must be an integer from 1 to 100' using errcode = '22023';
      end if;
      if amount::integer not between 1 and 100 then
        raise exception 'Level must be an integer from 1 to 100' using errcode = '22023';
      end if;
      result := result || jsonb_build_array(jsonb_build_object('type','monster','familyId',family->>'id',
        'rarity',rarity,'level',amount::integer));
    elsif reward->>'type' = 'item' then
      if reward - array['type','itemId','quantity'] <> '{}'::jsonb or not exists (
        select 1 from jsonb_array_elements(catalogue->'items') where value->>'id' = reward->>'itemId'
      ) then raise exception 'Unknown item' using errcode = '22023'; end if;
      amount := reward->>'quantity';
      if amount is null or jsonb_typeof(reward->'quantity') <> 'number' or amount !~ '^[0-9]{1,3}$' then
        raise exception 'Quantity must be an integer from 1 to 999' using errcode = '22023';
      end if;
      if amount::integer not between 1 and 999 then
        raise exception 'Quantity must be an integer from 1 to 999' using errcode = '22023';
      end if;
      result := result || jsonb_build_array(jsonb_build_object('type','item','itemId',reward->>'itemId','quantity',amount::integer));
    else
      raise exception 'Unknown reward type' using errcode = '22023';
    end if;
  end loop;
  return result;
end;
$$;

create or replace function scanborn_gifting.send_gift(p_email text, p_rewards jsonb, p_message text, p_request_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare sender uuid := scanborn_gifting.require_user(); recipient uuid; gift_id uuid := gen_random_uuid();
  recipient_email text := lower(btrim(p_email)); note text := btrim(coalesce(p_message,''));
  spec jsonb; normalized jsonb; resolved jsonb := '[]'; reward jsonb; family jsonb;
  old_gift scanborn_gifting.gifts%rowtype; position integer := 0; monster_level integer;
begin
  if not exists (select 1 from scanborn_gifting.developers where user_id = sender) then
    raise exception 'Developer access required' using errcode = '42501';
  end if;
  if p_request_id is null or recipient_email is null or char_length(recipient_email) > 254 or
    recipient_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or char_length(note) > 1000 then
    raise exception 'Invalid recipient, message, or request ID' using errcode = '22023';
  end if;
  normalized := scanborn_gifting.normalize_rewards(p_rewards);
  spec := jsonb_build_object('email',recipient_email,'rewards',normalized,'message',note);
  -- Serialize duplicate sends before randomizing: retries return the same draw.
  perform pg_advisory_xact_lock(hashtextextended(sender::text || ':' || p_request_id::text, 20261210));
  select * into old_gift from scanborn_gifting.gifts where sender_id = sender and request_id = p_request_id;
  if found then
    if old_gift.request_spec is distinct from spec then
      raise exception 'This request ID was already used for a different gift' using errcode = '22023';
    end if;
    return old_gift.id;
  end if;
  select id into recipient from auth.users where lower(auth.users.email) = recipient_email
    and email_confirmed_at is not null and not coalesce(is_anonymous,false)
    and deleted_at is null and (banned_until is null or banned_until <= now());
  if recipient is null then raise exception 'Verified recipient not found' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(recipient::text, 20261212));
  if (select count(*) from scanborn_gifting.gifts where recipient_id = recipient and claimed_at is null) >= 100 then
    raise exception 'This player already has 100 pending gifts' using errcode = '22023';
  end if;
  if normalized->0->>'type' = 'bundle' then
    normalized := '[]';
    for family in select value from jsonb_array_elements(scanborn_gifting.catalog_data()->'families')
      where not (value->>'mythical')::boolean order by random() limit 3 loop
      position := position + 1;
      normalized := normalized || jsonb_build_array(jsonb_build_object('type','monster','familyId',family->>'id',
        'rarity',case when position = 3 then 'Legendary' else 'Epic' end,'level',1));
    end loop;
  end if;
  position := 0;
  for reward in select value from jsonb_array_elements(normalized) loop
    position := position + 1;
    if reward->>'type' = 'monster' then
      monster_level := (reward->>'level')::integer;
      reward := reward || jsonb_build_object('barcode','GIFT-' || gift_id::text || '-' || position,
        'xp',0,'attack',15 + 2 * (monster_level-1),'defence',15 + (monster_level-1));
    end if;
    resolved := resolved || jsonb_build_array(reward);
  end loop;
  insert into scanborn_gifting.gifts(id,sender_id,recipient_id,request_id,rewards,message,request_spec)
    values(gift_id,sender,recipient,p_request_id,resolved,note,spec);
  return gift_id;
end;
$$;

create or replace function scanborn_gifting.pending_gifts()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare hunter uuid := scanborn_gifting.require_user(); result jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'rewards',rewards,'message',message,
    'created_at',created_at,'claimed_at',claimed_at,'seen_at',seen_at) order by created_at,id),'[]')
    into result from scanborn_gifting.gifts where recipient_id = hunter and claimed_at is null;
  return result;
end;
$$;

create or replace function scanborn_gifting.gift_history(p_before timestamptz, p_before_id uuid, p_limit integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare hunter uuid := scanborn_gifting.require_user(); developer boolean; result jsonb; more boolean;
begin
  if p_limit is null or p_limit not between 1 and 100 or ((p_before is null) <> (p_before_id is null)) then
    raise exception 'Invalid history page' using errcode = '22023';
  end if;
  developer := exists (select 1 from scanborn_gifting.developers where user_id = hunter);
  with page as (
    select g.*, row_number() over (order by g.created_at desc,g.id desc) as row_number
    from scanborn_gifting.gifts g
    where (g.recipient_id = hunter or developer)
      and (p_before is null or (g.created_at,g.id) < (p_before,p_before_id))
    order by g.created_at desc,g.id desc limit p_limit + 1
  ) select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'rewards',p.rewards,'message',p.message,
      'created_at',p.created_at,'claimed_at',p.claimed_at,'seen_at',p.seen_at,'claim_revision',p.claim_revision,
      'recipient_email',case when developer then u.email else null end,
      'direction',case when p.recipient_id = hunter then 'received' else 'sent' end)
      order by p.created_at desc,p.id desc) filter (where p.row_number <= p_limit),'[]'),
      coalesce(bool_or(p.row_number > p_limit), false)
    into result, more from page p left join auth.users u on u.id = p.recipient_id;
  return jsonb_build_object('gifts',result,'has_more',more);
end;
$$;

create or replace function scanborn_gifting.mark_seen(p_gift_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare hunter uuid := scanborn_gifting.require_user();
begin
  update scanborn_gifting.gifts set seen_at = coalesce(seen_at, now()) where id = p_gift_id and recipient_id = hunter;
  if not found then raise exception 'Gift not found' using errcode = '42501'; end if;
end;
$$;

create or replace function scanborn_gifting.claim_gift(p_gift_id uuid, p_expected_revision bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare hunter uuid := scanborn_gifting.require_user(); gift scanborn_gifting.gifts%rowtype;
  saved public.player_saves%rowtype; next_payload jsonb; save_data jsonb; entry record;
  monsters jsonb; inventory jsonb; bestiary jsonb; reward jsonb; family jsonb; monster jsonb;
  item_count integer; stage integer; i integer; form text;
  changed_monsters boolean := false; changed_inventory boolean := false;
  catalogue jsonb := scanborn_gifting.catalog_data();
  save_keys text[] := array['monsterCollection','monsterBestiary','monsterInventory','monsterRewardBarcodes',
    'monsterRegionProgress','monsterRegionBossMedals','monsterChampionshipWins','monsterHunterEconomy',
    'monsterHunterMissions','monsterDiscoveryExpansion'];
begin
  if p_gift_id is null or p_expected_revision is null or p_expected_revision < 1 then
    raise exception 'Invalid gift or save revision' using errcode = '22023';
  end if;
  -- Reject a foreign ID before any save lookup. No caller-supplied recipient.
  if not exists (select 1 from scanborn_gifting.gifts where id = p_gift_id and recipient_id = hunter) then
    raise exception 'Gift not found' using errcode = '42501';
  end if;
  -- Consistent lock order: all claims lock the save first, then the gift.
  -- write_player_save also locks this same row and uses revision CAS.
  select * into saved from public.player_saves where user_id = hunter for update;
  if not found then
    raise exception 'Open Play with my account before claiming gifts' using errcode = '22023';
  end if;
  select * into gift from scanborn_gifting.gifts where id = p_gift_id and recipient_id = hunter for update;
  if gift.claimed_at is not null then
    -- A lost HTTP response can retry safely. Return TODAY'S save, never an old
    -- claim snapshot which would undo progress made after the original claim.
    return jsonb_build_object('gift_id',gift.id,'already_claimed',true,'payload',saved.payload,
      'revision',saved.revision,'schema_version',saved.schema_version,'updated_at',saved.updated_at);
  end if;
  if saved.revision <> p_expected_revision then
    raise exception 'Save conflict; refresh your account before claiming' using errcode = '40001';
  end if;
  next_payload := saved.payload;
  save_data := next_payload->'data';
  if saved.schema_version <> 45 or next_payload->>'format' is distinct from 'monster-hunter' or
    next_payload->'version' is distinct from '45'::jsonb or jsonb_typeof(save_data) is distinct from 'object' then
    raise exception 'Unsupported save; your progress has not been changed' using errcode = '22023';
  end if;
  if (select count(*) from jsonb_object_keys(save_data)) <> cardinality(save_keys) or not save_data ?& save_keys then
    raise exception 'Incomplete save; your progress has not been changed' using errcode = '22023';
  end if;
  for entry in select key,value from jsonb_each(save_data) loop
    if entry.value <> 'null'::jsonb then
      if jsonb_typeof(entry.value) <> 'string' then
        raise exception 'Invalid save value' using errcode = '22023';
      end if;
      perform (save_data->>entry.key)::jsonb;
    end if;
  end loop;
  monsters := coalesce((save_data->>'monsterCollection')::jsonb, '[]');
  inventory := coalesce((save_data->>'monsterInventory')::jsonb, '{}');
  bestiary := coalesce((save_data->>'monsterBestiary')::jsonb, '[]');
  if jsonb_typeof(monsters) <> 'array' or jsonb_typeof(inventory) <> 'object' or jsonb_typeof(bestiary) <> 'array' then
    raise exception 'Unreadable collection or inventory; your progress has not been changed' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(monsters) where jsonb_typeof(value) <> 'object'
      or jsonb_typeof(value->'barcode') is distinct from 'string' or jsonb_typeof(value->'familyId') is distinct from 'string')
    or exists (select 1 from jsonb_array_elements(bestiary) where jsonb_typeof(value) <> 'string') then
    raise exception 'Invalid collection or species guide' using errcode = '22023';
  end if;
  for entry in select key,value from jsonb_each(inventory) loop
    if not exists (select 1 from jsonb_array_elements(catalogue->'items') where value->>'id' = entry.key)
      or jsonb_typeof(entry.value) <> 'number' or entry.value::text !~ '^[0-9]{1,4}$' then
      raise exception 'Invalid saved inventory' using errcode = '22023';
    end if;
  end loop;
  for reward in select value from jsonb_array_elements(gift.rewards) loop
    if reward->>'type' = 'monster' then
      perform scanborn_gifting.normalize_rewards(jsonb_build_array(reward - array['barcode','xp','attack','defence']));
      select value into family from jsonb_array_elements(catalogue->'families') where value->>'id' = reward->>'familyId';
      if family is null or jsonb_typeof(reward->'barcode') is distinct from 'string'
        or length(reward->>'barcode') < 1 or jsonb_typeof(reward->'level') is distinct from 'number'
        or reward->'xp' is distinct from '0'::jsonb
        or reward->'attack' is distinct from to_jsonb(15 + 2 * ((reward->>'level')::integer - 1))
        or reward->'defence' is distinct from to_jsonb(15 + (reward->>'level')::integer - 1) then
        raise exception 'Gift needs developer review' using errcode = '22023';
      end if;
      if exists (select 1 from jsonb_array_elements(monsters) where value->>'barcode' = reward->>'barcode') then
        raise exception 'Gift identity already present; contact the developer' using errcode = '22023';
      end if;
      stage := case when (reward->>'level')::integer >= 25 then 2 when (reward->>'level')::integer >= 10 then 1 else 0 end;
      monster := (reward - 'type') || jsonb_build_object('name',family->'forms'->>stage,
        'element',family->>'name','abilityUnlocked',(reward->>'level')::integer >= 50);
      monsters := monsters || jsonb_build_array(monster);
      for i in 0..stage loop
        form := family->'forms'->>i;
        if not bestiary ? form then bestiary := bestiary || jsonb_build_array(form); end if;
      end loop;
      changed_monsters := true;
    elsif reward->>'type' = 'item' then
      perform scanborn_gifting.normalize_rewards(jsonb_build_array(reward));
      if not exists (select 1 from jsonb_array_elements(catalogue->'items') where value->>'id' = reward->>'itemId')
        or (reward->>'quantity')::integer not between 1 and 999 then
        raise exception 'Gift needs developer review' using errcode = '22023';
      end if;
      item_count := coalesce((inventory->>(reward->>'itemId'))::integer,0) + (reward->>'quantity')::integer;
      if item_count > 9999 then
        raise exception 'Inventory limit reached; use some items before claiming this gift' using errcode = '22023';
      end if;
      inventory := jsonb_set(inventory,array[reward->>'itemId'],to_jsonb(item_count),true);
      changed_inventory := true;
    else raise exception 'Gift needs developer review' using errcode = '22023';
    end if;
  end loop;
  if changed_monsters then
    next_payload := jsonb_set(next_payload,'{data,monsterCollection}',to_jsonb(monsters::text));
    next_payload := jsonb_set(next_payload,'{data,monsterBestiary}',to_jsonb(bestiary::text));
  end if;
  if changed_inventory then next_payload := jsonb_set(next_payload,'{data,monsterInventory}',to_jsonb(inventory::text)); end if;
  -- The existing size constraint and invite-reward trigger still run here.
  -- Any failure rolls back inventory, collection, revision AND claim status.
  update public.player_saves set payload = next_payload, revision = revision + 1, updated_at = now()
    where user_id = hunter returning * into saved;
  update scanborn_gifting.gifts set claimed_at = now(), seen_at = coalesce(seen_at, now()), claim_revision = saved.revision
    where id = gift.id;
  return jsonb_build_object('gift_id',gift.id,'already_claimed',false,'payload',saved.payload,
    'revision',saved.revision,'schema_version',saved.schema_version,'updated_at',saved.updated_at);
end;
$$;

-- PostgREST endpoints are invokers; privileged implementations are in the
-- unexposed schema, with explicit EXECUTE grants and their own authorization.
create or replace function public.scanborn_gift_access()
returns boolean language sql security invoker set search_path = '' as $$ select scanborn_gifting.gift_access(); $$;
create or replace function public.scanborn_gift_catalog()
returns jsonb language sql security invoker set search_path = '' as $$ select scanborn_gifting.gift_catalog(); $$;
create or replace function public.scanborn_send_gift(p_email text,p_rewards jsonb,p_message text,p_request_id uuid)
returns uuid language sql security invoker set search_path = '' as $$ select scanborn_gifting.send_gift(p_email,p_rewards,p_message,p_request_id); $$;
create or replace function public.scanborn_pending_gifts()
returns jsonb language sql security invoker set search_path = '' as $$ select scanborn_gifting.pending_gifts(); $$;
create or replace function public.scanborn_gift_history(p_before timestamptz default null,p_before_id uuid default null,p_limit integer default 25)
returns jsonb language sql security invoker set search_path = '' as $$ select scanborn_gifting.gift_history(p_before,p_before_id,p_limit); $$;
create or replace function public.scanborn_mark_gift_seen(p_gift_id uuid)
returns void language sql security invoker set search_path = '' as $$ select scanborn_gifting.mark_seen(p_gift_id); $$;
create or replace function public.scanborn_claim_gift(p_gift_id uuid,p_expected_revision bigint)
returns jsonb language sql security invoker set search_path = '' as $$ select scanborn_gifting.claim_gift(p_gift_id,p_expected_revision); $$;

revoke all on all functions in schema scanborn_gifting from public, anon, authenticated;
grant execute on function scanborn_gifting.gift_access(), scanborn_gifting.gift_catalog(),
  scanborn_gifting.send_gift(text,jsonb,text,uuid), scanborn_gifting.pending_gifts(),
  scanborn_gifting.gift_history(timestamptz,uuid,integer), scanborn_gifting.mark_seen(uuid),
  scanborn_gifting.claim_gift(uuid,bigint) to authenticated;
revoke all on function public.scanborn_gift_access(), public.scanborn_gift_catalog(),
  public.scanborn_send_gift(text,jsonb,text,uuid), public.scanborn_pending_gifts(),
  public.scanborn_gift_history(timestamptz,uuid,integer), public.scanborn_mark_gift_seen(uuid),
  public.scanborn_claim_gift(uuid,bigint) from public, anon, authenticated;
grant execute on function public.scanborn_gift_access(), public.scanborn_gift_catalog(),
  public.scanborn_send_gift(text,jsonb,text,uuid), public.scanborn_pending_gifts(),
  public.scanborn_gift_history(timestamptz,uuid,integer), public.scanborn_mark_gift_seen(uuid),
  public.scanborn_claim_gift(uuid,bigint) to authenticated;
notify pgrst, 'reload schema';
commit;
