#!/usr/bin/env bash
# Run only against the disposable PostgreSQL service from this CI job.
# No production URLs, credentials, player data, or uploaded backup artifacts.
set -euo pipefail
umask 077
: "${POSTGRES_TEST_CONTAINER:?Missing disposable CI PostgreSQL service ID}"
[[ "$POSTGRES_TEST_CONTAINER" =~ ^[[:xdigit:]]{64}$ ]] || {
  echo "Expected a Docker service container ID" >&2
  exit 1
}
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
db() {
  docker exec -i "$POSTGRES_TEST_CONTAINER" psql -X -U postgres \
    -d "$1" -v ON_ERROR_STOP=1 -qAt
}

# The preceding, unchanged regression step has left one known synthetic save.
# Recreate the second fictional account after its deletion regression test.
db postgres <<'SQL'
begin;
do $$
begin
  if (select count(*) from auth.users) <> 1
     or not exists (select 1 from auth.users where id='00000000-0000-0000-0000-000000000001')
     or (select count(*) from public.player_saves) <> 1
     or not exists (select 1 from public.player_saves where user_id='00000000-0000-0000-0000-000000000001' and revision=8 and payload=public.fixture_save(8))
     or (select count(*) from private.scanborn_save_history) <> 5
  then raise exception 'Expected only the disposable save-protection fixtures'; end if;
end $$;
insert into auth.users values ('00000000-0000-0000-0000-000000000002');
insert into public.player_saves(user_id,payload,revision,schema_version)
values ('00000000-0000-0000-0000-000000000002',public.fixture_save(20),1,45);
update public.player_saves set payload=public.fixture_save(21),revision=2
where user_id='00000000-0000-0000-0000-000000000002';
commit;
SQL

# Compare every stored field (including timestamps), not just row counts.
# Both databases share the disposable cluster's synthetic roles.
snapshot() {
  db "$1" <<'SQL'
set timezone='UTC';
select jsonb_build_object(
  'accounts', (select jsonb_agg(to_jsonb(u) order by u.id) from auth.users u),
  'saves', (select jsonb_agg(to_jsonb(s) order by s.user_id) from public.player_saves s),
  'history', (select jsonb_agg(to_jsonb(h) order by h.user_id,h.revision) from private.scanborn_save_history h)
);
SQL
}
snapshot postgres > "$tmp/before"
docker exec "$POSTGRES_TEST_CONTAINER" pg_dump -U postgres -d postgres --format=custom > "$tmp/fixture.dump"
test -s "$tmp/fixture.dump"
docker exec "$POSTGRES_TEST_CONTAINER" createdb -U postgres --template=template0 scanborn_restore
docker exec -i "$POSTGRES_TEST_CONTAINER" pg_restore -U postgres -d scanborn_restore \
  --exit-on-error --single-transaction < "$tmp/fixture.dump"
snapshot scanborn_restore > "$tmp/after"
test -s "$tmp/before"
cmp -s "$tmp/before" "$tmp/after" || {
  echo "Restored fictional account, save or history differs from the source" >&2
  exit 1
}

# Verify that the restored rows are protected and the restored triggers work.
# The minimal auth fixture lacks production's own-account RLS policy.
db scanborn_restore <<'SQL'
begin;
do $$
declare u uuid:='00000000-0000-0000-0000-000000000001';
        other uuid:='00000000-0000-0000-0000-000000000002';
        r text;
begin
  if (select count(*) from auth.users) <> 2
     or (select count(*) from public.player_saves) <> 2
     or (select count(*) from private.scanborn_save_history) <> 6
  then raise exception 'Restored fixture counts are incorrect'; end if;
  if not (select relrowsecurity from pg_class where oid='public.player_saves'::regclass)
     or not (select relrowsecurity from pg_class where oid='private.scanborn_save_history'::regclass)
  then raise exception 'Restored RLS missing'; end if;
  if has_table_privilege('anon','public.player_saves','SELECT,INSERT,UPDATE,DELETE')
     or not has_table_privilege('authenticated','public.player_saves','SELECT')
     or has_table_privilege('authenticated','public.player_saves','INSERT,UPDATE,DELETE')
  then raise exception 'Restored current-save grants incorrect'; end if;
  foreach r in array array['anon','authenticated','service_role'] loop
    if has_table_privilege(r,'private.scanborn_save_history','SELECT,INSERT,UPDATE,DELETE')
       or has_function_privilege(r,'private.scanborn_guard_save()','EXECUTE')
       or has_function_privilege(r,'private.scanborn_archive_save()','EXECUTE')
       or has_function_privilege(r,'private.scanborn_valid_save(jsonb,integer)','EXECUTE')
    then raise exception 'Restored private save protection exposed to %',r; end if;
  end loop;
  begin
    update public.player_saves set payload='{}'::jsonb,revision=9 where user_id=u;
    raise exception 'Restored guard accepted invalid save';
  exception when check_violation then null;
  end;
  if (select revision from public.player_saves where user_id=u) is distinct from 8::bigint
     or (select payload from public.player_saves where user_id=u) is distinct from public.fixture_save(8)
  then raise exception 'Failed restored write altered the save'; end if;
  update public.player_saves set payload=public.fixture_save(9),revision=9 where user_id=u;
  if (select array_agg(revision order by revision) from private.scanborn_save_history where user_id=u)
      is distinct from array[4,5,6,7,8]::bigint[]
     or (select payload from private.scanborn_save_history where user_id=u and revision=8)
      is distinct from public.fixture_save(8)
     or (select revision from public.player_saves where user_id=other) is distinct from 2::bigint
     or (select payload from public.player_saves where user_id=other) is distinct from public.fixture_save(21)
     or (select count(*) from private.scanborn_save_history where user_id=other) <> 1
  then raise exception 'Restored archive trigger or player isolation failed'; end if;
  delete from auth.users where id=other;
  if exists(select 1 from public.player_saves where user_id=other)
     or exists(select 1 from private.scanborn_save_history where user_id=other)
  then raise exception 'Restored account deletion cascade failed'; end if;
end $$;
rollback;
SQL
echo 'Synthetic save backup/restore, exact snapshots, permissions and restored trigger checks passed.'
