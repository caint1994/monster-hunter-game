-- Extend the existing private catalogue and claim functions. No grants, data changes or gifts.
-- Keep the legacy forms array for pending bundles, existing custom gifts and request retries.
begin;
CREATE OR REPLACE FUNCTION scanborn_gifting.catalog_data()
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
select '{
  "bundleId": "epic_legendary_trio",
  "rarities": [
    "Common",
    "Uncommon",
    "Rare",
    "Epic",
    "Legendary"
  ],
  "families": [
    {
      "id": "fire",
      "name": "Fire",
      "mythical": false,
      "forms": [
        "Emberfang",
        "Blazetail",
        "Infernodrake"
      ],
      "species": [
        "Emberfang",
        "Blazetail",
        "Infernodrake"
      ]
    },
    {
      "id": "water",
      "name": "Water",
      "mythical": false,
      "forms": [
        "Tideclaw",
        "Riptalon",
        "Abyssalord"
      ],
      "species": [
        "Tideclaw",
        "Riptalon",
        "Abyssalord"
      ]
    },
    {
      "id": "electric",
      "name": "Electric",
      "mythical": false,
      "forms": [
        "Voltbit",
        "Sparkstrike",
        "Thundermaw"
      ],
      "species": [
        "Voltrix",
        "Stormvex",
        "Thundermaw"
      ]
    },
    {
      "id": "nature",
      "name": "Nature",
      "mythical": false,
      "forms": [
        "Mossback",
        "Thornhorn",
        "Elderbloom"
      ],
      "species": [
        "Mossback",
        "Briarhorn",
        "Elderbloom"
      ]
    },
    {
      "id": "shadow",
      "name": "Burrow",
      "mythical": false,
      "forms": [
        "Burrowbit",
        "Cragclaw",
        "Tremormaw"
      ],
      "species": [
        "Terravex",
        "Cragclaw",
        "Tremormaw"
      ]
    },
    {
      "id": "ice",
      "name": "Ice",
      "mythical": false,
      "forms": [
        "Frosthorn",
        "Glacierfang",
        "Frosttitan"
      ],
      "species": [
        "Frosthorn",
        "Glacierfang",
        "Frosttitan"
      ]
    },
    {
      "id": "stone",
      "name": "Stone",
      "mythical": false,
      "forms": [
        "Pebblit",
        "Cragroller",
        "Monolithorn"
      ],
      "species": [
        "Gravolith",
        "Bouldrake",
        "Monolithorn"
      ]
    },
    {
      "id": "wind",
      "name": "Wind",
      "mythical": false,
      "forms": [
        "Zephylet",
        "Gustrel",
        "Tempestalon"
      ],
      "species": [
        "Zephyris",
        "Gustrel",
        "Tempestalon"
      ]
    },
    {
      "id": "light",
      "name": "Light",
      "mythical": false,
      "forms": [
        "Glimoth",
        "Prismwing",
        "Sunweaver"
      ],
      "species": [
        "Luminala",
        "Prismwing",
        "Solmystra"
      ]
    },
    {
      "id": "metal",
      "name": "Metal",
      "mythical": false,
      "forms": [
        "Rivetick",
        "Gearmantis",
        "Steelarchon"
      ],
      "species": [
        "Ferravex",
        "Gearmantis",
        "Steelarchon"
      ]
    },
    {
      "id": "venom",
      "name": "Venom",
      "mythical": false,
      "forms": [
        "Nibblisk",
        "Venomcoil",
        "Scorpionyx"
      ],
      "species": [
        "Virofang",
        "Venomcoil",
        "Scorpionyx"
      ]
    },
    {
      "id": "cosmic",
      "name": "Cosmic",
      "mythical": false,
      "forms": [
        "Orblet",
        "Nebuloom",
        "Astralume"
      ],
      "species": [
        "Psionyx",
        "Nebuloom",
        "Astralume"
      ]
    },
    {
      "id": "magma",
      "name": "Magma",
      "mythical": false,
      "forms": [
        "Cindercub",
        "Lavabastion",
        "Volcanox"
      ],
      "species": [
        "Cindercub",
        "Lavabastion",
        "Volcanox"
      ]
    },
    {
      "id": "smoke",
      "name": "Smoke",
      "mythical": false,
      "forms": [
        "Sootling",
        "Ashveil",
        "Smokewraith"
      ],
      "species": [
        "Cindergeist",
        "Mourveil",
        "Smokewraith"
      ]
    },
    {
      "id": "reef",
      "name": "Reef",
      "mythical": false,
      "forms": [
        "Finbit",
        "Coralblade",
        "Reefrazor"
      ],
      "species": [
        "Razorfinn",
        "Coralith",
        "Reefrazor"
      ]
    },
    {
      "id": "tide",
      "name": "Tide",
      "mythical": false,
      "forms": [
        "Bubblefin",
        "Pearlfin",
        "Tidalume"
      ],
      "species": [
        "Aquavelle",
        "Pearlora",
        "Tidalume"
      ]
    },
    {
      "id": "mythfire",
      "name": "Mythical Fire",
      "mythical": true,
      "forms": [
        "Lavabud",
        "Lavarok",
        "Lavathan"
      ],
      "species": [
        "Lavathan"
      ]
    },
    {
      "id": "mythwater",
      "name": "Mythical Water",
      "mythical": true,
      "forms": [
        "Kraklet",
        "Krakthul",
        "Krakenor"
      ],
      "species": [
        "Krakenor"
      ]
    },
    {
      "id": "mythearth",
      "name": "Mythical Earth",
      "mythical": true,
      "forms": [
        "Oakling",
        "Oakent",
        "Oaklord"
      ],
      "species": [
        "Oaklord"
      ]
    },
    {
      "id": "mythelectric",
      "name": "Mythical Electric",
      "mythical": true,
      "forms": [
        "Voltclaw",
        "Sparkraptor",
        "Thundoraptor"
      ],
      "species": [
        "Thundoraptor"
      ]
    }
  ],
  "items": [
    {
      "id": "potion",
      "name": "Healing Potion"
    },
    {
      "id": "battery",
      "name": "Signal Battery"
    },
    {
      "id": "shield",
      "name": "Shield Capsule"
    },
    {
      "id": "training",
      "name": "Training Essence Crystal"
    },
    {
      "id": "crystal",
      "name": "Rare Crystal"
    },
    {
      "id": "stat_hp",
      "name": "Vitality Crystal"
    },
    {
      "id": "stat_attack",
      "name": "Power Crystal"
    },
    {
      "id": "stat_defence",
      "name": "Guardian Crystal"
    },
    {
      "id": "stat_specialAttack",
      "name": "Elemental Crystal"
    },
    {
      "id": "stat_specialDefence",
      "name": "Spirit Crystal"
    },
    {
      "id": "stat_speed",
      "name": "Velocity Crystal"
    }
  ]
}'::jsonb;
$function$;

CREATE OR REPLACE FUNCTION scanborn_gifting.normalize_rewards(input jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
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
      if reward - array['type','familyId','rarity','level','species'] <> '{}'::jsonb then
        raise exception 'Unsupported monster fields' using errcode = '22023';
      end if;
      select value into family from jsonb_array_elements(catalogue->'families') where value->>'id' = reward->>'familyId';
      rarity := reward->>'rarity';
      if family is null or rarity is null or
        ((family->>'mythical')::boolean and rarity <> 'Mythical') or
        (not (family->>'mythical')::boolean and not (catalogue->'rarities' ? rarity)) then
        raise exception 'Unknown family or incompatible rarity' using errcode = '22023';
      end if;
      -- A selected species is validated against its exact family, never inferred from level.
      if reward ? 'species' and (jsonb_typeof(reward->'species') is distinct from 'string'
        or not (family->'species' ? (reward->>'species'))) then
        raise exception 'Unknown species or incompatible family' using errcode = '22023';
      end if;
      amount := coalesce(reward->>'level', '1');
      if (reward ? 'level' and jsonb_typeof(reward->'level') <> 'number') or amount !~ '^[0-9]{1,3}$' then
        raise exception 'Level must be an integer from 1 to 100' using errcode = '22023';
      end if;
      if amount::integer not between 1 and 100 then
        raise exception 'Level must be an integer from 1 to 100' using errcode = '22023';
      end if;
      result := result || jsonb_build_array(jsonb_build_object('type','monster','familyId',family->>'id',
        'rarity',rarity,'level',amount::integer)
        || case when reward ? 'species' then jsonb_build_object('species',reward->>'species') else '{}'::jsonb end);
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
$function$;

CREATE OR REPLACE FUNCTION scanborn_gifting.claim_gift(p_gift_id uuid, p_expected_revision bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  -- The live project has the wild-encounter guard; older isolated schemas
  -- predate that subsystem. Preserve the check whenever it is installed.
  if pg_catalog.to_regprocedure('private.scanborn_assert_no_pending_wild(uuid)') is not null then
    perform private.scanborn_assert_no_pending_wild(hunter);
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
      if reward ? 'species' then
        -- Standalone monsters retain their chosen species at every level.
        form := reward->>'species';
        monster := (reward - array['type','species']) || jsonb_build_object('name',form,
          'element',family->>'name','abilityUnlocked',(reward->>'level')::integer >= 50);
        monsters := monsters || jsonb_build_array(monster);
        if not bestiary ? form then bestiary := bestiary || jsonb_build_array(form); end if;
      else
        -- Old pending gifts and interrupted legacy requests keep their original semantics.
        stage := case when (reward->>'level')::integer >= 25 then 2 when (reward->>'level')::integer >= 10 then 1 else 0 end;
        monster := (reward - 'type') || jsonb_build_object('name',family->'forms'->>stage,
          'element',family->>'name','abilityUnlocked',(reward->>'level')::integer >= 50);
        monsters := monsters || jsonb_build_array(monster);
        for i in 0..stage loop
          form := family->'forms'->>i;
          if not bestiary ? form then bestiary := bestiary || jsonb_build_array(form); end if;
        end loop;
      end if;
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
$function$;

commit;
