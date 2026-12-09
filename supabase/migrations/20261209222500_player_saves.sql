-- Initial cloud save foundation. Apply to a new Supabase project before enabling login.
begin;
create table public.player_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 2097152),
 schema_version integer not null check (schema_version > 0),
 revision bigint not null default 1 check (revision > 0),
 updated_at timestamptz not null default now()
);
alter table public.player_saves enable row level security;
revoke all on public.player_saves from public, anon, authenticated;
grant select on public.player_saves to authenticated;
create policy read_own_save on public.player_saves for select to authenticated using ((select auth.uid()) = user_id);
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
create function private.write_player_save(p_payload jsonb, p_schema_version integer, p_expected_revision bigint)
returns bigint language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); new_revision bigint;
begin
 if uid is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_expected_revision is null or p_expected_revision < 0 then raise exception 'Invalid revision'; end if;
 if p_expected_revision = 0 then
  insert into public.player_saves(user_id,payload,schema_version)
  values(uid,p_payload,p_schema_version) on conflict(user_id) do nothing returning revision into new_revision;
 else
  update public.player_saves set payload=p_payload,schema_version=p_schema_version,revision=revision+1,updated_at=now()
  where user_id=uid and revision=p_expected_revision returning revision into new_revision;
 end if;
 if new_revision is null then raise exception 'Save conflict' using errcode='40001'; end if;
 return new_revision;
end;
$$;
revoke all on function private.write_player_save(jsonb,integer,bigint) from public, anon, authenticated;
grant execute on function private.write_player_save(jsonb,integer,bigint) to authenticated;
create function public.write_player_save(p_payload jsonb,p_schema_version integer,p_expected_revision bigint) returns bigint language sql security invoker set search_path = '' as $$ select private.write_player_save(p_payload,p_schema_version,p_expected_revision); $$;
revoke all on function public.write_player_save(jsonb,integer,bigint) from public, anon, authenticated;
grant execute on function public.write_player_save(jsonb,integer,bigint) to authenticated;
commit;
-- Payloads are untrusted client snapshots, not authoritative purchase or competitive records.
