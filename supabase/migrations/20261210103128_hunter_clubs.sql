create schema hunter_clubs;
revoke all on schema hunter_clubs from public;
grant usage on schema hunter_clubs to authenticated;

create table hunter_clubs.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 32),
  invite_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
);

create table hunter_clubs.members (
  hunter_id uuid primary key references auth.users(id) on delete cascade,
  club_id uuid references hunter_clubs.clubs(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 24),
  joined_at timestamptz not null default clock_timestamp()
);

create index hunter_clubs_members_by_club on hunter_clubs.members(club_id, joined_at, hunter_id);

create table hunter_clubs.discoveries (
  club_id uuid not null references hunter_clubs.clubs(id) on delete cascade,
  week_number integer not null check (week_number >= 0),
  barcode text not null,
  hunter_id uuid references auth.users(id) on delete set null,
  primary key (club_id, week_number, barcode)
);

create index hunter_clubs_discoveries_by_hunter on hunter_clubs.discoveries(hunter_id);

alter table hunter_clubs.clubs enable row level security;
alter table hunter_clubs.members enable row level security;
alter table hunter_clubs.discoveries enable row level security;
revoke all on all tables in schema hunter_clubs from public, anon, authenticated;

create function hunter_clubs.club_state(hunter uuid)
returns jsonb language sql stable set search_path = '' as $$
  with my_club as (
    select c.id, c.name, c.invite_code
    from hunter_clubs.members m join hunter_clubs.clubs c on c.id = m.club_id
    where m.hunter_id = hunter
  ), current_goal as (
    select starts_at, community_hunts.current_week() as week_number
    from community_hunts.schedule
  ), counts as (
    select d.hunter_id, count(*) as total
    from hunter_clubs.discoveries d
    join my_club c on c.id = d.club_id
    join current_goal g on g.week_number = d.week_number
    group by d.hunter_id
  ), roster as (
    select m.display_name, m.hunter_id = hunter as is_me, coalesce(n.total, 0) as total,
      row_number() over (order by m.joined_at, m.hunter_id) as member_order
    from hunter_clubs.members m
    join my_club c on c.id = m.club_id
    left join counts n on n.hunter_id = m.hunter_id
  )
  select jsonb_build_object(
    'name', c.name, 'inviteCode', c.invite_code,
    'goal', 10, 'count', coalesce((select sum(total) from counts), 0),
    'endsAt', g.starts_at + (g.week_number + 1) * interval '168 hours',
    'members', (select jsonb_agg(jsonb_build_object(
      'name', display_name, 'you', is_me,
      'leader', member_order = 1, 'count', total
    ) order by member_order) from roster)
  )
  from my_club c cross join current_goal g;
$$;

create function hunter_clubs.manage(action text, value text, alias text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := auth.uid();
  active_club uuid;
  club_name text;
  display_name text;
  barcode text;
begin
  if hunter is null or not exists (
    select 1 from auth.users where id = hunter and email_confirmed_at is not null
  ) then
    raise exception 'Verified account required' using errcode = '42501';
  end if;

  if action = 'read' then return hunter_clubs.club_state(hunter); end if;
  if action is null or action not in ('create', 'join', 'leave', 'discover') then
    raise exception 'Unknown club action' using errcode = '22023';
  end if;

  -- Serialize membership changes and scans initiated by the same hunter.
  perform pg_advisory_xact_lock(hashtextextended(hunter::text, 20261210));
  select club_id into active_club from hunter_clubs.members where hunter_id = hunter;

  if action in ('create', 'join') then
    if active_club is not null then
      raise exception 'You already belong to a Hunter Club.' using errcode = '22023';
    end if;
    display_name := trim(alias);
    if display_name is null or char_length(display_name) not between 2 and 24 or display_name ~ '[[:cntrl:]]' then
      raise exception 'Enter a hunter name between 2 and 24 characters.' using errcode = '22023';
    end if;

    if action = 'create' then
      club_name := trim(value);
      if club_name is null or char_length(club_name) not between 3 and 32 or club_name ~ '[[:cntrl:]]' then
        raise exception 'Enter a club name between 3 and 32 characters.' using errcode = '22023';
      end if;
      insert into hunter_clubs.clubs (name) values (club_name) returning id into active_club;
    else
      select id into active_club from hunter_clubs.clubs
      where invite_code = upper(trim(value)) for no key update;
      if active_club is null or not exists (
        select 1 from hunter_clubs.members where club_id = active_club
      ) then
        raise exception 'That invite code was not found.' using errcode = '22023';
      end if;
    end if;

    insert into hunter_clubs.members (hunter_id, club_id, display_name)
    values (hunter, active_club, display_name)
    on conflict (hunter_id) do update
      set club_id = excluded.club_id, display_name = excluded.display_name, joined_at = excluded.joined_at;
    return hunter_clubs.club_state(hunter);
  end if;

  if action = 'leave' then
    if active_club is not null then
      perform id from hunter_clubs.clubs where id = active_club for no key update;
      update hunter_clubs.members set club_id = null where hunter_id = hunter;
    end if;
    return null;
  end if;

  barcode := value;
  if active_club is null then return to_jsonb('no_club'::text); end if;
  if community_hunts.barcode_type(barcode) is null then return to_jsonb('ineligible'::text); end if;

  insert into hunter_clubs.discoveries (club_id, week_number, barcode, hunter_id)
  values (active_club, community_hunts.current_week(), barcode, hunter)
  on conflict do nothing;
  if found then return to_jsonb('counted'::text); end if;
  return to_jsonb('duplicate'::text);
end;
$$;

revoke all on all functions in schema hunter_clubs from public, anon, authenticated;
grant execute on function hunter_clubs.manage(text, text, text) to authenticated;

create function public.hunter_club(p_action text, p_value text default null, p_name text default null)
returns jsonb language sql security invoker set search_path = '' as $$
  select hunter_clubs.manage(p_action, p_value, p_name);
$$;

revoke all on function public.hunter_club(text, text, text) from public, anon, authenticated;
grant execute on function public.hunter_club(text, text, text) to authenticated;
