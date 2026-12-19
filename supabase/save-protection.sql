-- Scanborn beta: validate format-45 saves and retain five prior versions.
-- Deploy as one transaction. No active save is rewritten.
lock table public.player_saves in share row exclusive mode;

create function private.scanborn_valid_save(p_payload jsonb, p_version integer)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  required_keys constant text[] := array[
    'monsterCollection','monsterBestiary','monsterInventory','monsterRewardBarcodes',
    'monsterRegionProgress','monsterRegionBossMedals','monsterChampionshipWins',
    'monsterHunterEconomy','monsterHunterMissions','monsterDiscoveryExpansion'
  ];
  k text;
  v jsonb;
  d jsonb;
begin
  if p_version is distinct from 45 or p_payload is null
     or jsonb_typeof(p_payload) is distinct from 'object'
     or p_payload->>'format' is distinct from 'monster-hunter'
     or p_payload->'version' is distinct from '45'::jsonb
     or octet_length(p_payload::text) > 2097152 then return false; end if;
  d := p_payload->'data';
  if jsonb_typeof(d) is distinct from 'object' then return false; end if;
  if not (d ?& required_keys)
    or (select count(*) from jsonb_object_keys(d)) <> cardinality(required_keys)
    then return false; end if;
  foreach k in array required_keys loop
    v := d->k;
    if v = 'null'::jsonb then continue; end if;
    if jsonb_typeof(v) is distinct from 'string'
       or not pg_input_is_valid(v #>> '{}', 'jsonb') then return false; end if;
    if k = 'monsterCollection' and jsonb_typeof((v #>> '{}')::jsonb) is distinct from 'array'
       then return false; end if;
  end loop;
  return true;
end $$;
revoke all on function private.scanborn_valid_save(jsonb,integer) from public, anon, authenticated, service_role;

-- Refuse deployment rather than alter or discard an incompatible current save.
do $$ begin
  if exists (select 1 from public.player_saves where not private.scanborn_valid_save(payload,schema_version))
  then raise exception 'Existing incompatible save: migration stopped without changing progress'; end if;
end $$;

create table private.scanborn_save_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  schema_version integer not null,
  payload jsonb not null,
  saved_at timestamptz not null,
  archived_at timestamptz not null default clock_timestamp(),
  primary key (user_id, revision)
);
alter table private.scanborn_save_history enable row level security;
revoke all on private.scanborn_save_history from public, anon, authenticated, service_role;

-- The validator is available only inside the private trigger, including trusted server writes.
create function private.scanborn_guard_save() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not private.scanborn_valid_save(new.payload,new.schema_version) then
    raise exception 'Invalid Scanborn save snapshot' using errcode = '23514';
  end if;
  return new;
end $$;
revoke all on function private.scanborn_guard_save() from public, anon, authenticated, service_role;

create function private.scanborn_archive_save() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.payload is not distinct from new.payload and old.revision = new.revision
     and old.schema_version = new.schema_version then return new; end if;
  insert into private.scanborn_save_history(user_id,revision,schema_version,payload,saved_at)
    values(old.user_id,old.revision,old.schema_version,old.payload,old.updated_at)
    on conflict (user_id,revision) do nothing;
  delete from private.scanborn_save_history h
    where h.user_id = old.user_id and h.revision not in
      (select recent.revision from private.scanborn_save_history recent
       where recent.user_id = old.user_id order by recent.revision desc limit 5);
  return new;
end $$;
revoke all on function private.scanborn_archive_save() from public, anon, authenticated, service_role;

create trigger scanborn_guard_save before insert or update of payload,schema_version
  on public.player_saves for each row execute function private.scanborn_guard_save();
create trigger scanborn_archive_save after update of payload,schema_version,revision
  on public.player_saves for each row execute function private.scanborn_archive_save();

-- Seed a recovery checkpoint for every pre-existing player, under the same lock.
insert into private.scanborn_save_history(user_id,revision,schema_version,payload,saved_at)
  select user_id,revision,schema_version,payload,updated_at from public.player_saves;

-- No player-facing rollback RPC: a controlled recovery must reconcile authoritative
-- reward and encounter ledgers before restoring gameplay progress.
