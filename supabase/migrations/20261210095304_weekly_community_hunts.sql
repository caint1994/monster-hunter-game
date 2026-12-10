create schema community_hunts;
revoke all on schema community_hunts from public;
grant usage on schema community_hunts to anon, authenticated;

create table community_hunts.schedule (
  singleton boolean primary key default true check (singleton),
  starts_at timestamptz not null,
  goal integer not null check (goal > 0)
);

insert into community_hunts.schedule (starts_at, goal)
values (date_trunc('second', statement_timestamp()), 50);

create table community_hunts.discoveries (
  week_number integer not null check (week_number >= 0),
  barcode text not null,
  hunter_id uuid references auth.users (id) on delete set null,
  primary key (week_number, barcode)
);

create index community_hunt_discoveries_by_hunter
on community_hunts.discoveries (hunter_id, week_number);

alter table community_hunts.schedule enable row level security;
alter table community_hunts.discoveries enable row level security;
revoke all on all tables in schema community_hunts from public, anon, authenticated;

-- Match the unsigned 32-bit scanner discovery hash. Numeric avoids overflow
-- in the final multiplication before the result wraps to 32 bits.
create function community_hunts.discovery_hash(value text)
returns bigint language plpgsql immutable strict set search_path = '' as $$
declare
  hash bigint := 2166136261;
begin
  for position in 1..length(value) loop
    hash := ((hash # ascii(substr(value, position, 1))) * 16777619) & 4294967295;
  end loop;
  hash := mod((hash # (hash >> 16))::numeric * 2246822507, 4294967296)::bigint;
  hash := mod((hash # (hash >> 13))::numeric * 3266489909, 4294967296)::bigint;
  return hash # (hash >> 16);
end;
$$;

create function community_hunts.barcode_type(code text)
returns text language plpgsql immutable strict set search_path = '' as $$
declare
  checksum integer := 0;
  roll integer;
begin
  if code !~ '^[0-9]{13}$' then return null; end if;
  for position in 1..13 loop
    checksum := checksum + substr(code, position, 1)::integer *
      case when position % 2 = 0 then 3 else 1 end;
  end loop;
  if checksum % 10 <> 0 then return null; end if;

  roll := community_hunts.discovery_hash(code) % 100;
  if roll < 10 or roll >= 50 or
    community_hunts.discovery_hash(code || '|rare-event-v132') % 10000 < 86 then
    return null;
  end if;

  -- Same family order as ordinaryFamilies and the corresponding battle types.
  return (array[
    'fire', 'water', 'electric', 'earth', 'earth', 'water', 'earth', 'electric',
    'fire', 'electric', 'earth', 'electric', 'fire', 'fire', 'water', 'water'
  ])[1 + (community_hunts.discovery_hash(code || 'family') % 16)::integer];
end;
$$;

create function community_hunts.week_type(week_number integer)
returns text language sql immutable strict set search_path = '' as $$
  select (array['water', 'fire', 'earth', 'electric'])[1 + week_number % 4];
$$;

create function community_hunts.current_week()
returns integer language sql stable set search_path = '' as $$
  select greatest(0, floor(extract(epoch from (statement_timestamp() - starts_at)) / 604800))::integer
  from community_hunts.schedule;
$$;

create function community_hunts.read_hunt()
returns jsonb language sql stable security definer set search_path = '' as $$
  with current_hunt as (
    select starts_at, goal, community_hunts.current_week() as week_number
    from community_hunts.schedule
  ), hunter as (
    select id from auth.users where id = (select auth.uid()) and email_confirmed_at is not null
  )
  select jsonb_build_object(
    'type', community_hunts.week_type(hunt.week_number),
    'endsAt', hunt.starts_at + (hunt.week_number + 1) * interval '168 hours',
    'goal', hunt.goal,
    'count', (select count(*) from community_hunts.discoveries where week_number = hunt.week_number),
    'personalCount', (select count(*) from community_hunts.discoveries
      where week_number = hunt.week_number and hunter_id = (select id from hunter)),
    'badges', coalesce((
      select jsonb_agg(jsonb_build_object(
        'type', community_hunts.week_type(earned.week_number),
        'startsAt', hunt.starts_at + earned.week_number * interval '168 hours'
      ) order by earned.week_number desc)
      from (
        select distinct week_number from community_hunts.discoveries
        where hunter_id = (select id from hunter)
      ) as earned
      where (select count(*) from community_hunts.discoveries
        where week_number = earned.week_number) >= hunt.goal
    ), '[]'::jsonb)
  )
  from current_hunt as hunt;
$$;

create function community_hunts.contribute(code text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := auth.uid();
  active_week integer := community_hunts.current_week();
  required_type text := community_hunts.week_type(active_week);
begin
  if hunter is null or not exists (
    select 1 from auth.users where id = hunter and email_confirmed_at is not null
  ) then
    raise exception 'Verified account required' using errcode = '42501';
  end if;

  if community_hunts.barcode_type(code) is distinct from required_type then
    return 'ineligible';
  end if;

  insert into community_hunts.discoveries (week_number, barcode, hunter_id)
  values (active_week, code, hunter)
  on conflict (week_number, barcode) do nothing;
  if found then return 'counted'; end if;
  return 'duplicate';
end;
$$;

revoke all on all functions in schema community_hunts from public, anon, authenticated;
grant execute on function community_hunts.read_hunt() to anon, authenticated;
grant execute on function community_hunts.contribute(text) to authenticated;

create function public.get_community_hunt()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select community_hunts.read_hunt();
$$;

create function public.contribute_community_hunt(p_barcode text)
returns text language sql security invoker set search_path = '' as $$
  select community_hunts.contribute(p_barcode);
$$;

revoke all on function public.get_community_hunt() from public, anon, authenticated;
grant execute on function public.get_community_hunt() to anon, authenticated;
revoke all on function public.contribute_community_hunt(text) from public, anon, authenticated;
grant execute on function public.contribute_community_hunt(text) to authenticated;
