-- Founders is independent of the prototype Elo, unranked matches and saves.
-- No simulated account, public profile table, payout or client-side score writes.
create table seeker_arena.founders_players (
 uid uuid primary key references auth.users(id) on delete cascade,
 alias text not null default 'Seeker',
 look jsonb,
 rating integer not null default 1000 check(rating>=0),
 best integer not null default 1000 check(best>=rating),
 wins integer not null default 0,
 losses integer not null default 0,
 draws integer not null default 0,
 streak integer not null default 0,
 played integer generated always as (wins+losses+draws) stored
);
create index founders_ladder on seeker_arena.founders_players(rating desc,uid) where played>0;

-- One immutable result per participant. Flags explain why a gain was reduced.
create table seeker_arena.founders_results (
 room uuid not null,
 uid uuid not null references auth.users(id) on delete cascade,
 opponent uuid references auth.users(id) on delete set null,
 ai_id integer check(ai_id between 1 and 100),
 outcome integer not null check(outcome between -1 and 1),
 previous integer not null,
 change integer not null check(change between -35 and 35),
 opponent_rating integer not null,
 reason text,
 finished_at timestamptz not null default clock_timestamp(),
 primary key(room,uid)
);
create index founders_rematches on seeker_arena.founders_results(uid,finished_at desc);
alter table seeker_arena.founders_players enable row level security;
alter table seeker_arena.founders_results enable row level security;
revoke all on seeker_arena.founders_players,seeker_arena.founders_results from public,anon,authenticated,service_role;

alter table seeker_arena.squad_rooms
 add column founders boolean not null default false,
 add column start_a integer,
 add column start_b integer,
 add column ai_wait integer check(ai_wait in (20,35,60)),
 add column candidate integer check(candidate between 1 and 100),
 add column paired_at timestamptz,
 drop constraint casual_ai_only,
 add constraint ranked_channel check(not founders or
   (mode='competitive' and channel='online' and rated and start_a is not null)),
 add constraint online_ai_only check(
    (ai_id is null and ai_result is null) or
    (ai_id is not null and b is null and channel='online' and
      ((mode='casual' and not rated) or (founders and ai_id=candidate and ai_wait is not null))
      and phase in ('active','done') and (phase='done')=(ai_result is not null))
 );
create index founders_queue_health on seeker_arena.squad_rooms(search_since) where founders;

create function seeker_arena.founders_tier(r integer) returns text
language sql immutable strict set search_path='' as $$
 select case when r>=2000 then 'Scanborn Champion' when r>=1800 then 'Grandmaster'
  when r>=1600 then 'Master' when r>=1400 then 'Diamond' when r>=1200 then 'Platinum'
  when r>=1000 then 'Gold' when r>=800 then 'Silver' else 'Bronze' end
$$;

-- Count each completed pairing once. Ignore cancelled searches and open
-- searches younger than 20 seconds. A small sample always retains fallback.
-- The choice is fixed for the life of a queue, even when the rate changes.
create function seeker_arena.founders_wait() returns integer
language sql stable set search_path='' as $$
 with health as (
   select count(*) n,count(distinct a) accounts,
    avg((case when b is not null and paired_at<=search_since+interval '20 seconds' then 1 else 0 end)) fraction
   from seeker_arena.squad_rooms
   where founders and search_since>=now()-interval '24 hours' and phase<>'closed'
    and (paired_at is not null or search_since<=now()-interval '20 seconds')
 )
 select case when n<50 or accounts<10 or fraction<0.50 then 20
             when fraction<0.75 then 35 when fraction<=0.90 then 60 end from health
$$;

-- Rerolling or closing the lobby won't give an easier opponent. Vary
-- strength within a band around the player's rating. Avoid the last five.
create function seeker_arena.founders_pick(player uuid) returns integer
language sql stable set search_path='' as $$
 with recent as (
  select ai_id from seeker_arena.founders_results
  where uid=player and ai_id is not null order by finished_at desc limit 5
 )
 select i from generate_series(1,100) i
 join seeker_arena.founders_players p on p.uid=player
 where i not in (select ai_id from recent)
 order by hashtextextended(player::text||':'||p.played,i),i limit 1
$$;
create function seeker_arena.founders_rival(r integer,i integer) returns integer
language sql immutable strict set search_path='' as $$
 select greatest(0,r+(((i*47)%11)-5)*30)
$$;

create function seeker_arena.founders_card(d seeker_arena.squad_rooms) returns jsonb
language sql stable set search_path='' as $$
 with profile as (select seeker_arena.ai_profile(d.candidate) card,
   seeker_arena.founders_rival(d.start_a,d.candidate) rating),
 record as (select count(*) filter(where outcome=1) wins,count(*) filter(where outcome=-1) losses,
   count(*) filter(where outcome=0) draws from seeker_arena.founders_results where uid=d.a and ai_id=d.candidate)
 select (card-'favourites')||jsonb_build_object('favourite',card#>>'{favourites,0}','skill',d.search_skill,
   'rating',rating,'tier',seeker_arena.founders_tier(rating),'wins',wins,'losses',losses,'draws',draws)
 from profile,record
$$;

-- Reuse the game's conservative shared-name policy even where the optional
-- club/name patch has not been installed. Never project a raw alias or ID.
create function seeker_arena.founders_name_risky_text(p_value text)
returns boolean language plpgsql immutable security invoker set search_path='' as $fn$
declare
 normalized text:=lower(coalesce(p_value,'') collate "C");
 folded text;
 tokens constant text:='(fuck|fucks|fucking|fucker|shit|shitty|bitch|bastard|whore|slut|cunt|dickhead|asshole|porn|pornhub|nudes|nude|kys|rape|rapist|nigger|faggot|discord|snapchat|whatsapp|telegram|instagram|tiktok|onlyfans)';
begin
 if normalized ~ '(@|https?://|www[.]|[.]com([[:space:]]|$)|[.]co[.]uk|[0-9]{7,})' then return true; end if;
 folded:=translate(normalized,'013457','oieast');
 if folded ~ ('(^|[^a-z0-9])'||tokens||'([^a-z0-9]|$)') then return true; end if;
 -- Catches separated spellings without substring-blocking innocent names such as
 -- Scunthorpe, Assassin, or Sussex. Deliberately not an exhaustive evasions list.
 if regexp_replace(folded,'[^a-z0-9]','','g') ~ ('^'||tokens||'$') then return true; end if;
 return false;
end $fn$;

create function seeker_arena.founders_name_allowed(p_value text,p_kind text)
returns boolean language plpgsql immutable security invoker set search_path='' as $fn$
declare v text:=btrim(coalesce(p_value,'')); folded text; lmin integer; lmax integer;
begin
 if p_kind='club' then lmin:=3;lmax:=32;
 elsif p_kind='player' then lmin:=2;lmax:=24;
 else return false;end if;
 if char_length(v) not between lmin and lmax
 or v collate "C" !~ '^[A-Za-z0-9]+([ ''-][A-Za-z0-9]+)*$'
 or v collate "C" !~ '[A-Za-z]'
 or length(regexp_replace(v,'[^0-9]','','g'))>4
 or seeker_arena.founders_name_risky_text(v) then return false;end if;
 folded:=regexp_replace(lower(v collate "C"),'[^a-z0-9]','','g');
 if folded in ('admin','moderator','scanbornadmin','scanbornsupport','scanbornmoderator','officialscanborn','staff','supportteam') then return false;end if;
 return true;
end $fn$;

create function seeker_arena.founders_shared_name(p_value text,p_kind text)
returns text language sql immutable security invoker set search_path='' as $fn$
 select case when p_value is null then null
   when seeker_arena.founders_name_allowed(p_value,p_kind) then btrim(p_value)
   when p_kind='club' then 'Seeker Club' else 'Seeker' end;
$fn$;

create function seeker_arena.founders_eligible(player uuid) returns boolean
language plpgsql stable set search_path='' as $$
begin
 if to_regprocedure('scanborn_family.entry_allowed(uuid,text)') is not null then
  if scanborn_family.entry_allowed(player,'online') is not true then return false; end if;
 end if;
 return exists(select 1 from auth.users u where u.id=player and u.email_confirmed_at is not null
  and not coalesce(u.is_anonymous,false) and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now()));
end $$;
create function seeker_arena.founders_pair(first_uid uuid,second_uid uuid) returns boolean
language plpgsql stable set search_path='' as $$
begin
 if first_uid=second_uid then return true;end if;
 if to_regprocedure('scanborn_safety.pair_blocked(uuid,uuid)') is not null then
  if scanborn_safety.pair_blocked(first_uid,second_uid) is not false then return false;end if;
 end if;
 if to_regprocedure('scanborn_family.pair_allowed(uuid,uuid,text)') is not null then
  if scanborn_family.pair_allowed(first_uid,second_uid,'online') is not true then return false;end if;
 end if;
 return true;
end $$;

-- Profile projection contains only game presentation fields and standings.
create function seeker_arena.founders_line(p seeker_arena.founders_players,place bigint)
returns jsonb language plpgsql stable set search_path='' as $$
declare club_name text;
begin
 if p.uid is not null and to_regclass('hunter_clubs.members') is not null then
  select g.name into club_name from hunter_clubs.members m join hunter_clubs.clubs g on g.id=m.club_id where m.hunter_id=p.uid;
 end if;
 return jsonb_build_object('name',coalesce(seeker_arena.founders_shared_name(p.alias,'player'),'Seeker'),
  'look',p.look,'club',seeker_arena.founders_shared_name(club_name,'club'),'rank',place,
  'tier',seeker_arena.founders_tier(coalesce(p.rating,1000)),'rating',coalesce(p.rating,1000),
  'bestRating',coalesce(p.best,1000),'bestTier',seeker_arena.founders_tier(coalesce(p.best,1000)),
  'played',coalesce(p.played,0),'wins',coalesce(p.wins,0),'losses',coalesce(p.losses,0),
  'draws',coalesce(p.draws,0),'streak',coalesce(p.streak,0),
  'winRate',coalesce(round(100.0*p.wins/nullif(p.played,0))::integer,0));
end $$;

create function seeker_arena.founders_board(viewer uuid) returns jsonb
language plpgsql stable set search_path='' as $$
begin
 if not seeker_arena.founders_eligible(viewer) then return '[]'; end if;
 if to_regprocedure('scanborn_family.enforced()') is not null then
  if scanborn_family.enforced() then return '[]';end if;
 end if;
 -- Ties share a rank. Blocked accounts are filtered after computing global positions.
 return (with ranks as (
   select p as member,rank() over(order by p.rating desc) place
   from seeker_arena.founders_players p where p.played>0 and seeker_arena.founders_eligible(p.uid)
  ), visible as (
   select * from ranks where seeker_arena.founders_pair(viewer,(member).uid)
   order by place,(member).uid limit 50
  )
  select coalesce(jsonb_agg(seeker_arena.founders_line(member,place) order by place,(member).uid),'[]'::jsonb) from visible);
end $$;

-- Score from locked server state, once per player per room. Never trust a
-- supplied outcome, opponent, difficulty, clock, rating or update amount.
create function seeker_arena.founders_settle(d seeker_arena.squad_rooms,result_a integer)
returns void language plpgsql set search_path='' as $$
declare
 player uuid;
 other uuid;
 score integer;
 opponent_score integer;
 before_score integer;
 amount integer;
 prior integer;
 label text;
 counts boolean;
begin
 if not d.founders or not d.rated or d.phase<>'done' or not d.settled or d.start_b is null
    or result_a is null or result_a not between -1 and 1 then raise exception 'Invalid ranked settlement.';end if;
 if d.ai_id is null and d.note='Turn timed out.' and d.winner is null then return;end if;
 perform uid from seeker_arena.founders_players where uid in (d.a,d.b) order by uid for update;
 foreach player in array array[d.a,d.b] loop
  continue when player is null;
  other:=case when player=d.a then d.b else d.a end;
  score:=case when player=d.a then result_a else -result_a end;
  before_score:=case when player=d.a then d.start_a else d.start_b end;
  opponent_score:=case when player=d.a then d.start_b else d.start_a end;
  if (select rating from seeker_arena.founders_players where uid=player) is distinct from before_score then
    raise exception 'Ranked snapshot changed.';
  end if;
  label:=null; counts:=true;
  if score=0 then amount:=0;
  elsif d.ai_id is null then
    amount:=score*greatest(15,least(35,25+round(score*(opponent_score-before_score)/35.0)::integer));
  else
    amount:=score*greatest(10,least(20,15+round(score*(opponent_score-before_score)/30.0)::integer));
  end if;
  if score=1 then
   -- A pre-move walkover costs the leaver points, but cannot boost a partner.
   if d.turn=1 and d.note in ('Battle conceded.','Turn timed out.') then
    amount:=0;counts:=false;label:='No gain for a walkover before the first turn.';
   else
    select count(*) into prior from seeker_arena.founders_results r
     where r.uid=player and r.outcome=1 and r.change>0 and r.finished_at>clock_timestamp()-interval '24 hours'
       and (case when d.ai_id is null then r.opponent=other else r.ai_id=d.ai_id end);
    if prior>=2 then
     amount:=0;counts:=false;label:='Repeat opponent limit reached for 24 hours.';
    elsif prior=1 then
     amount:=amount/2;label:='Half points for a repeat win within 24 hours.';
    end if;
   end if;
  end if;
  amount:=greatest(-before_score,amount);
  insert into seeker_arena.founders_results(room,uid,opponent,ai_id,outcome,previous,change,opponent_rating,reason)
    values(d.id,player,other,d.ai_id,score,before_score,amount,opponent_score,label);
  if counts then
   update seeker_arena.founders_players set rating=before_score+amount,best=greatest(best,before_score+amount),
    wins=wins+(score=1)::int,losses=losses+(score=-1)::int,draws=draws+(score=0)::int,
    streak=case when score=1 then streak+1 else 0 end where uid=player;
  end if;
 end loop;
end $$;

-- Private helpers are available to the existing owner-executed RPC only.
do $permissions$
declare fn regprocedure;
begin
 for fn in select p.oid::regprocedure from pg_proc p where p.pronamespace='seeker_arena'::regnamespace
    and starts_with(p.proname,'founders_') loop
  execute format('revoke all on function %s from public,anon,authenticated,service_role',fn);
 end loop;
end $permissions$;

-- Extend the verified, locked match RPC. Keep the optional name, block and
-- family guards in place and abort atomically on a protocol mismatch.
do $migration$
declare
 body text:=pg_get_functiondef('seeker_arena.play_squad(text,jsonb)'::regprocedure);
 src text; dst text;
begin
 for src,dst in select * from (values
  ($old$  bot jsonb;$old$,
   $new$  bot jsonb;
  profile seeker_arena.founders_players%rowtype;
  ledger seeker_arena.founders_results%rowtype;
  enter_ranked boolean:=false;
  rival_id integer;
  self_card jsonb;
  opponent_rating integer;
  target_rating integer;
  after_seconds integer;$new$),
  ($old$    where h.uid=u and r.a=u and r.phase='waiting' and r.mode='casual' and r.channel='online'$old$,
   $new$    where h.uid=u and r.a=u and r.phase='waiting' and (r.mode='casual' or (r.founders and ranking_enabled)) and r.channel='online'$new$),
  ($old$  if d.phase='waiting' and d.deadline<=clock_timestamp() then$old$,
   $new$  if d.phase='waiting' and d.mode='competitive' and d.channel='online' and d.founders<>ranking_enabled then
    update seeker_arena.squad_rooms set phase='closed',settled=true,note='The season changed. Start a new search.'
      where id=d.id returning * into d;
  elsif d.phase='waiting' and d.deadline<=clock_timestamp() then$new$),
  ($old$  if can_rescan and d.phase='waiting' and d.a=u and d.channel='online' and d.mode='casual'
     and not d.rated and d.search_since<=clock_timestamp()-interval '10 seconds' then$old$,
   $new$  if can_rescan and d.phase='waiting' and d.a=u and d.channel='online'
     and ((d.mode='casual' and not d.rated) or (d.founders and ranking_enabled))
     and d.search_since<=clock_timestamp()-interval '10 seconds' then
    if d.founders and not seeker_arena.founders_eligible(u) then raise exception 'Ranked access unavailable.' using errcode='42501';end if;$new$),
  ($old$      alias_name:=p.alias; channel:='online'; tier:=queued.search_skill;$old$,
   $new$      alias_name:=p.alias; channel:='online'; tier:=queued.search_skill;
      enter_ranked:=queued.founders; target_rating:=queued.start_a;$new$),
  ($old$    channel:=case when action='online' then 'online' else 'friend' end;$old$,
   $new$    channel:=case when action='online' then 'online' else 'friend' end;
    enter_ranked:=action='online' and mode='competitive' and ranking_enabled;
    if enter_ranked then
      -- Never put older clients displaying "unranked" into a rated room.
      if arg->>'season' is distinct from 'Founders' then
        raise exception 'Refresh Scanborn to join the Competitive Founders Season.' using errcode='22023';
      end if;
      if not seeker_arena.founders_eligible(u) then raise exception 'Ranked access unavailable.' using errcode='42501';end if;
      perform seeker_arena.founders_validate(u,arg->'team',team,stock);
      alias_name:=seeker_arena.founders_shared_name(alias_name,'player');
      insert into seeker_arena.founders_players as fp(uid,alias,look) values(u,alias_name,outfit)
        on conflict(uid) do update set alias=excluded.alias,look=excluded.look
        returning fp.rating into target_rating;
      rival_id:=seeker_arena.founders_pick(u);
      tier:=case when seeker_arena.founders_rival(target_rating,rival_id)<800 then 1
        when seeker_arena.founders_rival(target_rating,rival_id)<1000 then 2
        when seeker_arena.founders_rival(target_rating,rival_id)<1400 then 3
        when seeker_arena.founders_rival(target_rating,rival_id)<1700 then 4 else 5 end;
    end if;$new$),
  ($old$        and (not r.rated or abs(h.rating-p.rating)<=250)$old$,
   $new$        and r.founders=enter_ranked
        and (not enter_ranked or (jsonb_array_length(r.ta)=jsonb_array_length(team)
          and abs(r.start_a-target_rating)<=case when queued.id is not null
            or r.search_since<=clock_timestamp()-interval '10 seconds' then 350 else 100 end
          and seeker_arena.founders_eligible(r.a) and seeker_arena.founders_pair(u,r.a)))$new$),
  ($old$      order by case when mode='casual' then abs(r.search_skill-tier) end,
        case when mode='casual' then r.search_since end,r.deadline,r.id limit 1 for update of r;$old$,
   $new$      order by case when enter_ranked then abs(r.start_a-target_rating)
                    when mode='casual' then abs(r.search_skill-tier) end,
        case when enter_ranked then abs((r.ta#>>'{0,level}')::int-(team#>>'{0,level}')::int) end,
        case when mode='casual' or enter_ranked then r.search_since end,r.deadline,r.id limit 1 for update of r;$new$),
  ($old$      insert into seeker_arena.squad_rooms(mode,channel,a,ta,items_a,look_a,rated,search_skill,search_since,deadline)
        values(mode,channel,u,team,stock,outfit,(mode='competitive' and channel='online' and ranking_enabled),tier,clock_timestamp(),clock_timestamp()+case when action='online' then interval '45 seconds' else interval '10 minutes' end)$old$,
   $new$      insert into seeker_arena.squad_rooms(mode,channel,a,ta,items_a,look_a,rated,search_skill,search_since,
        founders,start_a,candidate,ai_wait,deadline)
      values(mode,channel,u,team,stock,outfit,enter_ranked,tier,clock_timestamp(),
        enter_ranked,target_rating,rival_id,case when enter_ranked then seeker_arena.founders_wait() end,
        clock_timestamp()+case when action='online' then interval '45 seconds' else interval '10 minutes' end)$new$),
  ($old$      update seeker_arena.squad_rooms set b=u,tb=team,items_b=stock,look_b=outfit,phase='active',deadline=clock_timestamp()+interval '90 seconds'$old$,
   $new$      update seeker_arena.squad_rooms set b=u,tb=team,items_b=stock,look_b=outfit,phase='active',
        start_b=target_rating,paired_at=clock_timestamp(),deadline=clock_timestamp()+interval '90 seconds'$new$),
  ($old$          decision:=seeker_arena.ai_choice(d,d.ai_id,d.search_skill);
          if decision like 'Overload:%' then
            d:=seeker_arena.pvp_boost(d,'b',decision);
            decision:=seeker_arena.ai_choice(d,d.ai_id,d.search_skill);
          end if;$old$,
   $new$          decision:=case when d.founders then seeker_arena.founders_choice(d,d.ai_id,d.search_skill)
            else seeker_arena.ai_choice(d,d.ai_id,d.search_skill) end;
          if decision like 'Overload:%' then
            d:=seeker_arena.pvp_boost(d,'b',decision);
            decision:=case when d.founders then seeker_arena.founders_choice(d,d.ai_id,d.search_skill)
            else seeker_arena.ai_choice(d,d.ai_id,d.search_skill) end;
          end if;$new$),
  ($old$  if d.phase='waiting' and d.mode='casual' and d.channel='online' and d.a=u and not d.rated then
    elapsed:=greatest(0,floor(extract(epoch from clock_timestamp()-d.search_since))::integer);
    if elapsed>=20 then
      offer:=seeker_arena.ai_card(d);$old$,
   $new$  if d.phase='waiting' and d.channel='online' and d.a=u and
     ((d.mode='casual' and not d.rated) or (d.founders and ranking_enabled)) then
    elapsed:=greatest(0,floor(extract(epoch from clock_timestamp()-d.search_since))::integer);
    after_seconds:=case when d.founders then d.ai_wait else 20 end;
    if elapsed>=after_seconds then
      offer:=case when d.founders then seeker_arena.founders_card(d) else seeker_arena.ai_card(d) end;$new$),
  ($old$          look_b=offer->'look',tb=seeker_arena.ai_squad((offer->>'id')::integer,jsonb_array_length(d.ta)),$old$,
   $new$          look_b=offer->'look',start_b=(offer->>'rating')::integer,paired_at=clock_timestamp(),
          items_b=case when d.founders then d.items_a else d.items_b end,
          tb=case when d.founders then seeker_arena.founders_squad(d.candidate,d.ta,d.search_skill)
             else seeker_arena.ai_squad((offer->>'id')::integer,jsonb_array_length(d.ta)) end,$new$),
  ($old$    if d.mode='casual' and d.channel='online' and not d.rated then$old$,
   $new$    if (d.mode='casual' and d.channel='online' and not d.rated) or d.founders then$new$),
  ($old$      update seeker_arena.squad_players
        set casual_form=array_prepend(case when uid=d.a then outcome else -outcome end,casual_form[1:7])
        where uid in (d.a,d.b);$old$,
   $new$      if not d.founders then
      update seeker_arena.squad_players
        set casual_form=array_prepend(case when uid=d.a then outcome else -outcome end,casual_form[1:7])
        where uid in (d.a,d.b);
      end if;$new$),
  ($old$        insert into seeker_arena.ai_records as rec(uid,ai_id,wins,losses,draws)
          values(d.a,d.ai_id,(outcome=1)::integer,(outcome=-1)::integer,(outcome=0)::integer)
          on conflict(uid,ai_id) do update set wins=rec.wins+excluded.wins,
            losses=rec.losses+excluded.losses,draws=rec.draws+excluded.draws,last_played=clock_timestamp();$old$,
   $new$        if not d.founders then
        insert into seeker_arena.ai_records as rec(uid,ai_id,wins,losses,draws)
          values(d.a,d.ai_id,(outcome=1)::integer,(outcome=-1)::integer,(outcome=0)::integer)
          on conflict(uid,ai_id) do update set wins=rec.wins+excluded.wins,
            losses=rec.losses+excluded.losses,draws=rec.draws+excluded.draws,last_played=clock_timestamp();
        end if;$new$),
  ($old$    if ranking_enabled and d.rated and d.mode='competitive' and d.channel='online' and (d.winner is not null or d.note<>'Turn timed out.') then
      perform uid from seeker_arena.squad_players where uid in (d.a,d.b) order by uid for update;
      select rating into da_rating from seeker_arena.squad_players where uid=d.a;
      select rating into db_rating from seeker_arena.squad_players where uid=d.b;
      delta:=round(32*((case when d.winner=d.a then 1 when d.winner=d.b then 0 else 0.5 end)-1/(1+power(10::numeric,(db_rating-da_rating)/400.0))));
      update seeker_arena.squad_players set played=played+1,rating=rating+case when uid=d.a then delta else -delta end where uid in (d.a,d.b);$old$,
   $new$    if ranking_enabled and d.founders then
      perform seeker_arena.founders_settle(d,outcome);$new$),
  ($old$  if mode='competitive' and ranking_enabled then
    if p.played>0 then select 1+count(*) into rank from seeker_arena.squad_players where played>0 and rating>p.rating;end if;
    select coalesce(jsonb_agg(to_jsonb(q) order by q.rating desc,q.name),'[]') into board
      from (select alias name,rating from seeker_arena.squad_players where played>0 order by rating desc,alias limit 20) q;
  end if;$old$,
   $new$  if mode='competitive' and ranking_enabled then
    select * into profile from seeker_arena.founders_players where uid=u;
    if profile.played>0 then
      select 1+count(*) into rank from seeker_arena.founders_players f
       where f.played>0 and f.rating>profile.rating and seeker_arena.founders_eligible(f.uid);
    end if;
    self_card:=seeker_arena.founders_line(profile,rank);
    if d.id is not null and d.founders then
      opponent_rating:=case when u=d.a then d.start_b else d.start_a end;
      if d.phase='done' then
        select * into ledger from seeker_arena.founders_results x where x.room=d.id and x.uid=u;
      end if;
    end if;
    if action='read' and arg->'board'='true'::jsonb then board:=seeker_arena.founders_board(u);end if;
  end if;$new$),
  ($old$    bot:=seeker_arena.ai_card(d); opponent_alias:=bot->>'name';$old$,
   $new$    bot:=case when d.founders then seeker_arena.founders_card(d) else seeker_arena.ai_card(d) end;
    opponent_alias:=bot->>'name';$new$),
  ($old$  return jsonb_build_object('mode',mode,'rankingEnabled',ranking_enabled,'rating',case when ranking_enabled then p.rating end,'rank',rank,'leaders',coalesce(board,'[]'),'match',case when d.id is null then null else
    jsonb_build_object('id',d.id,'phase',d.phase,'searchSeconds',elapsed,'aiOffer',offer,'ai',bot,'mode',d.mode,'channel',d.channel,'ranked',ranking_enabled and d.rated and d.mode='competitive' and d.channel='online',$old$,
   $new$  return jsonb_build_object('mode',mode,'rankingEnabled',ranking_enabled,'season',case when self_card is not null then 'Founders' end,
    'standing',self_card,'rating',self_card->'rating','rank',rank,'leaders',coalesce(board,'[]'),'match',case when d.id is null then null else
    jsonb_build_object('season',case when d.founders and ranking_enabled then 'Founders' end,
      'rating',self_card->'rating','tier',self_card->'tier','rank',rank,'opponentRating',opponent_rating,
      'ratingDelta',case when d.founders and d.phase='done' then coalesce(ledger.change,0) end,
      'ratingNote',case when d.founders and d.phase='done' and ledger.uid is null then 'No change for this match.' else ledger.reason end,
      'aiAfterSeconds',case when d.phase='waiting' then after_seconds end)||
    jsonb_build_object('id',d.id,'phase',d.phase,'searchSeconds',elapsed,'aiOffer',offer,'ai',bot,'mode',d.mode,'channel',d.channel,'ranked',ranking_enabled and d.founders,$new$)
 ) as edits(s,t) loop
   if cardinality(string_to_array(body,src))<>2 then
     raise exception 'Unexpected squad RPC contract near %',left(src,90);
   end if;
   body:=replace(body,src,dst);
 end loop;
 execute body;
end $migration$;

-- The existing server-only switch can pause new ranked play and settlement.
-- Never upgrade an in-flight, unranked room when the season opens.
update seeker_arena.squad_ranked_rollout set enabled=true where singleton;
