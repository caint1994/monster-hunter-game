-- The deployed Arena schema before Dual Arena, for upgrade regression tests.
-- Synthetic fixtures only. Never apply this file to a live Supabase project.
create schema seeker_arena;
revoke all on schema seeker_arena from public, anon;
grant usage on schema seeker_arena to authenticated;
create table seeker_arena.players (
  uid uuid primary key references auth.users(id) on delete cascade,
  alias text not null default 'Seeker',
  rating integer not null default 1000,
  played integer not null default 0,
  duel uuid
);
create table seeker_arena.duels (
  id uuid primary key default gen_random_uuid(),
  code text unique default upper(left(replace(gen_random_uuid()::text, '-', ''), 12)),
  ranked boolean not null,
  phase text not null default 'waiting',
  a uuid not null,
  b uuid,
  fa text not null,
  fb text,
  ha integer not null default 100,
  hb integer not null default 100,
  ma text,
  mb text,
  turn integer not null default 1,
  deadline timestamptz,
  winner uuid,
  note text not null default ''
);
create index arena_waiting on seeker_arena.duels(deadline) where phase='waiting' and ranked;
create index arena_leaders on seeker_arena.players(rating desc) where played>0;
alter table seeker_arena.players enable row level security;
alter table seeker_arena.duels enable row level security;
revoke all on seeker_arena.players,seeker_arena.duels from public,anon,authenticated;

create function seeker_arena.element(f text) returns integer
language sql immutable set search_path='' as $$
 select case when f in ('fire','light','magma','smoke','mythfire') then 0
 when f in ('nature','stone','shadow','venom','mythearth') then 1
 when f in ('electric','wind','metal','cosmic','mythelectric') then 2
 when f in ('water','ice','reef','tide','mythwater') then 3 end;
$$;
create function seeker_arena.damage(move text, opposing text, family text, enemy text)
returns integer language sql immutable set search_path='' as $$
 select case move when 'Guard' then 5 when 'Quick Strike' then
 case opposing when 'Guard' then 6 when 'Elemental Strike' then 28 else 18 end
 else (case opposing when 'Guard' then 31 when 'Quick Strike' then 12 else 23 end) +
 case when (seeker_arena.element(family)+1)%4=seeker_arena.element(enemy) then 6 else 0 end end;
$$;
-- The migration replaces the deployed RPC implementation. These signatures and
-- grants exercise CREATE OR REPLACE behavior without duplicating its old engine.
create function seeker_arena.play(action text,arg jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
begin raise exception 'Legacy fixture: apply the upgrade before calling'; end;
$$;
create function seeker_arena.cancel_search(match_id text) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 update seeker_arena.duels set phase='closed',note='Search cancelled.'
 where a=auth.uid() and id::text=match_id and phase='waiting';
 return seeker_arena.play('read','{}');
end;
$$;
create function public.seeker_arena(p_action text,p_arg jsonb default '{}'::jsonb)
returns jsonb language sql set search_path='' as $$
 select case when p_action='exit' and p_arg->>'phase'='waiting'
 then seeker_arena.cancel_search(p_arg->>'id') else seeker_arena.play(p_action,p_arg) end;
$$;
revoke all on all functions in schema seeker_arena from public,anon,authenticated;
revoke all on function public.seeker_arena(text,jsonb) from public,anon,authenticated;
grant execute on function seeker_arena.play(text,jsonb),seeker_arena.cancel_search(text),public.seeker_arena(text,jsonb) to authenticated;
