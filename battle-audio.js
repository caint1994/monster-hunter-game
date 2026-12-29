// Scanborn battle effects. Only the existing gesture-unlocked sound mixer owns audio.
(function(root){
  "use strict";
  // Offset and duration in seconds. Gaps between clips protect the cuts on mobile decoders.
  const clips={
    swipe:[0.12,0.315], dash:[0.555,0.35], miss:[1.025,0.555], strike:[1.7,0.38],
    bite:[2.2,0.39], slam:[2.71,0.61], slice:[3.44,0.46], critical:[4.02,0.73],
    fire:[4.87,0.93], water:[5.92,0.93], earth:[6.97,0.85], electric:[7.94,0.68],
    frost:[8.74,1.02], leaf:[9.88,0.61], shadow:[10.61,0.77], light:[11.5,0.92],
    wind:[12.54,0.79], toxic:[13.45,0.78], metal:[14.35,0.65], psychic:[15.12,0.87],
    undead:[16.11,0.96], guard:[17.19,0.58], heal:[17.89,1.04], lock:[19.05,0.59],
    switch:[19.76,0.67], charge:[20.55,1.15], burst:[21.82,0.98], ko:[22.92,1.14],
    bell:[24.18,1.14], chain:[25.44,0.68], clock:[26.24,0.18], pulse:[26.54,0.54],
    suction:[27.2,0.64], thunder:[27.96,1.18], rumble:[29.26,1.1], twig:[30.48,0.43],
    gust:[31.03,0.83], glitter:[31.98,0.86], gear:[32.96,0.54], spark:[33.62,0.39],
    bubble:[34.13,0.55], wave:[34.8,1.12], ember:[36.04,0.65], ping:[36.81,0.43],
    rain:[37.36,1.1], whisper:[38.58,0.9], snap:[39.6,0.31], crack:[40.03,0.4],
    wing:[40.55,0.51]
  };
  const elements=new Set(["fire","water","earth","electric","frost","leaf","shadow","light","wind","toxic","metal","psychic","undead"]);
  // Build two more timbres from the decoded bank. Offsets are relative to
  // impact. No extra network request, audio context or per-frame synthesis.
  const layeredElements={
    insect:[["wing",-.205,.33,1.73],["wing",-.117,.23,1.49],["snap",-.019,.32,1.27]],
    warrior:[["swipe",-.15,.32,.88],["strike",-.026,.34,.78],["crack",.033,.26,1.19]]
  };
  function physical(move){
    if(/bite|nip|fang|chomp|snap/i.test(move))return "bite";
    if(/slash|claw|slice|razor|cut|cleave|talon/i.test(move))return "slice";
    if(/break|slam|crash|split|smash|power strike|stomp|crush/i.test(move))return "slam";
    return "strike";
  }
  // Each Surge has a fixed choreography. Positive offsets follow the opening
  // animation. Zero and negative offsets track the final contact frame.
  const surges={
    Spirlock:['Memory Vault','psychic',
      ['lock',280,.34,1.07,-1],['gear',560,.35,1.21,-.84],['lock',840,.39,1.23,-.67],['gear',1120,.42,1.36,-.53],
      ['snap',1420,.47,1.04,-.29],['charge',-490,.41,1.39,.24],['psychic',0,.64,.92,1],['lock',0,.47,.71,.79]],
    Skirmusk:['Last Warning','warrior',
      ['strike',57,.4,.76,-1],['toxic',295,.38,.97,-.74],['rumble',598,.36,1.04,-.45],
      ['swipe',-624,.41,1.41,-.18],['dash',-291,.57,1.12,.35],['crack',0,.72,.91,1],['strike',0,.57,.78,.73]],
    Aureign:['Sovereign Gale','wind',
      ['bell',79,.36,1.26,-1],['wind',389,.38,1.17,-.75],['wing',786,.45,.98,-.44],
      ['light',-771,.48,1.21,-.2],['gust',-268,.53,1.14,.39],['wind',0,.65,.89,1],['heal',0,.48,1.26,-.92]],
    Orcaldera:['Caldera Breach','fire',
      ['ping',70,.32,1.32,-1],['bubble',320,.41,1.37,-.88],['ping',570,.37,1.51,-.62],
      ['water',810,.53,.84,-.17],['rumble',-690,.45,.82,.44],['fire',0,.76,.94,1],['wave',0,.54,1.19,.73]],
    Pangavolt:['Closed Circuit','electric',
      ['snap',100,.37,.87,-1],['gear',315,.35,1.02,-.9],['snap',510,.38,1.16,-.81],['gear',680,.39,1.27,-.73],
      ['snap',815,.42,1.4,-.67],['charge',906,.49,.92,-.57],['slam',-330,.52,.79,-.16],
      ['thunder',0,.71,.95,1],['metal',0,.57,.88,.76]],
    Tundrum:['Avalanche Encore','frost',
      ['slam',54,.44,.73,-1],['frost',303,.39,1.17,-.78],['rumble',685,.38,.98,-.4],
      ['slam',-683,.48,.8,.13],['crack',-285,.42,1.04,.32],['slam',0,.67,.72,1],['frost',0,.51,1.21,.81]],
    Maplance:['Falling Crown','insect',
      ['wing',45,.35,1.34,-1],['twig',325,.42,1.37,-.81],['leaf',604,.44,1.23,-.52],
      ['swipe',-623,.4,1.47,-.33],['dash',-217,.58,1.24,.25],['slice',0,.72,1.41,1],['twig',0,.49,.81,.67]],
    Galemur:['Cyclone Heist','warrior',
      ['gust',62,.37,1.07,-1],['swipe',201,.43,1.21,-.86],['wind',594,.5,.9,-.29],
      ['suction',-833,.4,.94,-.45],['strike',-384,.52,1.13,.41],['strike',0,.69,.81,1],['suction',0,.5,1.36,-1]],
    Solotl:['Solar Sanctuary','light',
      ['ember',48,.37,1.21,-1],['light',373,.35,.86,-.8],['fire',831,.39,1.09,-.45],
      ['glitter',-634,.38,.94,-.14],['charge',-462,.42,1.32,.48],['light',0,.67,1.26,1],['heal',0,.54,1.07,-1]],
    Brontide:['Riptide Blitz','electric',
      ['wave',55,.45,.91,-1],['spark',335,.37,1.33,-.73],['water',812,.39,.86,-.15],
      ['electric',-650,.43,1.24,-.1],['dash',-310,.51,1.16,.43],['thunder',0,.7,.98,1],['wave',0,.54,1.13,.72]],
    Sicklecap:['Whiteout Waltz','frost',
      ['frost',31,.35,1.57,-1],['toxic',474,.42,1.24,-.6],['gust',939,.37,.89,.35],
      ['slice',-493,.53,1.26,.6],['slice',-344,.51,1.06,-.8],['slice',0,.69,.89,1],['frost',0,.48,1.3,.78]],
    Phantarc:['Deadstorm','electric',
      ['undead',63,.41,.72,-1],['spark',230,.49,1.21,-.84],['thunder',714,.41,.92,-.21],
      ['wing',-706,.45,.81,-.51],['dash',-326,.45,1.08,.2],['electric',0,.64,1.01,1],['thunder',0,.51,.82,.74]],
    Spartant:['Phalanx Rush','insect',
      ['guard',45,.47,.83,-1],['metal',281,.49,.97,-.92],['guard',498,.35,1.03,-.64],
      ['wing',-740,.43,1.18,.16],['dash',-377,.59,.82,.5],['slam',0,.65,.89,1],['metal',0,.44,1.19,.88]],
    Ginkata:['Autumn Tempest','leaf',
      ['leaf',81,.47,.87,-1],['wind',230,.39,1.02,-.87],['swipe',618,.31,1.13,-.29],
      ['gust',-790,.37,.91,-.7],['slice',-375,.46,1.19,.17],['leaf',0,.51,1.12,.8],['slice',0,.58,1.38,1]],
    Wickid:['Lights Out','shadow',
      ['wing',63,.24,1.56,-1],['shadow',281,.46,.89,-.76],['whisper',835,.33,.69,-.48],
      ['light',-784,.51,1.04,-.11],['slice',-351,.45,1.37,.49],['shadow',0,.59,1.01,1],['suction',0,.43,.76,-1]],
    Knockturn:['Midnight Counter','shadow',
      ['guard',205,.39,.83,-1],['shadow',455,.45,.91,-.8],['swipe',930,.36,1.12,-.5],['swipe',1070,.34,1.4,-.1],
      ['dash',-358,.52,.94,.2],['strike',0,.76,.85,1],['guard',0,.4,1.09,-.9]],
    Emberfang:['Cinderheart Rush','fire',
      ['wing',46,.44,.91,-1],['ember',345,.45,1.08,-.7],['dash',618,.48,1,-.1],['bite',966,.48,1.16,.95],
      ['fire',-752,.51,1.27,-.8],['swipe',-238,.43,1.23,.15],['burst',0,.61,1.54,.7],['slam',0,.54,1.04,1]],
    Blazetail:['Midnight Howl','fire',
      ['shadow',88,.48,.75,-1],['whisper',475,.33,.89,-.4],['fire',-895,.5,1.06,-.3],
      ['slice',-403,.39,.93,.7],['slice',-171,.47,1.19,-.3],['slice',0,.68,.81,.95],['ember',0,.43,1.12,.54]],
    Infernodrake:['Obsidian Eruption','fire',
      ['rumble',37,.48,.74,-1],['ember',364,.46,.85,-.72],['crack',985,.35,.72,-.2],
      ['earth',-634,.46,1.13,.22],['fire',-380,.52,.98,.69],['thunder',-101,.38,1.62,0],['burst',0,.74,1.56,1]],
    Tideclaw:['Tidal Vice','water',
      ['bubble',113,.43,.91,-.87],['wave',421,.51,1.13,-.24],['snap',876,.41,.78,-.94],
      ['snap',-785,.42,.91,.93],['suction',-502,.47,1.25,.44],['water',-117,.4,1.33,.63],['bite',0,.73,.81,1]],
    Riptalon:['Cyclone Dive','water',
      ['wind',36,.44,1.1,-.78],['water',300,.51,.91,.17],['wing',750,.47,.93,-.9],
      ['gust',-787,.41,1.19,.38],['dash',-259,.5,1.23,.11],['slice',0,.64,.87,1],['wind',0,.5,1.32,.66]],
    Abyssalord:['Trench Eclipse','water',
      ['wave',56,.45,.73,-.69],['shadow',547,.4,.67,-1],['bubble',870,.36,.71,.9],
      ['suction',-776,.48,.86,.47],['pulse',-274,.4,.68,.1],['shadow',0,.54,1.25,.65],['slam',0,.63,1,1]],
    Voltrix:['Static Spring','electric',
      ['spark',61,.41,1.21,-1],['gear',251,.36,1.46,-.91],['pulse',570,.42,1.18,-.6],['dash',918,.41,1.49,-.4],
      ['electric',-799,.49,1.15,.25],['spark',-211,.37,1.56,.44],['snap',0,.55,.97,.9],['electric',0,.61,1.18,1]],
    Stormvex:['Skyline Blitz','electric',
      ['rain',44,.34,1.22,0],['thunder',244,.43,1.04,-.44],['switch',582,.38,1.5,-.97],
      ['electric',945,.41,1.36,.41],['dash',-605,.44,1.32,-.67],['spark',-299,.46,1.06,.12],
      ['critical',0,.58,1.22,.97],['electric',0,.48,1.08,.7]],
    Thundermaw:['Crown of Lightning','electric',
      ['light',78,.44,1.02,-1],['bell',366,.35,.88,-.52],['spark',935,.42,.8,-.19],
      ['thunder',-701,.49,1.01,.26],['electric',-323,.42,1.48,-.3],['electric',0,.58,1.05,.95],['crack',0,.53,.74,.78]],
    Mossback:['Briar Pounce','leaf',
      ['leaf',95,.45,.96,-.91],['twig',366,.44,1.07,-.6],['leaf',683,.41,1.21,.74],
      ['twig',-882,.36,1.51,.52],['dash',-412,.52,.89,.12],['snap',-80,.44,.78,.88],['strike',0,.68,.96,1]],
    Briarhorn:['Faultline Charge','leaf',
      ['twig',64,.47,.68,-.9],['earth',289,.46,.92,-.65],['leaf',839,.46,1.05,-.39],
      ['crack',-724,.42,.87,.14],['rumble',-562,.42,1.17,.39],['slam',0,.68,1.02,1],['twig',0,.48,.96,.69]],
    Elderbloom:['Daybreak Canopy','leaf',
      ['wing',88,.33,1.24,-1],['leaf',218,.48,.78,-.64],['light',663,.43,.94,.29],
      ['glitter',-891,.39,1.2,.85],['heal',-420,.44,1.12,-.85],['pulse',0,.53,.98,.95],['leaf',0,.48,1.14,.49]],
    Terravex:['Hollow Ambush','earth',
      ['earth',133,.49,1.35,-1],['suction',431,.46,1,-.8],['rumble',824,.42,1.13,-.24],
      ['crack',-779,.35,.78,.18],['crack',-521,.43,1.25,.6],['earth',-83,.47,1.28,.82],['strike',0,.74,.77,1]],
    Cragclaw:['Ravine Rend','earth',
      ['crack',171,.47,.79,-.91],['earth',323,.47,.91,-.72],['earth',846,.4,1.21,.87],
      ['swipe',-623,.4,.78,-.69],['swipe',-327,.48,1.04,.96],['crack',0,.58,.67,.54],['slam',0,.65,1.12,1]],
    Tremormaw:['Continental Rupture','earth',
      ['rumble',45,.53,.65,-.7],['crack',470,.4,1.06,-.9],['crack',835,.43,.79,-.34],
      ['ember',-882,.41,.83,.04],['thunder',-439,.47,1.17,.46],['earth',0,.58,1.33,1],['critical',0,.51,1.16,.76]],
    Frosthorn:['Hoarfrost Stampede','frost',
      ['frost',70,.47,.89,-1],['strike',510,.4,.68,-.84],['strike',668,.36,.83,-.73],['strike',991,.47,.75,-.41],
      ['strike',-817,.37,.91,-.14],['gust',-676,.47,1.28,.25],['frost',-122,.57,1.38,.64],['slam',0,.7,1.06,1]],
    Glacierfang:['Whiteout Hunt','frost',
      ['gust',30,.45,.72,-1],['frost',361,.42,1.28,.25],['shadow',848,.42,.83,-.65],
      ['miss',-522,.39,1.18,.38],['snap',-132,.41,1.15,.84],['bite',0,.68,.74,1],['frost',0,.5,1.6,.7]],
    Frosttitan:['Polar Citadel','frost',
      ['earth',52,.42,.86,-1],['frost',299,.48,.83,-.58],['guard',803,.42,.74,-.9],
      ['chain',-887,.4,.83,.25],['wind',-456,.46,1.5,.58],['metal',0,.44,1.07,.63],['slam',0,.72,1.01,1]],
    Gravolith:['Shale Barrage','earth',
      ['earth',85,.48,.79,-.86],['pulse',636,.4,.71,-.54],['swipe',-934,.38,.86,-.72],
      ['swipe',-687,.38,1.16,-.34],['swipe',-484,.41,.98,.12],['swipe',-307,.47,1.33,.48],
      ['swipe',-157,.49,1.61,.76],['earth',0,.76,1.35,1]],
    Bouldrake:['Avalanche Wheel','earth',
      ['gear',69,.44,.68,-1],['rumble',329,.48,.92,-.7],['earth',731,.4,1.31,-.39],
      ['gear',-784,.41,1.13,-.04],['gear',-432,.42,1.57,.37],['earth',-80,.5,1.22,.71],['slam',0,.73,1,1]],
    Monolithorn:['Bedrock Bastion','earth',
      ['chain',89,.45,.81,-.98],['earth',271,.47,.81,-.79],['metal',808,.42,.86,-.63],
      ['guard',-858,.4,1.21,-.91],['rumble',-570,.46,1.09,.23],['earth',0,.66,1.36,.94],['guard',0,.44,1.04,-1]],
    Zephyris:['Slipstream Spiral','wind',
      ['gust',48,.43,.89,-1],['miss',378,.37,.84,.88],['wind',681,.44,1.02,-.64],
      ['gust',-846,.38,1.38,.9],['dash',-411,.51,.94,-.27],['wind',0,.58,1.29,.78],['strike',0,.54,1.1,1]],
    Gustrel:['Gale Talons','wind',
      ['wing',70,.45,1.04,-.93],['wing',395,.41,1.3,-.7],['gust',610,.49,.91,-.11],
      ['swipe',-662,.43,.84,.72],['slice',-277,.51,1.29,-.43],['slice',0,.63,.93,1],['crack',0,.44,1.16,.7]],
    Tempestalon:['Thunderhead Dive','wind',
      ['rain',80,.38,.77,-.29],['wing',260,.45,.74,-1],['thunder',689,.48,.92,.29],
      ['wind',-758,.48,1.13,-.42],['electric',-352,.49,1.15,.2],['slam',0,.67,1.13,1],['spark',0,.51,.72,.72]],
    Luminala:['Dawn Dust','light',
      ['glitter',120,.41,.76,-1],['light',425,.44,.82,-.62],['wing',876,.38,1.17,.23],
      ['glitter',-702,.36,1.35,.7],['heal',-494,.46,.99,-.96],['light',0,.57,1.49,.68],['snap',0,.42,.84,1]],
    Prismwing:['Mirage Cascade','light',
      ['ping',104,.44,.85,-.93],['wing',270,.42,.99,-.69],['glitter',599,.46,1.13,.32],
      ['ping',-878,.36,1.43,.76],['switch',-655,.38,1.27,-.71],['light',-312,.41,1.27,.53],
      ['critical',0,.59,1.29,1],['glitter',0,.38,1.43,.24]],
    Solmystra:['Solar Thread','light',
      ['light',35,.48,1.18,-.8],['psychic',369,.37,.95,.84],['ping',679,.39,1.55,-.78],
      ['psychic',-937,.42,1.42,-.36],['suction',-627,.47,1.08,.46],['light',0,.52,1.45,1],['slice',0,.56,1.07,.65]],
    Ferravex:['Magnetic Clamp','metal',
      ['metal',87,.46,.86,-1],['pulse',331,.35,1.21,-.73],['pulse',649,.41,.88,.9],
      ['charge',-978,.42,1.27,.04],['suction',-529,.45,1.27,.48],['metal',0,.66,1.03,1],['snap',0,.55,.72,.74]],
    Gearmantis:['Flywheel Slash','metal',
      ['clock',79,.44,.8,-1],['gear',224,.5,.77,-.86],['gear',786,.43,1.15,-.49],
      ['gear',-875,.42,1.57,-.19],['swipe',-558,.38,1.37,.14],['swipe',-327,.43,1.5,.46],
      ['metal',-68,.51,1.19,.73],['slice',0,.7,.86,1]],
    Steelarchon:['Iron Dominion','metal',
      ['metal',38,.43,.72,-1],['charge',341,.48,1.17,-.6],['thunder',-874,.39,1.13,.17],
      ['slam',-658,.39,1.39,-.85],['slam',-443,.43,1.28,.95],['slam',-227,.45,1.17,-.29],
      ['slam',0,.62,1,.87],['electric',0,.54,1.11,.48]],
    Virofang:['Venom Dart','toxic',
      ['bubble',43,.44,1.02,-1],['toxic',320,.47,.93,-.79],['ping',824,.41,1.36,-.64],
      ['snap',-746,.39,1.54,-.43],['dash',-445,.49,.86,.26],['crack',0,.54,1.09,.84],['toxic',0,.65,1.25,1]],
    Venomcoil:['Viper Spiral','toxic',
      ['chain',83,.41,1.49,-1],['toxic',267,.45,.78,-.29],['chain',695,.36,1.64,.73],
      ['miss',-973,.42,.84,-.63],['suction',-473,.45,1.51,.4],['bite',0,.67,1.12,1],['toxic',0,.46,1.32,.66]],
    Scorpionyx:['Blackthorn Sting','toxic',
      ['snap',36,.39,.73,-1],['earth',282,.48,1.19,-.79],['toxic',677,.46,1.04,-.47],
      ['twig',-722,.41,.75,-.8],['swipe',-194,.51,1.61,.3],['critical',0,.63,1.17,1],['snap',0,.48,1.23,.7]],
    Psionyx:['Gravity Ripple','psychic',
      ['pulse',55,.5,.73,-.91],['psychic',325,.48,.72,-.08],['pulse',880,.4,1.39,.8],
      ['suction',-859,.49,.9,.1],['pulse',-358,.37,1.54,.02],['psychic',0,.45,1.36,.5],['slam',0,.73,1,1]],
    Nebuloom:['Dream Current','psychic',
      ['psychic',83,.39,.82,-.89],['bubble',271,.45,1.13,-.48],['glitter',748,.41,.99,.07],
      ['bubble',-851,.37,1.48,.76],['heal',-563,.44,.96,-1],['pulse',0,.59,.91,1],['ping',0,.46,.77,.55]],
    Astralume:['Constellation Fall','psychic',
      ['glitter',52,.42,.96,-1],['ping',325,.35,1.35,-.22],['psychic',558,.45,1.18,.26],
      ['crack',-907,.38,1.36,.55],['dash',-681,.36,1.19,-.46],['dash',-431,.48,.94,.29],
      ['burst',0,.64,1.57,1],['light',0,.44,1.49,.58]],
    Cindercub:['Coalheart Roar','fire',
      ['ember',67,.46,.88,-1],['fire',403,.48,.95,-.67],['pulse',823,.46,.82,-.31],
      ['pulse',-829,.4,1.09,.18],['pulse',-486,.45,1.32,.67],['fire',0,.59,1.49,.75],['strike',0,.56,.89,1]],
    Lavabastion:['Caldera Wall','fire',
      ['rumble',52,.49,.83,-.92],['earth',210,.39,1.33,-.64],['guard',628,.47,.87,-1],
      ['ember',951,.39,1.36,-.36],['fire',-863,.5,1.1,.24],['slam',0,.68,1.01,1],['guard',0,.42,.94,-1]],
    Volcanox:['Magma Fault','fire',
      ['crack',60,.46,.73,-1],['ember',356,.46,.84,-.89],['earth',572,.46,1.06,-.38],
      ['crack',-913,.4,.95,.04],['crack',-567,.42,1.13,.46],['fire',-287,.49,1.09,.67],
      ['earth',0,.57,1.36,.83],['burst',0,.58,1.56,1]],
    Cindergeist:['Ghost Lantern','undead',
      ['chain',63,.41,.79,-1],['ember',292,.37,.88,-.83],['undead',613,.46,1.15,-.54],
      ['snap',-789,.41,1.35,-.64],['whisper',-695,.44,1.22,.31],['fire',0,.55,1.5,.84],['pulse',0,.55,.89,1]],
    Mourveil:['Veil of Silence','undead',
      ['whisper',50,.41,.83,-.8],['undead',337,.42,1.32,.86],['suction',-978,.46,1.18,.23],
      ['snap',-657,.36,1.54,.91],['pulse',0,.54,.84,.47],['critical',0,.64,1.16,1]],
    Smokewraith:['Phantom Requiem','undead',
      ['undead',49,.45,.72,-.89],['whisper',388,.37,1.24,-.22],['whisper',815,.43,.95,.78],
      ['shadow',-862,.45,.86,.36],['gust',-416,.37,1.27,-.56],['undead',0,.51,1.52,.58],['strike',0,.67,.68,1]],
    Razorfinn:['Wake Cutter','water',
      ['water',52,.47,1.16,-.97],['dash',387,.39,1.23,-.34],['wave',715,.43,1.13,.16],
      ['swipe',-633,.42,.93,-.44],['dash',-236,.48,1.55,.32],['water',-58,.48,1.37,.7],['slice',0,.72,1.07,1]],
    Coralith:['Reef Lancer','water',
      ['bubble',103,.44,.81,-1],['twig',332,.42,.74,-.71],['crack',644,.39,1.14,-.49],
      ['water',-991,.5,1.19,-.22],['dash',-435,.51,.88,.4],['strike',0,.6,.83,1],['crack',0,.52,.97,.7]],
    Reefrazor:['Sawtooth Surge','water',
      ['gear',50,.39,.87,-.98],['water',213,.46,.95,-.61],['chain',677,.38,1.21,-.49],
      ['gear',-902,.41,1.49,-.14],['slice',-572,.39,1.54,.32],['slice',-307,.42,1.64,.59],
      ['metal',0,.63,1.03,1],['water',0,.51,1.47,.78]],
    Aquavelle:['Foam Fortress','water',
      ['water',90,.45,.86,-.94],['bubble',277,.4,1.19,-.65],['guard',739,.47,1.13,-1],
      ['bubble',-940,.39,.84,-.14],['bubble',-591,.4,1.31,.31],['bubble',-319,.43,1.61,.67],
      ['water',0,.61,1.47,.94],['guard',0,.47,1.03,-.89]],
    Pearlora:['Moonpool Pulse','water',
      ['wave',88,.4,1.05,-.78],['bell',392,.39,1.35,-.87],['bubble',626,.36,.95,-.13],
      ['glitter',-910,.4,1.19,.53],['heal',-543,.48,.94,-1],['pulse',0,.63,.86,1],['water',0,.45,1.55,.66]],
    Tidalume:['Beacon of the Deep','water',
      ['pulse',47,.43,.65,-.91],['wave',279,.44,.84,-.66],['ping',876,.46,.72,-.48],
      ['light',-931,.43,1.08,-.2],['switch',-491,.45,1.41,.4],['water',0,.56,1.48,.72],['critical',0,.56,1.18,1]],
    Lavathan:['Ashen Resurrection','fire',
      ['ember',50,.42,.78,-.98],['undead',291,.45,.96,-.68],['wing',799,.46,.77,-1],
      ['heal',-969,.35,1.19,-.79],['fire',-637,.51,1.05,-.16],['wing',-372,.4,1.3,.37],
      ['burst',0,.69,1.53,1],['ember',0,.41,1.08,.6]],
    Krakenor:['Abyssal Undertow','water',
      ['toxic',39,.4,.81,-1],['wave',240,.49,.81,-.55],['chain',787,.36,.67,.75],
      ['suction',-856,.51,.82,.32],['water',-362,.5,.99,-.34],['bite',0,.62,.7,1],['pulse',0,.46,.84,.74]],
    Oaklord:['Ancient Sanctuary','earth',
      ['twig',117,.47,.65,-1],['rumble',264,.42,.87,-.62],['leaf',729,.48,.91,-.84],
      ['twig',-911,.38,1.21,.14],['heal',-721,.43,.89,-1],['earth',0,.63,1.37,1],['leaf',0,.44,1.13,.58]],
    Thundoraptor:['Stormfront Rush','electric',
      ['thunder',63,.45,.91,-.6],['strike',354,.38,.74,-1],['spark',611,.4,.91,-.78],
      ['strike',918,.43,.91,-.5],['electric',-846,.5,1.09,-.03],['dash',-391,.48,.93,.43],
      ['crack',0,.55,.84,1],['burst',0,.61,1.54,.72]],
    Rimebell:['Winter Requiem','frost',
      ['bell',83,.51,.77,-1],['frost',413,.41,1.01,-.58],['psychic',866,.42,1.17,-.23],
      ['bell',-818,.43,1.36,.4],['guard',-368,.38,1.09,-1],['frost',0,.58,1.61,.68],['pulse',0,.57,.87,1]],
    Frillure:['Closing Time','leaf',
      ['leaf',48,.45,1.19,-1],['toxic',263,.4,.83,-.59],['twig',813,.44,.92,.29],
      ['suction',-837,.44,1.17,.72],['leaf',-447,.47,1.46,.13],['snap',0,.68,.76,1],['bite',0,.48,.94,.76]],
    Wreckhelm:['Safe Harbour','undead',
      ['undead',52,.43,.85,-1],['wave',269,.47,1.15,-.3],['bell',697,.32,.92,-.71],
      ['metal',-950,.5,.76,.49],['heal',-651,.38,.91,-1],['chain',-59,.57,.99,.63],['slam',0,.67,1,1]],
    Hypnook:['Borrowed Second','shadow',
      ['clock',91,.5,.91,-1],['shadow',244,.41,1.1,-.75],['clock',620,.47,1.07,-.4],['psychic',733,.4,.89,.49],
      ['clock',-948,.44,1.29,.88],['suction',-711,.46,1.04,.07],['clock',0,.62,.67,.68],['shadow',0,.62,1.24,1]]
  };

  // Short sequences use [sample, seconds from contact, level, playback rate].
  const tactics={
    focus:[["suction",0,.32,1.48],["ping",.35,.43,.92]],
    brace:[["gear",0,.39,1.22],["guard",.17,.52,.83]],
    haste:[["wing",0,.37,1.42],["dash",.105,.39,1.34],["spark",.21,.32,1.27]],
    expose:[["chain",0,.32,1.36],["crack",.19,.45,1.33],["glitter",.2,.23,1.53]],
    slow:[["clock",0,.41,1.08],["clock",.21,.35,.82],["suction",.12,.31,.9],["clock",.55,.28,.67]]
  };
  const field={
    heat:[["rumble",0,.32,1.05],["fire",.08,.48,.82],["ember",.46,.29,1.29]],
    rain:[["rain",0,.5,.86],["bubble",.08,.29,1.18],["water",.38,.3,1.13]],
    snow:[["wind",0,.43,.72],["gust",.19,.38,.74],["whisper",.3,.26,1.04],["glitter",.49,.19,1.21]],
    sand:[["earth",0,.32,.98],["wind",.08,.53,.68],["twig",.43,.28,.74]],
    storm:[["spark",0,.35,1.25],["thunder",.125,.62,.92],["rain",.27,.29,.93]],
    growth:[["twig",0,.41,.79],["leaf",.1,.48,.77],["leaf",.31,.3,1.21],["glitter",.38,.25,1]],
    eclipse:[["suction",0,.37,.91],["shadow",.41,.43,.8],["whisper",.49,.28,.96]],
    dawn:[["charge",0,.27,1.48],["bell",.32,.31,1.03],["light",.39,.38,1.05]],
    shards:[["metal",0,.39,1.15],["glitter",.07,.37,1.36],["snap",.26,.35,1.13]],
    mist:[["toxic",0,.41,.91],["whisper",.08,.38,.93],["bubble",.32,.29,1.32]],
    gravity:[["psychic",0,.41,.89],["slam",.42,.45,.8]],
    mine:[["gear",0,.42,1.04],["ping",.27,.35,1.26],["ping",.42,.29,1.26]],
    clear:[["wind",0,.41,1.31],["glitter",.18,.39,.99]]
  };
  const conditions={
    burn:[["ember",0,.44,1.06],["spark",.16,.22,.83]],
    poison:[["bubble",0,.36,.81],["toxic",.19,.26,1.38]],
    paralysis:[["spark",0,.46,1.31],["spark",.17,.37,.8],["pulse",.29,.23,1.41]],
    freeze:[["crack",0,.47,1.18],["frost",.015,.36,1.29],["snap",.225,.28,.89]],
    rooted:[["twig",0,.38,.99],["leaf",.07,.32,.87],["snap",.33,.28,.84]],
    blindness:[["wing",0,.34,1.37],["shadow",.17,.39,1.38]],
    confusion:[["psychic",0,.31,1.34],["pulse",.13,.22,.92],["pulse",.3,.22,1.33]],
    sleep:[["whisper",0,.27,1.04],["bell",.07,.21,.91],["bell",.36,.17,.71]],
    bleeding:[["slice",0,.31,1.2],["bubble",.16,.28,1.21]],
    armour:[["chain",0,.37,1.39],["crack",.1,.44,.98]],
    disruption:[["lock",0,.34,1.41],["psychic",.12,.33,.84]],
    jam:[["ping",0,.34,.86],["spark",.09,.31,.78],["clock",.27,.32,.87]],
    drain:[["suction",0,.38,1.08],["pulse",.41,.3,1.26]]
  };
  // A quieter accent leaves room for the action that activated a passive.
  const passive={
    fang:["bite",1.41],shell:["guard",.89],tide:["wave",1.39],clear:["glitter",1.28],
    hunt:["dash",.93],fleet:["wing",1.24],charge:["spark",1.37],surge:["charge",1.64],
    steady:["slam",1.21],veil:["pulse",.91],blaze:["ember",.82],phoenix:["fire",1.38],
    pulse:["bell",.88],sturdy:["earth",1.23],cold:["frost",1.38],fortress:["metal",.88],chill:["gust",1.24]
  };
  // Family special abilities have their own lead and follow-through, including
  // support skills that don't damage anyone or change the active monster's HP.
  const specials={
    "Vault Seal":["lock","guard"],"Parting Shot":["swipe","toxic"],"First Light":["bell","strike"],
    "Pressure Roll":["water","slam"],"Plate Reset":["metal","guard"],
    "Icebound Heart":["frost","guard"],"Snap Turn":["wing","slice"],"Vanishing Act":["gust","suction"],
    "Kindled Chorus":["ember","heal"],"Breaker Roll":["wave","strike"],
    "Switchback":["slice","frost"],"Grave Dive":["wing","thunder"],"Shield Lock":["metal","guard"],
    "Healing Winds":["gust","heal"],"False Beacon":["light","suction"],
    "Inferno Burst":["ember","burst"],"Healing Wave":["wave","heal"],"Lightning Surge":["spark","thunder"],
    "Nature's Guard":["leaf","guard"],"Earth Siphon":["earth","suction"],"Frozen Fang":["bite","frost"],
    "Fortress Slam":["slam","metal"],"Cyclone Feint":["wind","slice"],"Solar Flare":["light","ember"],
    "Magnetic Break":["gear","crack"],"Toxic Sting":["snap","toxic"],"Starfall Shift":["psychic","glitter"],
    "Volcanic Guard":["fire","guard"],"Ash Lock":["ember","chain"],"Coral Rush":["wave","crack"],
    "Pearl Renewal":["bubble","light"],"Solar Cataclysm":["fire","thunder"],"Ocean Aegis":["water","guard"],
    "Ancient Renewal":["twig","heal"],"Storm Silence":["thunder","suction"],"Bell Ringer":["strike","bell"],
    "Psychic Bastion":["psychic","guard"],"Nectar Fang":["bubble","bite"],"Harbour Guard":["chain","guard"],
    "Spiral Stare":["clock","psychic"]
  };
  // Slot-based gestures stay recognisable when a species learns a variant.
  const attacks={
    jab:["swipe","strike",1.4],slam:["gust","slam",1.18],breaker:["suction","slam",1.55],
    spark:["ping","strike",1.23],wave:["pulse","pulse",1.08],cleave:["swipe","slice",.98],
    dash:["dash","strike",1.37],breach:["gear","crack",1.49],rush:["spark","pulse",1.18],
    burst:["charge","burst",1.84],crash:["rumble","slam",1.54]
  };
  const conditionKey=key=>key==="armour break"?"armour":key==="signal jam"?"jam":key==="life drain"?"drain":key;
  function layers({kind,side,type,move="",key="",monster,compact,delay=0,critical,strong,resisted},pitch=1){
    const hit=Math.max(0,Number(delay)||0)/1000;
    const pan=side==="enemy"?.13:side==="player"?-.13:0;
    const parts=[];
    const add=(name,time,gain,rate=1,position=pan)=>parts.push({name,time:Math.max(0,time),gain,rate,pan:position});
    const playPattern=pattern=>{
      for(const [name,offset,gain,rate] of pattern)add(name,hit+offset,gain,rate);
    };
    const score=Object.hasOwn(surges,monster)?surges[monster]:null;
    const pattern=Object.hasOwn(layeredElements,type)?layeredElements[type]:null;
    const elemental=elements.has(type)||!!pattern;
    function accent(contact,gain,rate){
      if(!pattern)return add(type,contact,gain,rate);
      for(const [name,offset,level,speed] of pattern)
        add(name,contact+offset,level*gain/.58,speed*rate);
    }
    if((kind==="special"||key==="special")&&Object.hasOwn(specials,move)){
      const [a,b]=specials[move];
      if(hit>=.2)add("dash",hit-.27,.29,1.17,-pan);
      add(a,hit,.55,1.06);add(b,hit+.105,.46,1.14);
      if(critical)add("critical",hit,.34);
      return parts;
    }
    switch(kind){
      case "tactic":playPattern(Object.hasOwn(tactics,key)?tactics[key]:tactics.focus);break;
      case "field":playPattern(Object.hasOwn(field,key)?field[key]:field.clear);break;
      case "status":{
        const id=conditionKey(key);
        if(Object.hasOwn(conditions,id))playPattern(conditions[id]);
        else add("pulse",hit,.28);
        break;
      }
      case "passive":{
        if(Object.hasOwn(passive,key)){
          const [name,rate]=passive[key];add(name,hit,.21,rate);
        }
        break;
      }
      case "hazard-trigger":{
        const trap={shards:"crack",mist:"toxic",gravity:"slam",mine:"burst"};
        add(Object.hasOwn(trap,key)?trap[key]:"snap",hit,.43,1.21);break;
      }
      case "hazard-clear":add("wing",hit,.24,1.31);break;
      case "up":add("ping",hit,.17,1.28);break;
      case "down":add("pulse",hit,.18,.81);break;
      case "release":add("gust",hit,.16,1.59);break;
      case "cleanse":add("glitter",hit,.29,1.25);break;
      case "drain":playPattern(conditions.drain);break;
      case "level":add("bell",hit,.29,1.09);add("glitter",hit+.09,.28);break;
      case "item":add("gear",hit,.33,1.2);add("charge",hit+.06,.42,1.71);break;
      case "intro":add("switch",0,.48,.86,0);add("lock",.15,.32,1.07,0);break;
      case "switch":add("switch",hit,.48,pitch);break;
      case "miss":add("miss",hit,.4,pitch);break;
      case "guard":
        if(move==="Fortify")add("earth",hit,.32,1.18);
        if(move==="Shield Capsule")add("gear",hit,.31,1.24);
        add("guard",hit,.63,pitch);break;
      case "heal":
        if(move==="Team Heal")add("glitter",hit+.11,.35,1.23);
        if(move==="Healing Potion")add("bubble",hit,.31,1.31);
        add("heal",hit,.49,pitch);break;
      case "hurt":{
        const id=conditionKey(key);
        if(Object.hasOwn(conditions,id))add(conditions[id][0][0],hit,.22,1.43);
        add("strike",hit,.31,.79);break;
      }
      case "ko":add("ko",hit,.48,.94);break;
      case "command":add("lock",hit,.37,1.05);break;
      case "reboot":add("lock",hit,.37,.78);add("heal",hit+.12,.31,1.28);break;
      case "disrupt":add("psychic",hit,.49,.76);break;
      case "amplify":add("charge",hit,.33,1.55);break;
      case "amplify-hit":add("spark",hit,.26,.94);break;
      case "boss":add("burst",hit,.5,.76,0);break;
      case "surge":{
        const contact=hit||2.05;
        const sequence=score||Object.values(surges).find(s=>s[0]===move);
        if(sequence){
          // Compact animations retain the opening gesture and the two finishing samples.
          const cues=compact?[sequence[2],...sequence.slice(-2)]:sequence.slice(2);
          cues.forEach(([name,ms,gain,rate,x],i)=>{
            const at=compact&&i===0?0:ms>0?ms/1000:contact+ms/1000;
            add(name,at,gain,rate,x*pan*1.85);
          });
        }else if(compact){
          add("dash",0,.36);add("burst",contact,.63,1.27);
          if(elemental)accent(contact,.38,1.24);
        }else{
          add("lock",.19,.34,.85,-pan);add("swipe",.66,.41,.96,-pan);
          add("strike",.96,.39);add("charge",contact-1.13,.42,1.06,0);
          add("burst",contact,.78,1.05);
          if(elemental)accent(contact,.48,1.12);
        }
        break;
      }
      case "special":case "move":case "hit":{
        if(key==="surge")break;
        const attack=Object.hasOwn(attacks,key)?attacks[key]:null;
        const gesture=physical(move),strength=resisted?.62:1;
        const body=move==="Signal Jam"?"spark":gesture!=="strike"?gesture:attack?.[1]||gesture;
        const lead=attack?.[0]||(["slice","bite"].includes(body)?"swipe":"dash");
        if(hit>=.2)add(lead,hit-.29,.34*strength,pitch*(attack?.[2]||1),-pan);
        if(/^snow puff$/i.test(move)){
          add("wing",hit-.13,.27*strength,1.54);
          add("glitter",hit+.014,.34*strength,1.35);
        }else if(elemental)accent(pattern?hit:hit-(type==="fire"?.13:.045),.58*strength,pitch);
        add(critical?"critical":strong?"slam":body,hit,(elemental?.47:.69)*strength,pitch*(resisted?1.12:strong?.95:1));
        if(key==="crash")add("crack",hit+.04,.37*strength,.82);
        if(key==="breaker")add("chain",hit+.03,.29*strength,1.31);
        if(move==="Signal Jam")add("lock",hit+.06,.34,.69);
        // Recall one material from the species' Surge on its everyday attacks.
        if(score&&key!=="jab"&&key!=="role"){
          const [name,,gain,rate]=score[key==="energy"?3:2];
          if(name!==type&&name!==body&&name!==lead)add(name,hit+.028,gain*.52*strength,rate*1.28);
        }
        break;
      }
    }
    return parts;
  }

  // One form-specific recording per fighter, requested on mount. Offsets and
  // lengths are in seconds. Both forms use the same cuts, so a hit always
  // lands at 340 ms (2050 ms for cinematic Surges). Shared preview tracks
  // for Sicklecap and Phantarc need only one download per species.
  // Species 063–072 also have five reaction cues appended to each move
  // bank. Their indices match the stills player, distinct from move keys.
  const performances={
    Spirlock:{split:true,slots:{
      physical:["Bolt Ram",0.143,1.088],energy:["Mind Tumbler",1.374,1.21],jab:["Quick Jab",2.727,0.746],
      slam:["Surge Slam",3.616,1.171],breaker:["Rift Breaker",4.93,0.958],spark:["Signal Tap",6.031,0.921],
      wave:["Energy Ripple",7.095,1.09],cleave:["Razor Arc",8.328,1.322],dash:["Flash Strike",9.793,0.718],
      breach:["Lockpick",10.654,0.979],rush:["Pulse Rush",11.776,0.932],special:["Vault Seal",12.851,1.518],
      burst:["Recall Pulse",14.512,1.414],crash:["Titan Crash",16.069,1.373],surge:["Memory Vault",17.585,3.61],
      guard:["Guard",21.338,1.076],role:["Fortify",22.557,1.213]
    },reactions:{
      0:["Idle",23.913,1.872],17:["Taking damage",25.928,0.754],18:["Healing",26.825,1.138],
      19:["Victory",28.106,2.037],20:["Defeat",30.286,1.708]
    }},
    Skirmusk:{split:true,slots:{
      physical:["Paw Clout",0.143,1.083],energy:["Musk Spray",1.369,1.26],jab:["Quick Jab",2.772,0.839],
      slam:["Surge Slam",3.754,1.087],breaker:["Rift Breaker",4.984,1.077],spark:["Signal Tap",6.204,0.975],
      wave:["Energy Ripple",7.322,1.011],cleave:["Razor Arc",8.476,1.276],dash:["Switchpaw",9.895,0.919],
      breach:["Guard Split",10.957,1.06],rush:["Heel Hook",12.16,1.109],special:["Parting Shot",13.412,1.371],
      burst:["Resonance Burst",14.926,1.534],crash:["Titan Crash",16.603,1.399],surge:["Last Warning",18.145,3.722],
      guard:["Guard",22.01,1.127],role:["Signal Jam",23.28,1.196]
    },reactions:{
      0:["Idle",24.619,1.833],17:["Taking damage",26.595,0.762],18:["Healing",27.5,1.154],
      19:["Victory",28.797,1.936],20:["Defeat",30.876,1.708]
    }},
    Aureign:{split:true,slots:{
      physical:["Crown Strike",0.143,1.136],energy:["Sunstream",1.422,1.24],jab:["Quick Jab",2.805,0.709],
      slam:["Surge Slam",3.657,1.132],breaker:["Rift Breaker",4.932,1.005],spark:["Signal Tap",6.08,1.058],
      wave:["Energy Ripple",7.281,1.045],cleave:["Razor Arc",8.469,1.274],dash:["Dawn Dash",9.886,0.891],
      breach:["Guard Split",10.92,1.103],rush:["Sky Relay",12.166,1.23],special:["First Light",13.539,1.329],
      burst:["Resonance Burst",15.011,1.345],crash:["Titan Crash",16.499,1.431],surge:["Sovereign Gale",18.073,3.802],
      guard:["Guard",22.018,1.223],role:["Team Heal",23.384,1.382]
    },reactions:{
      0:["Idle",24.909,1.701],17:["Taking damage",26.753,0.773],18:["Healing",27.669,1.21],
      19:["Victory",29.022,1.995],20:["Defeat",31.16,1.641]
    }},
    Orcaldera:{split:true,slots:{
      physical:["Furnace Fang",0.143,1.325],energy:["Scalding Jet",1.611,1.288],jab:["Quick Jab",3.042,0.739],
      slam:["Surge Slam",3.924,1.012],breaker:["Rift Breaker",5.079,1.054],spark:["Signal Tap",6.276,0.926],
      wave:["Energy Ripple",7.345,1.045],cleave:["Razor Arc",8.533,1.028],dash:["Flash Strike",9.704,0.786],
      breach:["Faultline Bite",10.633,1.066],rush:["Pulse Rush",11.842,0.933],special:["Pressure Roll",12.918,1.191],
      burst:["Resonance Burst",14.252,1.328],crash:["Trenchfall",15.723,1.351],surge:["Caldera Breach",17.217,3.687],
      guard:["Guard",21.047,1.076],role:["Power Strike",22.266,1.017]
    },reactions:{
      0:["Idle",23.426,1.925],17:["Taking damage",25.494,0.807],18:["Healing",26.444,1.159],
      19:["Victory",27.746,2.03],20:["Defeat",29.919,1.832]
    }},
    Pangavolt:{split:true,slots:{
      physical:["Quarry Claw",0.143,1.256],energy:["Arc Lash",1.542,1.094],jab:["Quick Jab",2.779,0.707],
      slam:["Surge Slam",3.629,0.936],breaker:["Rift Breaker",4.708,1.124],spark:["Dynamo Tap",5.975,0.994],
      wave:["Energy Ripple",7.112,1.06],cleave:["Razor Arc",8.315,1.021],dash:["Flash Strike",9.479,0.866],
      breach:["Guard Split",10.488,0.947],rush:["Relay Guard",11.578,1.279],special:["Plate Reset",13.0,1.444],
      burst:["Resonance Burst",14.587,1.222],crash:["Titan Crash",15.952,1.439],surge:["Closed Circuit",17.534,3.486],
      guard:["Guard",21.163,1.147],role:["Fortify",22.453,1.347]
    },reactions:{
      0:["Idle",23.943,1.699],17:["Taking damage",25.785,0.65],18:["Healing",26.578,1.093],
      19:["Victory",27.814,2.037],20:["Defeat",29.994,1.807]
    }},
    Tundrum:{split:true,slots:{
      physical:["Rime Knuckle",0.15,0.92],energy:["War Drum",1.22,1.02],jab:["Quick Jab",2.39,0.71],
      slam:["Surge Slam",3.25,1.04],breaker:["Rift Breaker",4.44,0.78],spark:["Signal Tap",5.37,0.82],
      wave:["Energy Ripple",6.34,0.76],cleave:["One-Two Break",7.25,1.15],dash:["Flash Strike",8.55,0.77],
      breach:["Guard Split",9.47,0.86],rush:["Pulse Rush",10.48,0.93],special:["Icebound Heart",11.56,1.42],
      burst:["Glacier Roll",13.13,1.66],crash:["Titan Crash",14.94,1.28],surge:["Avalanche Encore",16.37,3.66],
      guard:["Guard",20.18,1.0],role:["Fortify",21.33,1.15]
    },reactions:{
      0:["Idle",22.63,1.77],17:["Taking damage",24.55,0.64],18:["Healing",25.34,1.05],
      19:["Victory",26.54,1.75],20:["Defeat",28.44,1.49]
    }},
    Maplance:{split:true,slots:{
      physical:["Needle Pass",0.15,1.07],energy:["Maple Volley",1.37,1.12],jab:["Quick Jab",2.64,0.7],
      slam:["Surge Slam",3.49,1.05],breaker:["Rift Breaker",4.69,1.04],spark:["Signal Tap",5.88,0.9],
      wave:["Energy Ripple",6.93,0.93],cleave:["Crosswind Cut",8.01,1.25],dash:["Slipstream",9.41,1.1],
      breach:["Guard Split",10.66,0.8],rush:["Pulse Rush",11.61,0.98],special:["Snap Turn",12.74,1.1],
      burst:["Resonance Burst",13.99,1.28],crash:["Titan Crash",15.42,1.38],surge:["Falling Crown",16.95,3.66],
      guard:["Guard",20.76,1.21],role:["Power Strike",22.12,0.93]
    },reactions:{
      0:["Idle",23.2,2.1],17:["Taking damage",25.45,0.7],18:["Healing",26.3,1.05],
      19:["Victory",27.5,1.84],20:["Defeat",29.49,1.56]
    }},
    Galemur:{split:true,slots:{
      physical:["Gale Heel",0.15,1.11],energy:["Echo Palm",1.41,1.17],jab:["Quick Jab",2.73,0.7],
      slam:["Surge Slam",3.58,1.07],breaker:["Rift Breaker",4.8,1.03],spark:["Signal Tap",5.98,0.86],
      wave:["Energy Ripple",6.99,0.95],cleave:["Razor Arc",8.09,1.3],dash:["False Step",9.54,0.97],
      breach:["Ringtail Sweep",10.66,1.01],rush:["Pulse Rush",11.82,0.97],special:["Vanishing Act",12.94,1.28],
      burst:["Resonance Burst",14.37,1.35],crash:["Titan Crash",15.87,1.38],surge:["Cyclone Heist",17.4,3.68],
      guard:["Guard",21.23,1.06],role:["Signal Jam",22.44,1.1]
    },reactions:{
      0:["Idle",23.69,2.04],17:["Taking damage",25.88,0.68],18:["Healing",26.71,1.22],
      19:["Victory",28.08,2.02],20:["Defeat",30.25,1.72]
    }},
    Solotl:{split:true,slots:{
      physical:["Cinder Tap",0.15,1.02],energy:["Halo Flare",1.32,1.07],jab:["Quick Jab",2.54,0.67],
      slam:["Surge Slam",3.36,1.03],breaker:["Rift Breaker",4.54,0.96],spark:["Signal Tap",5.65,0.96],
      wave:["Warm Current",6.76,1.08],cleave:["Razor Arc",7.99,1.22],dash:["Flash Strike",9.36,0.93],
      breach:["Guard Split",10.44,1.03],rush:["Beacon Rush",11.62,1.3],special:["Kindled Chorus",13.07,1.64],
      burst:["Resonance Burst",14.86,1.18],crash:["Titan Crash",16.19,1.35],surge:["Solar Sanctuary",17.69,3.76],
      guard:["Guard",21.6,1.1],role:["Team Heal",22.85,1.43]
    },reactions:{
      0:["Idle",24.43,2.06],17:["Taking damage",26.64,0.79],18:["Healing",27.58,1.25],
      19:["Victory",28.98,2.04],20:["Defeat",31.17,1.56]
    }},
    Brontide:{split:true,slots:{
      physical:["Wake Slice",0.15,1.28],energy:["Volt Whistle",1.58,1.11],jab:["Quick Jab",2.84,0.65],
      slam:["Surge Slam",3.64,1.2],breaker:["Rift Breaker",4.99,1.11],spark:["Signal Tap",6.25,0.86],
      wave:["Energy Ripple",7.26,0.97],cleave:["Razor Arc",8.38,1.26],dash:["Flash Strike",9.79,0.95],
      breach:["Guard Split",10.89,1.1],rush:["Crest Dash",12.14,1.0],special:["Breaker Roll",13.29,1.34],
      burst:["Storm Siphon",14.78,1.53],crash:["Titan Crash",16.46,1.46],surge:["Riptide Blitz",18.07,3.66],
      guard:["Guard",21.88,1.18],role:["Power Strike",23.21,1.19]
    },reactions:{
      0:["Idle",24.55,1.96],17:["Taking damage",26.66,0.76],18:["Healing",27.57,1.1],
      19:["Victory",28.82,2.04],20:["Defeat",31.01,1.61]
    }},
    Sicklecap:{split:false,slots:{
      physical:["Frost Carve",0.15,1.33],energy:["Spore Burst",1.63,0.93],jab:["Quick Jab",2.71,0.97],
      slam:["Surge Slam",3.83,0.97],breaker:["Rift Breaker",4.95,0.72],spark:["Signal Tap",5.82,0.97],
      wave:["Energy Ripple",6.94,0.92],cleave:["Crosscut",8.01,1.17],dash:["Flash Strike",9.33,0.97],
      breach:["Guard Split",10.45,0.97],rush:["Pulse Rush",11.57,0.94],special:["Switchback",12.66,1.5],
      burst:["Venom Hook",14.31,1.12],crash:["Titan Crash",15.58,1.45],surge:["Whiteout Waltz",17.18,3.16],
      guard:["Guard",20.49,1.07],role:["Power Strike",21.71,0.97]
    }},
    Phantarc:{split:false,slots:{
      physical:["Wraith Lash",0.15,1.11],energy:["Heartbolt",1.41,1.11],jab:["Quick Jab",2.67,0.85],
      slam:["Surge Slam",3.67,1.09],breaker:["Rift Breaker",4.91,0.99],spark:["Signal Tap",6.05,0.87],
      wave:["Energy Ripple",7.07,0.84],cleave:["Shroud Scythe",8.06,1.12],dash:["Flash Strike",9.33,0.89],
      breach:["Guard Split",10.37,1.12],rush:["Pulse Rush",11.64,1.08],special:["Grave Dive",12.87,1.61],
      burst:["Chain Lightning",14.63,1.46],crash:["Titan Crash",16.24,1.17],surge:["Deadstorm",17.56,3.53],
      guard:["Guard",21.24,1.11],role:["Power Strike",22.5,1.09]
    }},
    Spartant:{split:true,slots:{
      physical:["Shield Bash",0.15,1.12],energy:["Chitin Pulse",1.42,0.97],jab:["Quick Jab",2.54,0.79],
      slam:["Surge Slam",3.48,1.18],breaker:["Rift Breaker",4.81,1.07],spark:["Signal Tap",6.03,1.02],
      wave:["Energy Ripple",7.2,0.79],cleave:["Twin Shear",8.14,1.29],dash:["Flash Strike",9.58,1.09],
      breach:["Guard Split",10.82,1.06],rush:["Pulse Rush",12.03,1.17],special:["Shield Lock",13.35,1.26],
      burst:["Breach Call",14.76,1.03],crash:["Titan Crash",15.94,1.4],surge:["Phalanx Rush",17.49,3.56],
      guard:["Guard",21.2,1.38],role:["Fortify",22.73,1.53]
    }},
    Ginkata:{split:true,slots:{
      physical:["Fan Slash",0.15,1.1],energy:["Razor Leaves",1.4,1.01],jab:["Quick Jab",2.56,0.75],
      slam:["Surge Slam",3.46,1.03],breaker:["Rift Breaker",4.64,1.09],spark:["Signal Tap",5.88,0.91],
      wave:["Energy Ripple",6.94,0.81],cleave:["Whirl Kick",7.9,1.2],dash:["Flash Strike",9.25,0.99],
      breach:["Guard Split",10.39,1.01],rush:["Pulse Rush",11.55,1.06],special:["Healing Winds",12.76,1.55],
      burst:["Fan Flurry",14.46,1.67],crash:["Titan Crash",16.28,1.28],surge:["Autumn Tempest",17.71,3.64],
      guard:["Guard",21.5,1.34],role:["Team Heal",22.99,1.26]
    }},
    Wickid:{split:true,slots:{
      physical:["Hook Slash",0.15,1.34],energy:["Lantern Flash",1.64,1.24],jab:["Quick Jab",3.03,0.78],
      slam:["Surge Slam",3.96,1.1],breaker:["Rift Breaker",5.21,0.84],spark:["Signal Tap",6.2,0.84],
      wave:["Energy Ripple",7.19,0.95],cleave:["Wing Rattle",8.29,1.17],dash:["Flash Strike",9.61,0.89],
      breach:["Guard Split",10.65,1.0],rush:["Pulse Rush",11.8,1.13],special:["False Beacon",13.08,1.51],
      burst:["Shadow Snare",14.74,1.69],crash:["Titan Crash",16.58,1.44],surge:["Lights Out",18.17,3.76],
      guard:["Guard",22.08,1.29],role:["Signal Jam",23.52,1.32]
    }}
  };
  function performancePath(monster,radiant){
    if(!Object.hasOwn(performances,monster))return;
    const suffix=radiant&&performances[monster].split?"-radiant":"";
    return "assets/sfx/"+monster.toLowerCase()+"-moves"+suffix+"-v1.mp3";
  }
  function recordedMove({monster,kind,key,move,compact,delay}){
    if(!Object.hasOwn(performances,monster)||compact||!delay)return;
    const {slots}=performances[monster];
    if(kind==="surge")return delay===2050?slots.surge:undefined;
    if(!["hit","move","special","guard","heal"].includes(kind)||key==="surge")return;
    // Confirmed moves use their titles locally and stable slot keys online.
    // Avoid turning a blocked or missed move into a strike.
    if(kind==="guard"||kind==="heal"){
      if(move===slots.special[0])return slots.special;
      if(move===slots.role[0])return slots.role;
      if(kind==="guard"&&move==="Guard")return slots.guard;
      return;
    }
    if(kind==="special")return slots.special;
    const named=Object.values(slots).find(a=>a[0]===move);
    if(named===slots.surge)return;
    return named||(Object.hasOwn(slots,key)?slots[key]:undefined);
  }

  function createPlayer(win){
    let bank=null,loading=null,retryAt=0,index=0;
    const active=new Set(),recent=new Map();
    function mixer(){
      const sound=win.ScanbornSound;
      if(!sound||win.document.hidden||!(sound.status().volume>0))return;
      const ctx=sound.context(),output=ctx&&sound.output(ctx);
      if(ctx&&ctx.state!=="closed"&&output)return {ctx,output};
    }
    // Retain at most three decoded tracks for the two active fighters and a
    // recent switch. Loading never holds a turn or replays a missed cue.
    const voicesByPath=new Map();
    function prepareVoice(monster,radiant){
      const file=performancePath(monster,radiant);
      if(!file||!win.fetch)return;
      const bus=mixer();
      if(!bus)return;
      const cached=voicesByPath.get(file);
      if(cached){
        voicesByPath.delete(file);voicesByPath.set(file,cached);
        if(cached.buffer||cached.pending||Date.now()<cached.retry)return cached.pending;
      }
      if(voicesByPath.size>=3&&!cached)voicesByPath.delete(voicesByPath.keys().next().value);
      const entry={};
      voicesByPath.set(file,entry);
      entry.pending=(async()=>{
        try{
          const response=await win.fetch(file);
          if(!response.ok)throw Error("Move recording unavailable");
          const buffer=await bus.ctx.decodeAudioData(await response.arrayBuffer());
          const {slots,reactions}=performances[monster];
          const segments=[...Object.values(slots),...Object.values(reactions||{})];
          if(!segments.every(([,start,length])=>start+length<=buffer.duration))
            throw Error("Incomplete move recording");
          entry.buffer=buffer;
        }catch{entry.retry=Date.now()+5000;}
      })().finally(()=>{entry.pending=null;});
      return entry.pending;
    }
    function prepare(){
      if(bank||loading||Date.now()<retryAt)return loading;
      const bus=mixer();
      if(!bus||!win.fetch)return;
      // One download, no late playback. A miss during loading uses the original fallback.
      loading=(async()=>{
        try{
          const response=await win.fetch("assets/sfx/battle-v2.mp3");
          if(!response.ok)throw Error("Battle sounds unavailable");
          const decoded=await bus.ctx.decodeAudioData(await response.arrayBuffer());
          if(decoded.duration<Math.max(...Object.values(clips).map(([start,duration])=>start+duration)))throw Error("Incomplete battle sounds");
          bank=decoded;
        }catch{retryAt=Date.now()+5000;}
      })().finally(()=>{loading=null;});
      return loading;
    }
    function stop(){
      for(const voice of [...active])voice.stop();
      recent.clear();
    }
    // Trigger only when the first pose actually renders. Reaction sound
    // is optional and never queues behind a slow load or repeats each loop.
    const reactionGains={0:.11,17:.31,18:.38,19:.56,20:.41};
    function reaction(monster,radiant,index,side){
      if(!Object.hasOwn(performances,monster)||!Object.hasOwn(reactionGains,index))return;
      const motion=performances[monster].reactions?.[index];
      if(!motion)return;
      return play({kind:"reaction",monster,radiant,key:String(index),side},motion);
    }
    function play(event,reactionClip){
      const voices=[];
      const group={stop(){for(const voice of voices)voice.stop();}};
      try{
        const bus=mixer();
        if(!bus||bus.ctx.state!=="running")return null;
        if(!bank){prepare();return null;}
        const {ctx,output}=bus,now=ctx.currentTime;
        const key=event.kind+"/"+event.side+"/"+(event.key||"");
        // A redraw can repeat a transition in the same frame. Distinct actions still layer.
        if(now-(recent.get(key)??-1)<.06)return group;
        const motion=reactionClip||recordedMove(event);
        const file=motion&&performancePath(event.monster,event.radiant);
        const take=file&&voicesByPath.get(file)?.buffer;
        let parts;
        if(take){
          group.recording=true;
          const pan=event.side==="enemy"?.13:event.side==="player"?-.13:0;
          const gain=reactionClip?reactionGains[event.key]:event.resisted?.48:event.strong?.89:.78;
          parts=[{time:0,rate:1,pan,gain,segment:motion.slice(1),buffer:take}];
          if(event.critical)parts.push({name:"critical",time:event.delay/1000,rate:1,pan,gain:.33});
        }else{
          if(reactionClip)return null;
          if(file)prepareVoice(event.monster,event.radiant);
          parts=layers(event,[1,.965,1.032,.982,1.018][index%5]);
        }
        if(!parts.length)return null;
        // Reclaim the oldest tail first. A busy frame must never swallow a new attack.
        while(active.size+parts.length>16)active.values().next().value.stop();
        recent.set(key,now);index++;
        for(const part of parts){
          const [offset,length]=part.segment||clips[part.name],at=now+part.time;
          const source=ctx.createBufferSource(),gain=ctx.createGain();
          const panner=part.pan&&ctx.createStereoPanner?ctx.createStereoPanner():null;
          source.buffer=part.buffer||bank;source.playbackRate.value=part.rate;
          gain.gain.value=part.gain;
          const release=()=>{
            active.delete(voice);
            source.disconnect();gain.disconnect();panner?.disconnect();
          };
          const voice={stop(){
            if(!active.delete(voice))return;
            try{
              const t=ctx.currentTime;
              if(t>=at&&ctx.state==="running"){
                gain.gain.setTargetAtTime(0,t,.003);source.stop(t+.018);
              }else source.stop();
            }catch{release();}
          }};
          voices.push(voice);active.add(voice);
          source.onended=release;
          source.connect(gain);
          if(panner){panner.pan.value=part.pan;gain.connect(panner);panner.connect(output);}
          else gain.connect(output);
          source.start(at,offset,length);
        }
        if(event.kind==="surge")win.ScanbornMusic?.duck?.(take?motion[2]:Math.max(...parts.map(p=>p.time))+.38);
        return group;
      }catch{group.stop();return null;}
    }
    return {prepare,prepareVoice,play,reaction,stop};
  }
  if(root)root.ScanbornBattleAudio=createPlayer(root);
  if(typeof module==="object"&&module.exports)module.exports={createPlayer,layers,clips,surges,tactics,field,conditions,passive,specials,performances,performancePath,recordedMove};
})(typeof window!=="undefined"?window:null);
