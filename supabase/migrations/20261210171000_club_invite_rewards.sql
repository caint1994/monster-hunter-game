create sequence hunter_clubs.invite_reward_numbers minvalue 1 maxvalue 999999 no cycle;
create table hunter_clubs.invite_rewards (
  hunter_id uuid primary key references auth.users(id) on delete cascade,
  barcode text not null unique,
  family text not null,
  scanned boolean not null default false,
  redeemed boolean not null default false
);
alter table hunter_clubs.invite_rewards enable row level security;
revoke all on hunter_clubs.invite_rewards, hunter_clubs.invite_reward_numbers from public, anon, authenticated;

create function hunter_clubs.invite_reward(action text, value text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := auth.uid();
  reward hunter_clubs.invite_rewards%rowtype;
  digits text;
  checksum integer;
  families text[] := array['fire','water','electric','nature','shadow','ice','stone','wind','light','metal','venom','cosmic','magma','smoke','reef','tide'];
begin
  if not exists (select 1 from auth.users where id = hunter and email_confirmed_at is not null) then
    raise exception 'Verified account required' using errcode = '42501';
  end if;
  if action is null or action not in ('read','issue','scan') then raise exception 'Unknown reward action'; end if;
  perform pg_advisory_xact_lock(hashtextextended(hunter::text, 20261211));
  select * into reward from hunter_clubs.invite_rewards where hunter_id = hunter for update;
  if action = 'issue' and reward.hunter_id is null and exists (
    select 1 from hunter_clubs.clubs where invite_code = value
  ) then
    digits := '029978' || lpad(nextval('hunter_clubs.invite_reward_numbers')::text,6,'0');
    select (10 - sum(substr(digits,i,1)::int * case when i%2=0 then 3 else 1 end)%10)%10
      into checksum from generate_series(1,12) i;
    insert into hunter_clubs.invite_rewards(hunter_id, barcode, family)
      values (hunter, digits || checksum::text, families[1+floor(random()*array_length(families,1))::int])
      returning * into reward;
  end if;
  if reward.hunter_id is null then return null; end if;
  if action = 'scan' then
    if reward.barcode is distinct from value then return null; end if;
    if not reward.redeemed then
      update hunter_clubs.invite_rewards set scanned=true where hunter_id=hunter;
      return jsonb_build_object('barcode',reward.barcode,'family',reward.family);
    end if;
  end if;
  return jsonb_build_object('barcode',reward.barcode,'redeemed',reward.redeemed);
end;
$$;
revoke all on function hunter_clubs.invite_reward(text,text) from public,anon;
grant execute on function hunter_clubs.invite_reward(text,text) to authenticated;
create function public.club_invite_reward(p_action text,p_value text default null)
returns jsonb language sql security invoker set search_path = '' as $$
  select hunter_clubs.invite_reward(p_action,p_value);
$$;
revoke all on function public.club_invite_reward(text,text) from public,anon;
grant execute on function public.club_invite_reward(text,text) to authenticated;

-- A failed save can retry the same Epic. The cloud save and redemption commit together.
create function hunter_clubs.finish_invite_reward()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  reward hunter_clubs.invite_rewards%rowtype;
  monsters jsonb;
begin
  select * into reward from hunter_clubs.invite_rewards
    where hunter_id=new.user_id and scanned and not redeemed;
  if not found then return new; end if;
  begin
    monsters := (new.payload->'data'->>'monsterCollection')::jsonb;
  exception when invalid_text_representation then return new;
  end;
  if jsonb_typeof(monsters)='array' and monsters @> jsonb_build_array(jsonb_build_object(
    'barcode',reward.barcode,'familyId',reward.family,'rarity','Epic')) then
    update hunter_clubs.invite_rewards set redeemed=true where hunter_id=new.user_id;
  end if;
  return new;
end;
$$;
revoke all on function hunter_clubs.finish_invite_reward() from public,anon,authenticated;
create trigger finish_club_invite_reward after insert or update of payload on public.player_saves
  for each row execute function hunter_clubs.finish_invite_reward();
