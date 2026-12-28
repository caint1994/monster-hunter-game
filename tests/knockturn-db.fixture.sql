-- Isolated gifting database only. These three helpers predate the checked-in
-- migrations. Preserve the original selection and status expressions here so
-- both fresh installs and upgrades execute the complete roster migration.
create function private.scanborn_wild_fnv(p_code text)
returns bigint language plpgsql immutable set search_path='' as $$
declare h bigint:=2166136261;
begin
  for i in 1..length(p_code) loop
    h:=((h # ascii(substr(p_code,i,1)))*16777619)%4294967296;
  end loop;
  return h;
end $$;

-- Only the selection step is needed. The fixture takes an encounter barcode
-- in the first array slot and returns the selected identity without a battle.
create function private.scanborn_start_wild_from_save(uuid,uuid,text[],bigint)
returns jsonb language plpgsql stable set search_path='' as $$
declare
  rules constant text:='138.10.1';
  h bigint:=private.scanborn_wild_fnv($3[1]);
  f integer;
  identity private.wild_species_identity%rowtype;
begin
  f:=((h>>9)%16)::integer;
select * into identity from private.wild_species_identity where rules_version=rules and family_index=f and form_index=(private.scanborn_wild_fnv('WILD ENCOUNTER:'||(select family from private.wild_species_identity where rules_version=rules and family_index=f and form_index=0))%3)::integer;
  return jsonb_build_object('family',identity.family,'species',identity.species);
end $$;

-- Isolate the enemy's condition choice. Use the family index as the input in
-- place of a saved turn number. Damage rolls are outside this fixture's scope.
create function private.scanborn_execute_wild_counterattack(uuid,uuid,integer)
returns jsonb language plpgsql stable set search_path='' as $$
declare a jsonb; condition_kind text;
begin
  select jsonb_build_object('familyId',family) into strict a
  from private.wild_species_identity where rules_version='138.10.1' and family_index=$3 and form_index=0;
  condition_kind:=('{"fire":"burn","magma":"burn","mythfire":"burn","venom":"poison","electric":"paralysis","mythelectric":"paralysis","ice":"freeze","stone":"armour break","metal":"armour break","reef":"armour break","shadow":"blindness","wind":"confusion","light":"disruption","cosmic":"sleep","smoke":"bleeding","water":"life drain","tide":"life drain","nature":"rooted","mythwater":"life drain","mythearth":"life drain"}'::jsonb)->>(a->>'familyId');
  return to_jsonb(condition_kind);
end $$;
