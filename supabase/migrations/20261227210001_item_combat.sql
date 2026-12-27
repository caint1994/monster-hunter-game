-- Existing saves name an equipment type and tier. Resolve the new amounts at
-- battle start without changing ownership, account inventory or match rewards.
-- Update only known expressions. A changed or missing rule aborts the migration,
-- preserving any newer server-only rules, signatures and execute grants.
do $legacy_equipment$
declare
  original text := pg_get_functiondef('seeker_arena.snapshot(jsonb,jsonb)'::regprocedure);
  revised text := original;
  edit record;
begin
  for edit in select * from (values
    ($q$if equipment->>'kind'='equipment' and equipment->>'gear' in$q$,
     $q$if equipment->>'kind'='equipment' and equipment->>'used' is distinct from 'true' and equipment->>'gear' in$q$),
    ($q$WHEN 'amplifier' THEN array[4,6,9,12,15]$q$, $q$WHEN 'amplifier' THEN array[4,6,9,12,20]$q$),
    ($q$WHEN 'orb' THEN array[3,5,7,10,12]$q$, $q$WHEN 'orb' THEN array[3,5,7,10,18]$q$),
    ($q$WHEN 'scope' THEN array[2,4,6,8,10]$q$, $q$WHEN 'scope' THEN array[2,4,6,8,15]$q$)
  ) as edits(before_text,after_text) loop
    if cardinality(string_to_array(original,edit.before_text)) <> 2 then
      raise exception 'Unexpected legacy equipment rule: %',edit.before_text;
    end if;
    revised := replace(revised,edit.before_text,edit.after_text);
  end loop;
  execute revised;
end
$legacy_equipment$;

-- Wild and squad battles share the gear lookup. Their item actions consume
-- different stocks, so keep each mode's existing validation and settlement.
do $combat$
declare
  edit record;
  definition text;
begin
  for edit in select * from (values
    ('private.scanborn_gear_bonus(text,integer)',
      $q$when 'amplifier' then array[4,6,9,12,15]$q$, $q$when 'amplifier' then array[4,6,9,12,20]$q$),
    ('private.scanborn_gear_bonus(text,integer)',
      $q$when 'orb' then array[3,5,7,10,12]$q$, $q$when 'orb' then array[3,5,7,10,18]$q$),
    ('private.scanborn_gear_bonus(text,integer)',
      $q$when 'scope' then array[2,4,6,8,10]$q$, $q$when 'scope' then array[2,4,6,8,15]$q$),
    ('private.scanborn_wild_combat_snapshot(jsonb,jsonb,text,boolean)',
      $q$if gear->>'kind'='equipment' and gear->>'gear' in$q$,
      $q$if gear->>'kind'='equipment' and gear->>'used' is distinct from 'true' and gear->>'gear' in$q$),
    ('private.scanborn_advanced_signal(text,integer,integer,integer)',
      $q$when 'battery' then g:=35;$q$, $q$when 'battery' then g:=55;$q$),
    ('private.scanborn_execute_wild_item(uuid,uuid,integer,text)',
      $q$elsif p_item='battery' then gained:=least(35,100-sig);$q$,
      $q$elsif p_item='battery' then gained:=least(55,100-sig);$q$),
    ('private.scanborn_execute_wild_item(uuid,uuid,integer,text)',
      $q$if (p_item='potion' and hp=mh) or (p_item='battery' and sig=100) then$q$,
      $q$if p_item='shield' and coalesce((s->>'playerShield')::boolean,false) then
  return jsonb_build_object('allowed',false,'reason','shield_already_active');
end if;
if (p_item='potion' and hp=mh) or (p_item='battery' and sig=100) then$q$),
    ('seeker_arena.pvp_actions(jsonb,integer,jsonb,integer,jsonb,jsonb,text,integer,jsonb,text)',
      $q$and (k<>'battery' or (m->>'signal')::integer<100);$q$,
      $q$and (k<>'battery' or (m->>'signal')::integer<100)
       and (k<>'shield' or not coalesce((m->>'shield')::boolean,false));$q$),
    ('seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
      $q$elsif plan='battery' then m:=seeker_arena.pvp_signal(m,35);$q$,
      $q$elsif plan='battery' then m:=seeker_arena.pvp_signal(m,55);$q$),
    ('seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
      $q$case when (e->>'shield')::boolean then .25 when pierce then .8 else .5 end$q$,
      $q$case when (e->>'shield')::boolean and pierce then .55 when (e->>'shield')::boolean then .25 when pierce then .8 else .5 end$q$)
  ) as edits(signature,before_text,after_text) loop
    definition := pg_get_functiondef(edit.signature::regprocedure);
    if cardinality(string_to_array(definition,edit.before_text)) <> 2 then
      raise exception 'Unexpected combat rule in %: %',edit.signature,edit.before_text;
    end if;
    execute replace(definition,edit.before_text,edit.after_text);
  end loop;
end
$combat$;
