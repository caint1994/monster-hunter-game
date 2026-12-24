-- Review-only additive production patch. Requires the approved player_safety.sql rollout.
-- No changes to player_saves, auth, rankings, combat, rewards or existing name records.
begin;

-- Fail the whole patch if a previous RPC has changed unexpectedly. The wrappers
-- keep their exact arguments, SECURITY INVOKER mode and existing grants.
do $guard$
declare expected record; actual text; invoker boolean;
begin
 for expected in select * from (values
  ('public.hunter_club(text,text,text)','selecthunter_clubs.manage(p_action,p_value,p_name);'),
  ('public.seeker_arena(text,jsonb)','selectseeker_arena.play(p_action,p_arg);'),
  ('public.seeker_squad_arena(text,jsonb)','selectseeker_arena.play_squad(p_action,p_arg)'),
  ('public.scanborn_safety_contexts()','selectscanborn_safety.contexts()')
 ) as v(signature,body)
 loop
  select regexp_replace(prosrc,'[[:space:]]','','g'),not prosecdef into actual,invoker
  from pg_proc where oid=to_regprocedure(expected.signature);
  if actual is distinct from expected.body or invoker is distinct from true then
   raise exception 'Name safety patch: unexpected RPC contract: %',expected.signature;
  end if;
 end loop;
end $guard$;

-- English-first beta filter. Conservative, transparent shape/contact screening,
-- exact word/compact-token checks and simple leetspeak normalisation. Not a
-- complete language, personal-name or abuse classifier. Never echo rejected text.
create function scanborn_safety.name_risky_text(p_value text)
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

create function scanborn_safety.name_allowed(p_value text,p_kind text)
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
 or scanborn_safety.name_risky_text(v) then return false;end if;
 folded:=regexp_replace(lower(v collate "C"),'[^a-z0-9]','','g');
 if folded in ('admin','moderator','scanbornadmin','scanbornsupport','scanbornmoderator','officialscanborn','staff','supportteam') then return false;end if;
 return true;
end $fn$;

create function scanborn_safety.shared_name(p_value text,p_kind text)
returns text language sql immutable security invoker set search_path='' as $fn$
 select case when p_value is null then null
   when scanborn_safety.name_allowed(p_value,p_kind) then btrim(p_value)
   when p_kind='club' then 'Seeker Club' else 'Seeker' end;
$fn$;

-- Write boundaries: transform an unsafe shared player alias rather than rejecting
-- battles from a previously saved profile. Reject new club names/membership names
-- (user-chosen fields), and keep historical rows and original private saves intact.
create function scanborn_safety.guard_shared_name()
returns trigger language plpgsql security invoker set search_path='' as $fn$
begin
 if tg_table_schema='seeker_arena' and tg_table_name in ('players','squad_players') then
  new.alias:=coalesce(scanborn_safety.shared_name(new.alias,'player'),'Seeker');
 elsif tg_table_schema='hunter_clubs' and tg_table_name='clubs' then
  if tg_op='UPDATE' and new.name is not distinct from old.name then return new;end if;
  if not scanborn_safety.name_allowed(new.name,'club') then
   raise exception 'Choose a safe club name.' using errcode='22023';
  end if;
  new.name:=btrim(new.name);
 elsif tg_table_schema='hunter_clubs' and tg_table_name='members' then
  if tg_op='UPDATE' and new.display_name is not distinct from old.display_name then return new;end if;
  if not scanborn_safety.name_allowed(new.display_name,'player') then
   raise exception 'Choose a safe Seeker name.' using errcode='22023';
  end if;
  new.display_name:=btrim(new.display_name);
 elsif tg_table_schema='hunter_clubs' and tg_table_name='activity' then
  new.actor_name:=scanborn_safety.shared_name(new.actor_name,'player');
 else raise exception 'Unexpected shared-name trigger table';
 end if;
 return new;
end $fn$;

create trigger scanborn_name_guard before insert or update of alias on seeker_arena.players for each row execute function scanborn_safety.guard_shared_name();
create trigger scanborn_name_guard before insert or update of alias on seeker_arena.squad_players for each row execute function scanborn_safety.guard_shared_name();
create trigger scanborn_name_guard before insert or update of name on hunter_clubs.clubs for each row execute function scanborn_safety.guard_shared_name();
create trigger scanborn_name_guard before insert or update of display_name on hunter_clubs.members for each row execute function scanborn_safety.guard_shared_name();
create trigger scanborn_name_guard before insert or update of actor_name on hunter_clubs.activity for each row execute function scanborn_safety.guard_shared_name();

-- Read projections apply only to the documented shared-name fields. No broad
-- recursive filtering: monster species, combat notes in the four current squad
-- modes, action IDs, invitations, receipts, ratings and progress retain their shape.
-- Old unsafe records are masked without updating the row.
create function scanborn_safety.project_label(p_row jsonb,p_field text,p_kind text)
returns jsonb language sql immutable security invoker set search_path='' as $fn$
 select case when jsonb_typeof(p_row)='object' and jsonb_typeof(p_row->p_field)='string'
  then jsonb_set(p_row,array[p_field],to_jsonb(scanborn_safety.shared_name(p_row->>p_field,p_kind)),false)
  else p_row end;
$fn$;
create function scanborn_safety.project_label_array(p_rows jsonb,p_field text,p_kind text)
returns jsonb language sql immutable security invoker set search_path='' as $fn$
 select case when jsonb_typeof(p_rows)='array' then
   coalesce((select jsonb_agg(scanborn_safety.project_label(e.value,p_field,p_kind) order by e.ordinality)
   from jsonb_array_elements(p_rows) with ordinality e(value,ordinality)),'[]'::jsonb)
   else p_rows end;
$fn$;
create function scanborn_safety.project_club(p_state jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $fn$
declare result jsonb:=scanborn_safety.project_label(p_state,'name','club');
begin
 if jsonb_typeof(result->'members')='array' then
  result:=jsonb_set(result,'{members}',scanborn_safety.project_label_array(result->'members','name','player'),false);
 end if;
 if jsonb_typeof(result->'activity')='array' then
  result:=jsonb_set(result,'{activity}',scanborn_safety.project_label_array(result->'activity','actor','player'),false);
 end if;
 return result;
end $fn$;

create function scanborn_safety.project_arena(p_state jsonb,p_legacy boolean)
returns jsonb language plpgsql immutable security invoker set search_path='' as $fn$
declare result jsonb:=p_state; m jsonb; raw_name text; note text;
begin
 if jsonb_typeof(result->'leaders')='array' then
  result:=jsonb_set(result,'{leaders}',scanborn_safety.project_label_array(result->'leaders','name','player'),false);
 end if;
 if jsonb_typeof(result->'match')='object' then
  m:=result->'match';raw_name:=m->>'opponent';note:=m->>'note';
  -- Legacy single-monster Arena may interpolate an opponent alias in a note.
  -- Mask a known unsafe alias and unmistakable risky text; do not rewrite
  -- modern squad notes, species labels, events, timers or battle logic.
  if p_legacy and note is not null then
   if raw_name is not null and raw_name<>'' and not scanborn_safety.name_allowed(raw_name,'player')
    then note:=replace(note,raw_name,'Seeker');end if;
   if scanborn_safety.name_risky_text(note) then note:='A battle action resolved.';end if;
   m:=jsonb_set(m,'{note}',to_jsonb(note),false);
  end if;
  result:=jsonb_set(result,'{match}',scanborn_safety.project_label(m,'opponent','player'),false);
 end if;
 return result;
end $fn$;

create function scanborn_safety.project_contexts(p_rows jsonb)
returns jsonb language sql immutable security invoker set search_path='' as $fn$
 select case when jsonb_typeof(p_rows)='array' then
  coalesce((select jsonb_agg(scanborn_safety.project_label(e.value,'name',case when e.value->>'kind'='club' then 'club' else 'player' end)
  order by e.ordinality) from jsonb_array_elements(p_rows) with ordinality e(value,ordinality)),'[]'::jsonb)
  else p_rows end;
$fn$;

-- Existing private underlying functions are unchanged; exposed public RPCs retain
-- their previous permission and authorization checks. Before rollout verify the
-- private schemas are not exposed in the Data API; never expose them for testing.
create or replace function public.hunter_club(p_action text,p_value text default null,p_name text default null)
returns jsonb language sql security invoker set search_path='' as $fn$
 select scanborn_safety.project_club(hunter_clubs.manage(p_action,p_value,p_name));
$fn$;
create or replace function public.seeker_arena(p_action text,p_arg jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $fn$
 select scanborn_safety.project_arena(seeker_arena.play(p_action,p_arg),true);
$fn$;
create or replace function public.seeker_squad_arena(p_action text,p_arg jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $fn$
 select scanborn_safety.project_arena(seeker_arena.play_squad(p_action,p_arg),false);
$fn$;
create or replace function public.scanborn_safety_contexts()
returns jsonb language sql security invoker set search_path='' as $fn$
 select scanborn_safety.project_contexts(scanborn_safety.contexts());
$fn$;

-- Helpers are pure and expose no records. Explicitly restrict new functions.
revoke all on function scanborn_safety.name_risky_text(text),scanborn_safety.name_allowed(text,text),scanborn_safety.shared_name(text,text),
 scanborn_safety.guard_shared_name(),scanborn_safety.project_label(jsonb,text,text),scanborn_safety.project_label_array(jsonb,text,text),
 scanborn_safety.project_club(jsonb),scanborn_safety.project_arena(jsonb,boolean),scanborn_safety.project_contexts(jsonb)
 from public,anon,authenticated,service_role;
grant execute on function scanborn_safety.name_risky_text(text),scanborn_safety.name_allowed(text,text),scanborn_safety.shared_name(text,text),
 scanborn_safety.project_label(jsonb,text,text),scanborn_safety.project_label_array(jsonb,text,text),scanborn_safety.project_club(jsonb),
 scanborn_safety.project_arena(jsonb,boolean),scanborn_safety.project_contexts(jsonb) to authenticated;
-- Existing public wrapper grants are preserved by CREATE OR REPLACE; the
-- underlying functions retain their original authorization and session checks.
commit;
