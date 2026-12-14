DO $migration$
DECLARE old_def text; new_def text;
BEGIN
 SELECT pg_get_functiondef('seeker_arena.snapshot(jsonb,jsonb)'::regprocedure) INTO old_def;
 new_def := replace(old_def, 'WHEN ''armour'' THEN array[4,6,9,12,15]', 'WHEN ''armour'' THEN array[4,6,9,11,13]');
 IF new_def = old_def THEN RAISE EXCEPTION 'Original armour curve not found'; END IF;
 old_def := new_def;
 new_def := replace(old_def, 'WHEN ''core'' THEN array[5,8,12,16,20]', 'WHEN ''core'' THEN array[5,8,10,12,15]');
 IF new_def = old_def THEN RAISE EXCEPTION 'Original core curve not found'; END IF;
 EXECUTE new_def;
END
$migration$;
