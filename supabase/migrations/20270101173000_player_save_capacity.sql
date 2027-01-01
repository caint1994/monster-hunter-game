-- Phase 5F.1. Device packing is local only. Preserve the existing v45 schema,
-- row policies, revision checks, entitlement checks, stack limits and grants.
-- Run once after the gift, Radiant and upgrade-bundle migrations.
begin;
set local lock_timeout = '3s';
set local statement_timeout = '30s';

-- Patch only the size predicates in the installed functions. An earlier
-- deployment may have newer claim checks than the original migration text.
-- Abort atomically if a predicate is missing, repeated, or has drifted.
do $capacity$
declare
  target record;
  original text;
  revised text;
  guard text;
  validator regprocedure := pg_catalog.to_regprocedure('private.scanborn_valid_save(jsonb,integer)');
begin
  -- The validator and history are installed by standalone save-protection.sql.
  -- Numbered migrations alone have neither. Refuse a partial install.
  if validator is null and (
      pg_catalog.to_regclass('private.scanborn_save_history') is not null
      or pg_catalog.to_regprocedure('private.scanborn_guard_save()') is not null
      or exists (select 1 from pg_catalog.pg_proc
                 where pronamespace='private'::regnamespace and proname='scanborn_valid_save')
  ) then
    raise exception 'Unexpected save protection installation';
  end if;

  for target in
    select * from (values
      (validator, 'octet_length(p_payload::text) > 2097152'),
      ('private.scanborn_check_radiant_backup(jsonb)'::regprocedure, 'octet_length(p_monsters::text)>2097152'),
      ('private.scanborn_upgrade_bundle(uuid,text,jsonb,uuid,bigint,bigint)'::regprocedure, 'octet_length(next_payload::text)>2097152')
    ) as sites(fn,predicate) where fn is not null
  loop
    original := pg_catalog.pg_get_functiondef(target.fn);
    -- A fresh standalone installation already enforces the new ceiling.
    if target.fn=validator and pg_catalog.array_length(pg_catalog.string_to_array(original,
         'octet_length(p_payload::text) > 5242880'),1)=2
       and position('2097152' in original)=0 then
      continue;
    end if;
    if original is null or pg_catalog.array_length(pg_catalog.string_to_array(original,target.predicate),1) is distinct from 2 then
      raise exception 'Unexpected save size predicate for %', target.fn;
    end if;
    revised := replace(original,target.predicate,replace(target.predicate,'2097152','5242880'));
    execute revised;
  end loop;

  -- Keep the original object requirement and constraint name. Refuse to
  -- replace a different check, even one with the same name.
  select pg_catalog.pg_get_constraintdef(oid) into strict guard
    from pg_catalog.pg_constraint
    where conrelid='public.player_saves'::regclass and contype='c'
      and conname='player_saves_payload_check' and convalidated;
  if guard <> $check$CHECK (((jsonb_typeof(payload) = 'object'::text) AND (octet_length((payload)::text) <= 2097152)))$check$ then
    raise exception 'Unexpected player save constraint';
  end if;
end;
$capacity$;

alter table public.player_saves
  drop constraint player_saves_payload_check,
  add constraint player_saves_payload_check check (
    jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 5242880
  );
commit;
