-- Review-only: apply after the integrated safety patches and separate approval.
-- The legacy "ranked" flag also identifies the online queue. Preserve that
-- transport/state flag, but never award legacy rating or expose a leaderboard.
-- No table rows, saves, auth settings, family configuration or squad code change.
begin;
do $migration$
declare
  fn regprocedure := 'seeker_arena.play(text,jsonb)'::regprocedure;
  body text;
  old_text text;
  new_text text;
  owner_ok boolean;
begin
  select prosecdef and pg_get_userbyid(proowner)='postgres'
    into owner_ok from pg_proc where oid=fn;
  if owner_ok is distinct from true
    or has_function_privilege('anon',fn,'EXECUTE')
    or not has_function_privilege('authenticated',fn,'EXECUTE') then
    raise exception 'Unexpected legacy Arena security contract';
  end if;
  body:=pg_get_functiondef(fn);
  if strpos(body,'scanborn_family.entry_allowed(u,')=0
    or strpos(body,'scanborn_family.pair_allowed(u,')=0
    or strpos(body,'scanborn_safety.pair_blocked(u,')=0
    or strpos(pg_get_functiondef('public.seeker_arena(text,jsonb)'::regprocedure),'scanborn_safety.project_arena(')=0
    or to_regprocedure('public.scanborn_club_blocks(text,uuid,uuid)') is null then
    raise exception 'Install the complete integrated safety patches first';
  end if;
  if not exists(select 1 from seeker_arena.squad_ranked_rollout where singleton and not enabled) then
    raise exception 'Squad ranking must remain disabled for beta';
  end if;
  for old_text,new_text in select s,d from (values
    ($old$    if d.ranked and (d.winner is not null or d.note<>'Turn timed out.') then
      perform uid from seeker_arena.players where uid in (d.a,d.b) order by uid for update;
      select case when d.mode='unlimited' then unlimited_rating else rating end into da
        from seeker_arena.players where uid=d.a;
      select case when d.mode='unlimited' then unlimited_rating else rating end into db
        from seeker_arena.players where uid=d.b;
      outcome:=case when d.winner=d.a then 1 when d.winner=d.b then 0 else 0.5 end;
      delta:=round(32*(outcome-1/(1+power(10::numeric,(db-da)/400.0))));
      if d.mode='unlimited' then
        update seeker_arena.players set unlimited_played=unlimited_played+1,
          unlimited_rating=unlimited_rating+case when uid=d.a then delta else -delta end where uid in (d.a,d.b);
      else
        update seeker_arena.players set played=played+1,
          rating=rating+case when uid=d.a then delta else -delta end where uid in (d.a,d.b);
      end if;
    end if;$old$,
     $new$    -- Legacy completion is still settled once, but never changes rating.
    -- Historical ratings and played counts remain stored, untouched.$new$),
    ($old$  if arena_mode='unlimited' then
    my_rating:=p.unlimited_rating; my_played:=p.unlimited_played;
    if my_played>0 then select 1+count(*) into my_rank from seeker_arena.players
      where unlimited_played>0 and unlimited_rating>my_rating; end if;
    select coalesce(jsonb_agg(to_jsonb(s) order by s.rating desc,s.name),'[]'::jsonb) into board from
      (select alias as name,unlimited_rating as rating from seeker_arena.players
        where unlimited_played>0 order by unlimited_rating desc,alias limit 20) s;
  else
    my_rating:=p.rating; my_played:=p.played;
    if my_played>0 then select 1+count(*) into my_rank from seeker_arena.players
      where played>0 and rating>my_rating; end if;
    select coalesce(jsonb_agg(to_jsonb(s) order by s.rating desc,s.name),'[]'::jsonb) into board from
      (select alias as name,rating from seeker_arena.players where played>0 order by rating desc,alias limit 20) s;
  end if;$old$,
     $new$  -- Only the new squad API may ever enable rated competition.
  my_rating:=null; my_played:=0; my_rank:=null; board:='[]'::jsonb;$new$),
    ($old$return jsonb_build_object('mode',arena_mode,'rating',my_rating,'played',my_played,'rank',my_rank,'leaders',board,$old$,
     $new$return jsonb_build_object('mode',arena_mode,'rankingEnabled',false,'rating',my_rating,'played',my_played,'rank',my_rank,'leaders',board,$new$),
    ($old$    -- This duel remains locked until both Elo records and its settlement flag
    -- commit together. Repeated moves, polls and concessions cannot pay twice.$old$,
     $new$    -- The duel remains locked until its settlement flag is committed.
    -- Repeated moves, polls and concessions cannot settle it twice.$new$)
  ) as edits(s,d) loop
    if length(body)-length(replace(body,old_text,''))<>length(old_text) then
      raise exception 'Legacy Arena ranking contract changed';
    end if;
    body:=replace(body,old_text,new_text);
  end loop;
  execute body;
end $migration$;
commit;
