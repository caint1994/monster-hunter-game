'use strict';
// The containing chart owns the save slot. Opening this file directly
// never grants story credit or creates an independent save.
const session=window.frameElement?.harbourSession;
if(!session){
 const home=document.createElement('a');
 home.href='../../';home.textContent='Open Scanborn';home.style.color='white';
 document.body.replaceChildren(home)
}

const $=id=>document.getElementById(id);
const art=(f,alt='',cls='')=>'<img class="'+cls+'" draggable="false" src="art/'+f+'.png" alt="'+alt+'">';
const mark=i=>art(markNames[i].toLowerCase(),markNames[i],'mark');
const glyphs={
 log:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
 hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q7 8 0 16"/>',
 off:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6"/>',
 undo:'<path d="M3 10h11a6 6 0 1 1 0 12H9M9 4l-6 6 6 6"/>',
 reset:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
 pin:'<path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 close:'<path d="M5 5l14 14M19 5L5 19"/>',
 check:'<path d="M4 12l5 5L20 6"/>',
 bolt:'<path fill="currentColor" stroke="none" d="M14 1 3 14h8l-1 9 11-14h-8z"/>',
 play:'<path d="M7 4l12 8-12 8z" fill="currentColor"/>',
 lock:'<rect x="4" y="10" height="11" width="16" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+glyphs[name]+'</svg>';
function btn(key,html,cls='',aria='',disabled=false){
 return '<button data-k="'+key+'" class="'+cls+'"'+(aria?' aria-label="'+aria+'"':'')+(disabled?' disabled':'')+'>'+html+'</button>';
}
const all=fn=>[0,1,2].map(fn).join('');
const names=['A','B','C'];
const practice=!!session?.practice;
const harbour=makeHarbour(session?.seed||0);
let page=session?.page??0,sound=false,ctx,current,msg='',warning=false,playhead=-1,run=0,finishing=false;
const data=harbour.map((p,i)=>puzzleRestore(i,p,i===page?session?.saved:null));
function save(){
 if(!practice&&!finishing)session.update(puzzleSave(page,current))
}
const count=()=>data.filter(o=>o.wins).length;
function tone(n=0){
 if(!sound)return;
 try{
  if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume();
  const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime;
  osc.type='sine';osc.frequency.value=[490,620,820,1020,196][n];
  vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(.095,t+.015);
  vol.gain.exponentialRampToValueAtTime(.0001,t+.32);osc.connect(vol);vol.connect(ctx.destination);osc.start();osc.stop(t+.34);
 }catch{}
}
function paintHeader(){
 $('log').innerHTML=practice?icon('log')+'Puzzles <b>'+count()+'/7</b>':icon('close')+'Back';
 if(!practice)$('log').removeAttribute('aria-haspopup');
 $('sound').innerHTML=icon(sound?'sound':'off');$('sound').setAttribute('aria-label',sound?'Mute sound':'Turn sound on');
 $('sound').setAttribute('aria-pressed',String(sound));
}
function welcome(i){
 return ['One beacon is already online.','The call has four notes.','Read all three labels before deciding.','Walk first, then push.','One turn moves two marks.','Tap each symbol in order.','Select a piece to move.'][i]
}
function openGame(i,initial=false){
 if(!harbour[i])return;
 stopSignal();hide();page=i;current=data[i];const p=harbour[i];
 document.body.dataset.zone=i<2?'day':i<4?'pier':'dusk';
 document.body.dataset.game=String(i);
 $('guide').src=p.art==='Tideclaw'?'../../assets/lyra/portrait.webp':'../../assets/story/'+p.art+'.webp';$('guide').alt=p.who;
 $('clue').textContent=p.say;$('who').textContent=p.who;
 $('title').textContent=p.title;$('task').textContent=p.goal;
 $('place').innerHTML=icon('pin')+p.spot;
 $('number').textContent=i===6?'BONUS':('PUZZLE '+(i+1)+' / 6');
 $('undo').innerHTML=icon('undo')+'Undo';$('reset').innerHTML=icon('reset')+'Reset';$('hint').innerHTML=icon('hint')+'Hint';
 msg='';warning=false;paint();if(!initial)window.scrollTo(0,0);
}
function paint(){
 if(finishing&&!current.won)return;
 save();paintHeader();
 const {s,won,prev}=current;
 const active=document.activeElement?.dataset.k;
 $('board').innerHTML=[relay,echo,crates,dock,rings,bell,boat][page](s);
 if(won){$('board').querySelectorAll('button').forEach(b=>b.disabled=true)}
 const text=won?'Solved!':msg||stat();
 $('feedback').className=won?'won':warning?'oops':'';
 $('feedback').innerHTML=won?btn('result',icon('check')+'Puzzle solved · Continue','gold'):text;
 $('undo').disabled=won||!prev.length||playhead!==-1;
 $('reset').disabled=playhead!==-1||(!practice&&won);
 $('hint').disabled=won||playhead!==-1;
 if(active)document.querySelector('[data-k="'+active+'"]:not(:disabled)')?.focus({preventScroll:true});
}
function stat(){
 const {s,moves}=current;
 if(page===0){const n=s.terminals.filter(i=>powered(s.w).has(i)).length;return n+' / 3 beacons online'}
 if(page===1&&s.heard)return s.seq.length+' / 4 marks returned';
 if(page===2&&s.box>=0)return 'Crate '+names[s.box]+' selected';
 if(page===3&&moves)return dockPlan(s)?'Push the crate onto the gold plate.':'The crate is stuck. Undo the last push.';
 if(page===4)return s.angles.filter(v=>!v).length+' / 3 chimes aligned';
 if(page===5)return s.seq.length+' / 5 seals set';
 if(page===6&&s.sel>=0)return 'Now choose a second piece.';
 return welcome(page);
}
function relay(s){
 const lit=powered(s.w);
 return '<div class="grid relay">'+s.w.map((v,i)=>{
  const hot=lit.has(i),t=s.terminals.includes(i),core=i===4;
  const ends=[1,2,4,8].map((b,k)=>v&b?k:-1).filter(k=>k>=0);
  const cable='<svg aria-hidden="true" viewBox="0 0 100 100" class="wire">'+ends.map(d=>'<g transform="rotate('+(90*d)+' 50 50)"><path d="M50 -4 V50" stroke="#07172f" stroke-width="24"/><path d="M50 -4 V50" stroke="currentColor" stroke-width="15"/><path d="M48 -4 V50" stroke="white" opacity=".36" stroke-width="4"/></g>').join('')+'</svg>';
  const label=(t?(hot?'Lit':'Offline')+' beacon':core?'Power core':'Turn cable')+', '+tileName(i)+', connected ends '+ends.map(d=>['top','right','bottom','left'][d]).join(' and ');
  const body=cable+(core?'<span class="core">'+icon('bolt')+'</span>':t?art(hot?'beacon-lit':'beacon','','beacon'):'<i class="joint"></i>');
  const cls='tile '+(hot?'live ':'')+(core?'power':t?'target':'rotate');
  return core||t?'<div class="'+cls+'" role="img" aria-label="'+label+'">'+body+'</div>':btn(i,body,cls,label);
 }).join('')+'</div>'
}
function slots(s,n){
 return '<div class="slots">'+Array.from({length:n},(_,i)=>'<div class="slot '+(i===s.seq.length?'here':'')+'"><small>'+(i+1)+'</small>'+(s.seq[i]==null?'<em>?</em>':mark(s.seq[i]))+'</div>').join('')+'</div>'
}
function symbolButtons(s,n){
 return '<div class="line symbols">'+all(i=>btn(i,mark(i)+markNames[i],'stamp',markNames[i],s.seq.length>=n||playhead!==-1||(page===1&&!s.heard)))+'</div>'
}
function echo(s){
 return '<div class="stack"><div class="recording">'+s.call.map((m,i)=>'<span class="pulse '+(playhead===i?'active':'')+'">'+(playhead===i||current.tips>=2?mark(m):'<b></b>')+'</span>').join('')+'</div>'+
 btn('play',icon('play')+(playhead>=0?'Playing…':s.heard?'Replay signal':'Play signal'),'playback','',playhead!==-1)+slots(s,4)+symbolButtons(s,4)+btn('check','Send reply','gold','',s.seq.length!==4||playhead!==-1)+'</div>'
}
const crateArt='<span class="boxArt"><i></i></span>';
function crates(s){
 const labels=s.labels;
 return '<div class="stack"><div class="line boxes">'+all(i=>btn(i,'<strong>'+names[i]+'</strong>'+crateArt+'<span>'+labels[i]+'</span>','choice '+(i===s.box?'pick':''),'Crate '+names[i]+'. '+labels[i]))+'</div>'+btn('check',s.box<0?'Choose a crate':'Open crate '+names[s.box],'gold','',s.box<0)+'</div>'
}
function dock(s){
 return '<div class="grid dock">'+Array.from({length:25},(_,i)=>{
  const blank=s.gaps.includes(i),me=i===s.pos,box=i===s.box,plate=i===s.goal;
  const ui=(plate?'<span class="plate"></span>':'')+(me?'<img class="pawn" alt="Tide" src="../../assets/lyra/portrait.webp">':box?crateArt:'');
  return blank?'<span class="water"></span>':btn(i,ui,'plank '+(me?'me':''),(box?'Push crate':me?'Tide':plate?'Gold plate':'Walk')+', row '+(1+Math.floor(i/5))+', column '+(1+i%5));
 }).join('')+'</div>';
}
function rings(s){
 const counts=s.angles.map(v=>(6-v)%6);
 return '<div class="stack"><div class="dial"><div class="needle"></div>'+s.angles.map((v,i)=>'<div class="orbit o'+i+'">'+Array.from({length:6},(_,j)=>'<i style="--a:'+j*60+'deg">'+(v===j?mark(i):'')+'</i>').join('')+'</div>').join('')+art('bell-icon','','centreBell')+'</div>'+
 '<div class="steps">'+all(i=>'<span>'+markNames[i]+' <b>'+counts[i]+'</b></span>')+'</div>'+
 '<div class="line pairs">'+all(i=>btn(i,mark(pairs[i][0])+' + '+mark(pairs[i][1]),'stamp','Turn '+pairs[i].map(n=>markNames[n]).join(' and ')))+'</div></div>'
}
function bell(s){
 return '<div class="stack">'+art(current.won?'bell-lit':'bell','The Great Bell','tower')+slots(s,5)+symbolButtons(s,5)+btn('check','Ring the bell','gold','',s.seq.length!==5)+'</div>'
}
function boat(s){
 return '<div class="grid boat">'+s.pieces.map((v,i)=>btn(i,'<span style="background-position:'+v%3*50+'% '+Math.floor(v/3)*50+'%"></span>',i===s.sel?'chosen':'',tileName(i)+' piece'+(i===s.sel?', selected':''))).join('')+'</div>'
}

function stopSignal(){run++;playhead=-1}
function replay(){
 const token=++run;
 const flash=j=>{
  if(token!==run)return;
  playhead=j<4?j:-1;
  if(j===4){current.s.heard=true;msg='Now send the echo back.';paint();return}
  const k=current.s.call[j];msg='Signal '+(j+1)+' of 4 · '+markNames[k];tone(k);paint();
  setTimeout(()=>flash(j+1),900)
 };
 warning=false;flash(0);
}
function remember(){
 current.prev.push(JSON.parse(JSON.stringify(current.s)));
 if(current.prev.length>100)current.prev.shift();
 current.moves++;
}
function error(text){
 warning=true;msg=text;current.tries++;tone(4);paint();
}
function undo(){
 if(!current.prev.length||current.won||playhead!==-1)return;
 msg='';warning=false;current.s=current.prev.pop();paint();
}
function restore(){
 stopSignal();hide();
 const wins=current.wins;
 Object.assign(current,puzzleRestore(page,harbour[page]),{wins});msg='';warning=false;paint()
}
function move(k,viaKey=false){
 if(k==='result')return outcome();
 if(current.won||playhead!==-1)return;
 const s=current.s,j=Number(k);
 msg='';warning=false;
 let check=false;
 switch(page){
  case 0:
   if(!Number.isInteger(j)||j<0||j>8||j===4||s.terminals.includes(j))return;
   remember();s.w[j]=spin(s.w[j]);check=true;break;
  case 1:case 5:{
   if(page===1&&k==='play')return replay();
   if(page===1&&!s.heard)return;
   const size=page===1?4:5;
   if(k==='check'){
    if(s.seq.length!==size)return;
    if(!solved(page,s)){
     return error(page===1?'The echo doesn’t match. Undo a note or replay the call.':'A seal is out of place. Tap Undo or Reset to try again.');
    }
    check=true;
   }else{
    if(s.seq.length>=size||!markNames[j])return;
    remember();s.seq.push(j)
   }
   break
  }
  case 2:
   if(k==='check'){
    if(!rightBox(s))return error('That puts two true labels on the pier. Try another crate.');
    check=true;
   }else{if(!names[j]||j===s.box)return;remember();s.box=j}
   break;
  case 3:{
   if(!viaKey&&j===s.pos)return;
   if(!viaKey&&j!==s.box){
    const path=pathTo(s,j);
    if(!path)return error('That plank is cut off. Walk around the crate.');
    remember();s.pos=j;
   }else{
    const d=viaKey?j:s.box-s.pos;
    if(!dockDirs.includes(d)||(!viaKey&&neighbour(s.pos,d,s.gaps)!==s.box))return error('Stand right beside the crate before pushing.');
    const next=dockStep(s,d);
    if(!next)return error('There’s a gap that way. Try a different side.');
    remember();Object.assign(s,next)
   }
   check=true;
   if(!dockPlan(s)){warning=true;current.tries++;msg='The crate is stuck. Undo the last push.'}
   break
  }
  case 4:remember();s.angles=turnPair(s.angles,j);check=true;break;
  case 6:
   if(s.sel===-1){s.sel=j;paint();return}
   if(s.sel===j){s.sel=-1;paint();return}
   const old=s.sel;s.sel=-1;remember();[s.pieces[old],s.pieces[j]]=[s.pieces[j],s.pieces[old]];check=true;
   break
 }
 if(check&&solved(page,s)){
  current.won=true;current.wins++;tone(3);paint();outcome();return
 }
 if(!warning)tone(page===1||page===5||page===4?j:1);
 paint();
}
function nextMove(){return suggestion(page,current.s,current.prev.length)}
function hide(){if($('pop').open)$('pop').close()}
function show(content){
 $('inside').innerHTML=btn('close',icon('close'),'close','Close')+content;
 if(!$('pop').open)$('pop').showModal();
 $('inside').scrollTop=0;
}
function hints(){
 if(current.won||playhead>=0)return;
 current.tips=Math.min(3,current.tips+1);paint();
 const n=current.tips,assist=n===3&&(current.tries>=2||current.moves>=3||current.helps>=2);
 const hint=n<3?harbour[page].hints[n-1]:nextMove()[0];
 show('<div class="meta">HINT '+n+' / 3</div><h2 id="popTitle">'+['A little nudge','Look closer','Your next move'][n-1]+'</h2><p>'+hint+'</p><div class="actions">'+btn('close','Try it','gold')+(n<3?btn('more','Next hint'):btn('step','Show me this move'))+(assist?btn('assist','Finish with help','plain'):'')+'</div>');
}
function advanceOne(){
 const k=nextMove()[1];
 current.helps=(current.helps||0)+1;
 if(k==='undo')return undo();
 if(k==='reset')return restore();
 if(String(k).startsWith('step'))return move(Number(k.slice(4)),true);
 move(k)
}
function finishWithHelp(){
 hide();finishing=true;
 current.assisted=true;current.s=harbour[page].init();current.prev=[];
 if(page===1)current.s.heard=true;
 try{
  for(let j=0;j<36&&!current.won;j++)advanceOne()
 }finally{
  finishing=false;save()
 }
}
function outcome(){
 const p=harbour[page];
 const item=page===2?'<img class="prize monster" src="../../artwork/roster-v2/Voltrix.webp" alt="Voltrix">':art(page===5?'bell-lit':p.badge,'','prize');
 const heading=['Back online!','Signal found!','Found you!','All aboard!','In harmony!','The fleet returns!','The Minnow sails!'][page];
 const actions=practice?btn('shuffle','New combination','gold')+btn('menu','Puzzle list')+btn('return','Return to story','plain'):btn('return','Return to story','gold');
 show(item+'<div class="meta">'+(current.assisted?'COMPLETED WITH HELP':practice?'PRACTICE COMPLETE':'PUZZLE SOLVED')+'</div><h2 id="popTitle">'+heading+'</h2><p>'+p.win+'</p><div class="actions">'+actions+'</div>');
}
function log(){
 if(!practice)return exit();
 if(playhead>=0){stopSignal();msg='Replay the signal when you’re ready.';paint()}
 show('<div class="meta">PRACTICE · '+count()+' / 7</div><h2 id="popTitle">Harbour puzzles</h2><div class="list">'+harbour.map((p,i)=>{
  const d=data[i];
  return btn('go'+i,art(p.badge)+'<span><b>'+p.title+'</b><small>'+(i===6?'Bonus · ':'')+p.spot+'</small></span>'+(d.wins?icon('check'):'<em>Play</em>'),i===page?'current':'');
 }).join('')+'</div><p class="note">Try a fresh combination any time. Practice won’t affect your story or earn rewards.</p>'+btn('return','Return to story','gold'));
}
function exit(){
 stopSignal();
 if(ctx)ctx.close().catch(()=>{});
 if(!practice&&current.won&&solved(page,current.s))session.finish();
 else session.back()
}
function shuffle(){
 if(!practice)return;
 const old=JSON.stringify(harbour[page].init());
 let p;
 for(let i=0;i<12;i++){
  p=makeHarbour(Math.floor(Math.random()*4294967296))[page];
  if(JSON.stringify(p.init())!==old)break
 }
 harbour[page]=p;
 data[page]={...puzzleRestore(page,p),wins:current.wins};
 openGame(page)
}
if(session)bindControls();
function bindControls(){
 $('pop').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const k=b.dataset.k;
  if(k==='close')return hide();
  if(k==='more')return hints();
  if(k==='step'){hide();return advanceOne()}
  if(k==='assist')return show('<div class="meta">GUIDED FINISH</div><h2 id="popTitle">Solve this puzzle?</h2><p>See the solution and continue. You can try it yourself later in Puzzles.</p><div class="actions">'+btn('finish','Show solution','gold')+btn('close','Keep trying')+'</div>');
  if(k==='finish')return finishWithHelp();
  if(k==='return')return exit();
  if(k==='startover')return restore();
  if(!practice)return;
  if(k==='shuffle')return shuffle();
  if(k==='menu')return log();
  if(k.startsWith('go'))return openGame(Number(k.slice(2)));
 });
 $('sound').onclick=()=>{sound=!sound;paintHeader();tone()};
 $('log').onclick=log;
 $('hint').onclick=hints;$('undo').onclick=undo;
 $('reset').onclick=()=>{
  show('<div class="meta">'+harbour[page].spot+'</div><h2 id="popTitle">Reset this puzzle?</h2><p>Start over with the same combination.</p><div class="actions">'+btn('startover','Reset puzzle','gold')+(practice?btn('shuffle','New combination'):'')+btn('close','Cancel','plain')+'</div>');
 };
 $('board').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)move(b.dataset.k)};
 $('feedback').onclick=e=>{if(e.target.closest('button'))outcome()};
 document.addEventListener('keydown',e=>{
  if($('pop').open||e.altKey||e.metaKey||e.ctrlKey)return;
  if(page===3&&!current.won){
   const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key];
   if(d){e.preventDefault();move(d,true);return}
  }
  if(e.key==='Escape'){e.preventDefault();log()}
 });
 openGame(page,true);
 session.ready();
 if(practice)log();
 else if(current.won)outcome()
}

