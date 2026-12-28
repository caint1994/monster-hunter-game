'use strict';

// All collections share the full-screen dialog and the chart's input lock. Only
// the story board may write a checkpoint or continue its own quest.
function puzzleCollection(section,name,version,firstSeed=0){
 const hasTargets=firstSeed>0;
 function done(i){return progress[section].won.includes(i)}
 function open(i,onSolved){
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
    if(hasTargets&&perfect===true)record.perfect.push(i);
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
  if(hasTargets){
   // Mix the saved field seed separately for each board. Retries, re-entry
   // and reloads keep the same combination without sharing a random stream.
   if(!practice)session.seed=Math.imul(journey.field.seed^Math.imul(i+firstSeed,0x9e3779b1),0x85ebca6b)>>>0;
   session.won=record?.won.slice()||[];
   session.perfect=record?.perfect.slice()||[];
   session.targets=record?.targets!==false;
   session.setTargets=value=>{
    if(!active()||previewMode||typeof value!=='boolean'||record.targets===value)return;
    record.targets=value;remember(true)
   };
   // A replay can improve an existing clear. It cannot open a gate,
   // call a story callback or award a quest reward.
   session.flag=n=>{
    if(!practice||!active()||previewMode||!done(n)||record.perfect.includes(n))return;
    record.perfect.push(n);remember(true)
   }
  }
  Object.defineProperty(frame,section+'Session',{value:Object.freeze(session)});
  frame.src=section+'/index.html?v='+version;
  panel.showModal();
  panel.append(frame)
 }
 return {open,done,practice:()=>open(null)}
}
const harbourPuzzles=puzzleCollection('harbour','Harbour','20261228-puzzles1');
const reefPuzzles=puzzleCollection('reef','Moonwake','20261228-reef1',1);
const emberPuzzles=puzzleCollection('ember','Ember Line','20261228-ember1',8);
