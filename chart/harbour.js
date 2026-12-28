'use strict';

// Only a story encounter owns a checkpoint and a quest continuation.
// Practice gets its own random seed and never writes to the journey.
const harbourPuzzles=(()=>{
 function done(i){return progress.harbour.won.includes(i)}
 function open(i,onSolved){
  const practice=i===null;
  if(chartHost.paused||modal?.type==='harbour')return;
  if(!practice&&(!Number.isInteger(i)||i<0||i>6||done(i)))return;
  openPanel('harbour');
  const target=modal,journey=progress,record=journey.harbour;
  const panel=document.getElementById('harbourPanel');
  const loading=document.getElementById('harbourLoading');
  const frame=document.createElement('iframe');
  frame.id='harbourGame';
  frame.title=practice?'Harbour puzzle practice':'Harbour puzzle';
  loading.hidden=false;
  frame.hidden=true;
  const active=()=>panel.open&&target===modal&&journey===progress&&!chartHost.paused;
  function leave(win){
   if(!active())return;
   panel.close();
   frame.remove();
   closePanel();
   screenEl.focus({preventScroll:true});
   lastTime=0;
   if(win&&!practice){
    record.won.push(i);
    delete record.boards[i];
    onSolved();
    remember(true)
   }
   draw()
  }
  panel.oncancel=e=>{e.preventDefault();leave(false)};
  loading.querySelector('button').onclick=()=>leave(false);
  Object.defineProperty(frame,'harbourSession',{value:Object.freeze({
   practice,page:practice?0:i,
   seed:practice?Math.floor(Math.random()*4294967296):journey.field.seed,
   saved:practice?null:record.boards[i],
   ready(){
    if(!panel.open||target!==modal)return;
    loading.hidden=true;
    frame.hidden=false;
    frame.focus()
   },
   update(state){
    if(practice||!active()||typeof state!=='string'||state.length>512||record.boards[i]===state)return;
    record.boards[i]=state;
    remember(true)
   },
   finish:()=>leave(true),
   back:()=>leave(false)
  })});
  frame.src='harbour/index.html?v=20261228-puzzles1';
  panel.showModal();
  panel.append(frame)
 }
 return {open,done,practice:()=>open(null)}
})();
