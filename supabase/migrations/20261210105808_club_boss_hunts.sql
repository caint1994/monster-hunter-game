create table hunter_clubs.boss_weeks (
  club_id uuid not null references hunter_clubs.clubs(id) on delete cascade,
  week_number integer not null check (week_number >= 0),
  health integer not null default 600 check (health between 0 and 600),
  primary key (club_id, week_number)
);

create table hunter_clubs.boss_attempts (
  club_id uuid not null,
  week_number integer not null,
  hunter_id uuid not null references auth.users(id) on delete cascade,
  battle_day date not null,
  id uuid not null default gen_random_uuid(),
  turns integer not null default 0 check (turns between 0 and 6),
  health integer not null default 100 check (health between 0 and 100),
  charge integer not null default 0 check (charge between 0 and 2),
  damage integer not null default 0 check (damage >= 0),
  last_damage integer not null default 0 check (last_damage >= 0),
  primary key (club_id, week_number, hunter_id, battle_day),
  foreign key (club_id, week_number) references hunter_clubs.boss_weeks(club_id, week_number) on delete cascade
);

create index club_boss_attempts_by_hunter on hunter_clubs.boss_attempts(hunter_id);

alter table hunter_clubs.boss_weeks enable row level security;
alter table hunter_clubs.boss_attempts enable row level security;
revoke all on hunter_clubs.boss_weeks, hunter_clubs.boss_attempts from public, anon, authenticated;

create function hunter_clubs.boss_state(club uuid, hunter uuid, hunt_week integer, hunt_day date)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'bossHealth', coalesce(boss.health, 600),
    'bossMaxHealth', 600,
    'endsAt', schedule.starts_at + (hunt_week + 1) * interval '168 hours',
    'nextAttemptAt', (hunt_day + 1)::timestamp at time zone 'UTC',
    'yourDamage', coalesce((
      select sum(a.damage) from hunter_clubs.boss_attempts a
      where a.club_id = club and a.week_number = hunt_week and a.hunter_id = hunter
    ), 0),
    'attempt', (
      select jsonb_build_object(
        'id', a.id,
        'health', a.health, 'turns', a.turns, 'charge', a.charge,
        'damage', a.damage, 'lastDamage', a.last_damage
      )
      from hunter_clubs.boss_attempts a
      where a.club_id = club and a.week_number = hunt_week
        and a.hunter_id = hunter and a.battle_day = hunt_day
    )
  )
  from community_hunts.schedule schedule
  left join hunter_clubs.boss_weeks boss on boss.club_id = club and boss.week_number = hunt_week;
$$;

create function hunter_clubs.play_boss(action text, move text, expected_turn integer, expected_attempt text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := auth.uid();
  club uuid;
  hunt_week integer := community_hunts.current_week();
  hunt_day date := (statement_timestamp() at time zone 'UTC')::date;
  boss_health integer;
  attempt hunter_clubs.boss_attempts%rowtype;
  dealt integer;
  incoming integer;
begin
  if hunter is null or not exists (
    select 1 from auth.users where id = hunter and email_confirmed_at is not null
  ) then
    raise exception 'Verified account required' using errcode = '42501';
  end if;

  if action is null or action not in ('read', 'start', 'move') then
    raise exception 'Unknown boss hunt action' using errcode = '22023';
  end if;
  if action <> 'read' then
    -- Use the same account lock as club membership changes.
    perform pg_advisory_xact_lock(hashtextextended(hunter::text, 20261210));
  end if;
  select club_id into club from hunter_clubs.members where hunter_id = hunter;
  if club is null then return null; end if;

  if action = 'start' then
    insert into hunter_clubs.boss_weeks (club_id, week_number)
    values (club, hunt_week) on conflict do nothing;
  end if;

  if action <> 'read' then
    select health into boss_health from hunter_clubs.boss_weeks
    where club_id = club and week_number = hunt_week for update;
  end if;

  if action = 'start' and boss_health > 0 then
    insert into hunter_clubs.boss_attempts (club_id, week_number, hunter_id, battle_day)
    values (club, hunt_week, hunter, hunt_day) on conflict do nothing;
  end if;

  if action = 'move' and boss_health > 0 then
    if move is null or move not in ('attack', 'guard', 'burst') then
      raise exception 'Choose Attack, Guard or Burst' using errcode = '22023';
    end if;
    select * into attempt from hunter_clubs.boss_attempts a where a.club_id = club
      and a.week_number = hunt_week and a.hunter_id = hunter and a.battle_day = hunt_day;

    if found and attempt.id::text = expected_attempt and attempt.turns = expected_turn
      and attempt.turns < 6 and attempt.health > 0 then
      if move = 'burst' and attempt.charge < 2 then
        raise exception 'Burst needs two charges' using errcode = '22023';
      end if;

      dealt := least(boss_health, case move when 'attack' then 18 when 'guard' then 5 else 38 end);
      incoming := case
        when boss_health = dealt then 0
        when (attempt.turns + 1) % 3 = 0 then case when move = 'guard' then 8 else 38 end
        else case when move = 'guard' then 4 else 18 end
      end;

      update hunter_clubs.boss_weeks set health = boss_health - dealt
      where club_id = club and week_number = hunt_week;

      update hunter_clubs.boss_attempts a set
        turns = attempt.turns + 1,
        health = greatest(0, attempt.health - incoming),
        charge = case when move = 'burst' then 0 else least(2, attempt.charge + 1) end,
        damage = attempt.damage + dealt,
        last_damage = dealt
      where a.club_id = club and a.week_number = hunt_week
        and a.hunter_id = hunter and a.battle_day = hunt_day;
    end if;
  end if;

  return hunter_clubs.boss_state(club, hunter, hunt_week, hunt_day);
end;
$$;

revoke all on function hunter_clubs.boss_state(uuid, uuid, integer, date) from public, anon, authenticated;
revoke all on function hunter_clubs.play_boss(text, text, integer, text) from public, anon, authenticated;
grant execute on function hunter_clubs.play_boss(text, text, integer, text) to authenticated;

create function public.club_boss_hunt(
  p_action text, p_move text default null, p_expected_turn integer default null, p_expected_attempt text default null
)
returns jsonb language sql security invoker set search_path = '' as $$
  select hunter_clubs.play_boss(p_action, p_move, p_expected_turn, p_expected_attempt);
$$;

revoke all on function public.club_boss_hunt(text, text, integer, text) from public, anon, authenticated;
grant execute on function public.club_boss_hunt(text, text, integer, text) to authenticated;
