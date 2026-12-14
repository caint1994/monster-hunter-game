DO $migration$
DECLARE old_def text; new_def text;
BEGIN
 SELECT pg_get_functiondef('seeker_arena.snapshot(jsonb,jsonb)'::regprocedure) INTO old_def;
 new_def := replace(old_def, '(''fang'',''armour'',''core'',''amulet'',''amplifier'',''orb'',''relic'',''charm'')', '(''fang'',''armour'',''core'',''amulet'',''amplifier'',''orb'',''relic'',''charm'',''lens'',''scope'')');
 IF new_def = old_def THEN RAISE EXCEPTION 'Equipment allowlist not found'; END IF;
 old_def := new_def;
 new_def := replace(old_def, '(array[0.05::double precision,0.08,0.12,0.16,0.20])[tier+1]', '(CASE equipment->>''gear'' WHEN ''fang'' THEN array[4,6,9,12,15] WHEN ''armour'' THEN array[4,6,9,12,15] WHEN ''core'' THEN array[5,8,12,16,20] WHEN ''amulet'' THEN array[2,4,6,8,10] WHEN ''amplifier'' THEN array[4,6,9,12,15] WHEN ''orb'' THEN array[3,5,7,10,12] WHEN ''relic'' THEN array[5,8,12,16,20] WHEN ''charm'' THEN array[5,8,12,16,20] WHEN ''lens'' THEN array[3,5,7,10,12] WHEN ''scope'' THEN array[2,4,6,8,10] END)[tier+1]::double precision/100');
 IF new_def = old_def THEN RAISE EXCEPTION 'Equipment bonus expression not found'; END IF;
 EXECUTE new_def;
END
$migration$;
