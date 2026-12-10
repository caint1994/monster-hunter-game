-- Derive the lifetime badge from the existing server-owned battle history.
create function hunter_clubs.count_boss_badges()
returns integer language plpgsql stable security definer set search_path = '' as $$
declare
  hunter uuid := auth.uid();
begin
  if hunter is null or not exists (
    select 1 from auth.users where id = hunter and email_confirmed_at is not null
  ) then
    raise exception 'Verified account required' using errcode = '42501';
  end if;

  return (
    select count(distinct (attempt.club_id, attempt.week_number))::integer
    from hunter_clubs.boss_attempts attempt
    join hunter_clubs.boss_weeks boss using (club_id, week_number)
    where attempt.hunter_id = hunter and attempt.damage > 0 and boss.health = 0
  );
end;
$$;

revoke all on function hunter_clubs.count_boss_badges() from public, anon, authenticated;
grant execute on function hunter_clubs.count_boss_badges() to authenticated;

create function public.get_club_boss_badge()
returns integer language sql stable security invoker set search_path = '' as $$
  select hunter_clubs.count_boss_badges();
$$;

revoke all on function public.get_club_boss_badge() from public, anon, authenticated;
grant execute on function public.get_club_boss_badge() to authenticated;
