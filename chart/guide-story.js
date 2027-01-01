'use strict';

// Shared by Classic and 3D. The scanner's two taps are personal to Tide.
// The ferry still has its own three-knock distress call and fourth reply.
const lyraStory = [
 {chapter:1, place:'Genesis City', title:'Two taps',
  text:'Tap. Tap. Tide touches your scanner. A relay flashes across the bay. He studies your hand, then slips behind you the moment Lyra looks his way.'},
 {chapter:2, place:'Brinebell Cove', title:'The missing lunch',
  text:'Sol opens an empty lunch tin. Tide whistles innocently. A whole bread roll falls out of his scarf. He offers half to {partner}.'},
 {chapter:3, place:'Moonwake Reef', title:'A raised paw', guest:'duel:sovereign',
  text:'A wave breaks over the steps. Tide plants himself between you and the spray. His knees are shaking. He looks at {partner} and raises a paw.'},
 {chapter:4, place:'Emberfall', title:'A scorched thread',
  text:'A spark catches the gold fringe. Tide pats it out, tries to rub the black away, then tucks the burnt thread under the knot.'},
 {chapter:5, place:'Verdant Hollow', title:'A beat under the roots',
  text:'Tide lifts a paw to drum on a root. He sees {partner} listening and presses his ear to the bark too. Something tiny taps back.'},
 {chapter:6, place:'Stormspire', title:'In the dark', guest:'duel:raptor',
  text:'The last lamp goes out. Something tugs your sleeve. Tide has tied the end of his scarf around your wrist. One tug from you. One tug back.'},
 {chapter:7, place:'Frostlock Pass', title:'Wait for me',
  text:'Your tracks vanish in the snow. Tide scrambles after you, calling until you turn. He keeps checking behind him, too, until {partner} catches up.'},
 {chapter:8, place:'Skyreach', title:'A place beside Sora',
  text:'Tide balances a shell on his nose. Then he sees Sora’s face. He puts it away and sits beside her, one paw on her boot, for as long as she needs.'},
 {chapter:9, place:'Ironveil', title:'A family signal', guest:'duel:archon',
  text:'The platform shakes. Tide catches Sora’s sleeve before she slips. Two short knocks, one long. He nudges her hand to the rail to answer.'},
 {chapter:10, place:'Glassfen', title:'On the other side',
  text:'A tiny paw beats against the glass. Weeds close round it like a net. Tide tugs at his scarf. A nudge from {partner} breaks the reflection.'},
 {chapter:11, place:'Duskport', title:'One dark window',
  text:'Tide counts the ferry windows. In the last one, the harbour lights make the shape of Lyra’s lab. He taps twice. This time no one answers.'},
 {chapter:12, place:'Starfall Isles', title:'The loose end',
  text:'Tide holds the burnt thread up to the screen. “Oh, love. I can mend that. Just come home.” He rests his cheek against Lyra’s hand on the glass.'},
 {chapter:13, place:'The Undersea', title:'A way through', guest:'deep',
  text:'A shadow like a fishing net slides over the floor. Tide freezes. He watches {partner} step through it, takes a breath and offers you his paw.'},
 {chapter:14, place:'Emberdeep', title:'Through the steam',
  text:'Steam swallows Tide. You call. Nothing. You tap your scanner twice. Two taps answer from the far side of the bell. A wet nose finds your hand.'},
 {chapter:15, place:'The Wellspring', title:'Wait for the little one',
  text:'The hatchling flinches. Tide cups his paws around the glass to shield him from the glare. He waits. A tiny claw reaches up to meet his.'},
 {chapter:16, place:'The Sky Vault', title:'Your turn', guest:'finale',
  text:'Tide waits for {partner} to give the signal. Then he lays his paw on your hand. Together you tap once. The fourth knock.',
  helped:'Tide raises a paw. You know that signal from battle. He waits for {partner}, then rests his paw on your hand. Together you sound the fourth knock.'}
];

// Only a line of dialogue changes. A quiet journey, including older saves
// without call history, reaches the same ending and has the same rewards.
function lyraMoment(chapter){
 const beat=lyraStory[chapter-1];
 const line=beat.helped&&progress.tide?.calls?.length?beat.helped:beat.text;
 const text=line.replace('{partner}',()=>playerPartner(chapter===3||chapter===13));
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
