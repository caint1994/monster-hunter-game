-- Both normal and Radiant wild snapshots use this invoker-rights helper.
-- Keep the helper private to the server, just like scanborn_wild_stats.
grant execute on function private.scanborn_form_stats(text,text,integer,text,text,jsonb,integer,boolean)
  to service_role;

-- Running before turn one is neither a win nor a defeat. Keep the original
-- encounter and scan receipt so the same discovery cannot be rolled again.
alter table private.wild_encounters
  drop constraint wild_encounters_status_check,
  drop constraint wild_encounters_check,
  add constraint wild_encounters_status_check check (status in ('pending','won','lost','fled')),
  add constraint wild_encounters_check check (
    (status = 'pending' and resolved_at is null) or
    (status in ('won','lost','fled') and resolved_at is not null)
  );

create or replace function public.scanborn_flee_wild(p_user uuid, p_encounter uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  e private.wild_encounters%rowtype;
  sv public.player_saves%rowtype;
  expansion jsonb;
  resolved jsonb;
  origins jsonb;
  physical text;
  new_revision bigint;
begin
  -- The Edge Function supplies the verified account ID, never the client.
  if current_user <> 'service_role' or p_user is null then
    raise exception 'Trusted server only' using errcode='42501';
  end if;

  -- Same lock order as start and settlement. A committed start always wins
  -- over a later Run request, even if the phone missed the start response.
  select * into e from private.wild_encounters
    where id=p_encounter and user_id=p_user for update;
  if not found or e.status not in ('pending','fled') then
    return jsonb_build_object('allowed',false,'reason','encounter_unavailable');
  end if;
  if exists(select 1 from private.wild_battle_sessions where encounter_id=e.id) then
    return jsonb_build_object('allowed',false,'reason','battle_already_started');
  end if;

  select * into sv from public.player_saves where user_id=p_user for update;
  if not found or jsonb_typeof(sv.payload->'data') is distinct from 'object' then
    return jsonb_build_object('allowed',false,'reason','save_unavailable');
  end if;
  expansion := coalesce((sv.payload#>>'{data,monsterDiscoveryExpansion}')::jsonb,'{}');
  resolved := coalesce(nullif(expansion->'resolvedWildEncounters','null'::jsonb),'[]');
  if jsonb_typeof(expansion) is distinct from 'object' or jsonb_typeof(resolved) is distinct from 'array' then
    return jsonb_build_object('allowed',false,'reason','invalid_expansion');
  end if;
  if e.status='fled' and resolved ? e.barcode then
    return jsonb_build_object('allowed',true,'fled',true,'revision',sv.revision);
  end if;
  if e.status<>'pending' or resolved ? e.barcode or expansion->>'pendingWildBarcode'<>e.barcode then
    return jsonb_build_object('allowed',false,'reason','encounter_conflict');
  end if;
  expansion := '{"claims":{},"equipped":{},"eggs":{},"skins":{}}'::jsonb || expansion;
  select r.barcode into physical from private.scanner_random_receipts r
    where r.user_id=e.user_id and r.request_id=e.scan_request_id and r.reward_code=e.barcode;
  if found then
    origins := coalesce(nullif(expansion->'scanOrigins','null'::jsonb),'{}');
    if jsonb_typeof(origins) is distinct from 'object' then
      return jsonb_build_object('allowed',false,'reason','invalid_scan_origins');
    end if;
    expansion := jsonb_set(expansion,'{scanOrigins}',origins || jsonb_build_object(e.barcode,physical));
  end if;
  expansion := expansion || jsonb_build_object('pendingWildBarcode',null,
    'resolvedWildEncounters',resolved || jsonb_build_array(e.barcode));

  update public.player_saves
    set payload=jsonb_set(sv.payload,'{data,monsterDiscoveryExpansion}',to_jsonb(expansion::text)),
        revision=sv.revision+1, updated_at=clock_timestamp()
    where user_id=p_user and revision=sv.revision returning revision into new_revision;
  if not found then raise exception 'Save changed during escape' using errcode='40001'; end if;
  update private.wild_encounters set status='fled',resolved_at=clock_timestamp() where id=e.id;
  return jsonb_build_object('allowed',true,'fled',true,'revision',new_revision);
end;
$$;

revoke all on function public.scanborn_flee_wild(uuid,uuid) from public, anon, authenticated;
grant execute on function public.scanborn_flee_wild(uuid,uuid) to service_role;
