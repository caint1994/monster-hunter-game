-- Replace only the audited overload clauses. Preserve function signatures, grants,
-- existing session locks and turn checks. Abort atomically on server drift.
do $migration$
declare fn regprocedure; body text; prior text;
begin
  fn:='seeker_arena.play_squad(text,jsonb)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'3abd6d6ff0099ec9c9f59b460a40ae42' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$not coalesce(((case when u=d.a then d.oa else d.ob end)->>'used')::boolean,false)$old$,$new$coalesce(((case when u=d.a then d.oa else d.ob end)->>'charge')::integer,0)=100$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  execute body;

  fn:='seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'b0ef26e9750d8eaa0b75453a383fd473' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$"charge":0,"used":true$old$,$new$"charge":0,"used":false$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$meter:=seeker_arena.pvp_charge(meter,10+$old$,$new$if not surge then meter:=seeker_arena.pvp_charge(meter,10+$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$enemy_meter:=seeker_arena.pvp_charge(enemy_meter,8);$old$,$new$end if;
     enemy_meter:=seeker_arena.pvp_charge(enemy_meter,8);$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$surge:=true;meter:=meter||$old$,$new$surge:=true;meter:=meter||'{"cooling":true}'::jsonb||$new$);
  if prior=body then raise exception 'Missing recharge clause in %',fn;end if;
  execute body;

  fn:='seeker_arena.pvp_actions(jsonb,integer,jsonb,integer,jsonb,jsonb,text,integer,jsonb,text)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'c7aa1846e5de943d7995245ac169d443' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$ and not coalesce((meter->>'used')::boolean,false);end if;$old$,$new$;end if;
  if k in ('Overload:amplify','Overload:firewall') then allowed:=allowed and not coalesce((meter->>split_part(k,':',2))::boolean,false);end if;$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  execute body;

  fn:='seeker_arena.pvp_boost(seeker_arena.squad_rooms,text,text)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'c58116d2a92b95c610962c75b7327891' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$"charge":0,"used":true$old$,$new$"charge":0,"used":false$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$(m->>'name')||' activated '$old$,$new$'Seeker activated '$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$"used":false$old$,$new$"used":false,"cooling":false$new$);
  if prior=body then raise exception 'Missing recharge clause in %',fn;end if;
  execute body;

  -- A guarded hit arrives in two pieces (12 bonus and 8 base).
  -- During recovery these sum to 3+2, matching the 5 awarded offline.
  fn:='seeker_arena.pvp_charge(jsonb,integer)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'e55d4b2c8b973551aae77224137d643b' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$case when coalesce((m->>'used')::boolean,false) then m else jsonb_set(m,$old$,$new$jsonb_set(m||'{"used":false}'::jsonb,$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$amount))) end$old$,$new$case when coalesce((m->>'cooling')::boolean,false)
    then least(5,amount*3/10)
    else amount end)))$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  execute body;

  fn:='seeker_arena.pvp_move(jsonb,text)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'f39f81b93b708054183f3404c256e139' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$'Firewall'$old$,$new$'Phase Shield'$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  execute body;

  fn:='private.scanborn_overload_available(integer,text,integer,integer,integer,text,boolean,boolean)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'3d2fbb6b82d7436053a86c0659533f8c' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$ and p_used is null $old$,$new$ $new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  execute body;

  fn:='private.scanborn_overload_charge(integer,text,text,integer,boolean,boolean,boolean)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'58924301cb2ee313e07fd8798ffb3937' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$p_used is not null or coalesce$old$,$new$coalesce$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$p_charge+10+case when p_advantage then 5 else 0 end+case when p_knockout then 15 else 0 end$old$,$new$p_charge+case when p_used='surge' then least(5,(10+case when p_advantage then 5 else 0 end+case when p_knockout then 15 else 0 end)*3/10) else 10+case when p_advantage then 5 else 0 end+case when p_knockout then 15 else 0 end end$new$);
  if prior=body then raise exception 'Missing recharge clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$p_charge+8+case when p_guarded then 12 else 0 end$old$,$new$p_charge+case when p_used='surge' then least(5,(8+case when p_guarded then 12 else 0 end)*3/10) else 8+case when p_guarded then 12 else 0 end end$new$);
  if prior=body then raise exception 'Missing recharge clause in %',fn;end if;
  execute body;

  fn:='private.scanborn_spend_wild_support(uuid,uuid,integer,text)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'78d0f2bf6817cccc6f6b1966f5cac13c' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$effect:=private.scanborn_overload_support$old$,$new$if s->>'phase' is distinct from 'player_action' or (p_key in ('amplify','firewall') and coalesce((meter->>p_key)::boolean,false)) then
  return jsonb_build_object('allowed',false,'reason','unavailable');
end if;
effect:=private.scanborn_overload_support$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$'used',p_key,'amplify',effect->'amplify','firewall',effect->'firewall','target',effect->'disruptTarget','until',effect->'disruptUntil'$old$,$new$'used',null,
  'amplify',p_key='amplify' or coalesce((meter->>'amplify')::boolean,false),
  'firewall',p_key='firewall' or coalesce((meter->>'firewall')::boolean,false),
  'target',case when p_key='disrupt' then effect->'disruptTarget' else meter->'target' end,
  'until',case when p_key='disrupt' then effect->'disruptUntil' else meter->'until' end$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  execute body;

  fn:='private.scanborn_spend_wild_surge(uuid,uuid,integer,integer)'::regprocedure;
  if (select md5(prosrc) from pg_proc where oid=fn)<>'85d889d5df2603776ef5d89bfa9355ce' then raise exception 'Unexpected version of %',fn;end if;
  body:=pg_get_functiondef(fn);
  prior:=body;
  body:=replace(body,$old$'used','surge'$old$,$new$'used','surge','amplify',false$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  prior:=body;
  body:=replace(body,$old$damage:=p_raw_damage;$old$,$new$damage:=case when coalesce((meter->>'amplify')::boolean,false) then round(p_raw_damage*1.5)::integer else p_raw_damage end;$new$);
  if prior=body then raise exception 'Missing overload clause in %',fn;end if;
  execute body;

  if not private.scanborn_overload_available(100,'heal',50,100,80,'surge',false,false)
    or private.scanborn_overload_available(99,null,50,100,80,'surge',false,false)
    or private.scanborn_overload_charge(92,'heal','received',4,false,false,false)<>100
    or seeker_arena.pvp_charge('{"charge":92,"used":true}',8)->>'charge'<>'100'
    or private.scanborn_overload_charge(0,'surge','received',4,false,false,true)<>5
    or private.scanborn_overload_charge(0,'surge','dealt',4,true,true,false)<>5
    or seeker_arena.pvp_charge('{"charge":0,"cooling":true}',10)->>'charge'<>'3'
  then raise exception 'Recharge regression';end if;
end $migration$;
