-- Beta security hardening. Deploy atomically after disposable checks pass.
-- No existing save, historical rating, gift or receipt is rewritten.
create table private.scanborn_progression_review (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null,
 findings text[] not null,
 observed_at timestamptz not null default clock_timestamp()
);
alter table private.scanborn_progression_review enable row level security;
revoke all on private.scanborn_progression_review from public, anon, authenticated, service_role;

-- Report only impossible numeric states; no raw save or personally identifying
-- fields beyond the internal account key. This does not prove earned progress.
create function private.scanborn_progression_findings(p_payload jsonb)
returns text[] language plpgsql immutable set search_path = '' as $$
declare d jsonb:=p_payload->'data'; findings text[]:=array[]::text[];
 c jsonb; m jsonb; inv jsonb; v jsonb; n numeric; k text;
begin
 c:=(d->>'monsterCollection')::jsonb;
 if jsonb_typeof(c)='array' then
  for m in select value from jsonb_array_elements(c) loop
   foreach k in array array['level','xp'] loop
    v:=m->k;
    if jsonb_typeof(v)='number' then
     n:=(v::text)::numeric;
     if n<>trunc(n) or n<(case when k='level' then 1 else 0 end) or (k='level' and n>100) or n>9007199254740991 then
      if not ('monster_range'=any(findings)) then findings:=array_append(findings,'monster_range'); end if;
     end if;
    end if;
   end loop;
  end loop;
 end if;
 v:=(d->>'monsterHunterEconomy')::jsonb;
 if jsonb_typeof(v)='number' then
  n:=v::text::numeric;
  if n<0 or n<>trunc(n) or n>9007199254740991 then findings:=array_append(findings,'currency_range'); end if;
 end if;
 inv:=(d->>'monsterInventory')::jsonb;
 if jsonb_typeof(inv)='object' then
  for v in select value from jsonb_each(inv) loop
   if jsonb_typeof(v)='number' then
    n:=v::text::numeric;
    if n<0 or n<>trunc(n) or n>9007199254740991 then findings:=array_append(findings,'inventory_range'); exit; end if;
   end if;
  end loop;
 end if;
 return findings;
end $$;
revoke all on function private.scanborn_progression_findings(jsonb) from public, anon, authenticated, service_role;

create function private.scanborn_record_progression_findings(p_user uuid,p_payload jsonb,p_revision bigint)
returns void language plpgsql set search_path = '' as $$
declare findings text[];
begin
 findings:=private.scanborn_progression_findings(p_payload);
 if cardinality(findings)>0 then
  insert into private.scanborn_progression_review(user_id,revision,findings)
   values(p_user,p_revision,findings)
   on conflict(user_id) do update set revision=excluded.revision,findings=excluded.findings,observed_at=clock_timestamp();
 end if;
end $$;
revoke all on function private.scanborn_record_progression_findings(uuid,jsonb,bigint) from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION private.write_player_save(p_payload jsonb, p_schema_version integer, p_expected_revision bigint)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := auth.uid(); new_revision bigint;
begin
 if uid is null or not exists (select 1 from auth.users where id=uid and email_confirmed_at is not null and not coalesce(is_anonymous,false) and deleted_at is null and (banned_until is null or banned_until<=now())) then raise exception 'A verified, active account is required.' using errcode='42501'; end if;
 if p_expected_revision is null or p_expected_revision < 0 then raise exception 'Invalid revision'; end if;
 perform private.scanborn_assert_no_pending_wild(uid);
 if p_expected_revision = 0 then
  insert into public.player_saves(user_id,payload,schema_version)
  values(uid,p_payload,p_schema_version) on conflict(user_id) do nothing returning revision into new_revision;
 else
  update public.player_saves set payload=p_payload,schema_version=p_schema_version,revision=revision+1,updated_at=now()
  where user_id=uid and revision=p_expected_revision returning revision into new_revision;
 end if;
 if new_revision is null then raise exception 'Save conflict' using errcode='40001'; end if;
 perform private.scanborn_record_progression_findings(uid,p_payload,new_revision);
 return new_revision;
end;
$function$;
-- Existing public wrapper and owner/revision enforcement remain intact.
-- Only the current v3 scan API remains executable for ordinary accounts.
revoke execute on function public.register_daily_barcode_scan(text,uuid), public.register_daily_barcode_scan_v2(text,uuid,boolean),
 private.register_daily_barcode_scan(text,uuid), private.register_daily_barcode_scan_v2(text,uuid,boolean) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION seeker_arena.play(action text, arg jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  u uuid := auth.uid();
  p seeker_arena.players%rowtype;
  d seeker_arena.duels%rowtype;
  other seeker_arena.players%rowtype;
  requested_mode text;
  arena_mode text;
  family text;
  save_data jsonb;
  collection jsonb;
  expansion jsonb;
  selected jsonb;
  snap jsonb;
  who text;
  mine boolean;
  da integer; db integer; delta integer;
  my_rating integer; my_played integer; my_rank bigint;
  outcome numeric;
  finished boolean := false;
  board jsonb;
  a_first boolean;
  priority_a integer; priority_b integer;
begin
  if u is null or not exists (
    select from auth.users where id=u and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null
      and (banned_until is null or banned_until<=now())
  ) then raise exception 'A verified, active account is required.' using errcode='42501'; end if;
  if action is null or action not in ('read','friend','ranked','join','move','exit','dismiss') then
    raise exception 'Unknown arena action.' using errcode='22023'; end if;
  if action='ranked' then raise exception 'Legacy ranked matchmaking is retired. Use the current squad arena.' using errcode='42501'; end if;
  arg:=coalesce(arg,'{}'::jsonb);
  if jsonb_typeof(arg)<>'object' then raise exception 'Invalid arena request.' using errcode='22023'; end if;
  requested_mode:=coalesce(arg->>'mode','balanced');
  if requested_mode not in ('balanced','unlimited') then
    raise exception 'Unknown arena mode.' using errcode='22023'; end if;
  arena_mode:=requested_mode;

  -- Serialize queue admission only. Per-user locks protect one shared duel
  -- pointer across modes; the duel row serializes the two participants' moves.
  if action in ('friend','ranked','join') then perform pg_advisory_xact_lock(271910,1); end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,271911));
  select * into p from seeker_arena.players where uid=u;
  if not found then
    insert into seeker_arena.players(uid) values(u) returning * into p;
  end if;
  if p.duel is not null then
    select * into d from seeker_arena.duels where id=p.duel for update;
    if found and u is distinct from d.a and u is distinct from d.b then
      raise exception 'Arena membership mismatch.' using errcode='42501';
    end if;
  end if;
  -- Any existing match pins its own mode, including a result awaiting dismissal.
  if d.id is not null then arena_mode:=d.mode; end if;
  if d.phase='waiting' and d.deadline<=clock_timestamp() then
    update seeker_arena.duels set phase='closed',note='Challenge expired.',rating_settled=true
      where id=d.id returning * into d;
  elsif d.phase='active' and d.deadline<=clock_timestamp() then
    d.winner:=case when d.ma is not null then d.a when d.mb is not null then d.b end;
    d.note:='Turn timed out.';
    finished:=true;
  end if;

  if action in ('friend','ranked','join') and d.id is null then
    select payload->'data' into save_data from public.player_saves where user_id=u;
    begin
      collection:=(save_data->>'monsterCollection')::jsonb;
      expansion:=coalesce((save_data->>'monsterDiscoveryExpansion')::jsonb,'{}'::jsonb);
    exception when invalid_text_representation then
      raise exception 'Reload and save your collection to the cloud first.' using errcode='22023';
    end;
    if collection is null or jsonb_typeof(collection)<>'array' then
      raise exception 'Save your selected Scanborn to the cloud first.' using errcode='22023'; end if;
    select m into selected from jsonb_array_elements(collection) m
      where m->>'barcode'=arg->>'barcode' and coalesce(m->>'reserved','false')='false'
        and coalesce(m->>'donated','false')='false' limit 1;
    family:=selected->>'familyId';
    if seeker_arena.element(family) is null then
      raise exception 'Save your selected Scanborn to the cloud first.' using errcode='22023'; end if;
    -- Never take combat stats, equipment, level or rarity from the RPC arguments.
    snap:=seeker_arena.snapshot(selected,expansion);
    if arena_mode='balanced' then snap:=jsonb_set(snap,'{maxHp}','100'::jsonb); end if;
    who:=left(trim(coalesce(expansion->'profile'->>'name','')),24);

    if action='join' then
      select q.* into d from seeker_arena.duels q join seeker_arena.players h on h.uid=q.a and h.duel=q.id
        where q.code=upper(trim(arg->>'code')) and not q.ranked and q.mode=arena_mode
          and q.phase='waiting' and q.a<>u and q.deadline>clock_timestamp()
        for update of q;
      if not found then raise exception 'Challenge code unavailable for this Arena mode.' using errcode='22023'; end if;
    elsif action='ranked' then
      select q.* into d from seeker_arena.duels q join seeker_arena.players h on h.uid=q.a and h.duel=q.id
        where q.ranked and q.phase='waiting' and q.mode=arena_mode and q.a<>u
          and q.deadline>clock_timestamp()
          and abs((case when arena_mode='unlimited' then h.unlimited_rating else h.rating end)
                -(case when arena_mode='unlimited' then p.unlimited_rating else p.rating end))<=250
        order by abs((case when arena_mode='unlimited' then h.unlimited_rating else h.rating end)
                    -(case when arena_mode='unlimited' then p.unlimited_rating else p.rating end)),q.deadline,q.id
        limit 1 for update of q;
    end if;
    if d.id is null then
      insert into seeker_arena.duels(ranked,a,fa,mode,sa,ha,max_hp_a,deadline)
        values(action='ranked',u,family,arena_mode,snap,(snap->>'maxHp')::integer,(snap->>'maxHp')::integer,
          clock_timestamp()+case when action='ranked' then interval '30 seconds' else interval '10 minutes' end)
        returning * into d;
    else
      update seeker_arena.duels set b=u,fb=family,sb=snap,hb=(snap->>'maxHp')::integer,
        max_hp_b=(snap->>'maxHp')::integer,phase='active',deadline=clock_timestamp()+interval '90 seconds'
        where id=d.id returning * into d;
    end if;
    -- Player rows are not locked before an existing duel, preventing a move /
    -- settlement / admission lock cycle. No caller can enter two modes at once.
    update seeker_arena.players set duel=d.id,
      alias=coalesce(nullif(who,''),'Seeker '||upper(left(u::text,5))) where uid=u;
  elsif not finished and d.id::text=arg->>'id' then
    if action='dismiss' and d.phase in ('done','closed') then
      update seeker_arena.players set duel=null where uid=u and duel=d.id;
      d.id:=null;
      arena_mode:=requested_mode;
    elsif action='exit' and d.phase='waiting' then
      update seeker_arena.duels set phase='closed',note='Search cancelled.',rating_settled=true
        where id=d.id returning * into d;
    elsif action='exit' and d.phase='active' and coalesce(arg->>'phase','active')<>'waiting' then
      d.winner:=case when d.a=u then d.b else d.a end;
      d.note:='Battle conceded.';
      finished:=true;
    elsif action='move' and d.phase='active' and d.turn::text=arg->>'turn' then
      if arg->>'move' is null or arg->>'move' not in ('Quick Strike','Guard','Elemental Strike') then
        raise exception 'Unknown move.' using errcode='22023'; end if;
      if u=d.a then d.ma:=coalesce(d.ma,arg->>'move'); else d.mb:=coalesce(d.mb,arg->>'move'); end if;
      if d.ma is not null and d.mb is not null then
        if d.mode='balanced' then
          da:=seeker_arena.damage(d.ma,d.mb,d.fa,d.fb);
          db:=seeker_arena.damage(d.mb,d.ma,d.fb,d.fa);
          d.ha:=greatest(0,d.ha-db); d.hb:=greatest(0,d.hb-da);
          d.note:=format('Turn %s · %s dealt %s. %s dealt %s.',d.turn,d.ma,da,d.mb,db);
        else
          da:=seeker_arena.unlimited_damage(d.ma,d.mb,d.sa,d.sb);
          db:=seeker_arena.unlimited_damage(d.mb,d.ma,d.sb,d.sa);
          priority_a:=case when d.ma='Quick Strike' then 1 else 0 end;
          priority_b:=case when d.mb='Quick Strike' then 1 else 0 end;
          a_first:=case when priority_a<>priority_b then priority_a>priority_b
            when (d.sa->'stats'->>'speed')::integer<>(d.sb->'stats'->>'speed')::integer then
              (d.sa->'stats'->>'speed')::integer>(d.sb->'stats'->>'speed')::integer
            else mod(d.turn,2)=1 end;
          if a_first then
            d.first_actor:=d.a;
            d.hb:=greatest(0,d.hb-da);
            if d.hb>0 then d.ha:=greatest(0,d.ha-db); else db:=0; end if;
          else
            d.first_actor:=d.b;
            d.ha:=greatest(0,d.ha-db);
            if d.ha>0 then d.hb:=greatest(0,d.hb-da); else da:=0; end if;
          end if;
          select alias into who from seeker_arena.players where uid=d.first_actor;
          d.note:=format('Turn %s · %s moved first. %s: %s dealt %s. %s: %s dealt %s.%s',
            d.turn,who,d.sa->>'name',d.ma,da,d.sb->>'name',d.mb,db,
            case when (a_first and d.hb=0) or (not a_first and d.ha=0)
              then ' A knockout stopped the reply.' else '' end);
        end if;
        if least(d.ha,d.hb)=0 or d.turn>=12 then
          -- Fractions, not raw HP, decide a turn-limit result in Unlimited.
          d.winner:=case when d.ha::bigint*d.max_hp_b>d.hb::bigint*d.max_hp_a then d.a
            when d.hb::bigint*d.max_hp_a>d.ha::bigint*d.max_hp_b then d.b end;
          finished:=true;
        else d.turn:=d.turn+1; end if;
        d.ma:=null; d.mb:=null;
        d.deadline:=clock_timestamp()+interval '90 seconds';
      end if;
      update seeker_arena.duels set ma=d.ma,mb=d.mb,ha=d.ha,hb=d.hb,turn=d.turn,
        note=d.note,deadline=d.deadline,first_actor=d.first_actor where id=d.id;
    end if;
  end if;

  if finished and not d.rating_settled then
    -- This duel remains locked until both Elo records and its settlement flag
    -- commit together. Repeated moves, polls and concessions cannot pay twice.
    update seeker_arena.duels set phase='done',winner=d.winner,note=d.note,rating_settled=true
      where id=d.id and not rating_settled returning * into d;
    -- Legacy matches can finish, but never change historical ratings.

  end if;
  if d.phase='waiting' and d.ranked and d.a=u and action='read' then
    update seeker_arena.duels set deadline=clock_timestamp()+interval '30 seconds'
      where id=d.id returning * into d;
  end if;

  select * into p from seeker_arena.players where uid=u;
  if arena_mode='unlimited' then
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
  end if;
  mine:=d.a=u;
  select * into other from seeker_arena.players where uid=case when mine then d.b else d.a end;
  return jsonb_build_object('mode',arena_mode,'rating',my_rating,'played',my_played,'rank',my_rank,'leaders',board,
    'match',case when d.id is not null then jsonb_build_object(
      'id',d.id,'phase',d.phase,'mode',d.mode,'ranked',d.ranked,
      'code',case when not d.ranked and d.phase='waiting' then d.code end,
      'turn',d.turn,'deadline',d.deadline,
      'family',case when mine then d.fa else d.fb end,
      'enemy',case when mine then d.fb else d.fa end,
      'name',case when mine then coalesce(d.sa->>'name',d.fa) else coalesce(d.sb->>'name',d.fb) end,
      'enemyName',case when mine then coalesce(d.sb->>'name',d.fb) else coalesce(d.sa->>'name',d.fa) end,
      'level',case when mine then d.sa->'level' else d.sb->'level' end,
      'enemyLevel',case when mine then d.sb->'level' else d.sa->'level' end,
      'hp',case when mine then d.ha else d.hb end,
      'enemyHp',case when mine then d.hb else d.ha end,
      'maxHp',case when mine then d.max_hp_a else d.max_hp_b end,
      'enemyMaxHp',case when mine then d.max_hp_b else d.max_hp_a end,
      'opponent',other.alias,
      'first',case when d.first_actor is not null then case when d.first_actor=u then 'you' else 'opponent' end end,
      'locked',case when mine then d.ma is not null else d.mb is not null end,
      'note',d.note,
      'result',case when d.phase='done' then case when d.winner=u then 'Victory'
        when d.winner is null then 'Draw' else 'Defeat' end end
    ) end);
end;
$function$;
-- No change to squad modes or their existing disabled ranking switch.
