-- Seeker Clubs 2.0 · Club levels and collective missions.
-- Keep the original board projection private and reuse it unchanged. Only
-- the existing membership- and policy-checked hub RPC can request this state.
begin;

-- Scanner v3 rolls a separate reward. Verify today's accepted Scanborn
-- reward for this member, but deduplicate on the original physical barcode.
-- Replace just the old eligibility predicate, retaining the existing account,
-- membership and safety checks, grants and all historical discoveries.
do $migration$
declare
  current_def text := pg_get_functiondef('hunter_clubs.manage(text,text,text)'::regprocedure);
  original constant text := $old$if community_hunts.barcode_type(barcode) is null then return to_jsonb('ineligible'::text); end if;$old$;
  verified constant text := $new$if not exists (
    select 1 from private.scanner_random_receipts r
    where r.user_id=hunter and r.barcode=$2
      and r.scan_day=(statement_timestamp() at time zone 'UTC')::date
      and community_hunts.barcode_type(r.reward_code) is not null
  ) then return to_jsonb('ineligible'::text); end if;$new$;
begin
  if to_regclass('private.scanner_random_receipts') is null
     or array_length(string_to_array(current_def,original),1) is distinct from 2 then
    raise exception 'Unexpected scanner or club schema. No changes applied.';
  end if;
  execute replace(current_def,original,verified);
end
$migration$;

alter function hunter_clubs.hub_state(uuid, uuid) rename to hub_board_state;

create function hunter_clubs.hub_state(u uuid, c uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with calendar as materialized (
    select starts_at, community_hunts.current_week() as this_week
    from community_hunts.schedule
  ), missions(slot, kind, target, bonus) as (
    values (1, 'scans', 3, 10), (2, 'scans', 10, 20), (3, 'scans', 25, 20),
           (4, 'damage', 180, 15), (5, 'damage', 600, 25)
  ), activity as (
    -- One indexed summary per club and week, including unfinished goals.
    -- Reuse the weekly scan trigger and boss HP, never individual attempts,
    -- player saves or submitted XP. Scanning twice or retrying a turn cannot
    -- award extra progress. Former members' contributions remain with the club.
    select week_number, scan_count as scans, 0 as damage
    from hunter_clubs.activity
    where club_id=c and kind='scan_goal_completed' and scan_count>0
    union all
    select week_number, 0, 600-health
    from hunter_clubs.boss_weeks where club_id=c and health<600
    union all
    select this_week, 0, 0 from calendar
  ), totals as (
    select week_number, sum(scans)::integer as scans, sum(damage)::integer as damage
    from activity group by week_number
  ), scored as materialized (
    -- The same mission rows drive the XP calculation and the visible checklist.
    select t.*, t.week_number=k.this_week as current_week,
      k.starts_at+(t.week_number+1)*interval '168 hours' as ends_at,
      least(scans,25)*2 + damage/10 + awards.xp as xp, awards.checklist
    from totals t join calendar k on t.week_number<=k.this_week
    cross join lateral (
      select coalesce(sum(bonus) filter (where complete),0) as xp,
        jsonb_agg(jsonb_build_object('kind',kind,'target',target,'bonus',bonus,'complete',complete)
          order by slot) filter (where t.week_number=k.this_week) as checklist
      from (
        select m.*, (case m.kind when 'scans' then t.scans else t.damage end)>=m.target as complete
        from missions m
      ) checks
    ) awards
  ), lifetime as (
    select sum(xp) as xp, count(*) filter (where scans>0 or damage>0) as weeks,
      count(*) filter (where scans>=hunter_clubs.weekly_scan_goal()) as goals,
      count(*) filter (where damage=600) as wins, max(scans) as best_scans
    from scored
  ), recent as (
    select * from scored where not current_week order by week_number desc limit 6
  )
  select hunter_clubs.hub_board_state(u,c) || jsonb_build_object('progress',jsonb_build_object(
    'level', (select count(*) from unnest(array[0,25,75,150,250,375,525,700,900,1150]) level_xp
              where level_xp<=l.xp),
    'xp', l.xp, 'weeks', l.weeks, 'goals', l.goals, 'wins', l.wins, 'bestScans', l.best_scans,
    'weekXp', w.xp, 'scans', w.scans, 'damage', w.damage, 'endsAt', w.ends_at,
    'missions', w.checklist,
    'history', coalesce((select jsonb_agg(jsonb_build_object(
      'endsAt', ends_at, 'scans', scans, 'damage', damage, 'xp', xp
    ) order by week_number desc) from recent),'[]'::jsonb)
  ))
  from scored w cross join lifetime l where w.current_week
$$;

revoke all on function hunter_clubs.hub_board_state(uuid,uuid), hunter_clubs.hub_state(uuid,uuid)
  from public, anon, authenticated, service_role;
commit;
