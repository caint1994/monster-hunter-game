-- Preserve the verified scanner origin in the same locked transaction as
-- wild encounter rewards. Legacy encounters without a v3 receipt remain valid.
CREATE OR REPLACE FUNCTION private.scanborn_settle_wild_battle(p_user uuid, p_encounter uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
<<settlement>>
declare b private.wild_battle_sessions%rowtype; e private.wild_encounters%rowtype; save public.player_saves%rowtype; s jsonb; payload jsonb; inv jsonb; xp jsonb; seeker jsonb; expansion jsonb; resolved jsonb; collection jsonb; members jsonb; participants jsonb; m jsonb; missions jsonb; code text; balance bigint; i integer; count_owned integer; expected bigint; new_rev bigint; receipt jsonb; scan_origin text; scan_origins jsonb; mastery_count integer:=0; coins integer:=0; begin
if current_user<>'service_role' then raise exception 'Trusted server only' using errcode='42501';end if;
select * into e from private.wild_encounters where id=p_encounter and user_id=p_user for update;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable');end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
if not found then return jsonb_build_object('allowed',false,'reason','battle_unavailable');end if;
s:=b.state;
if e.status in ('won','lost') and b.status=e.status and s->>'settlementPending'='false' and jsonb_typeof(s->'settlementReceipt')='object' then return jsonb_build_object('allowed',true,'alreadySettled',true,'receipt',s->'settlementReceipt');end if;
if e.status<>'pending' or b.status not in ('won','lost') or s->>'phase' is distinct from 'completed' or s->>'outcome' is distinct from b.status or s->>'settlementPending' is distinct from 'true' then return jsonb_build_object('allowed',false,'reason','battle_unavailable');end if;
if (b.status='won' and ((s->>'enemyHP')::integer is distinct from 0 or coalesce((s->>'playerHP')::integer,0)<=0)) or (b.status='lost' and ((s->>'playerHP')::integer is distinct from 0 or coalesce((s->>'enemyHP')::integer,0)<=0)) then return jsonb_build_object('allowed',false,'reason','invalid_outcome');end if;
expected:=(s->>'saveRevision')::bigint;
select * into save from public.player_saves where user_id=p_user for update;
if not found or expected is null or expected<1 or save.revision is distinct from expected then return jsonb_build_object('allowed',false,'reason','save_conflict');end if;
payload:=save.payload;
expansion:=coalesce((payload#>>'{data,monsterDiscoveryExpansion}')::jsonb,'{}');
if jsonb_typeof(expansion) is distinct from 'object' then return jsonb_build_object('allowed',false,'reason','invalid_expansion');end if;
-- Fresh saves also need the four required expansion maps for the game loader.
expansion:='{"claims":{},"equipped":{},"eggs":{},"skins":{}}'::jsonb||expansion;
resolved:=coalesce(nullif(expansion->'resolvedWildEncounters','null'::jsonb),'[]');
if jsonb_typeof(resolved) is distinct from 'array' or resolved ? e.barcode then return jsonb_build_object('allowed',false,'reason','already_resolved_or_invalid');end if;
if expansion->>'pendingWildBarcode' is not null and expansion->>'pendingWildBarcode'<>e.barcode then return jsonb_build_object('allowed',false,'reason','pending_barcode_conflict');end if;
-- The scanner's v3 receipt is authoritative for this exact account, request
-- and generated encounter reward code. Never depend on a browser save that
-- cannot be uploaded while the secure encounter is pending.
select r.barcode into scan_origin from private.scanner_random_receipts r
where r.user_id=e.user_id and r.request_id=e.scan_request_id and r.reward_code=e.barcode;
if found then
scan_origins:=coalesce(nullif(expansion->'scanOrigins','null'::jsonb),'{}'::jsonb);
if jsonb_typeof(scan_origins) is distinct from 'object' then return jsonb_build_object('allowed',false,'reason','invalid_scan_origins');end if;
-- A conflicting value for this generated code is not a second scan. The
-- verified receipt supersedes that value; retain all other entries.
expansion:=jsonb_set(expansion,'{scanOrigins}',scan_origins||jsonb_build_object(e.barcode,scan_origin),true);
end if;
inv:=private.scanborn_wild_inventory_candidate(payload,s->'battleItemStock',coalesce(nullif(s->'battleItemsSpent','null'::jsonb),'{}'));
if inv->>'allowed' is distinct from 'true' then return inv;end if;
payload:=inv->'payload';
xp:=private.scanborn_wild_squad_xp_candidate(payload,s,b.rules_version);
if xp->>'allowed' is distinct from 'true' then return xp;end if;
payload:=xp->'payload';
seeker:=private.scanborn_wild_seeker_candidate(payload,s,(b.updated_at at time zone 'UTC')::date);
if seeker->>'allowed' is distinct from 'true' then return seeker;end if;
payload:=seeker->'payload';
if b.status='won' then
missions:=(payload#>>'{data,monsterHunterMissions}')::jsonb;
if missions?'seekerPendingRank' then return jsonb_build_object('allowed',false,'reason','rank_claim_pending');end if;
if payload#>>'{data,monsterHunterEconomy}' is not null and (payload#>>'{data,monsterHunterEconomy}')!~'^[0-9]+$' then return jsonb_build_object('allowed',false,'reason','invalid_balance');end if;
balance:=coalesce((payload#>>'{data,monsterHunterEconomy}')::bigint,0);
coins:=20;
if balance>9007199254740991-coins then return jsonb_build_object('allowed',false,'reason','balance_limit');end if;
payload:=jsonb_set(payload,'{data,monsterHunterEconomy}',to_jsonb((balance+coins)::text));
collection:=(payload#>>'{data,monsterCollection}')::jsonb;participants:=s->'masteryParticipants';
if jsonb_typeof(participants) is distinct from 'array' or jsonb_array_length(participants) not between 1 and 3 or not participants ? (s#>>'{playerCombat,barcode}') then return jsonb_build_object('allowed',false,'reason','invalid_participants');end if;
for code in select distinct value from jsonb_array_elements_text(participants) loop
if not exists(select 1 from jsonb_array_elements(xp->'awards') a where a->>'barcode'=code) then return jsonb_build_object('allowed',false,'reason','invalid_participants');end if;
select count(*),min((ord-1)::integer) into count_owned,i from jsonb_array_elements(collection) with ordinality x(m,ord) where x.m->>'barcode'=code;
if count_owned<>1 then return jsonb_build_object('allowed',false,'reason','invalid_participants');end if;
m:=collection->i;
if coalesce((m->>'masteryWins')::bigint,0) not between 0 and 9007199254740991 then return jsonb_build_object('allowed',false,'reason','invalid_mastery');end if;
collection:=jsonb_set(collection,array[i::text],m||jsonb_build_object('masteryWins',least(9007199254740991,coalesce((m->>'masteryWins')::bigint,0)+1)));mastery_count:=mastery_count+1;
end loop;
payload:=jsonb_set(payload,'{data,monsterCollection}',to_jsonb(collection::text));
end if;
expansion:=expansion||jsonb_build_object('pendingWildBarcode',null,'resolvedWildEncounters',resolved||jsonb_build_array(e.barcode));
payload:=jsonb_set(payload,'{data,monsterDiscoveryExpansion}',to_jsonb(expansion::text));
update public.player_saves set payload=settlement.payload,revision=revision+1,updated_at=clock_timestamp() where user_id=p_user and revision=expected returning revision into new_rev;
if not found then raise exception 'Save changed during settlement' using errcode='40001';end if;
receipt:=jsonb_build_object('encounterId',p_encounter,'outcome',b.status,'revision',new_rev,'itemsSpent',inv->'spent','monsterXP',xp->'awards','seekerXP',seeker->'xp','coins',coins,'masteryCount',mastery_count);
update private.wild_battle_sessions set state=s||jsonb_build_object('settlementPending',false,'settlementReceipt',receipt),updated_at=clock_timestamp() where encounter_id=p_encounter;
update private.wild_encounters set status=b.status,resolved_at=clock_timestamp() where id=p_encounter;
return jsonb_build_object('allowed',true,'alreadySettled',false,'receipt',receipt);
end;$function$;

-- Only the server may read the four receipt fields used by settlement.
grant select (user_id,request_id,reward_code,barcode) on private.scanner_random_receipts to service_role;
revoke all on function private.scanborn_settle_wild_battle(uuid,uuid) from public, anon, authenticated;
grant execute on function private.scanborn_settle_wild_battle(uuid,uuid) to service_role;
