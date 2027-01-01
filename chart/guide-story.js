'use strict';

// One shared script for Classic and 3D. These moments belong to the existing
// story milestones. Seeing, skipping or replaying one never changes a save.
const lyraStory = [
 {chapter:1, place:'Genesis City', title:'An encore',
  text:'Tap, tap, tap! The relay across the bay flashes back. Tideclaw bows so low its gold scarf slips over its eyes. It peeks out to see if you clapped.'},
 {chapter:2, place:'Brinebell Cove', title:'The pearl shell',
  text:'Tideclaw drums on the shell before you can lift it to your ear. The hum stops. Sheepishly, it offers the shell to {partner}.'},
 {chapter:3, place:'Moonwake Reef', title:'A raised paw', guest:'duel:sovereign',
  text:'Lyra’s Tideclaw races ahead. One look at the swell and it scurries back to {partner}. This time it raises a paw to ask.'},
 {chapter:4, place:'Emberfall', title:'A scorched thread',
  text:'Your little guide springs across a crack. A spark singes the gold fringe. By the time you catch up, the blackened thread is tucked out of sight.'},
 {chapter:5, place:'Verdant Hollow', title:'A beat under the roots',
  text:'A paw hovers over a root. Instead of tapping, your guide copies {partner} and listens. In the pause, something small taps twice.'},
 {chapter:6, place:'Stormspire', title:'In the dark', guest:'duel:raptor',
  text:'The lights die. Something tugs your sleeve. Your guide has tied the end of the gold scarf around your wrist so you can find each other.'},
 {chapter:7, place:'Frostlock Pass', title:'The missing tap',
  text:'Tideclaw answers the ice. Two taps. Its paw shakes too hard for a third. You feel {partner} lean in. Together you finish the call.'},
 {chapter:8, place:'Skyreach', title:'A place beside Sora',
  text:'Sora falls silent. The little show-off in the gold scarf puts its tricks away. It sits beside her, one paw resting on her boot, until she is ready.'},
 {chapter:9, place:'Ironveil', title:'A family signal', guest:'duel:archon',
  text:'Two short knocks, one long. Tideclaw raises a claw, then nudges Sora forward. This answer belongs to her.'},
 {chapter:10, place:'Glassfen', title:'Two heartbeats',
  text:'A tiny face in the glass reeds mouths a silent cry. Tideclaw turns away. When {partner} comes close, it finds the courage to look again.'},
 {chapter:11, place:'Duskport', title:'Count the windows',
  text:'Tideclaw counts the ferry windows with one claw. At the last dark window, it presses its nose to the lens. Who is it looking for?'},
 {chapter:12, place:'Starfall Isles', title:'The loose end',
  text:'Tideclaw shows Lyra the burnt thread it hid in Emberfall. “Oh, love. I can mend that. Just come home.” A paw covers her face on the glass.'},
 {chapter:13, place:'The Undersea', title:'A sound it knows', guest:'deep',
  text:'The first knock comes from underneath the floor. Tideclaw grabs your sleeve. Then it feels {partner} beside it, lets go and offers its paw.'},
 {chapter:14, place:'Emberdeep', title:'Small enough to fit',
  text:'Tideclaw holds its paw over the tiny dents. The old show-off has forgotten how to bow. It slips one claw into your palm and holds on.'},
 {chapter:15, place:'The Wellspring', title:'Wait for the little one',
  text:'Tideclaw raises its paw. The hatchling flinches. Your guide rests its claw against the glass and waits. A tiny claw reaches up to meet it.'},
 {chapter:16, place:'The Sky Vault', title:'Your turn', guest:'finale',
  text:'Lyra’s Tideclaw waits for {partner} to give the signal. Then its paw settles on your hand. Together you tap once. The fourth knock.'}
];

// Use the current travelling partner, or the first healthy fighter as the
// battle opens. A player's own Tideclaw keeps its distinct “your” label.
function lyraMoment(chapter){
 const beat=lyraStory[chapter-1];
 const text=beat.text.replace('{partner}',()=>playerPartner(chapter===3||chapter===13));
 return {guide:chapter,text}
}
let scarfPortrait;
function lyraPortrait(){
 if(!scarfPortrait){
  scarfPortrait=new Image();
  scarfPortrait.src='../assets/lyra/portrait.webp';
 }
 return scarfPortrait
}
