'use strict';

// All collections share the full-screen dialog and the chart's input lock. Only
// the story board may write a checkpoint or continue its own quest.
function puzzleCollection(section,name,version,firstSeed=0,folder=section){
 const hasTargets=firstSeed>0;
 const modes=['forest','voltage','ghost','wings','forge','lotus','beacon','starlight','pearl','chime','petal','dawn'].includes(section)?['standard','expert']:null;
 function earn(record,n,mode,perfect){
  const result=record[mode];
  let changed=false;
  if(!result.won.includes(n)){result.won.push(n);changed=true}
  if(perfect===true&&!result.perfect.includes(n)){result.perfect.push(n);changed=true}
  return changed
 }
 function done(i){return progress[section].won.includes(i)}
 // The badge is derived from distinct earned flags. It survives reloads
 // without a second unlock bit that could get out of sync with the save.
 function flags(){
  const record=progress[section];
  if(!modes||!record)return 0;
  let total=0;
  for(const mode of modes)for(let i=0;i<7;i++){
   if(done(i)&&record[mode].won.includes(i)&&record[mode].perfect.includes(i))total++
  }
  return total
 }
 function open(i,onSolved,replay){
  const practice=i===null;
  if(chartHost.paused||modal?.type==='harbour')return;
  if(!practice&&(previewMode||!Number.isInteger(i)||i<0||i>6||done(i)))return;
  openPanel('harbour');
  const target=modal,journey=progress,record=journey[section];
  const panel=document.getElementById('harbourPanel');
  const loading=document.getElementById('harbourLoading');
  const frame=document.createElement('iframe');
  frame.id='harbourGame';
  frame.title=name+(practice?' puzzle practice':' puzzle');
  panel.setAttribute('aria-label',frame.title);
  loading.hidden=false;
  frame.hidden=true;
  const active=()=>panel.open&&target===modal&&journey===progress&&!chartHost.paused;
  function leave(win,perfect=false){
   if(!active())return;
   panel.close();
   panel.oncancel=null;
   loading.querySelector('button').onclick=null;
   frame.remove();
   closePanel();
   screenEl.focus({preventScroll:true});
   lastTime=0;
   if(win&&!practice){
    record.won.push(i);
    if(modes){
     for(const mode of modes)if(typeof perfect[mode]==='boolean')earn(record,i,mode,perfect[mode])
    }else if(hasTargets&&perfect===true)record.perfect.push(i);
    delete record.boards[i];
    onSolved();
    remember(true)
   }
   draw()
  }
  panel.oncancel=e=>{e.preventDefault();leave(false)};
  loading.querySelector('button').onclick=()=>leave(false);
  const session={
   practice,page:practice?0:i,
   seed:practice?Math.floor(Math.random()*4294967296):journey.field.seed,
   saved:practice?null:record.boards[i],
   ready(){
    if(!active())return;
    loading.hidden=true;
    frame.hidden=false;
    frame.focus()
   },
   update(state){
    if(practice||!active()||typeof state!=='string'||state.length>(hasTargets?4096:512)||record.boards[i]===state)return;
    record.boards[i]=state;
    remember(true)
   },
   finish:perfect=>leave(true,perfect),
   back:()=>leave(false)
  };
  // A beacon choice is part of the journey, independent of a shuffled
  // practice seed. Keep the colour Terra recorded when the story began.
  if(section==='lotus')session.glow=journey.fen?.heart?.glow||journey.roads?.marsh?.glow||'gold';
  if(section==='beacon')session.beam=journey.roads?.strait?.beam??null;
  if(section==='starlight')session.letter=journey.roads?.shoals?.letter||'sea';
  if(section==='pearl'||section==='chime')session.reply=journey.star?.reply||'warn';
  if(section==='petal'||section==='dawn')session.call=journey.kiln?.call==='below'?'below':'home';
  // Enter a cleared journal entry directly, without invoking its quest.
  if(practice&&modes&&Number.isInteger(replay)&&replay>=0&&replay<7&&(previewMode||done(replay))){
   session.direct=true;
   session.page=replay
  }
  if(hasTargets){
   // Mix the saved field seed separately for each board. Retries, re-entry
   // and reloads keep the same combination without sharing a random stream.
   if(!practice)session.seed=Math.imul(journey.field.seed^Math.imul(i+firstSeed,0x9e3779b1),0x85ebca6b)>>>0;
   session.won=record?.won.slice()||[];
   if(!modes)session.perfect=record?.perfect.slice()||[];
   session.targets=record?.targets!==false;
   session.setTargets=value=>{
    if(!active()||previewMode||typeof value!=='boolean'||record.targets===value)return;
    record.targets=value;remember(true)
   };
   // A replay can improve an existing clear. It cannot open a gate,
   // call a story callback or award a quest reward.
   if(modes){
    session.canEarn=!previewMode;
    for(const mode of modes){
     const {won,perfect}=record?.[mode]||{won:[],perfect:[]};
     session[mode]={won:won.slice(),perfect:perfect.slice()}
    }
    // Both boards can be completed before returning to the map. The
    // quest still runs just once, even if the player retries either one.
    session.finish=results=>{
     if(modes.some(mode=>typeof results?.[mode]==='boolean'))leave(true,results)
    };
    session.credit=(n,mode,perfect)=>{
     if(!practice||!active()||previewMode||!done(n)||!modes.includes(mode))return;
     if(earn(record,n,mode,perfect))remember(true)
    }
   }else{
    session.flag=n=>{
     if(!practice||!active()||previewMode||!done(n)||record.perfect.includes(n))return;
     record.perfect.push(n);remember(true)
    }
   }
  }
  Object.defineProperty(frame,section+'Session',{value:Object.freeze(session)});
  frame.src=folder+'/index.html?v='+version;
  panel.showModal();
  panel.append(frame)
 }
 return {open,done,practice:index=>open(null,null,index),flags,mastered:()=>flags()===14}
}
const harbourPuzzles=puzzleCollection('harbour','Harbour','20261228-puzzles1');
const reefPuzzles=puzzleCollection('reef','Moonwake','20261228-reef1',1);
const emberPuzzles=puzzleCollection('ember','Ember Line','20261228-ember1',8);
const forestPuzzles=puzzleCollection('forest','Fernway & Verdant Hollow','20261228-forest1',15);
const voltagePuzzles=puzzleCollection('voltage','Copper Heights & Stormspire','20261229-voltage1',22);
const ghostPuzzles=puzzleCollection('ghost','Aurora Spine & Frostlock Pass','20261229-ghost1',29);
const flightPuzzles=puzzleCollection('wings','Cloudwalk & Skyreach','20261229-wings1',36,'flight');
const forgePuzzles=puzzleCollection('forge','Foundry Run & Ironveil','20261229-forge1',43);
const lotusPuzzles=puzzleCollection('lotus','Lantern Marsh & Glassfen','20261229-lotus1',50);
const beaconPuzzles=puzzleCollection('beacon','Beacon Strait & Duskport','20261229-beacon2',57);
const starlightPuzzles=puzzleCollection('starlight','Mirror Shoals & Starfall Isles','20261229-starlight1',64);
const pearlPuzzles=puzzleCollection('pearl','Pearl Trench & The Undersea','20261229-pearl1',71);
const chimePuzzles=puzzleCollection('chime','Cinderfall Rift & Emberdeep','20261229-chime1',78);
const petalPuzzles=puzzleCollection('petal','Moonpetal Way & The Wellspring','20261229-petal1',85);
const dawnPuzzles=puzzleCollection('dawn','Dawn Ascent, Citadel & Sky Vault','20261229-dawn1',92);
