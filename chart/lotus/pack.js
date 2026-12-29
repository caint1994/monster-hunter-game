'use strict';
// A glass lotus opening over the marsh. Each petal catches the chosen beacon.
const lotusMedal='<svg aria-hidden="true" class="prize" viewBox="0 0 76 76">'+
 '<path d="M18 41 8 73l14-6 6 8 10-26 10 26 6-8 14 6-10-32Z" fill="#f8af39" stroke="#422045" stroke-width="2"/>'+
 '<path d="m22 44-8 22 9-4 4 5 8-21m19-2 8 22-9-4-4 5-8-21" fill="#218886"/>'+
 '<circle cx="38" cy="33" r="30" fill="#ce7325" stroke="#52324c" stroke-width="2"/>'+
 '<circle cx="38" cy="32" r="27" fill="#ffca48" stroke="#fffac0" stroke-width="2"/>'+
 '<circle cx="38" cy="32" r="22.5" fill="#123248" stroke="#854028" stroke-width="2"/>'+
 '<path d="M15 41q23 6 46 0l-12 7H27Z" fill="#87fcd8"/>'+
 [-62,62,-31,31,0].map((a,i)=>'<path transform="rotate('+a+' 38 42)" d="M38 42Q26 33 38 '+(i===4?12:19)+'Q50 33 38 42Z" fill="'+['#ef8f37','#ef8f37','#ffcf46','#ffcf46','#fff89a'][i]+'" stroke="#734023" stroke-width="1.4"/>').join('')+
 '<path fill="'+(lotusBlue?'#42dfff':'#ffac22')+'" d="M38 22l4 10-4 7-4-7Z"/>'+
 '<path d="m16 7 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffffdc"/></svg>';
Object.assign(glyphs,{
 leaf:'<path d="M20 15C21 6 18 4 20 2 4 4 1 9 5 17c4 5 13 4 15-2ZM3 22 15 9m-5 5v-4m2 2h4"/>',
 sluice:'<path d="M3 3v14M21 3v14M12 2v5M8 2h8M3 7h18M3 11h18M3 15h18M2 20q3-3 5 0t5 0 5 0 5 0"/>',
 firefly:'<path d="M9 10C7 3 1 6 3 12q3 3 6-2m6 0c2-7 8-4 6 2q-3 3-6-2M10 7 8 3m6 4 2-4M12 10q-8 5 0 12 8-7 0-12ZM9 16h6"/><circle cx="12" cy="8" r="2"/>',
 lotus:'<path d="M12 19C7 14 6 9 12 3c6 6 5 11 0 16Zm-4-9L2 7q0 12 10 12M16 10l6-3q0 12-10 12M4 22h16"/>',
 current:'<path d="M3 8h12q6 0 4-4-2-3-5 0M2 12h17q4 0 2 4M5 16h6q5 0 3 4-2 3-5 0"/>'
});
const puzzlePack={
 session:'lotusSession',region:'Lantern Marsh & Glassfen',chapter:'The Borrowed Lights',
 award:'Gold Lotus Mastery',medal:lotusMedal,
 standard:[...marshGames,...glassGames],expert:[...expertMarshGames,...expertGlassGames],
 inputs:[...marshInputs,...glassInputs],
 area:i=>i<3?'Lantern Marsh':i===3?'Glassfen':i<6?'Sunken Ruins':'Glass Sanctum',
 episodes:[
  ['Lily Run','Mossback','Mossback','A frog circles the same lily for the third time. Mossback dips a branch into the water. Tiny tails flick beneath it.',
   'The little frog waits for the last tadpole, then leads you to a rusty sluice.','leaf'],
  ['Old Sluice','Tideclaw','Tideclaw','Tideclaw scratches the mud off a post. Two white rings mark the old waterline. A rope tugs at the bridge.',
   'The skiff floats free. Something is beating its wings behind the shutters.','sluice'],
  ['Firefly Nursery','Luminala','Luminala','One jar flashes. Two others answer. Luminala folds its wings to let the oldest brood lead the way.',
   'A ribbon of fireflies weaves between the reeds. A second ribbon glimmers under the water.','firefly'],
  ['Glass Bud','terra','Terra','“That tapping kept me up all night. Come close. You can feel it through the stem.”',
   'The last petal opens. A green vein runs from its tip all the way down to the roots.','lotus'],
  ['Sunken Mosaic','terra','Terra','“See the grooves in the stone? A child drew something here. Help me put it back together.”',
   'Mud slides off the tiles. A great claw holds a single glass seed.','tiles'],
  ['Undertow','Tidalume','Tidalume','Tidalume follows a spark into the ruins. A sudden current sweeps it past the lily.',
   'The spark lands. Two knocks echo out of the temple, one much louder than the other.','current'],
  ['Prism Grotto','Scorpionyx','Scorpionyx',lotusBlue?
   'The blue light you chose in the marsh flickers across the western wall. Something moves behind the glass.':
   'The fireflies gather at the eastern wall. Their golden light catches the tip of a claw.',
   lotusBlue?'The western wall clears. Behind it a claw trembles around a seed.':'The eastern wall lights up. A seed is caught in the crook of a claw.','prism']
 ]
};
