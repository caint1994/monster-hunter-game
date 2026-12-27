-- Seeker Clubs 2.0 · Headquarters. The board stays separate from the
-- opt-in live room. Merely opening the club screen does not share presence.
begin;

-- No history of movements. Only one current position per membership.
-- A closed visit retains its nonce briefly, without a position, to prevent
-- delayed enter packets from displacing a newer visit. Losing this transient
-- state on a database restart is safe. Players can enter again.
create unlogged table hunter_clubs.hq_visits (
  member_id uuid references hunter_clubs.hub_profiles(id) on delete cascade,
  visit_id uuid,
  seq integer not null check (seq>=0),
  touched_at timestamptz not null,
  x smallint check (x between 0 and 34),
  y smallint check (y between 0 and 34),
  facing text check (facing in ('up','down','left','right')),
  emote text check (emote in ('wave','heart','cheer','ready')),
  emote_until timestamptz,
  primary key (member_id,visit_id),
  check ((x is null)=(y is null) and (x is null)=(facing is null)),
  check ((emote is null)=(emote_until is null) and (x is not null or emote is null))
);
create unique index hq_current on hunter_clubs.hq_visits(member_id) where x is not null;
create index hq_expiry on hunter_clubs.hq_visits(touched_at);
alter table hunter_clubs.hq_visits enable row level security;
revoke all on hunter_clubs.hq_visits from public,anon,authenticated,service_role;

create function hunter_clubs.hq(
  p_expected uuid,p_club uuid,p_session uuid,p_action text,p_seq integer,
  p_x integer,p_y integer,p_facing text,p_emote text
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  u uuid:=auth.uid();
  me uuid;
  t timestamptz;
  stale timestamptz;
  prior hunter_clubs.hq_visits%rowtype;
  roster jsonb;
begin
  if u is null or u is distinct from p_expected or p_club is null then
    raise exception 'Club access required.' using errcode='42501';
  end if;
  if p_session is null or p_action is null or p_action not in ('enter','sync','leave')
     or p_seq is null or p_seq<0 or p_x is null or p_x not between 0 and 34
     or p_y is null or p_y not between 0 and 34
     or p_facing is null or p_facing not in ('up','down','left','right')
     or p_emote not in ('wave','heart','cheer','ready') then
    raise exception 'Invalid headquarters update.' using errcode='22023';
  end if;

  -- Use the club and Arena lock order. Only visits by the same player
  -- serialize. Membership changes, blocks and family reviews apply to
  -- players who are already in the room as well as new visitors.
  perform pg_advisory_xact_lock_shared(271910,1);
  perform pg_advisory_xact_lock_shared(271912,1);
  perform pg_advisory_xact_lock(hashtextextended(u::text,20261210));
  select p.id into me from hunter_clubs.members m
    join hunter_clubs.hub_profiles p using(hunter_id)
    where m.hunter_id=u and m.club_id=p_club for key share of p;
  if me is null or hunter_clubs.hub_allowed(u,p_club,true) is not true then
    raise exception 'Club access required.' using errcode='42501';
  end if;
  t:=clock_timestamp();
  stale:=t-interval '25 seconds';
  select * into prior from hunter_clubs.hq_visits
    where member_id=me and visit_id=p_session for update;

  if p_action='sync' then
    if prior.x is null or prior.touched_at<=stale then
      raise exception 'Enter headquarters again.' using errcode='P0002';
    end if;
    if p_seq<=prior.seq or t-prior.touched_at<interval '300 milliseconds' then
      raise exception 'Wait for the next update.' using errcode='P0001';
    end if;
    update hunter_clubs.hq_visits
      set seq=p_seq,touched_at=t,x=p_x,y=p_y,facing=p_facing,
          emote=case when p_emote is not null then p_emote
                     when emote_until>t then emote end,
          emote_until=case when p_emote is not null then t+interval '5 seconds'
                           when emote_until>t then emote_until end
      where member_id=me and visit_id=p_session;
  elsif p_action='leave' then
    -- A late tab exit may only close its own visit. Remember an early
    -- exit even if the original enter is still in flight.
    if prior.x is not null and p_seq>prior.seq then
      update hunter_clubs.hq_visits
        set x=null,y=null,facing=null,emote=null,emote_until=null,seq=p_seq,touched_at=t
        where member_id=me and visit_id=p_session;
    elsif prior.visit_id is null and
        (select count(*) from hunter_clubs.hq_visits where member_id=me and touched_at>stale)<12 then
      insert into hunter_clubs.hq_visits(member_id,visit_id,seq,touched_at)
        values(me,p_session,p_seq,t);
    end if;
  else
    if prior.visit_id is not null then
      if prior.x is null or prior.touched_at<=stale then
        raise exception 'Enter headquarters again.' using errcode='P0002';
      end if;
      raise exception 'Already entered.' using errcode='P0001';
    end if;
    if (select count(*) from hunter_clubs.hq_visits where member_id=me and touched_at>stale)>=12 then
      raise exception 'Wait before entering again.' using errcode='P0001';
    end if;
    update hunter_clubs.hq_visits
      set x=null,y=null,facing=null,emote=null,emote_until=null,touched_at=t
      where member_id=me and x is not null;
    insert into hunter_clubs.hq_visits(member_id,visit_id,seq,touched_at,x,y,facing,emote,emote_until)
      values(me,p_session,p_seq,t,p_x,p_y,p_facing,p_emote,
             case when p_emote is not null then t+interval '5 seconds' end);
  end if;

  -- Bounded, indexed cleanup. Expired visits are always invisible,
  -- including after a long period with no traffic or during a backlog.
  delete from hunter_clubs.hq_visits where (member_id,visit_id) in (
    select member_id,visit_id from hunter_clubs.hq_visits
      where touched_at<=stale order by touched_at limit 16 for update skip locked
  );
  if p_action='leave' then return jsonb_build_object('players','[]'::jsonb); end if;

  -- Never return the user ID, session, timestamps, invite or activity
  -- history. Profile IDs rotate on departure through the hub trigger.
  with live as materialized (
    select p.id,p.favourite,p.style,m.hunter_id,m.display_name,
           v.x,v.y,v.facing,case when v.emote_until>t then v.emote end emote
    from hunter_clubs.members m
    join hunter_clubs.hub_profiles p using(hunter_id)
    join hunter_clubs.hq_visits v on v.member_id=p.id
    where m.club_id=p_club and v.x is not null and v.touched_at>stale
      and not exists(select 1 from hunter_clubs.hub_mutes x
        where (x.listener=u and x.speaker=m.hunter_id)
           or (x.listener=m.hunter_id and x.speaker=u))
  )
  select jsonb_agg(jsonb_build_object(
     'id',r.id,'name',case when hunter_clubs.hub_label_ok(r.display_name,'player')
       then r.display_name else 'Seeker' end,
     'favourite',r.favourite,'style',r.style,'x',r.x,'y',r.y,
     'facing',r.facing,'emote',r.emote,'you',r.id=me
   ) order by (r.id=me) desc,r.id) into roster
   from live r where r.id=me or hunter_clubs.hub_allowed(r.hunter_id,p_club,true);
  return jsonb_build_object('players',coalesce(roster,'[]'::jsonb));
end $$;

create function public.scanborn_club_hq(
  p_expected uuid,p_club uuid,p_session uuid,p_action text,p_seq integer,
  p_x integer,p_y integer,p_facing text,p_emote text default null
) returns jsonb language sql security invoker set search_path='' as $$
  select hunter_clubs.hq(p_expected,p_club,p_session,p_action,p_seq,p_x,p_y,p_facing,p_emote)
$$;
revoke all on function hunter_clubs.hq(uuid,uuid,uuid,text,integer,integer,integer,text,text),
  public.scanborn_club_hq(uuid,uuid,uuid,text,integer,integer,integer,text,text)
  from public,anon,authenticated,service_role;
grant execute on function hunter_clubs.hq(uuid,uuid,uuid,text,integer,integer,integer,text,text),
  public.scanborn_club_hq(uuid,uuid,uuid,text,integer,integer,integer,text,text) to authenticated;
commit;
