-- Verify no historical save or rating was rewritten by the migration.
do $$ begin
 if exists((select * from public.player_saves except select * from security_initial_save)) then raise exception 'Existing save rewritten'; end if;
 if has_function_privilege('authenticated','public.register_daily_barcode_scan(text,uuid)','EXECUTE')
 or has_function_privilege('authenticated','public.register_daily_barcode_scan_v2(text,uuid,boolean)','EXECUTE')
 or has_function_privilege('authenticated','private.register_daily_barcode_scan(text,uuid)','EXECUTE')
 or has_function_privilege('authenticated','private.register_daily_barcode_scan_v2(text,uuid,boolean)','EXECUTE')
 then raise exception 'Legacy scanners still accessible'; end if;
 if not has_function_privilege('authenticated','public.register_daily_barcode_scan_v3(text,uuid,boolean)','EXECUTE') then raise exception 'Current scanner blocked'; end if;
 if has_table_privilege('authenticated','private.scanborn_progression_review','SELECT') or has_table_privilege('authenticated','private.scanborn_progression_review','INSERT')
 then raise exception 'Review table exposed'; end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
do $$ begin
 begin perform public.seeker_arena('ranked','{}'); raise exception 'Legacy ranked allowed'; exception when insufficient_privilege then null; end;
 if public.seeker_arena('exit','{"id":"00000000-0000-4000-8000-000000000004","phase":"active"}')->'match'->>'result' is distinct from 'Defeat' then raise exception 'Existing match cannot finish'; end if;
 if public.write_player_save(public.security_fixture(15),45,1)<>2 then raise exception 'Valid save blocked'; end if;
 begin perform public.write_player_save(public.security_fixture(15),45,1); raise exception 'Stale write allowed'; exception when serialization_failure then null; end;
 if public.write_player_save(public.security_fixture(-1),45,2)<>3 then raise exception 'Review must not block saves'; end if;
end $$;
reset role;
do $$ begin
 if exists(select from seeker_arena.players where rating<>1000 or played<>0 or unlimited_rating<>1000 or unlimited_played<>0) then raise exception 'Legacy rating changed'; end if;
 if not exists(select from private.scanborn_progression_review where revision=3 and findings=array['currency_range']) then raise exception 'Review flag missing'; end if;
 if not exists(select from private.scanborn_save_history where revision=2) then raise exception 'Save history lost'; end if;
 if private.scanborn_progression_findings(jsonb_set(public.security_fixture(0),'{data,monsterCollection}',to_jsonb('[{"level":101,"xp":-1}]'::text)))<>array['monster_range'] then raise exception 'Monster range check failed'; end if;
 if private.scanborn_progression_findings(jsonb_set(public.security_fixture(0),'{data,monsterInventory}',to_jsonb('{"potion":-1}'::text)))<>array['inventory_range'] then raise exception 'Inventory range check failed'; end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
do $$ begin
 begin perform public.write_player_save(public.security_fixture(0),45,0); raise exception 'Unverified save accepted'; exception when insufficient_privilege then null; end;
end $$;
reset role;
