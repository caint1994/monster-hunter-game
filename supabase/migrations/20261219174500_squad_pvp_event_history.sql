-- Hotfix: eliminate composite self-reference during event history append.
-- No table, save, inventory, ranking or match-state changes. Existing grants retained.
create or replace function seeker_arena.pvp_resolve(d seeker_arena.squad_rooms)
returns seeker_arena.squad_rooms language plpgsql volatile set search_path='' as $$
declare a jsonb:=d.ta->d.ia; b jsonb:=d.tb->d.ib; pa integer; pb integer; av integer; bv integer; first_a boolean; i integer; side boolean; result jsonb; ev jsonb; frame jsonb; history jsonb; start_seq integer:=d.event_seq;
begin
 -- Materialize the stored (potentially TOASTed) event history separately.
 -- Do not pass the mutable composite d into a function while assigning one
 -- of its fields: production PG 17 raised XX000 at that expression.
 history:=coalesce(d.events,'[]'::jsonb)::text::jsonb;
 pa:=coalesce((seeker_arena.pvp_move(a,d.ma)->>'priority')::integer,0);pb:=coalesce((seeker_arena.pvp_move(b,d.mb)->>'priority')::integer,0);
 av:=seeker_arena.pvp_speed(a,d.turn);bv:=seeker_arena.pvp_speed(b,d.turn);
 first_a:=case when pa<>pb then pa>pb when av<>bv then av>bv else mod(d.turn,2)=1 end;
 d.first_actor:=case when first_a then d.a else d.b end;
 for i in 1..2 loop
  side:=case when i=1 then first_a else not first_a end;
  if side then
   if (d.ta->d.ia->>'hp')::integer<=0 or (d.tb->d.ib->>'hp')::integer<=0 or (d.ta->d.ia->>'skipTurn')::integer=d.turn then continue;end if;
   result:=seeker_arena.pvp_act(d.ta,d.ia,d.tb,d.ib,d.items_a,d.oa,d.ob,d.mode,d.turn,d.ma,d.field,'a');
   d.ta:=result->'team';d.tb:=result->'enemy';d.ia:=(result->>'idx')::integer;d.items_a:=result->'items';d.oa:=result->'meter';d.ob:=result->'enemyMeter';
  else
   if (d.tb->d.ib->>'hp')::integer<=0 or (d.ta->d.ia->>'hp')::integer<=0 or (d.tb->d.ib->>'skipTurn')::integer=d.turn then continue;end if;
   result:=seeker_arena.pvp_act(d.tb,d.ib,d.ta,d.ia,d.items_b,d.ob,d.oa,d.mode,d.turn,d.mb,d.field,'b');
   d.tb:=result->'team';d.ta:=result->'enemy';d.ib:=(result->>'idx')::integer;d.items_b:=result->'items';d.ob:=result->'meter';d.oa:=result->'enemyMeter';
  end if;
  d.field:=result->'field';
  d.event_seq:=d.event_seq+1;
  frame:=jsonb_build_object('a',seeker_arena.pvp_visible(d.ta->d.ia),'b',seeker_arena.pvp_visible(d.tb->d.ib),'ia',d.ia,'ib',d.ib,'field',d.field,'oa',d.oa,'ob',d.ob,'turn',d.turn);
  ev:=(result->'event')||jsonb_build_object('seq',d.event_seq,'side',case when side then 'a' else 'b' end,'frame',frame);
  history:=history||jsonb_build_array(ev);
 end loop;
 select 'Turn '||d.turn||' · '||coalesce(string_agg(x.value->>'note',' ' order by ordinality),'Actions interrupted.') into d.note from jsonb_array_elements(history) with ordinality x where (x.value->>'seq')::integer>start_seq;
 d.events:=history;
 return d;
end $$;

create or replace function seeker_arena.pvp_boost(d seeker_arena.squad_rooms, seat text,k text)
returns seeker_arena.squad_rooms language plpgsql volatile set search_path='' as $$
declare own boolean:=seat='a'; team jsonb; foe jsonb; idx integer; ei integer; m jsonb; e jsonb; meter jsonb; items jsonb; effect text; history jsonb; frame jsonb; ev jsonb; boost text:=split_part(k,':',2);
begin
 team:=case when own then d.ta else d.tb end;foe:=case when own then d.tb else d.ta end;
 idx:=case when own then d.ia else d.ib end;ei:=case when own then d.ib else d.ia end;
 meter:=case when own then d.oa else d.ob end;items:=case when own then d.items_a else d.items_b end;
 m:=team->idx;e:=foe->ei;
 if k not like 'Overload:%' or not exists(select 1 from jsonb_array_elements(seeker_arena.pvp_actions(team,idx,foe,ei,items,meter,d.mode,d.turn,d.field,seat)) x where x->>'id'=k and (x->>'available')::boolean) then raise exception 'Overload unavailable.';end if;
 meter:=meter||'{"charge":0,"used":true}';
 case boost when 'amplify' then meter:=meter||'{"amplify":true}';
 when 'firewall' then meter:=meter||'{"firewall":true}';
 when 'heal' then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.4)::integer);
 when 'reboot' then m:=m-'condition';for effect in select key from jsonb_each_text(m->'stages') where value::integer<0 loop m:=jsonb_set(m,array['stages',effect],'0');end loop;
 when 'disrupt' then e:=e||jsonb_build_object('disruptedUntil',d.turn+3);
 else raise exception 'Unknown boost.';end case;
 team:=jsonb_set(team,array[idx::text],m);foe:=jsonb_set(foe,array[ei::text],e);
 if own then d.ta:=team;d.tb:=foe;d.oa:=meter;else d.tb:=team;d.ta:=foe;d.ob:=meter;end if;
 d.event_seq:=d.event_seq+1;d.note:=(m->>'name')||' activated '||(seeker_arena.pvp_move(m,k)->>'name')||'.';
 history:=coalesce(d.events,'[]'::jsonb)::text::jsonb;
 frame:=jsonb_build_object('a',seeker_arena.pvp_visible(d.ta->d.ia),'b',seeker_arena.pvp_visible(d.tb->d.ib),'ia',d.ia,'ib',d.ib,'field',d.field,'oa',d.oa,'ob',d.ob,'turn',d.turn);
 ev:=jsonb_build_object('seq',d.event_seq,'side',seat,'move',k,'name',seeker_arena.pvp_move(m,k)->>'name','note',d.note,'damage',0,'frame',frame);
 d.events:=history||jsonb_build_array(ev);
 return d;
end $$;

create or replace function seeker_arena.play_squad(action text, arg jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare
  u uuid:=auth.uid(); p seeker_arena.squad_players%rowtype; d seeker_arena.squad_rooms%rowtype;
  mode text; channel text; team jsonb; stock jsonb; saved jsonb; alias_name text; own boolean;
  sa jsonb; sb jsonb; a_move text; b_move text; da integer:=0; db integer:=0;
  ha integer; hb integer; next_a integer; next_b integer; switch_a boolean; switch_b boolean;
  first_a boolean; finish boolean:=false; da_rating integer; db_rating integer; delta integer;
  rank bigint; board jsonb; score_a numeric; score_b numeric; my_team jsonb; enemy_team jsonb;
  my_idx integer; enemy_idx integer; opponent_alias text; requested text; ranking_enabled boolean; history jsonb; frame jsonb; ev jsonb;
begin
  if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null and (banned_until is null or banned_until<=now())) then
    raise exception 'A verified, active account is required.' using errcode='42501';
  end if;
  if action is null or action not in ('read','friend','join','online','move','boost','replace','exit','dismiss') then raise exception 'Unknown PvP action.'; end if;
  arg:=coalesce(arg,'{}');
  select coalesce((select enabled from seeker_arena.squad_ranked_rollout where singleton),false) into ranking_enabled;
  mode:=coalesce(arg->>'mode','casual');
  if mode not in ('casual','competitive') then raise exception 'Unknown PvP format.'; end if;
  -- Serialize admissions, and use row locking for turn, timeout and settlement.
  if action in ('friend','join','online') then perform pg_advisory_xact_lock(271912,1); end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,271913));
  insert into seeker_arena.squad_players(uid) values(u) on conflict do nothing;
  select * into p from seeker_arena.squad_players where uid=u;
  if p.room is not null then
    select * into d from seeker_arena.squad_rooms where id=p.room for update;
    if not found then update seeker_arena.squad_players set room=null where uid=u;
    elsif u is distinct from d.a and u is distinct from d.b then raise exception 'PvP membership mismatch.' using errcode='42501'; end if;
  end if;
  if d.id is not null then mode:=d.mode; end if;
  if d.phase='waiting' and d.deadline<=clock_timestamp() then
    update seeker_arena.squad_rooms set phase='closed',settled=true,note='Search or invitation expired.' where id=d.id returning * into d;
  elsif d.phase='active' and d.deadline<=clock_timestamp() then
    d.winner:=case when (d.ta->d.ia->>'hp')::integer=0 and (d.tb->d.ib->>'hp')::integer>0 then d.b
      when (d.tb->d.ib->>'hp')::integer=0 and (d.ta->d.ia->>'hp')::integer>0 then d.a
      when d.ma is not null then d.a when d.mb is not null then d.b end;
    d.note:='Turn timed out.'; finish:=true;
  end if;
  if action in ('friend','join','online') and d.id is null then
    team:=seeker_arena.pvp_formation(seeker_arena.squad_build(u,arg->'team',mode));
    stock:=seeker_arena.pvp_item_stock(u,mode);
    select payload->'data' into saved from public.player_saves where user_id=u;
    alias_name:=left(trim(coalesce((saved->>'monsterDiscoveryExpansion')::jsonb->'profile'->>'name','')),24);
    channel:=case when action='online' then 'online' else 'friend' end;
    if action='join' then
      select r.* into d from seeker_arena.squad_rooms r join seeker_arena.squad_players h on h.uid=r.a and h.room=r.id
      where r.code=upper(trim(arg->>'code')) and r.channel='friend' and r.mode=mode and r.phase='waiting'
        and r.a<>u and r.deadline>clock_timestamp() for update of r;
      if not found then raise exception 'Invitation unavailable. Check the code and format.'; end if;
    elsif action='online' then
      select r.* into d from seeker_arena.squad_rooms r join seeker_arena.squad_players h on h.uid=r.a and h.room=r.id
      where r.channel='online' and r.mode=mode and r.phase='waiting' and r.a<>u and r.deadline>clock_timestamp()
        and (mode='competitive' or jsonb_array_length(r.ta)=jsonb_array_length(team))
        and r.rated=(mode='competitive' and ranking_enabled)
        and (not r.rated or abs(h.rating-p.rating)<=250)
      order by r.deadline,r.id limit 1 for update of r;
    end if;
    if d.id is null then
      insert into seeker_arena.squad_rooms(mode,channel,a,ta,items_a,rated,deadline)
        values(mode,channel,u,team,stock,(mode='competitive' and channel='online' and ranking_enabled),clock_timestamp()+case when action='online' then interval '45 seconds' else interval '10 minutes' end)
        returning * into d;
    else
      update seeker_arena.squad_rooms set b=u,tb=team,items_b=stock,phase='active',deadline=clock_timestamp()+interval '90 seconds'
        where id=d.id returning * into d;
    end if;
    update seeker_arena.squad_players set room=d.id,alias=coalesce(nullif(alias_name,''),'Seeker '||upper(left(u::text,5))) where uid=u;
  elsif not finish and d.id::text=arg->>'id' then
    if action='dismiss' and d.phase in ('done','closed') then
      update seeker_arena.squad_players set room=null where uid=u and room=d.id; d.id:=null;
      mode:=coalesce(arg->>'mode','casual');
    elsif action='exit' and d.phase='waiting' then
      update seeker_arena.squad_rooms set phase='closed',settled=true,note='Search cancelled.' where id=d.id returning * into d;
    elsif action='exit' and d.phase='active' and coalesce(arg->>'phase','active')<>'waiting' then
      d.winner:=case when u=d.a then d.b else d.a end; d.note:='Battle conceded.'; finish:=true;
    elsif action='replace' and d.phase='active' and d.turn::text=arg->>'turn' then
      -- No opponent counterattack is earned by a forced replacement. A replay
      -- after the same fighter has entered is a harmless read.
      my_team:=case when u=d.a then d.ta else d.tb end;my_idx:=case when u=d.a then d.ia else d.ib end;
      if (my_team->my_idx->>'hp')::integer<=0 then
        requested:=arg->>'move';
        if requested is null or requested!~'^Switch:[0-2]$' then raise exception 'Choose a healthy replacement.';end if;
        next_a:=split_part(requested,':',2)::integer;
        if next_a>=jsonb_array_length(my_team) or (my_team->next_a->>'hp')::integer<=0 then raise exception 'Choose a healthy replacement.';end if;
        if u=d.a then
          d.ia:=next_a;d.ta:=jsonb_set(d.ta,array[next_a::text],seeker_arena.pvp_hazard(d.ta->next_a,d.field#>>'{hazards,a}',d.turn));d.field:=d.field#-'{hazards,a}';
        else
          d.ib:=next_a;d.tb:=jsonb_set(d.tb,array[next_a::text],seeker_arena.pvp_hazard(d.tb->next_a,d.field#>>'{hazards,b}',d.turn));d.field:=d.field#-'{hazards,b}';
        end if;
        d.note:=(my_team->next_a->>'name')||' enters.';d.event_seq:=d.event_seq+1;
        history:=coalesce(d.events,'[]'::jsonb)::text::jsonb;
        frame:=jsonb_build_object('a',seeker_arena.pvp_visible(d.ta->d.ia),'b',seeker_arena.pvp_visible(d.tb->d.ib),'ia',d.ia,'ib',d.ib,'field',d.field,'oa',d.oa,'ob',d.ob,'turn',d.turn);
        ev:=jsonb_build_object('seq',d.event_seq,'side',case when u=d.a then 'a' else 'b' end,'move','Replacement','name','Switch','note',d.note,'frame',frame);
        d.events:=seeker_arena.pvp_recent(history||jsonb_build_array(ev));
        if (d.ta->d.ia->>'hp')::integer>0 and (d.tb->d.ib->>'hp')::integer>0 then d.deadline:=clock_timestamp()+interval '90 seconds';end if;
        update seeker_arena.squad_rooms set ta=d.ta,tb=d.tb,ia=d.ia,ib=d.ib,field=d.field,note=d.note,events=d.events,event_seq=d.event_seq,deadline=d.deadline where id=d.id;
      end if;
    elsif action='boost' and d.phase='active' and d.turn::text=arg->>'turn' and (case when u=d.a then d.ma is null else d.mb is null end) then
      -- A retry after a consumed boost is an idempotent read; it cannot spend again.
      if not coalesce(((case when u=d.a then d.oa else d.ob end)->>'used')::boolean,false) then
        d:=seeker_arena.pvp_boost(d,case when u=d.a then 'a' else 'b' end,arg->>'move');
        d.events:=seeker_arena.pvp_recent(d.events);
        update seeker_arena.squad_rooms set ta=d.ta,tb=d.tb,oa=d.oa,ob=d.ob,events=d.events,event_seq=d.event_seq,note=d.note where id=d.id;
      end if;
    elsif action='move' and d.phase='active' and d.turn::text=arg->>'turn' then
      requested:=arg->>'move';
      if (u=d.a and d.ma is null) or (u=d.b and d.mb is null) then
        if (d.ta->d.ia->>'hp')::integer<=0 or (d.tb->d.ib->>'hp')::integer<=0 or requested like 'Overload:%' or not exists(select 1 from jsonb_array_elements(
          case when u=d.a then seeker_arena.pvp_actions(d.ta,d.ia,d.tb,d.ib,d.items_a,d.oa,d.mode,d.turn,d.field,'a')
               else seeker_arena.pvp_actions(d.tb,d.ib,d.ta,d.ia,d.items_b,d.ob,d.mode,d.turn,d.field,'b') end
          ) x where x->>'id'=requested and (x->>'available')::boolean) then raise exception 'Action unavailable.'; end if;
        if u=d.a then d.ma:=requested; else d.mb:=requested; end if;
      end if;
      if d.ma is not null and d.mb is not null then
        d:=seeker_arena.pvp_resolve(d);
        ha:=(d.ta->d.ia->>'hp')::integer;hb:=(d.tb->d.ib->>'hp')::integer;
        next_a:=seeker_arena.squad_next(d.ta); next_b:=seeker_arena.squad_next(d.tb);
        if next_a is null or next_b is null then
          d.winner:=case when next_a is null and next_b is not null then d.b when next_b is null and next_a is not null then d.a end; finish:=true;
        elsif d.turn>=60 then
          score_a:=seeker_arena.squad_score(d.ta);score_b:=seeker_arena.squad_score(d.tb);
          d.winner:=case when score_a>score_b then d.a when score_b>score_a then d.b end; finish:=true;
        else
          if ha=0 or hb=0 then d.note:=d.note||' Choose a replacement before the next turn.';end if;
          d.turn:=d.turn+1;
        end if;
        d.ma:=null;d.mb:=null;d.deadline:=clock_timestamp()+interval '90 seconds';
      end if;
      d.events:=seeker_arena.pvp_recent(d.events);
      update seeker_arena.squad_rooms set ta=d.ta,tb=d.tb,ia=d.ia,ib=d.ib,ma=d.ma,mb=d.mb,turn=d.turn,note=d.note,
        deadline=d.deadline,first_actor=d.first_actor,items_a=d.items_a,items_b=d.items_b,oa=d.oa,ob=d.ob,events=d.events,field=d.field,event_seq=d.event_seq where id=d.id;
    end if;
  end if;
  if finish and not d.settled then
    update seeker_arena.squad_rooms set phase='done',winner=d.winner,note=d.note,settled=true where id=d.id returning * into d;
    if ranking_enabled and d.rated and d.mode='competitive' and d.channel='online' and (d.winner is not null or d.note<>'Turn timed out.') then
      perform uid from seeker_arena.squad_players where uid in (d.a,d.b) order by uid for update;
      select rating into da_rating from seeker_arena.squad_players where uid=d.a;
      select rating into db_rating from seeker_arena.squad_players where uid=d.b;
      delta:=round(32*((case when d.winner=d.a then 1 when d.winner=d.b then 0 else 0.5 end)-1/(1+power(10::numeric,(db_rating-da_rating)/400.0))));
      update seeker_arena.squad_players set played=played+1,rating=rating+case when uid=d.a then delta else -delta end where uid in (d.a,d.b);
    end if;
  end if;
  if d.phase='waiting' and d.channel='online' and d.a=u and action='read' then
    update seeker_arena.squad_rooms set deadline=clock_timestamp()+interval '45 seconds' where id=d.id returning * into d;
  end if;
  select * into p from seeker_arena.squad_players where uid=u;
  if mode='competitive' and ranking_enabled then
    if p.played>0 then select 1+count(*) into rank from seeker_arena.squad_players where played>0 and rating>p.rating;end if;
    select coalesce(jsonb_agg(to_jsonb(q) order by q.rating desc,q.name),'[]') into board
      from (select alias name,rating from seeker_arena.squad_players where played>0 order by rating desc,alias limit 20) q;
  end if;
  own:=u=d.a;
  my_team:=case when own then d.ta else d.tb end;enemy_team:=case when own then d.tb else d.ta end;
  my_idx:=case when own then d.ia else d.ib end;enemy_idx:=case when own then d.ib else d.ia end;
  sa:=my_team->my_idx;sb:=enemy_team->enemy_idx;
  select alias into opponent_alias from seeker_arena.squad_players where uid=case when own then d.b else d.a end;
  return jsonb_build_object('mode',mode,'rankingEnabled',ranking_enabled,'rating',case when ranking_enabled then p.rating end,'rank',rank,'leaders',coalesce(board,'[]'),'match',case when d.id is null then null else
    jsonb_build_object('id',d.id,'phase',d.phase,'mode',d.mode,'channel',d.channel,'ranked',ranking_enabled and d.rated and d.mode='competitive' and d.channel='online',
      'code',case when d.channel='friend' and d.phase='waiting' and own then d.code end,'turn',d.turn,'deadline',d.deadline,
      'name',sa->'name','enemyName',sb->'name','level',sa->'level','enemyLevel',sb->'level',
      'hp',sa->'hp','enemyHp',sb->'hp','maxHp',sa->'maxHp','enemyMaxHp',sb->'maxHp',
      'signal',sa->'signal','enemySignal',sb->'signal','condition',seeker_arena.pvp_condition(sa,d.turn),'enemyCondition',seeker_arena.pvp_condition(sb,d.turn),
      'overload',case when own then d.oa else d.ob end,'enemyOverload',case when own then d.ob else d.oa end,
      'seat',case when own then 'a' else 'b' end,'events',d.events,'eventSeq',d.event_seq,'field',d.field,
      'actions',case when d.phase='active' then seeker_arena.pvp_actions(my_team,my_idx,enemy_team,enemy_idx,case when own then d.items_a else d.items_b end,case when own then d.oa else d.ob end,d.mode,d.turn,d.field,case when own then 'a' else 'b' end) else '[]'::jsonb end,
      'team',seeker_arena.squad_public(my_team),'enemyTeam',seeker_arena.squad_public(enemy_team),
      'active',my_idx,'enemyActive',enemy_idx,'replacement',coalesce((sa->>'hp')::integer=0 and d.phase='active',false),'enemyReplacement',coalesce((sb->>'hp')::integer=0 and d.phase='active',false),'opponent',opponent_alias,'locked',case when own then d.ma is not null else d.mb is not null end,
      'note',d.note,'first',case when d.first_actor is not null then case when d.first_actor=u then 'you' else 'opponent' end end,
      'result',case when d.phase='done' then case when d.winner=u then 'Victory' when d.winner is null then 'Draw' else 'Defeat' end end) end);
end $$;
