-- One Sovereign Feather summons the Standard Mythical Aureign. Keep inventory
-- and proof of awakening outside the editable save. No real-money changes.
begin;

create table private.sovereign_feathers (
  user_id uuid not null references auth.users(id) on delete cascade,
  origin text not null check (origin in ('scan','guest','shop')),
  request_id uuid not null,
  issued_at timestamptz not null default clock_timestamp(),
  spent_at timestamptz,
  primary key (user_id,origin,request_id)
);
create unique index one_aureign_per_seeker on private.sovereign_feathers(user_id)
  where spent_at is not null;
alter table private.sovereign_feathers enable row level security;
revoke all on private.sovereign_feathers from public,anon,authenticated,service_role;

-- The guest's anonymous request can win either bonus or both. Each winning
-- receipt binds once, independently of whether the other bonus is ever used.
alter table private.radiant_guest_receipts add column feather_token uuid,
  add column feather_redeemed boolean not null default false;
create unique index sovereign_guest_token on private.radiant_guest_receipts(feather_token)
  where feather_token is not null;

-- Exactly 4,294,967 complete blocks of 1,000 outcomes. Discard the remaining
-- 296 values of a uniform 32-bit draw so every outcome has the same weight.
create function private.roll_sovereign_feather()
returns boolean language plpgsql volatile set search_path='' as $$
declare draw bigint;
begin
  loop
    draw := ('x'||substr(gen_random_uuid()::text,1,8))::bit(32)::bigint;
    exit when draw < 4294967000;
  end loop;
  return draw % 1000 = 0;
end
$$;
revoke all on function private.roll_sovereign_feather() from public,anon,authenticated,service_role;

create function private.scanborn_sovereign_feathers(p_expected_user uuid)
returns bigint language plpgsql stable security definer set search_path='' as $$
declare hunter uuid := scanborn_gifting.require_user();
begin
  if hunter is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  return (select count(*) from private.sovereign_feathers where user_id=hunter and spent_at is null);
end
$$;

-- Add the new delivery to the same price schedule, receipt validation and
-- atomic request/version protocol as the existing Seeker Token shop.
alter table private.seeker_token_ledger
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
      and case when (private.upgrade_offer(kind)).delivery in ('shard','stone','feather')
               then bundle_revision is null
               else bundle_revision is not null and bundle_revision between 2 and 9007199254740991 end)
  );

-- Preserve the existing scanner validation, daily lock, energy cost, version
-- and base reward. Fail closed if the deployed functions no longer match.
do $patch$
declare
  change record;
  body text;
begin
  for change in select * from (values
    (1,'private.register_daily_barcode_scan_v3(text,uuid,boolean)',
      $old$if won then perform private.grant_scan_radiant$old$,
      $new$if private.roll_sovereign_feather() then
    perform pg_advisory_xact_lock(hashtextextended('sovereign-feather:'||hunter::text,0));
    insert into private.sovereign_feathers(user_id,origin,request_id) values(hunter,'scan',request);
  end if;
  if won then perform private.grant_scan_radiant$new$),
    (2,'private.register_daily_barcode_scan_v3(text,uuid,boolean)',
      $old$'rosterVersion',receipt.roster_version);$old$,
      $new$'rosterVersion',receipt.roster_version)
        || case when exists(select from private.sovereign_feathers
             where user_id=hunter and origin='scan' and request_id=request)
             then '{"sovereignFeather":true}'::jsonb else '{}'::jsonb end;$new$),
    (3,'private.scanborn_guest_roll(uuid)',
      $old$if private.roll_radiant() then$old$,
      $new$if private.roll_sovereign_feather() then
      update private.radiant_guest_receipts set feather_token=gen_random_uuid() where request_id=p_request;
    end if;
    if private.roll_radiant() then$new$),
    (4,'private.scanborn_guest_roll(uuid)',
      $old$where token is null and issued_at$old$,
      $new$where token is null and feather_token is null and issued_at$new$),
    (5,'private.scanborn_guest_roll(uuid)',
      $old$return jsonb_build_object('radiant',false);$old$,
      $new$return jsonb_strip_nulls(jsonb_build_object('radiant',false,'featherToken',receipt.feather_token));$new$),
    (6,'private.scanborn_guest_roll(uuid)',
      $old$return jsonb_build_object('radiant',true$old$,
      $new$return jsonb_strip_nulls(jsonb_build_object('featherToken',receipt.feather_token))
    || jsonb_build_object('radiant',true$new$),
    (7,'private.upgrade_offer(text)',
      $old$('stone6',5000,6,'stone')$old$,
      $new$('stone6',5000,6,'stone'), ('sovereign_feather',2500,1,'feather')$new$),
    (8,'private.scanborn_upgrade_bundle(uuid,text,jsonb,uuid,bigint,bigint)',
      $old$offer.delivery in ('shard','stone')$old$,
      $new$offer.delivery in ('shard','stone','feather')$new$),
    (9,'private.scanborn_upgrade_bundle(uuid,text,jsonb,uuid,bigint,bigint)',
      $old$elsif offer.delivery='stone' then$old$,
      $new$elsif offer.delivery='feather' then
    perform pg_advisory_xact_lock(hashtextextended('sovereign-feather:'||hunter::text,0));
    if exists(select from private.sovereign_feathers where user_id=hunter) then
      return private.ascension_snapshot(hunter)||'{"status":"already_owned","revision":null}'::jsonb;
    end if;
    insert into private.sovereign_feathers(user_id,origin,request_id) values(hunter,'shop',p_request_id);
  elsif offer.delivery='stone' then$new$),
    (10,'private.ascension_wallet_base(uuid)',
      $old$'bundleHistory',coalesce((select jsonb_agg(receipt order by version desc) from recent)$old$,
      $new$'bundleHistory',coalesce((select jsonb_agg(receipt order by version desc) from recent
       where kind<>'sovereign_feather'),'[]'::jsonb),
    'feathers',(select count(*) from private.sovereign_feathers where user_id=p_user and spent_at is null),
    'featherHistory',coalesce((select jsonb_agg(receipt order by version desc) from recent)$new$),
    (11,'seeker_arena.founders_identity(uuid,jsonb,jsonb)',
      $old$if m ?| array['originalRarity','ascendedAt'] then$old$,
      $new$if fam='mythaureign' and (code is distinct from 'MYTHICAL-mythaureign'
      or species_name is distinct from 'Aureign'
      or not exists(select from private.sovereign_feathers where user_id=u and spent_at is not null)) then
    raise exception 'Unverified Aureign' using errcode='22023';
  end if;
  if m ?| array['originalRarity','ascendedAt'] then$new$)
  ) changes(id,fn,prior,replacement) order by id loop
    body := pg_get_functiondef(change.fn::regprocedure);
    if (length(body)-length(replace(body,change.prior,'')))/length(change.prior)
       <> (case when change.id=2 then 2 else 1 end) then
      raise exception 'Sovereign Feather migration mismatch at % (%)',change.id,change.fn;
    end if;
    execute replace(body,change.prior,change.replacement);
  end loop;
end
$patch$;

-- Redeem a winning guest token only during initial import. A failed import
-- rolls this back. Copying the same backup to another account cannot mint it.
create function private.bind_guest_feather(hunter uuid, ticket text, spent boolean)
returns void language plpgsql set search_path='' as $$
declare request uuid;
begin
  if pg_input_is_valid(ticket,'uuid') then
    update private.radiant_guest_receipts set feather_redeemed=true
      where feather_token=ticket::uuid and not feather_redeemed returning request_id into request;
  end if;
  if request is null then raise exception 'Invalid guest Feather receipt' using errcode='23514'; end if;
  insert into private.sovereign_feathers(user_id,origin,request_id,spent_at)
    values(hunter,'guest',request,case when spent then clock_timestamp() end);
end
$$;

-- The spent receipt is also proof of ownership. Enforce identity on all
-- player-save writers, including restores. Radiant entitlement is checked
-- separately by the existing scanborn_bind_radiants trigger.
create function private.scanborn_guard_aureign()
returns trigger language plpgsql security definer set search_path='' as $$
declare
  importing boolean := tg_op='INSERT' and auth.uid()=new.user_id;
  tokens jsonb;
  ticket text;
  monsters jsonb;
  m jsonb;
  seen boolean := false;
begin
  if importing and pg_input_is_valid(new.payload#>>'{data,monsterDiscoveryExpansion}','jsonb') then
    tokens := (new.payload#>>'{data,monsterDiscoveryExpansion}')::jsonb->'featherTokens';
    if tokens is not null then
      if jsonb_typeof(tokens)<>'array' then
        raise exception 'Invalid guest Feather inventory' using errcode='23514';
      end if;
      for ticket in select jsonb_array_elements_text(tokens) loop
        perform private.bind_guest_feather(new.user_id,ticket,false);
      end loop;
    end if;
  end if;
  if tg_op='UPDATE' and old.user_id=new.user_id
     and new.payload#>'{data,monsterCollection}' is not distinct from old.payload#>'{data,monsterCollection}' then
    return new;
  end if;
  if not pg_input_is_valid(new.payload#>>'{data,monsterCollection}','jsonb') then return new; end if;
  monsters := (new.payload#>>'{data,monsterCollection}')::jsonb;
  if jsonb_typeof(monsters) is distinct from 'array' then return new; end if;
  for m in select value from jsonb_array_elements(monsters)
    where value->>'familyId'='mythaureign' or value->>'name'='Aureign'
       or value->>'barcode'='MYTHICAL-mythaureign'
  loop
    if seen or not m @> '{"name":"Aureign","familyId":"mythaureign","barcode":"MYTHICAL-mythaureign","rarity":"Mythical"}'::jsonb then
      raise exception 'Invalid Aureign identity' using errcode='23514';
    end if;
    seen:=true;
    if importing and m ? 'featherToken' then
      perform private.bind_guest_feather(new.user_id,m->>'featherToken',true);
    end if;
    if not exists(select from private.sovereign_feathers where user_id=new.user_id and spent_at is not null) then
      raise exception 'A Sovereign Feather is required to awaken Aureign' using errcode='23514';
    end if;
  end loop;
  return new;
end
$$;
revoke all on function private.bind_guest_feather(uuid,text,boolean),private.scanborn_guard_aureign()
  from public,anon,authenticated,service_role;
create trigger scanborn_guard_aureign before insert or update of user_id,payload on public.player_saves
  for each row execute function private.scanborn_guard_aureign();

create function private.scanborn_use_sovereign_feather(p_expected_user uuid,p_expected_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  hunter uuid := scanborn_gifting.require_user();
  saved public.player_saves%rowtype;
  unit private.sovereign_feathers%rowtype;
  monsters jsonb;
  bestiary jsonb;
  next_payload jsonb;
  remaining bigint;
  aureign constant jsonb := '{"barcode":"MYTHICAL-mythaureign","familyId":"mythaureign","name":"Aureign",
    "rarity":"Mythical","level":1,"xp":0,"attack":25,"defence":25,"power":50,"abilityUnlocked":false}';
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  if p_expected_revision is null or p_expected_revision not between 1 and 9007199254740991 then
    raise exception 'Invalid save revision' using errcode='22023';
  end if;
  if to_regprocedure('private.scanborn_assert_no_pending_wild(uuid)') is not null then
    perform private.scanborn_assert_no_pending_wild(hunter);
  end if;
  select * into saved from public.player_saves where user_id=hunter for update;
  if not found or saved.schema_version<>45 or saved.payload->>'format' is distinct from 'monster-hunter'
      or saved.payload->'version' is distinct from '45'::jsonb
      or jsonb_typeof(saved.payload#>'{data,monsterCollection}') not in ('string','null')
      or jsonb_typeof(saved.payload#>'{data,monsterBestiary}') not in ('string','null')
      or (saved.payload->'data' ?& array['monsterCollection','monsterBestiary']) is not true then
    raise exception 'Save your collection first' using errcode='22023';
  end if;
  monsters := coalesce((saved.payload#>>'{data,monsterCollection}')::jsonb,'[]');
  bestiary := coalesce((saved.payload#>>'{data,monsterBestiary}')::jsonb,'[]');
  if jsonb_typeof(monsters)<>'array' or jsonb_typeof(bestiary)<>'array' then
    raise exception 'Invalid collection or BornDex' using errcode='22023';
  end if;

  -- A retry can find the original awakening even after a Stone conversion.
  remaining := private.scanborn_sovereign_feathers(hunter);
  if exists(select from private.sovereign_feathers where user_id=hunter and spent_at is not null)
     or exists(select from jsonb_array_elements(monsters) where value->>'barcode'='MYTHICAL-mythaureign'
           or value->>'familyId'='mythaureign' or value->>'name'='Aureign') then
    return jsonb_build_object('status','already_owned','revision',saved.revision,'feathers',remaining);
  end if;
  if saved.revision<>p_expected_revision then
    raise exception 'Save changed. Refresh before awakening.' using errcode='40001';
  end if;
  select * into unit from private.sovereign_feathers where user_id=hunter and spent_at is null
    order by issued_at,origin,request_id limit 1 for update;
  if not found then
    return jsonb_build_object('status','no_feathers','revision',saved.revision,'feathers',0);
  end if;

  monsters := monsters || jsonb_build_array(aureign);
  if not bestiary ? 'Aureign' then bestiary := bestiary || '["Aureign"]'::jsonb; end if;
  next_payload := jsonb_set(saved.payload,'{data,monsterCollection}',to_jsonb(monsters::text));
  next_payload := jsonb_set(next_payload,'{data,monsterBestiary}',to_jsonb(bestiary::text));
  update private.sovereign_feathers set spent_at=clock_timestamp()
    where user_id=hunter and origin=unit.origin and request_id=unit.request_id and spent_at is null;
  if not found then raise exception 'Feather inventory changed' using errcode='40001'; end if;
  update public.player_saves set payload=next_payload,revision=revision+1,updated_at=clock_timestamp()
    where user_id=hunter and revision=p_expected_revision returning * into saved;
  if not found or saved.revision<>p_expected_revision+1 or
     saved.payload#>'{data,monsterCollection}' is distinct from next_payload#>'{data,monsterCollection}' or
     saved.payload#>'{data,monsterBestiary}' is distinct from next_payload#>'{data,monsterBestiary}' then
    raise exception 'Awakening could not be verified' using errcode='40001';
  end if;
  return jsonb_build_object('status','awakened','revision',saved.revision,
    'feathers',private.scanborn_sovereign_feathers(hunter));
end
$$;

create function public.scanborn_sovereign_feathers(p_expected_user uuid)
returns bigint language sql stable security invoker set search_path='' as $$
  select private.scanborn_sovereign_feathers(p_expected_user)
$$;
create function public.scanborn_use_sovereign_feather(p_expected_user uuid,p_expected_revision bigint)
returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_use_sovereign_feather(p_expected_user,p_expected_revision)
$$;
revoke all on function private.scanborn_sovereign_feathers(uuid),
  private.scanborn_use_sovereign_feather(uuid,bigint),public.scanborn_sovereign_feathers(uuid),
  public.scanborn_use_sovereign_feather(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function private.scanborn_sovereign_feathers(uuid),
  private.scanborn_use_sovereign_feather(uuid,bigint),public.scanborn_sovereign_feathers(uuid),
  public.scanborn_use_sovereign_feather(uuid,bigint) to authenticated;
commit;
