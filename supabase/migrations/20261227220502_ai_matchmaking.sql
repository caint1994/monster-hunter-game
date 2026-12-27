-- Casual Online only. A search has one start time, independent of heartbeats.
-- The last eight unranked results influence the *next* queue, never combat stats.
alter table seeker_arena.squad_players
  add column casual_form integer[] not null default '{}';
alter table seeker_arena.squad_rooms
  add column search_since timestamptz not null default now(),
  add column search_skill integer not null default 3 check(search_skill between 1 and 5),
  add column ai_id integer check(ai_id between 1 and 100),
  add column ai_result text check(ai_result in ('Victory','Defeat','Draw')),
  add constraint casual_ai_only check (
    (ai_id is null and ai_result is null) or
    (ai_id is not null and b is null and mode='casual' and channel='online'
      and not rated and phase in ('active','done') and (phase='done')=(ai_result is not null))
  );

create table seeker_arena.ai_records (
  uid uuid not null references auth.users(id) on delete cascade,
  ai_id integer not null check(ai_id between 1 and 100),
  wins integer not null default 0,
  losses integer not null default 0,
  draws integer not null default 0,
  last_played timestamptz not null default now(),
  primary key(uid,ai_id)
);
alter table seeker_arena.ai_records enable row level security;
revoke all on seeker_arena.ai_records from public,anon,authenticated,service_role;

-- A single win or loss cannot move a new player out of the middle tier.
create function seeker_arena.casual_skill(form integer[]) returns integer
language sql immutable set search_path='' as $$
  select greatest(1,least(5,3+coalesce(sum(v)::integer,0)/2)) from unnest(form) v;
$$;

-- Stable for this room. Prefer fresh opponents, then rotate the oldest out
-- of the history first. No client-supplied opponent, record or difficulty.
create function seeker_arena.ai_card(d seeker_arena.squad_rooms) returns jsonb
language plpgsql stable set search_path='' as $$
declare
  pick integer:=d.ai_id;
  card jsonb;
  rec seeker_arena.ai_records%rowtype;
begin
  if pick is null then
    select n into pick from generate_series(1,100) n
      left join seeker_arena.ai_records r on r.uid=d.a and r.ai_id=n
      order by r.last_played nulls first,hashtextextended(d.id::text,n),n limit 1;
  end if;
  select * into rec from seeker_arena.ai_records where uid=d.a and ai_id=pick;
  card:=seeker_arena.ai_profile(pick);
  return (card-'favourites')||jsonb_build_object('favourite',card#>>'{favourites,0}',
    'skill',d.search_skill,'wins',coalesce(rec.wins,0),'losses',coalesce(rec.losses,0),'draws',coalesce(rec.draws,0));
end $$;

-- Forced replacements have their own animation and entry hazard, without
-- spending a normal move. The caller already verified a reserve is alive.
create function seeker_arena.ai_replace(d seeker_arena.squad_rooms)
returns seeker_arena.squad_rooms language plpgsql set search_path='' as $$
declare
  k text:=seeker_arena.ai_choice(d,d.ai_id,d.search_skill);
  idx integer:=split_part(k,':',2)::integer;
  history jsonb:=d.events::text::jsonb;
  frame jsonb;
  ev jsonb;
begin
  if k is null or k!~'^Switch:[0-2]$' or coalesce((d.tb->idx->>'hp')::integer,0)<=0 then
    raise exception 'AI replacement unavailable.';
  end if;
  d.ib:=idx;
  d.tb:=jsonb_set(d.tb,array[idx::text],seeker_arena.pvp_hazard(d.tb->idx,d.field#>>'{hazards,b}',d.turn));
  d.field:=d.field#-'{hazards,b}';
  d.event_seq:=d.event_seq+1;
  frame:=jsonb_build_object('a',seeker_arena.pvp_visible(d.ta->d.ia),'b',seeker_arena.pvp_visible(d.tb->idx),
    'ia',d.ia,'ib',idx,'field',d.field,'oa',d.oa,'ob',d.ob,'turn',d.turn);
  ev:=jsonb_build_object('seq',d.event_seq,'side','b','move','Replacement','name','Switch',
    'note',(d.tb->idx->>'name')||' enters.','frame',frame);
  d.events:=history||jsonb_build_array(ev);
  return d;
end $$;
revoke all on function seeker_arena.casual_skill(integer[]),
  seeker_arena.ai_card(seeker_arena.squad_rooms),
  seeker_arena.ai_replace(seeker_arena.squad_rooms) from public,anon,authenticated,service_role;

-- Extend the existing verified-account RPC in place. Keep its admission,
-- family/block filters, room locks, validation, combat and event history.
-- Refuse to install against an unexpected protocol revision.
do $migration$
declare
  body text:=pg_get_functiondef('seeker_arena.play_squad(text,jsonb)'::regprocedure);
  src text;
  dst text;
begin
  for src,dst in select * from (values
  ($old$u uuid:=auth.uid();$old$,
   $new$queued seeker_arena.squad_rooms%rowtype;
  can_rescan boolean:=false;
  tier integer:=3;
  elapsed integer;
  offer jsonb;
  bot jsonb;
  decision text;
  outcome integer;
  u uuid:=auth.uid();$new$),
  ($old$'replace','exit','dismiss')$old$,
   $new$'replace','exit','dismiss','practice')$new$),
  ($old$perform pg_advisory_xact_lock(hashtextextended(u::text,271913));$old$,
   $new$-- Use the admission lock before either the player or room lock.
  -- Reads of active battles never need the global queue lock.
  if action in ('read','practice') and exists(
    select 1 from seeker_arena.squad_players h join seeker_arena.squad_rooms r on h.room=r.id
    where h.uid=u and r.a=u and r.phase='waiting' and r.mode='casual' and r.channel='online'
      and r.search_since<=clock_timestamp()-interval '10 seconds') then
    perform pg_advisory_xact_lock(271912,1);
    can_rescan:=true;
  end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,271913));$new$),
  ($old$if action in ('friend','join','online') and d.id is null then$old$,
   $new$if can_rescan and d.phase='waiting' and d.a=u and d.channel='online' and d.mode='casual'
     and not d.rated and d.search_since<=clock_timestamp()-interval '10 seconds' then
    queued:=d;
  end if;
  if (action in ('friend','join','online') and d.id is null) or queued.id is not null then
    if queued.id is not null then
      team:=queued.ta; stock:=queued.items_a; outfit:=queued.look_a;
      alias_name:=p.alias; channel:='online'; tier:=queued.search_skill;
    else
    if action='online' and mode='casual' then tier:=seeker_arena.casual_skill(p.casual_form); end if;$new$),
  ($old$channel:=case when action='online' then 'online' else 'friend' end;$old$,
   $new$channel:=case when action='online' then 'online' else 'friend' end;
    end if;$new$),
  ($old$elsif action='online' then$old$,
   $new$elsif action='online' or queued.id is not null then$new$),
  ($old$order by r.deadline,r.id limit 1 for update of r;$old$,
   $new$  and (mode<>'casual' or abs(r.search_skill-tier)<=1 or queued.id is not null
          or r.search_since<=clock_timestamp()-interval '10 seconds')
      order by case when mode='casual' then abs(r.search_skill-tier) end,
        case when mode='casual' then r.search_since end,r.deadline,r.id limit 1 for update of r;$new$),
  ($old$if d.id is null then
      insert into seeker_arena.squad_rooms(mode,channel,a,ta,items_a,look_a,rated,deadline)$old$,
   $new$if queued.id is not null and d.id is null then
      d:=queued;
    elsif d.id is null then
      insert into seeker_arena.squad_rooms(mode,channel,a,ta,items_a,look_a,rated,search_skill,search_since,deadline)$new$),
  ($old$and channel='online' and ranking_enabled),clock_timestamp()+case$old$,
   $new$and channel='online' and ranking_enabled),tier,clock_timestamp(),clock_timestamp()+case$new$),
  ($old$update seeker_arena.squad_rooms set b=u,tb=team$old$,
   $new$if queued.id is not null then
        update seeker_arena.squad_rooms set phase='closed',settled=true,note='Matched another Seeker.' where id=queued.id;
      end if;
      update seeker_arena.squad_rooms set b=u,tb=team$new$),
  ($old$update seeker_arena.squad_players set room=d.id,alias=$old$,
   $new$if d.id is distinct from queued.id then
      update seeker_arena.squad_players set room=d.id,alias=$new$),
  ($old$elsif not finish and d.id::text=arg->>'id' then$old$,
   $new$end if;
  elsif not finish and d.id::text=arg->>'id' then$new$),
  ($old$if u=d.a then d.ma:=requested; else d.mb:=requested; end if;$old$,
   $new$-- Decide using the visible state before recording the human command.
        if d.ai_id is not null then
          decision:=seeker_arena.ai_choice(d,d.ai_id,d.search_skill);
          if decision like 'Overload:%' then
            d:=seeker_arena.pvp_boost(d,'b',decision);
            decision:=seeker_arena.ai_choice(d,d.ai_id,d.search_skill);
          end if;
          if decision is null or decision like 'Overload:%' then raise exception 'AI move unavailable.'; end if;
          d.mb:=decision;
        end if;
        if u=d.a then d.ma:=requested; else d.mb:=requested; end if;$new$),
  ($old$if ha=0 or hb=0 then d.note:=d.note||' Choose a replacement before the next turn.';end if;
          d.turn:=d.turn+1;$old$,
   $new$if ha=0 or (hb=0 and d.ai_id is null) then d.note:=d.note||' Choose a replacement before the next turn.';end if;
          d.turn:=d.turn+1;
          if hb=0 and d.ai_id is not null then d:=seeker_arena.ai_replace(d);end if;$new$),
  ($old$if finish and not d.settled then
    update seeker_arena.squad_rooms set phase='done',winner=d.winner,note=d.note,settled=true$old$,
   $new$if d.phase='waiting' and d.mode='casual' and d.channel='online' and d.a=u and not d.rated then
    elapsed:=greatest(0,floor(extract(epoch from clock_timestamp()-d.search_since))::integer);
    if elapsed>=20 then
      offer:=seeker_arena.ai_card(d);
      -- A human admission always wins a race with an unaccepted offer.
      if action='practice' and queued.id=d.id and arg->>'id'=d.id::text
          and arg->>'phase'='waiting' and arg->>'turn'=d.turn::text then
        update seeker_arena.squad_rooms set phase='active',ai_id=(offer->>'id')::integer,
          look_b=offer->'look',tb=seeker_arena.ai_squad((offer->>'id')::integer,jsonb_array_length(d.ta)),
          deadline=clock_timestamp()+interval '90 seconds'
          where id=d.id returning * into d;
        elapsed:=null; offer:=null;
      end if;
    end if;
  end if;
  if finish and not d.settled then
    if d.mode='casual' and d.channel='online' and not d.rated then
      -- Seat B has no account in practice. Store a separate result to
      -- distinguish a loss from a draw without manufacturing a winner ID.
      outcome:=case when d.winner=d.a then 1 when d.winner=d.b then -1
        when d.ai_id is null then 0
        when d.note in ('Turn timed out.','Battle conceded.') then -1
        when next_a is null and next_b is not null then -1
        when score_a<score_b then -1 else 0 end;
      update seeker_arena.squad_players
        set casual_form=array_prepend(case when uid=d.a then outcome else -outcome end,casual_form[1:7])
        where uid in (d.a,d.b);
      if d.ai_id is not null then
        d.ai_result:=case outcome when 1 then 'Victory' when -1 then 'Defeat' else 'Draw' end;
        insert into seeker_arena.ai_records as rec(uid,ai_id,wins,losses,draws)
          values(d.a,d.ai_id,(outcome=1)::integer,(outcome=-1)::integer,(outcome=0)::integer)
          on conflict(uid,ai_id) do update set wins=rec.wins+excluded.wins,
            losses=rec.losses+excluded.losses,draws=rec.draws+excluded.draws,last_played=clock_timestamp();
      end if;
    end if;
    update seeker_arena.squad_rooms set phase='done',winner=d.winner,ai_result=d.ai_result,note=d.note,settled=true$new$),
  ($old$return jsonb_build_object('mode',mode,'rankingEnabled'$old$,
   $new$if d.id is not null and d.ai_id is not null then
    bot:=seeker_arena.ai_card(d); opponent_alias:=bot->>'name';
  end if;
  return jsonb_build_object('mode',mode,'rankingEnabled'$new$),
  ($old$jsonb_build_object('id',d.id,'phase',d.phase,$old$,
   $new$jsonb_build_object('id',d.id,'phase',d.phase,'searchSeconds',elapsed,'aiOffer',offer,'ai',bot,$new$),
  ($old$'first',case when d.first_actor is not null$old$,
   $new$'first',case when d.ai_id is not null and d.first_actor is null and (d.turn>1 or (d.phase='done' and d.event_seq>0 and d.note not in ('Battle conceded.','Turn timed out.'))) then 'opponent' when d.first_actor is not null$new$),
  ($old$'result',case when d.phase='done' then case when d.winner=u$old$,
   $new$'result',case when d.phase='done' then case when d.ai_id is not null then d.ai_result when d.winner=u$new$)
  ) as edits(s,t) loop
    if cardinality(string_to_array(body,src))<>2 then
      raise exception 'Unexpected squad RPC contract near %',left(src,85);
    end if;
    body:=replace(body,src,dst);
  end loop;
  execute body;
end $migration$;
