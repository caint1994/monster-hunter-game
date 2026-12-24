-- Synthetic-only fixtures for the real squad name-safety regression job.
create schema hunter_clubs;
create table hunter_clubs.clubs(id uuid primary key,name text not null);
create table hunter_clubs.members(hunter_id uuid primary key,club_id uuid,display_name text not null);
create table hunter_clubs.activity(club_id uuid,actor_name text);
create function hunter_clubs.manage(action text,value text,alias text) returns jsonb language sql set search_path='' as $$ select null::jsonb $$;
create function seeker_arena.play(action text,arg jsonb) returns jsonb language sql set search_path='' as $$ select null::jsonb $$;
create function public.hunter_club(p_action text,p_value text default null,p_name text default null) returns jsonb language sql set search_path='' as $$ select hunter_clubs.manage(p_action,p_value,p_name); $$;
create function public.seeker_arena(p_action text,p_arg jsonb default '{}'::jsonb) returns jsonb language sql set search_path='' as $$ select seeker_arena.play(p_action,p_arg); $$;
revoke all on function public.hunter_club(text,text,text),public.seeker_arena(text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.hunter_club(text,text,text),public.seeker_arena(text,jsonb) to authenticated;
