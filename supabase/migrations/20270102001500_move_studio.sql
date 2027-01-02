-- All saved move sets, wild snapshots and queued actions retain their slot IDs.
-- Extend only the shared fallback in the existing private combat catalogue.
-- Existing specialties and tactics take precedence. No save or battle rows change.
do $studio$
declare
  changes constant jsonb := $moves$ {
    "Emberfang": {"spark":{"name":"Matchstick Snap","power":0.59,"crit":25},"crash":{"name":"Meteor Bite","power":2.56,"accuracy":75}},
    "Blazetail": {"wave":{"name":"Foxfire Spit","power":0.63,"gain":5},"burst":{"name":"Blackwick Howl","power":1.32,"crit":30}},
    "Infernodrake": {"wave":{"name":"Kiln Breath","power":0.58,"accuracy":90},"rush":{"name":"Lava Salvo","power":0.87,"accuracy":88}},
    "Tideclaw": {"spark":{"name":"Foam Knuckle","power":0.63,"gain":35},"rush":{"name":"Skipjack Volley","power":0.8,"cost":35}},
    "Riptalon": {"spark":{"name":"Fin Flick","power":0.73,"gain":25},"crash":{"name":"Plumb Dive","power":2.13,"accuracy":90}},
    "Abyssalord": {"wave":{"name":"Lantern Blink","power":0.52,"accuracy":100},"burst":{"name":"Hadal Bellow","accuracy":90,"cost":60}},
    "Voltrix": {"wave":{"name":"Socket Pop","power":0.5,"gain":15},"crash":{"name":"Jackrabbit Drop","power":2.2,"crit":35}},
    "Stormvex": {"spark":{"name":"Squall Swipe","power":0.69,"accuracy":95},"burst":{"name":"Thunder Veil","power":1.36,"cost":50}},
    "Thundermaw": {"wave":{"name":"Cub Thunder","power":0.63,"gain":5},"crash":{"name":"Pridefall","power":2.54,"cost":70}},
    "Mossback": {"spark":{"name":"Fern Knuckle","power":0.63,"gain":35},"burst":{"name":"Bramble Bed","power":1.3,"accuracy":95}},
    "Briarhorn": {"wave":{"name":"Burr Sling","power":0.52,"accuracy":100},"rush":{"name":"Gravelthorn","power":0.9,"cost":45}},
    "Elderbloom": {"spark":{"name":"Willow Touch","power":0.63,"gain":35},"rush":{"name":"Firefly Parade","power":0.8,"cost":35}},
    "Terravex": {"wave":{"name":"Dust Whistle","power":0.5,"crit":25},"crash":{"name":"Quarry Kick","accuracy":85,"cost":70}},
    "Cragclaw": {"spark":{"name":"Pickaxe Hook","power":0.73,"gain":25},"burst":{"name":"Quarry Blast","power":1.54,"cost":60}},
    "Tremormaw": {"spark":{"name":"Flint Lash","power":0.59,"crit":25},"rush":{"name":"Viper Rattle","power":0.9,"accuracy":85}},
    "Frosthorn": {"wave":{"name":"Sleet Chime","power":0.52,"accuracy":100},"burst":{"name":"Rime Choir","power":1.36,"cost":50}},
    "Glacierfang": {"wave":{"name":"Icicle Yip","power":0.5,"crit":25},"rush":{"name":"Moonless Hunt","accuracy":95,"cost":45}},
    "Frosttitan": {"spark":{"name":"Glacier Fist","power":0.69,"accuracy":95},"rush":{"name":"Moraine Barrage","power":0.77,"accuracy":100}},
    "Gravolith": {"wave":{"name":"Pebble Orbit","power":0.5,"gain":15},"crash":{"name":"Boulder Heel","power":2.2,"crit":35}},
    "Bouldrake": {"spark":{"name":"Shale Scrape","power":0.73,"gain":25},"burst":{"name":"Scree Roar","accuracy":90,"cost":60}},
    "Monolithorn": {"wave":{"name":"Tusk Tuba","power":0.58,"accuracy":90},"rush":{"name":"Bellmetal Call","power":0.77,"accuracy":100}},
    "Zephyris": {"spark":{"name":"Quill Point","power":0.59,"crit":25},"burst":{"name":"Whistling Gyre","power":1.54,"accuracy":80}},
    "Gustrel": {"spark":{"name":"Kite Tap","power":0.63,"gain":35},"crash":{"name":"Falcon Fold","accuracy":85,"cost":70}},
    "Tempestalon": {"wave":{"name":"Gale Feather","power":0.52,"accuracy":100},"crash":{"name":"Skybreaker Dive","power":2.56,"accuracy":75}},
    "Luminala": {"spark":{"name":"Lantern Hoof","power":0.63,"gain":35},"crash":{"name":"Sunfall Bound","power":2.13,"accuracy":90}},
    "Prismwing": {"wave":{"name":"Glasswing Hum","power":0.52,"accuracy":100},"crash":{"name":"Kaleidoscope Dive","power":2.2,"crit":35}},
    "Solmystra": {"spark":{"name":"Solstice Turn","power":0.73,"gain":25},"rush":{"name":"Meridian Pulse","power":0.8,"cost":35}},
    "Ferravex": {"spark":{"name":"Rivet Jab","power":0.69,"accuracy":95},"crash":{"name":"Foundry Plunge","power":2.54,"cost":70}},
    "Gearmantis": {"wave":{"name":"Ratchet Drum","power":0.5,"gain":15},"burst":{"name":"Clockwork Chime","power":1.3,"accuracy":95}},
    "Steelarchon": {"wave":{"name":"Coil Discharge","power":0.52,"accuracy":100},"rush":{"name":"Storm Lance","power":0.8,"cost":35}},
    "Virofang": {"spark":{"name":"Needle Nip","power":0.59,"crit":25},"burst":{"name":"Bitter Howl","accuracy":90,"cost":60}},
    "Venomcoil": {"wave":{"name":"Rattle Sweep","power":0.58,"accuracy":90},"crash":{"name":"Knot Drop","accuracy":85,"cost":70}},
    "Scorpionyx": {"spark":{"name":"Crimp Claw","power":0.63,"gain":35},"rush":{"name":"Quarry Sting","power":0.77,"crit":25}},
    "Psionyx": {"wave":{"name":"Thought Whisk","power":0.52,"accuracy":100},"crash":{"name":"Comet Pounce","power":2.56,"accuracy":75}},
    "Nebuloom": {"spark":{"name":"Orbit Paw","power":0.73,"gain":25},"rush":{"name":"Crescent Sling","power":0.81,"accuracy":95}},
    "Astralume": {"spark":{"name":"Moonlit Brush","accuracy":95,"gain":35},"rush":{"name":"Dawn Skimmer","power":0.9,"cost":45}},
    "Cindercub": {"wave":{"name":"Coal Knuckle","power":0.63,"gain":5},"crash":{"name":"Furnace Hammer","power":2.54,"cost":70}},
    "Lavabastion": {"spark":{"name":"Boiler Snap","power":0.59,"crit":25},"burst":{"name":"Kiln Jet","power":1.3,"accuracy":95}},
    "Volcanox": {"wave":{"name":"Crater Call","power":0.5,"gain":15},"rush":{"name":"Fault Spur","power":0.8,"cost":35}},
    "Cindergeist": {"spark":{"name":"Grinning Snap","power":0.73,"gain":25},"crash":{"name":"Wick Dive","power":2.56,"accuracy":75}},
    "Mourveil": {"wave":{"name":"Mourning Bell","power":0.52,"accuracy":100},"crash":{"name":"Falling Shroud","power":2.26,"cost":60}},
    "Smokewraith": {"wave":{"name":"Soot Rings","power":0.58,"accuracy":90},"burst":{"name":"Cinder Rosette","accuracy":90,"cost":60}},
    "Razorfinn": {"spark":{"name":"Keel Cut","power":0.59,"crit":25},"crash":{"name":"Hull Splitter","power":2.56,"accuracy":75}},
    "Coralith": {"spark":{"name":"Reef Swing","power":0.71,"accuracy":97},"burst":{"name":"Atoll Volley","power":1.54,"cost":60}},
    "Reefrazor": {"wave":{"name":"Steel Spray","power":0.63,"gain":5},"rush":{"name":"Sawtooth Star","power":0.81,"accuracy":95}},
    "Aquavelle": {"spark":{"name":"Foam Skim","power":0.63,"gain":35},"burst":{"name":"Brine Aria","power":1.32,"crit":30}},
    "Pearlora": {"wave":{"name":"Shell Ripple","power":0.5,"crit":25},"crash":{"name":"Clamshell Dive","power":2.13,"accuracy":90}},
    "Tidalume": {"spark":{"name":"Bell Trot","power":0.69,"accuracy":95},"rush":{"name":"Beacon Gallop","power":0.8,"cost":35}},
    "Lavathan": {"wave":{"name":"Cinder Breath","power":0.63,"gain":5},"burst":{"name":"Ribcage Furnace","power":1.54,"cost":60}},
    "Krakenor": {"spark":{"name":"Coil Grip","power":0.63,"gain":35},"crash":{"name":"Keel Spinner","power":2.13,"accuracy":90}},
    "Oaklord": {"spark":{"name":"Root Knuckle","power":0.63,"gain":35},"rush":{"name":"Canopy Whisper","power":0.8,"cost":35}},
    "Thundoraptor": {"wave":{"name":"Turbine Flick","power":0.52,"accuracy":100},"burst":{"name":"Squall Engine","accuracy":90,"cost":60}},
    "Knockturn": {"spark":{"name":"Slip and Sting","power":0.59,"crit":25},"crash":{"name":"Canvas Breaker","power":2.56,"accuracy":75}},
    "Rimebell": {"wave":{"name":"Tuning Fork","power":0.52,"accuracy":100},"crash":{"name":"Bell Drop","accuracy":85,"cost":70}},
    "Frillure": {"spark":{"name":"Petal Feint","power":0.59,"crit":25},"rush":{"name":"Pollen Sneeze","power":0.8,"cost":35}},
    "Wreckhelm": {"spark":{"name":"Diver’s Knock","power":0.73,"gain":25},"rush":{"name":"All Hands","power":0.77,"accuracy":100}},
    "Hypnook": {"wave":{"name":"Echo Yawn","power":0.5,"gain":15},"rush":{"name":"Blink Thief","power":0.77,"crit":25}},
    "Sicklecap": {"spark":{"name":"Brim Jab","power":0.69,"accuracy":95},"crash":{"name":"Icicle Reap","power":2.2,"crit":35}},
    "Phantarc": {"wave":{"name":"Heart Static","power":0.5,"crit":25},"rush":{"name":"Live Wire","power":0.9,"accuracy":85}},
    "Spartant": {"spark":{"name":"Shield March","power":0.73,"gain":25},"crash":{"name":"Rampart Vault","power":2.54,"cost":70}},
    "Ginkata": {"wave":{"name":"Ginkgo Breeze","power":0.5,"gain":15},"rush":{"name":"Silk Draft","power":0.77,"accuracy":100}},
    "Wickid": {"wave":{"name":"Wick Flutter","power":0.58,"accuracy":90},"crash":{"name":"Lantern Pendulum","power":2.56,"accuracy":75}},
    "Tundrum": {"wave":{"name":"Belly Beat","power":0.52,"accuracy":100},"rush":{"name":"Double Time","power":0.8,"cost":35}},
    "Maplance": {"spark":{"name":"Maple Prick","power":0.59,"crit":25},"crash":{"name":"Autumn Joust","power":2.54,"cost":70}},
    "Galemur": {"spark":{"name":"Tailwind Jab","power":0.69,"accuracy":95},"burst":{"name":"Rascal’s Applause","power":1.32,"crit":30}},
    "Solotl": {"spark":{"name":"Hearthpaw","power":0.63,"gain":35},"burst":{"name":"Daybreak Call","power":1.3,"accuracy":95}},
    "Brontide": {"wave":{"name":"Surface Spark","power":0.63,"gain":5},"crash":{"name":"Belly Breaker","power":2.13,"accuracy":90}},
    "Spirlock": {"wave":{"name":"Dial Tone","power":0.52,"accuracy":100},"crash":{"name":"Vault Wheel","power":2.26,"cost":60}},
    "Skirmusk": {"spark":{"name":"Southpaw Switch","power":0.73,"gain":25},"burst":{"name":"Final Notice","accuracy":90,"cost":60}},
    "Orcaldera": {"spark":{"name":"Vent Slap","power":0.73,"gain":25},"rush":{"name":"Boiling Point","power":0.9,"cost":45}},
    "Pangavolt": {"wave":{"name":"Scale Relay","power":0.5,"gain":15},"burst":{"name":"Grid Surge","power":1.54,"cost":60}},
    "Aureign": {"wave":{"name":"Morning Veil","power":0.52,"accuracy":100},"burst":{"name":"Coronation","power":1.36,"cost":50}}
  } $moves$;
  target constant regprocedure := 'private.scanborn_tactical_move(text,text)'::regprocedure;
  anchor constant text := 'return[[:space:]]+base[[:space:]]*;';
  definition text;
  patch record;
  expected jsonb;
  installed integer := 0;
begin
  perform pg_catalog.set_config('search_path', '', true);
  perform pg_catalog.set_config('lock_timeout', '5s', true);

  select pg_get_functiondef(p.oid) into strict definition
    from pg_proc p where p.oid=target and not p.prosecdef and p.provolatile='i';
  if (select count(*) from regexp_matches(definition,anchor,'gi')) <> 1 then
    raise exception 'Expected one unchanged tactical move fallback';
  end if;

  -- Use the same CREATE OR REPLACE path as the species migrations. The OID,
  -- execution privileges and search path are retained. Luminox is the stored
  -- identity for Luminala in existing wild combat snapshots.
  execute regexp_replace(definition,anchor,format(
    $body$return base || coalesce(
      %L::jsonb -> (case when p_species='Luminox' then 'Luminala' else p_species end) -> p_key,
      '{}'::jsonb
    );$body$,changes::text),'i');

  -- Do not install a partial catalogue, overwrite a specialty, or change the
  -- shape of a move. Both battle paths must resolve to the same definition.
  for patch in
    select s.key as species, m.key as slot, m.value as delta
      from jsonb_each(changes) s cross join lateral jsonb_each(s.value) m
  loop
    expected := private.scanborn_tactical_move('',patch.slot) || patch.delta;
    if patch.slot not in ('spark','wave','rush','burst','crash')
       or patch.delta - array['name','power','accuracy','crit','gain','cost'] <> '{}'::jsonb
       or expected is null
       or private.scanborn_tactical_move(patch.species,patch.slot) is distinct from expected
       or seeker_arena.pvp_move(jsonb_build_object('name',patch.species),patch.slot) is distinct from expected
       or (patch.species='Luminala' and private.scanborn_tactical_move('Luminox',patch.slot) is distinct from expected)
    then
      raise exception 'Unexpected move for % in slot %',patch.species,patch.slot;
    end if;
    installed := installed+1;
  end loop;
  if installed <> 144 or (select count(*) from jsonb_object_keys(changes)) <> 72 then
    raise exception 'Expected two Move Studio moves for each of 72 species';
  end if;
end
$studio$;
