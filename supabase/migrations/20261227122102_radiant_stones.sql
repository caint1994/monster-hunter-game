-- One immutable purchase-unit reference per stone. Sales are disabled.
-- Only a future trusted payment fulfiller may issue rows. Player saves,
-- inventory, gifts and restores never mint stones or reset a spent unit.
begin;
create table private.radiant_stones (
  purchase_unit text primary key check (length(purchase_unit) between 1 and 256),
  user_id uuid not null references auth.users(id) on delete cascade,
  issued_at timestamptz not null default now(),
  spent_at timestamptz,
  spent_on text,
  check ((spent_at is null) = (spent_on is null)),
  unique (user_id, spent_on)
);
alter table private.radiant_stones enable row level security;
revoke all on private.radiant_stones from public, anon, authenticated, service_role;
create index radiant_stones_available on private.radiant_stones(user_id,issued_at,purchase_unit)
  where spent_at is null;

-- The expected user is a consistency check for a tab that changes sessions.
-- Ownership always comes from the verified account associated with auth.uid().
create function private.scanborn_radiant_stones(p_expected_user uuid)
returns bigint language plpgsql stable security definer set search_path = '' as $$
declare hunter uuid := scanborn_gifting.require_user();
begin
  if hunter is distinct from p_expected_user then
    raise exception 'Account changed' using errcode = '42501';
  end if;
  return (select count(*) from private.radiant_stones
    where user_id = hunter and spent_at is null);
end
$$;

create function private.scanborn_use_radiant_stone(
  p_expected_user uuid, p_barcode text, p_expected_revision bigint
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := scanborn_gifting.require_user();
  saved public.player_saves%rowtype;
  monsters jsonb;
  entry jsonb;
  pos integer;
  matches integer;
  unit text;
begin
  if hunter is distinct from p_expected_user then
    raise exception 'Account changed' using errcode = '42501';
  end if;
  if p_barcode is null or length(trim(p_barcode)) not between 1 and 256
     or p_expected_revision is null or p_expected_revision < 1 then
    raise exception 'Invalid selection or save revision' using errcode = '22023';
  end if;
  if pg_catalog.to_regprocedure('private.scanborn_assert_no_pending_wild(uuid)') is not null then
    perform private.scanborn_assert_no_pending_wild(hunter);
  end if;

  -- Serialize concurrent tabs and retain the normal revision and backup triggers.
  select * into saved from public.player_saves where user_id = hunter for update;
  if not found or saved.schema_version <> 45
     or saved.payload->>'format' is distinct from 'monster-hunter'
     or saved.payload->'version' is distinct from '45'::jsonb
     or jsonb_typeof(saved.payload#>'{data,monsterCollection}') is distinct from 'string' then
    raise exception 'Save your collection first' using errcode = '22023';
  end if;
  monsters := (saved.payload#>>'{data,monsterCollection}')::jsonb;
  if jsonb_typeof(monsters) is distinct from 'array' then
    raise exception 'Invalid collection' using errcode = '22023';
  end if;
  select count(*), min(ordinality - 1) into matches, pos
    from jsonb_array_elements(monsters) with ordinality m
    where m.value->>'barcode' = p_barcode;
  if matches <> 1 then
    raise exception 'Choose a unique owned Scanborn' using errcode = '22023';
  end if;
  entry := monsters->pos;
  if jsonb_typeof(entry->'barcode') is distinct from 'string'
     or coalesce(entry->>'donated','false') <> 'false'
     or private.radiant_species(entry->>'familyId', entry->>'name') is not true
     or coalesce(entry->>'rarity','') not in ('Common','Uncommon','Rare','Epic','Legendary','Mythical')
     or (saved.payload#>>'{data,monsterDiscoveryExpansion}')::jsonb#>>'{expedition,barcode}' = p_barcode then
    raise exception 'Scanborn unavailable' using errcode = '22023';
  end if;

  -- A retry after losing the first reply must not spend another stone. Never
  -- rewrite a newer save just to return a receipt for a previous conversion.
  if entry->'radiant' = 'true'::jsonb then
    return jsonb_build_object('status','already_radiant','revision',saved.revision);
  end if;
  if saved.revision <> p_expected_revision then
    raise exception 'Save changed. Refresh before converting.' using errcode = '40001';
  end if;
  select purchase_unit into unit from private.radiant_stones
    where user_id = hunter and spent_at is null order by issued_at, purchase_unit
    limit 1 for update;
  if not found then
    return jsonb_build_object('status','no_stones');
  end if;
  insert into private.radiant_entitlements(user_id,barcode,family_id,species,rarity,origin)
    values(hunter,p_barcode,entry->>'familyId',entry->>'name',entry->>'rarity','stone');
  update private.radiant_stones set spent_at = now(), spent_on = p_barcode
    where purchase_unit = unit and user_id = hunter and spent_at is null;
  if not found then raise exception 'Balance changed' using errcode = '40001'; end if;
  monsters := jsonb_set(monsters,array[pos::text,'radiant'],'true'::jsonb);
  update public.player_saves
     set payload = jsonb_set(payload,'{data,monsterCollection}',to_jsonb(monsters::text)),
         revision = revision + 1, updated_at = now()
   where user_id = hunter and revision = p_expected_revision returning * into saved;
  if not found or (saved.payload#>>'{data,monsterCollection}')::jsonb is distinct from monsters then
    raise exception 'Conversion could not be verified' using errcode = '40001';
  end if;
  return jsonb_build_object('status','converted','revision',saved.revision);
end
$$;

create function public.scanborn_radiant_stones(p_expected_user uuid)
returns bigint language sql stable security invoker set search_path = '' as $$
  select private.scanborn_radiant_stones(p_expected_user)
$$;
create function public.scanborn_use_radiant_stone(
  p_expected_user uuid, p_barcode text, p_expected_revision bigint
) returns jsonb language sql security invoker set search_path = '' as $$
  select private.scanborn_use_radiant_stone(p_expected_user,p_barcode,p_expected_revision)
$$;
revoke all on function private.scanborn_radiant_stones(uuid),
  private.scanborn_use_radiant_stone(uuid,text,bigint),
  public.scanborn_radiant_stones(uuid),
  public.scanborn_use_radiant_stone(uuid,text,bigint)
  from public, anon, authenticated, service_role;
grant execute on function private.scanborn_radiant_stones(uuid),
  private.scanborn_use_radiant_stone(uuid,text,bigint),
  public.scanborn_radiant_stones(uuid),
  public.scanborn_use_radiant_stone(uuid,text,bigint) to authenticated;
commit;
