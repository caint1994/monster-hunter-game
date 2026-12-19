-- New, isolated PvP protocol: existing duels and player saves remain untouched.
create table seeker_arena.squad_players (
  uid uuid primary key references auth.users(id) on delete cascade,
  alias text not null default 'Seeker',
  rating integer not null default 1000,
  played integer not null default 0,
  room uuid
);
insert into seeker_arena.squad_players(uid,alias,rating,played)
select uid,alias,unlimited_rating,unlimited_played from seeker_arena.players;
create table seeker_arena.squad_rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null default upper(left(replace(gen_random_uuid()::text,'-',''),12)),
  mode text not null check(mode in ('casual','competitive')),
  channel text not null check(channel in ('friend','online')),
  phase text not null default 'waiting' check(phase in ('waiting','active','done','closed')),
  a uuid not null references auth.users(id) on delete cascade,
  b uuid references auth.users(id) on delete cascade,
  ta jsonb not null, tb jsonb,
  ia integer not null default 0, ib integer not null default 0,
  ma text, mb text,
  turn integer not null default 1,
  deadline timestamptz not null,
  winner uuid, note text not null default '', first_actor uuid,
  settled boolean not null default false,
  check(b is null or b<>a)
);
create index squad_waiting on seeker_arena.squad_rooms(mode,channel,deadline) where phase='waiting';
alter table seeker_arena.squad_players enable row level security;
alter table seeker_arena.squad_rooms enable row level security;
revoke all on seeker_arena.squad_players,seeker_arena.squad_rooms from public,anon,authenticated;

-- Legacy catalogue retains the original species keys. Map display renames
-- in both directions without changing the permanent cloud-save identities.
create function seeker_arena.squad_snapshot(monster jsonb, expansion jsonb, mode text)
returns jsonb language plpgsql immutable set search_path='' as $$
declare
  aliases constant jsonb := '{"Voltbit":"Voltrix","Sparkstrike":"Stormvex","Thornhorn":"Briarhorn","Burrowbit":"Terravex","Pebblit":"Gravolith","Cragroller":"Bouldrake","Zephylet":"Zephyris","Glimoth":"Luminala","Sunweaver":"Solmystra","Rivetick":"Ferravex","Nibblisk":"Virofang","Orblet":"Psionyx","Sootling":"Cindergeist","Ashveil":"Mourveil","Finbit":"Razorfinn","Coralblade":"Coralith","Bubblefin":"Aquavelle","Pearlfin":"Pearlora"}';
  old_name text; s jsonb;
begin
  if monster->>'name'='Luminox' then monster:=jsonb_set(monster,'{name}','"Glimoth"'); end if;
  select key into old_name from jsonb_each_text(aliases) where value=monster->>'name';
  if old_name is not null then monster:=jsonb_set(monster,'{name}',to_jsonb(old_name)); end if;
  if mode='casual' then
    -- A battle-only level override; equipment is entirely excluded.
    monster:=jsonb_set(monster,'{level}','50');
    expansion:=expansion-'equipped'-'claims';
  end if;
  s:=seeker_arena.snapshot(monster,expansion);
  s:=jsonb_set(s,'{name}',to_jsonb(coalesce(aliases->>(s->>'name'),s->>'name')));
  return s||jsonb_build_object('hp',s->'maxHp');
end $$;

create function seeker_arena.squad_build(u uuid, ids jsonb, mode text)
returns jsonb language plpgsql stable set search_path='' as $$
declare saved jsonb; collection jsonb; expansion jsonb; result jsonb:='[]'; id text; m jsonb;
begin
  if jsonb_typeof(ids) is distinct from 'array' then raise exception 'Choose 1–3 monsters.'; end if;
  if jsonb_array_length(ids) not between 1 and 3 then raise exception 'Choose 1–3 monsters.'; end if;
  if exists(select 1 from jsonb_array_elements(ids) x where jsonb_typeof(x)<>'string' or length(x#>>'{}') not between 1 and 256)
     or (select count(distinct x) from jsonb_array_elements(ids) x)<>jsonb_array_length(ids) then
    raise exception 'Choose distinct owned monsters.';
  end if;
  select payload->'data' into saved from public.player_saves where user_id=u;
  collection:=(saved->>'monsterCollection')::jsonb;
  expansion:=coalesce((saved->>'monsterDiscoveryExpansion')::jsonb,'{}');
  if jsonb_typeof(collection) is distinct from 'array' then raise exception 'Save your collection to the cloud first.'; end if;
  for id in select jsonb_array_elements_text(ids) loop
    select x into m from jsonb_array_elements(collection) x
      where x->>'barcode'=id and coalesce(x->>'reserved','false')='false'
      and coalesce(x->>'donated','false')='false' limit 1;
    if m is null or expansion->'expedition'->>'barcode'=id then raise exception 'A squad member is no longer available. Reload your collection.'; end if;
    result:=result||jsonb_build_array(seeker_arena.squad_snapshot(m,expansion,mode));
  end loop;
  return result;
end $$;

create function seeker_arena.squad_next(team jsonb)
returns integer language sql immutable set search_path='' as $$
  select (ordinality-1)::integer from jsonb_array_elements(team) with ordinality x(s,ordinality)
  where (s->>'hp')::integer>0 order by ordinality limit 1
$$;

create function seeker_arena.squad_score(team jsonb)
returns numeric language sql immutable set search_path='' as $$
  select coalesce(sum((s->>'hp')::numeric / greatest(1,(s->>'maxHp')::numeric)),0)
  from jsonb_array_elements(team) x(s)
$$;

-- Never return opponent equipment, genetic data, or pending moves.
create function seeker_arena.squad_public(team jsonb)
returns jsonb language sql immutable set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name',s->'name','level',s->'level','hp',s->'hp','maxHp',s->'maxHp') order by ordinality),'[]')
  from jsonb_array_elements(team) with ordinality x(s,ordinality)
$$;

create function seeker_arena.play_squad(action text, arg jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare
  u uuid:=auth.uid(); p seeker_arena.squad_players%rowtype; d seeker_arena.squad_rooms%rowtype;
  mode text; channel text; team jsonb; saved jsonb; alias_name text; own boolean;
  sa jsonb; sb jsonb; a_move text; b_move text; da integer:=0; db integer:=0;
  ha integer; hb integer; next_a integer; next_b integer; switch_a boolean; switch_b boolean;
  first_a boolean; finish boolean:=false; da_rating integer; db_rating integer; delta integer;
  rank bigint; board jsonb; score_a numeric; score_b numeric; my_team jsonb; enemy_team jsonb;
  my_idx integer; enemy_idx integer; opponent_alias text; requested text;
begin
  if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null and (banned_until is null or banned_until<=now())) then
    raise exception 'A verified, active account is required.' using errcode='42501';
  end if;
  if action is null or action not in ('read','friend','join','online','move','exit','dismiss') then raise exception 'Unknown PvP action.'; end if;
  arg:=coalesce(arg,'{}');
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
    d.winner:=case when d.ma is not null then d.a when d.mb is not null then d.b end;
    d.note:='Turn timed out.'; finish:=true;
  end if;
  if action in ('friend','join','online') and d.id is null then
    team:=seeker_arena.squad_build(u,arg->'team',mode);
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
        and (mode='casual' or abs(h.rating-p.rating)<=250)
      order by r.deadline,r.id limit 1 for update of r;
    end if;
    if d.id is null then
      insert into seeker_arena.squad_rooms(mode,channel,a,ta,deadline)
        values(mode,channel,u,team,clock_timestamp()+case when action='online' then interval '45 seconds' else interval '10 minutes' end)
        returning * into d;
    else
      update seeker_arena.squad_rooms set b=u,tb=team,phase='active',deadline=clock_timestamp()+interval '90 seconds'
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
    elsif action='move' and d.phase='active' and d.turn::text=arg->>'turn' then
      requested:=arg->>'move';
      if requested is null or (requested not in ('Quick Strike','Guard','Elemental Strike') and requested!~'^Switch:[0-2]$') then raise exception 'Invalid action.'; end if;
      if requested~'^Switch:' then
        my_team:=case when u=d.a then d.ta else d.tb end;
        my_idx:=case when u=d.a then d.ia else d.ib end;
        next_a:=split_part(requested,':',2)::integer;
        if next_a=my_idx or next_a>=jsonb_array_length(my_team) or (my_team->next_a->>'hp')::integer<=0 then raise exception 'Choose a healthy reserve.'; end if;
      end if;
      if u=d.a then d.ma:=coalesce(d.ma,requested); else d.mb:=coalesce(d.mb,requested); end if;
      if d.ma is not null and d.mb is not null then
        switch_a:=d.ma~'^Switch:'; switch_b:=d.mb~'^Switch:';
        if switch_a then d.ia:=split_part(d.ma,':',2)::integer; end if;
        if switch_b then d.ib:=split_part(d.mb,':',2)::integer; end if;
        sa:=d.ta->d.ia; sb:=d.tb->d.ib;
        a_move:=case when switch_a then 'Quick Strike' else d.ma end;
        b_move:=case when switch_b then 'Quick Strike' else d.mb end;
        if not switch_a then da:=seeker_arena.unlimited_damage(a_move,b_move,sa,sb); end if;
        if not switch_b then db:=seeker_arena.unlimited_damage(b_move,a_move,sb,sa); end if;
        ha:=(sa->>'hp')::integer; hb:=(sb->>'hp')::integer;
        first_a:=case when switch_a<>switch_b then switch_a when (a_move='Quick Strike')<>(b_move='Quick Strike') then a_move='Quick Strike'
          when (sa->'stats'->>'speed')::integer<>(sb->'stats'->>'speed')::integer then (sa->'stats'->>'speed')::integer>(sb->'stats'->>'speed')::integer
          else mod(d.turn,2)=1 end;
        if first_a then
          hb:=greatest(0,hb-da); if hb>0 then ha:=greatest(0,ha-db); else db:=0; end if;
        else
          ha:=greatest(0,ha-db); if ha>0 then hb:=greatest(0,hb-da); else da:=0; end if;
        end if;
        d.first_actor:=case when first_a then d.a else d.b end;
        d.ta:=jsonb_set(d.ta,array[d.ia::text,'hp'],to_jsonb(ha));
        d.tb:=jsonb_set(d.tb,array[d.ib::text,'hp'],to_jsonb(hb));
        d.note:=format('Turn %s · %s: %s. %s: %s.',d.turn,sa->>'name',case when switch_a then 'Switched in' else a_move||' dealt '||da end,
          sb->>'name',case when switch_b then 'Switched in' else b_move||' dealt '||db end);
        next_a:=seeker_arena.squad_next(d.ta); next_b:=seeker_arena.squad_next(d.tb);
        if next_a is null or next_b is null then
          d.winner:=case when next_a is null and next_b is not null then d.b when next_b is null and next_a is not null then d.a end; finish:=true;
        elsif d.turn>=60 then
          score_a:=seeker_arena.squad_score(d.ta);score_b:=seeker_arena.squad_score(d.tb);
          d.winner:=case when score_a>score_b then d.a when score_b>score_a then d.b end; finish:=true;
        else
          if ha=0 then d.ia:=next_a;d.note:=d.note||' '||(d.ta->next_a->>'name')||' enters.';end if;
          if hb=0 then d.ib:=next_b;d.note:=d.note||' '||(d.tb->next_b->>'name')||' enters.';end if;
          d.turn:=d.turn+1;
        end if;
        d.ma:=null;d.mb:=null;d.deadline:=clock_timestamp()+interval '90 seconds';
      end if;
      update seeker_arena.squad_rooms set ta=d.ta,tb=d.tb,ia=d.ia,ib=d.ib,ma=d.ma,mb=d.mb,turn=d.turn,note=d.note,
        deadline=d.deadline,first_actor=d.first_actor where id=d.id;
    end if;
  end if;
  if finish and not d.settled then
    update seeker_arena.squad_rooms set phase='done',winner=d.winner,note=d.note,settled=true where id=d.id returning * into d;
    if d.mode='competitive' and d.channel='online' and (d.winner is not null or d.note<>'Turn timed out.') then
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
  if mode='competitive' then
    if p.played>0 then select 1+count(*) into rank from seeker_arena.squad_players where played>0 and rating>p.rating;end if;
    select coalesce(jsonb_agg(to_jsonb(q) order by q.rating desc,q.name),'[]') into board
      from (select alias name,rating from seeker_arena.squad_players where played>0 order by rating desc,alias limit 20) q;
  end if;
  own:=u=d.a;
  my_team:=case when own then d.ta else d.tb end;enemy_team:=case when own then d.tb else d.ta end;
  my_idx:=case when own then d.ia else d.ib end;enemy_idx:=case when own then d.ib else d.ia end;
  sa:=my_team->my_idx;sb:=enemy_team->enemy_idx;
  select alias into opponent_alias from seeker_arena.squad_players where uid=case when own then d.b else d.a end;
  return jsonb_build_object('mode',mode,'rating',p.rating,'rank',rank,'leaders',coalesce(board,'[]'),'match',case when d.id is null then null else
    jsonb_build_object('id',d.id,'phase',d.phase,'mode',d.mode,'channel',d.channel,'ranked',d.mode='competitive' and d.channel='online',
      'code',case when d.channel='friend' and d.phase='waiting' and own then d.code end,'turn',d.turn,'deadline',d.deadline,
      'name',sa->'name','enemyName',sb->'name','level',sa->'level','enemyLevel',sb->'level',
      'hp',sa->'hp','enemyHp',sb->'hp','maxHp',sa->'maxHp','enemyMaxHp',sb->'maxHp',
      'team',seeker_arena.squad_public(my_team),'enemyTeam',seeker_arena.squad_public(enemy_team),
      'active',my_idx,'enemyActive',enemy_idx,'opponent',opponent_alias,'locked',case when own then d.ma is not null else d.mb is not null end,
      'note',d.note,'first',case when d.first_actor is not null then case when d.first_actor=u then 'you' else 'opponent' end end,
      'result',case when d.phase='done' then case when d.winner=u then 'Victory' when d.winner is null then 'Draw' else 'Defeat' end end) end);
end $$;

create function public.seeker_squad_arena(p_action text,p_arg jsonb default '{}')
returns jsonb language sql set search_path='' as $$
  select seeker_arena.play_squad(p_action,p_arg)
$$;
revoke all on function seeker_arena.squad_build(uuid,jsonb,text),seeker_arena.squad_snapshot(jsonb,jsonb,text),
  seeker_arena.squad_next(jsonb),seeker_arena.squad_score(jsonb),seeker_arena.squad_public(jsonb),seeker_arena.play_squad(text,jsonb),
  public.seeker_squad_arena(text,jsonb) from public,anon,authenticated;
grant usage on schema seeker_arena to authenticated;
-- Keep the new RPC inaccessible until the combat and unranked beta safeguards
-- are installed by the following migration. The existing legacy RPC is untouched.
