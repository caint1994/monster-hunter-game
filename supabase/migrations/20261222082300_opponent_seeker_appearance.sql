-- A match owns its two public outfits. Never send raw profiles, account IDs
-- or arbitrary saved strings, and never accept an outfit from the move RPC.
alter table seeker_arena.squad_rooms
  add column look_a jsonb,
  add column look_b jsonb;

create function seeker_arena.command_look(profile jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $fn$
declare
  choices jsonb := profile #> '{avatarV4,choices}';
  old_look jsonb := profile -> 'appearance';
  result jsonb := '{}';
  k text;
  valid jsonb;
begin
  if profile #> '{avatarV4,version}' = '1'::jsonb then
    if jsonb_typeof(choices) is distinct from 'object' then return null; end if;
    foreach k in array array['sex','hair','hairColor','skinColor','eyeColor','jacket','trousers','boots'] loop
      if jsonb_typeof(choices->k)='number' and (choices->>k) ~ '^[0-5]$'
         and (k<>'sex' or choices->>k in ('0','1')) then
        result:=result||jsonb_build_object(k,choices->k);
      end if;
    end loop;
    for k,valid in select * from jsonb_each('{
      "headgear":["none","headband","goggles","cap","headset"],
      "neck":["none","scarf"],"waist":["none","pouch"],"gloves":["none","fingerless"]
    }') loop
      if jsonb_typeof(choices->k)='string' and valid ? (choices->>k) then
        result:=result||jsonb_build_object(k,choices->k);
      end if;
    end loop;
    -- Commands always equip the scanner, just like the local Seeker.
    return jsonb_build_object('avatarV4',jsonb_build_object('version',1,'choices',result));
  end if;

  -- Older saves use the original palette. The browser's fromProfile maps
  -- these approved options to the same layers used by the profile screen.
  if jsonb_typeof(old_look) is distinct from 'object' then return null; end if;
  for k,valid in select * from jsonb_each('{
    "style":["short","spiky","long","side sweep","layered bob","side braid"],
    "hair":["#38251e","#171923","#d6a64c","#a84b36","#e2e5ef"],
    "skin":["#f5c9a5","#d99a70","#a96848","#75452f","#513125"],
    "eyes":["#513125","#3279a8","#43834c","#777080"],
    "outfitStyle":["field jacket","trail vest","signal hoodie","expedition coat"],
    "trousers":["#34435a","#24252d","#82715a","#52644c"],
    "boots":["#252d3b","#694a36","#e0e4e9"],
    "accessory":["headband","scarf","scanner"]
  }') loop
    if jsonb_typeof(old_look->k)='string' and valid ? (old_look->>k) then
      result:=result||jsonb_build_object(k,old_look->k);
    end if;
  end loop;
  return jsonb_build_object('appearance',result);
end $fn$;
revoke all on function seeker_arena.command_look(jsonb) from public,anon,authenticated;

-- Preserve the deployed turn validation and room membership checks. Attach
-- the snapshot during the existing room write, never on each poll.
do $migration$
declare
  body text:=pg_get_functiondef('seeker_arena.play_squad(text,jsonb)'::regprocedure);
  fragment text;
  replacement text;
begin
  for fragment,replacement in select * from (values
    ('alias_name text;', 'alias_name text; outfit jsonb;'),
    ('alias_name:=left(trim(', $patch$outfit:=seeker_arena.command_look((saved->>'monsterDiscoveryExpansion')::jsonb->'profile');
    alias_name:=left(trim($patch$),
    ('squad_rooms(mode,channel,a,ta,items_a,rated,deadline)', 'squad_rooms(mode,channel,a,ta,items_a,look_a,rated,deadline)'),
    ('values(mode,channel,u,team,stock,','values(mode,channel,u,team,stock,outfit,'),
    ('set b=u,tb=team,items_b=stock,','set b=u,tb=team,items_b=stock,look_b=outfit,'),
    ($patch$'opponent',opponent_alias,$patch$, $patch$'opponent',opponent_alias,
      'opponentLook',case when own then d.look_b else d.look_a end,$patch$)
  ) as edits(src,dst) loop
    if (length(body)-length(replace(body,fragment,'')))<>length(fragment) then
      raise exception 'Unexpected squad function at %',fragment;
    end if;
    body:=replace(body,fragment,replacement);
  end loop;
  execute body;
end $migration$;
