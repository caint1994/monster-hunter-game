-- Extend the existing Seeker Token exchange only. No checkout, credits,
-- grants, save migration or changes to existing booster receipts.
begin;

alter table private.seeker_token_ledger drop constraint seeker_token_entry_check,
  add constraint seeker_token_entry_check check (
    (kind = 'credit' and amount in (100,550,1200,2600,7000)
      and credit_ref is not null and request_id is null) or
    (credit_ref is null and request_id is not null and (
      (kind in ('energy','stone') and amount < 0) or
      (kind = 'reward' and amount in (10,25,50,100)) or
      (kind = 'boost30m' and amount = -60) or
      (kind = 'boost' and amount = -100) or
      (kind = 'boost3h' and amount = -250) or
      (kind = 'boost24h' and amount = -500) or
      (kind in ('scanner_aurora','scanner_solar') and amount = -200) or
      (kind in ('border_tide','border_ember') and amount = -250) or
      (kind in ('arena_sky','arena_reef') and amount = -400) or
      (kind in ('banner_dawn','banner_night') and amount = -300) or
      (kind='shard10' and amount=-100) or (kind='shard30' and amount=-250) or
      (kind='shard60' and amount=-450)
    ))
  );

-- All expiry and overlap checks consult the same server receipts, even
-- after the purchase has scrolled out of the ten most recent transactions.
create index seeker_extended_boost_expiry on private.seeker_token_ledger(user_id,created_at desc)
  where kind in ('boost30m','boost3h','boost24h');
create function private.seeker_boost_until(p_user uuid, p_at timestamptz)
returns timestamptz language sql stable security invoker set search_path='' as $$
  select max(expiry) from (
    select created_at + case kind
      when 'boost30m' then interval '30 minutes'
      when 'boost' then interval '1 hour'
      when 'boost3h' then interval '3 hours'
      when 'boost24h' then interval '24 hours'
    end as expiry
    from private.seeker_token_ledger
    where user_id=p_user and (kind='boost' or kind in ('boost30m','boost3h','boost24h'))
      and created_at>p_at-interval '24 hours'
  ) boosts where expiry>p_at
$$;
revoke all on function private.seeker_boost_until(uuid,timestamptz) from public,anon,authenticated,service_role;

-- Keep existing wallet readers working while cached clients are replaced.
-- Legacy clients only accept known receipts and at most one hour per refresh.
create or replace function private.ascension_wallet_base(p_user uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  with stamp as materialized (select clock_timestamp() as at),
  timer as materialized (select at,private.seeker_boost_until(p_user,at) as expiry from stamp),
  recent as (
    select *,jsonb_build_object('kind',kind,'amount',amount,'at',created_at) as receipt
      from private.seeker_token_ledger where user_id=p_user order by version desc limit 10
  ), membership as (
    select club_id from hunter_clubs.members where hunter_id=p_user and club_id is not null
  )
  select jsonb_build_object(
    'balance',coalesce((select balance from recent order by version desc limit 1),0),
    'version',coalesce((select max(version) from recent),0),
    'history',coalesce((select jsonb_agg(receipt order by version desc) from recent
       where kind not in ('boost30m','boost3h','boost24h')),'[]'::jsonb),
    'fullHistory',coalesce((select jsonb_agg(receipt order by version desc) from recent),'[]'::jsonb),
    'owned',coalesce((select jsonb_agg(kind order by kind) from private.seeker_token_ledger where user_id=p_user
      and kind in ('scanner_aurora','scanner_solar','border_tide','border_ember','arena_sky','arena_reef')),'[]'::jsonb),
    'equipped',coalesce((select jsonb_object_agg(slot,item) from private.seeker_loadout where user_id=p_user),'{}'::jsonb),
    'serverTime',timer.at,
    'boostUntil',case when timer.expiry is not null then least(timer.expiry,timer.at+interval '1 hour') end,
    'boostExpiresAt',timer.expiry,
    'club',(select jsonb_build_object('id',m.club_id,
       'leader',(select h.hunter_id=p_user from hunter_clubs.members h where h.club_id=m.club_id order by h.joined_at,h.hunter_id limit 1),
       'owned',coalesce((select jsonb_agg(item order by item) from private.seeker_banners where club_id=m.club_id),'[]'::jsonb),
       'banner',(select item from private.seeker_banners where club_id=m.club_id and selected)) from membership m),
    'rewards',private.seeker_rewards(p_user)
  ) from timer
$$;

create or replace function private.scanborn_shop_action(
  p_expected_user uuid,p_action text,p_item text,p_request_id uuid,p_expected_version bigint,p_club uuid
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  hunter uuid:=scanborn_gifting.require_user();
  previous private.seeker_token_ledger%rowtype;
  latest bigint;
  available integer;
  delta integer;
  slot_name text;
  is_default boolean:=p_item in ('default_scanner','default_border','default_arena','default_banner');
  is_banner boolean:=p_item in ('banner_dawn','banner_night','default_banner');
  is_style boolean:=p_item in ('scanner_aurora','scanner_solar','border_tide','border_ember','arena_sky','arena_reef');
  leader uuid;
  result text;
  boost_cost integer:=case p_item when 'boost30m' then 60 when 'boost' then 100
    when 'boost3h' then 250 when 'boost24h' then 500 end;
begin
  if hunter is distinct from p_expected_user then raise exception 'Account changed' using errcode='42501'; end if;
  if p_item is null or p_action is null or p_request_id is null or p_expected_version is null or
     p_expected_version not between 0 and 9007199254740991 or is_banner<>(p_club is not null) or not (
      (p_action='claim' and p_item in ('streak','weekly','monthly','club','community')) or
      (p_action='spend' and (is_style or boost_cost is not null or p_item in ('energy','stone','banner_dawn','banner_night'))) or
      (p_action='equip' and (is_style or is_banner or is_default))) then
    raise exception 'Invalid shop request' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:'||hunter::text,0));
  if boost_cost is not null and exists(
      select from private.ascension_shards where user_id=hunter and request_id=p_request_id) then
    raise exception 'Request mismatch' using errcode='22023';
  end if;
  select * into previous from private.seeker_token_ledger where user_id=hunter and request_id=p_request_id;
  if found then
    if p_action='equip' or coalesce(previous.reward_key,previous.kind)<>p_item or previous.banner_club is distinct from p_club then
      raise exception 'Request mismatch' using errcode='22023';
    end if;
    return private.seeker_snapshot(hunter)||'{"status":"replayed"}'::jsonb;
  end if;
  select version,balance into latest,available from private.seeker_token_ledger
    where user_id=hunter order by version desc limit 1;
  if coalesce(latest,0)<>p_expected_version then return private.seeker_snapshot(hunter)||'{"status":"changed"}'::jsonb; end if;
  available:=coalesce(available,0);

  -- Existing redemptions keep the scanner's free recharge and the separate Krakenor reward.
  if p_item in ('energy','stone') then
    result:=private.scanborn_spend_tokens(hunter,p_item,p_request_id,p_expected_version)->>'status';
    return private.seeker_snapshot(hunter)||jsonb_build_object('status',result);
  end if;
  if is_banner then
    -- Match the club membership lock, then serialize two members buying the same banner.
    perform pg_advisory_xact_lock(hashtextextended(hunter::text,20261210));
    perform 1 from hunter_clubs.clubs c join hunter_clubs.members m on m.club_id=c.id
      where c.id=p_club and m.hunter_id=hunter for update of c,m;
    if not found then return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb; end if;
  end if;

  if p_action='equip' then
    if is_banner then
      select hunter_id into leader from hunter_clubs.members where club_id=p_club order by joined_at,hunter_id limit 1;
      if leader is distinct from hunter or (not is_default and not exists
        (select 1 from private.seeker_banners where club_id=p_club and item=p_item)) then
        return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb;
      end if;
      update private.seeker_banners set selected=false where club_id=p_club and selected;
      if not is_default then update private.seeker_banners set selected=true where club_id=p_club and item=p_item; end if;
    elsif is_default then
      delete from private.seeker_loadout where user_id=hunter and slot=split_part(p_item,'_',2);
    else
      if not exists(select 1 from private.seeker_token_ledger where user_id=hunter and kind=p_item) then
        return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb;
      end if;
      slot_name:=split_part(p_item,'_',1);
      insert into private.seeker_loadout(user_id,slot,item) values(hunter,slot_name,p_item)
        on conflict(user_id,slot) do update set item=excluded.item;
    end if;
    return private.seeker_snapshot(hunter)||'{"status":"equipped"}'::jsonb;
  end if;

  if p_action='claim' then
    delta:=private.seeker_claim(hunter,p_item);
    if coalesce(delta,0)<=0 then return private.seeker_snapshot(hunter)||'{"status":"unavailable"}'::jsonb; end if;
    result:='claimed';
  else
    if (is_style and exists(select 1 from private.seeker_token_ledger where user_id=hunter and kind=p_item)) or
       (is_banner and exists(select 1 from private.seeker_banners where club_id=p_club and item=p_item)) then
      return private.seeker_snapshot(hunter)||'{"status":"owned"}'::jsonb;
    end if;
    if boost_cost is not null and private.seeker_boost_until(hunter,clock_timestamp()) is not null then
      return private.seeker_snapshot(hunter)||'{"status":"active"}'::jsonb;
    end if;
    delta:=case split_part(p_item,'_',1) when 'scanner' then -200 when 'border' then -250
      when 'arena' then -400 when 'banner' then -300 else -boost_cost end;
    if available+delta<0 then return private.seeker_snapshot(hunter)||'{"status":"insufficient"}'::jsonb; end if;
    if is_banner then insert into private.seeker_banners(club_id,item) values(p_club,p_item); end if;
    result:='spent';
  end if;

  insert into private.seeker_token_ledger(user_id,version,kind,amount,balance,request_id,reward_key,banner_club)
    values(hunter,p_expected_version+1,case when p_action='claim' then 'reward' else p_item end,
      delta,available+delta,p_request_id,case when p_action='claim' then p_item end,p_club);
  return private.seeker_snapshot(hunter)||jsonb_build_object('status',result);
end
$$;

commit;
