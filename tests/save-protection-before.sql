create role anon; create role authenticated; create role service_role;
create schema auth; create schema private;
create table auth.users(id uuid primary key);
create table public.player_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null, revision bigint not null default 1 check(revision>0),
 schema_version integer not null, updated_at timestamptz not null default now()
);
grant usage on schema private to anon,authenticated,service_role;
grant select on public.player_saves to authenticated;
alter table public.player_saves enable row level security;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
create function public.fixture_save(n integer) returns jsonb language sql immutable as $$
 select jsonb_build_object('format','monster-hunter','version',45,'data',jsonb_build_object(
 'monsterCollection','[]','monsterBestiary','{}','monsterInventory','{}','monsterRewardBarcodes','[]',
 'monsterRegionProgress',null,'monsterRegionBossMedals',null,'monsterChampionshipWins',null,
 'monsterHunterEconomy',n::text,'monsterHunterMissions',null,'monsterDiscoveryExpansion','{}'))
$$;
insert into public.player_saves(user_id,payload,revision,schema_version)
 values ('00000000-0000-0000-0000-000000000001',public.fixture_save(10),1,45),
 ('00000000-0000-0000-0000-000000000002',public.fixture_save(20),1,45);
create temporary table initial_saves as select * from public.player_saves;
