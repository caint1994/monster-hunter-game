create table hunter_clubs.activity (
  id bigint generated always as identity primary key,
  club_id uuid not null references hunter_clubs.clubs(id) on delete cascade,
  kind text not null,
  week_number integer check (week_number >= 0),
  actor_name text,
  scan_count integer not null default 0 check (scan_count >= 0),
  occurred_at timestamptz,
  unique (club_id, kind, week_number),
  check (
    (kind = 'member_joined' and week_number is null and actor_name is not null and occurred_at is not null)
    or (kind = 'scan_goal_completed' and week_number is not null and actor_name is null)
    or (kind = 'boss_defeated' and week_number is not null and actor_name is null and occurred_at is not null)
  )
);
create index club_activity_recent on hunter_clubs.activity (club_id, occurred_at desc, id desc)
where occurred_at is not null;
alter table hunter_clubs.activity enable row level security;
revoke all on hunter_clubs.activity from public, anon, authenticated;

create function hunter_clubs.weekly_scan_goal()
returns integer language sql immutable set search_path = '' as $$
  select 10;
$$;

create function hunter_clubs.record_member_join()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.club_id is not null
    and (tg_op = 'INSERT' or old.club_id is distinct from new.club_id) then
    insert into hunter_clubs.activity (club_id, kind, actor_name, occurred_at)
    values (new.club_id, 'member_joined', new.display_name, new.joined_at);
  end if;
  return null;
end;
$$;

create function hunter_clubs.record_scan_progress()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- Increment the same row under a write lock so simultaneous distinct scans
  -- can cross the goal only once. Duplicate barcodes never fire this trigger.
  insert into hunter_clubs.activity as activity (club_id, kind, week_number, scan_count)
  values (new.club_id, 'scan_goal_completed', new.week_number, 1)
  on conflict (club_id, kind, week_number) do update
  set scan_count = activity.scan_count + 1,
    occurred_at = case when activity.scan_count + 1 = hunter_clubs.weekly_scan_goal()
      then clock_timestamp() else activity.occurred_at end;
  return null;
end;
$$;

create function hunter_clubs.record_boss_defeat()
returns trigger language plpgsql set search_path = '' as $$
begin
  insert into hunter_clubs.activity (club_id, kind, week_number, occurred_at)
  values (new.club_id, 'boss_defeated', new.week_number, clock_timestamp())
  on conflict (club_id, kind, week_number) do nothing;
  return null;
end;
$$;

revoke all on function hunter_clubs.weekly_scan_goal() from public, anon, authenticated;
revoke all on function hunter_clubs.record_member_join() from public, anon, authenticated;
revoke all on function hunter_clubs.record_scan_progress() from public, anon, authenticated;
revoke all on function hunter_clubs.record_boss_defeat() from public, anon, authenticated;

create trigger club_activity_join
after insert or update of club_id on hunter_clubs.members
for each row execute function hunter_clubs.record_member_join();

create trigger club_activity_scan
after insert on hunter_clubs.discoveries
for each row execute function hunter_clubs.record_scan_progress();

create trigger club_activity_boss
after update of health on hunter_clubs.boss_weeks
for each row when (old.health > 0 and new.health = 0)
execute function hunter_clubs.record_boss_defeat();

-- Current memberships have exact join times. Existing scan totals carry
-- forward, but older milestones had no timestamp and are not recreated.
insert into hunter_clubs.activity (club_id, kind, actor_name, occurred_at)
select club_id, 'member_joined', display_name, joined_at
from hunter_clubs.members where club_id is not null;

insert into hunter_clubs.activity (club_id, kind, week_number, scan_count)
select club_id, 'scan_goal_completed', week_number, count(*)::integer
from hunter_clubs.discoveries group by club_id, week_number;

create or replace function hunter_clubs.club_state(hunter uuid)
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
    'goal', hunter_clubs.weekly_scan_goal(), 'count', coalesce((select sum(total) from counts), 0),
    'endsAt', g.starts_at + (g.week_number + 1) * interval '168 hours',
    'activity', coalesce((
      select jsonb_agg(jsonb_build_object(
        'kind', event.kind, 'actor', event.actor_name, 'occurredAt', event.occurred_at
      ) order by event.occurred_at desc, event.id desc)
      from (
        select id, kind, actor_name, occurred_at from hunter_clubs.activity
        where club_id = c.id and occurred_at is not null
        order by occurred_at desc, id desc limit 20
      ) event
    ), '[]'::jsonb),
    'members', (select jsonb_agg(jsonb_build_object(
      'name', display_name, 'you', is_me,
      'leader', member_order = 1, 'count', total
    ) order by member_order) from roster)
  )
  from my_club c cross join current_goal g;
$$;
