'use strict';

// The chart owns all story progress. A direct visit cannot create a save.
const session=window.frameElement?.reefSession;
const practice=session?.practice===true;
const storyFlags=new Set(session?.perfect);
const storyWins=new Set(session?.won);
if(!session){
 const home=document.createElement('a');
 home.href='../../';home.textContent='Open Scanborn';home.style.color='white';
 document.body.replaceChildren(home)
}
const portrait=guide=>guide==='Tideclaw'?'../../assets/lyra/portrait.webp':(/^[A-Z]/.test(guide)?'../../artwork/roster-v2/':'../../assets/story/')+guide+'.webp';

const $=id=>document.getElementById(id);
const art=(f,alt='',cls='')=>'<img class="'+cls+'" draggable="false" src="art/'+f+'.png" alt="'+alt+'">';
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
 flip:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
 wave:'<path d="M2 8q3 4 6 0t6 0t6 0M2 14q3 4 6 0t6 0t6 0"/>',
 drop:'<path d="M12 2C9 7 4 11 4 15a8 8 0 1 0 16 0c0-4-5-8-8-13" fill="#aaffff" stroke="#103351"/><path d="M8 15q0 3 3 3" stroke="#008fc8"/>',
 aim:'<circle cx="12" cy="12" r="8"/><path d="M2 12h5m10 0h5M12 2v5m0 10v5"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+glyphs[name]+'</svg>';
function btn(key,html,cls='',aria='',disabled=false){
 return '<button data-k="'+key+'" class="'+cls+'"'+(aria?' aria-label="'+aria+'"':'')+(disabled?' disabled':'')+'>'+html+'</button>';
}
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

const getSeed=()=>Math.floor(Math.random()*4294967296);
let page=session?.page??0,targets=session?.targets!==false,sound=false,ctx,current,warning='',focusMove='',returned=false;
const bank=[];
function save(){
 if(!practice&&!returned)session.update(reefSave(page,current))
}
function exit(){
 if(returned)return;
 returned=true;
 if(ctx)ctx.close().catch(()=>{});
 if(!practice&&current.medal&&((current.won&&cleared(page,current.c,current.s))||current.prior)){
  session.finish(current.perfect)
 }else session.back()
}
const count=()=>bank.filter(x=>x.medal).length;
function heading(){
 $('log').innerHTML=practice?icon('log')+'Puzzles <b>'+count()+'/7</b>':current.medal?icon('check')+'Return':icon('close')+'Back';
 if(!practice)$('log').setAttribute('aria-label','Return to story');
 $('sound').innerHTML=icon(sound?'sound':'off');
 $('sound').setAttribute('aria-label',sound?'Mute sound effects':'Play sound effects');
 $('sound').setAttribute('aria-pressed',String(sound))
}
function hide(){if($('pop').open)$('pop').close()}
function show(html){
 $('inside').innerHTML=btn('close',icon('close'),'close','Close')+html;
 if(!$('pop').open)$('pop').showModal();
 $('inside').scrollTop=0;
 $('inside').querySelector('.gold,.list .current,.close')?.focus({preventScroll:true})
}
function openGame(i){
 if(!episodes[i]||(!practice&&i!==session.page))return;
 hide();page=i;current=bank[i];const p=episodes[i];
 document.body.dataset.zone=i<3?'day':'dusk';document.body.dataset.game=i;
 document.body.dataset.guide=/^[A-Z]/.test(p.guide)?'monster':'person';
 $('guide').src=portrait(p.guide);$('guide').alt=p.who;
 $('who').textContent=p.who;$('clue').textContent=p.line;
 $('place').innerHTML=icon('pin')+p.place;
 $('number').textContent=i===6?'BONUS PUZZLE':'PUZZLE '+(i+1)+' / 7';
 $('title').textContent=p.title;$('task').textContent=p.task;
 $('undo').innerHTML=icon('undo')+'Undo';$('reset').innerHTML=icon('reset')+'Reset';$('hint').innerHTML=icon('hint')+'Hint';
 warning='';focusMove='';paint();window.scrollTo(0,0)
}
function labels(n,content,kind){
 const letters=Array.from('ABCDE').slice(0,n).map(x=>'<span>'+x+'</span>').join('');
 const rows=Array.from({length:n},(_,i)=>'<span>'+(i+1)+'</span>').join('');
 return '<div class="coords '+kind+'" style="--n:'+n+'"><div class="cols" aria-hidden="true">'+letters+'</div><div class="rows" aria-hidden="true">'+rows+'</div><div class="grid">'+content+'</div></div>'
}
const inert=(html,cls,desc)=>'<div class="'+cls+'" role="img" aria-label="'+desc+'">'+html+'</div>';
function renderPipes(c,s){
 const wet=flowing(c,s);
 return labels(4,s.v.map((v,i)=>{
  if(!v)return inert(art('rock'),'reef','Coral rock '+addr(i,4));
  const hot=wet.has(i),spring=i===c.source,mouth=c.ends.includes(i);
  const paths=dirs.map((_,d)=>on(v,d)?'M50 50 L'+['50 -6','106 50','50 106','-6 50'][d]:'').join(' ');
  const pipe='<svg class="tube" viewBox="0 0 100 100" aria-hidden="true">'+[38,30,20,6].map((size,t)=>'<path d="'+paths+'" stroke="'+['#061932',hot?'#ddffff':'#acbed2','currentColor',hot?'#87fff4':'#6987a6'][t]+'" stroke-linecap="round" stroke-width="'+size+'"/>').join('')+'</svg>';
  const desc=(spring?'Water spring':mouth?page===0?'Bell':'Sluice valve':'Rotate pipe')+' '+addr(i,4)+', '+(hot?'flowing':'dry')+', '+dirs.filter((_,j)=>on(v,j)).join(' and ');
  const body=pipe+(spring?'<span class="spring">'+icon('drop')+'</span>':mouth?art(episodes[page].icon,'','outlet'):'<i class="joint"></i>');
  const cls='tubeCell '+(hot?'flow ':'')+(mouth?'endpoint':spring?'source':'twist');
  return mouth||spring?inert(body,cls,desc):btn('cell'+i,body,cls,desc)
 }).join(''),'pipes')
}
function lamps(c,s){
 return '<div class="grid lamps">'+Array.from({length:9},(_,i)=>{
  const lit=on(s.mask,i);
  return btn('cell'+i,art(lit?'moonlamp':'darklamp'),'lamp '+(lit?'on':''),'Lantern '+addr(i,3)+(lit?' lit':' dark'))
 }).join('')+'</div>'
}
function bands(c,s){
 let prev=c.chain[0];
 const strip=s.bands.map((v,i)=>{
  const [a,b]=tagEnds(c,v),ok=a===prev;
  prev=b;
  const bars=Array.from({length:28},(_,n)=>'<i style="flex:'+(1+((n*7+Math.abs(v)*13+n*n*3)%11))+'"></i>').join('');
  return btn('cell'+i,'<b>'+(i+1)+'</b>'+art(a)+'<span class="bars '+(v<0?'flipped':'')+'">'+bars+'</span>'+art(b)+'<span class="seal '+(ok?'ok':'')+'">'+(ok?icon('check'):'')+'</span>','strip '+(s.sel===i?'selected':''),'Strip '+(i+1)+', '+stampName[a]+' to '+stampName[b]+(ok?', connected':'')+(s.sel===i?', selected':''))
 }).join('');
 return '<div class="tagPuzzle"><div class="caps">Start '+art(c.chain[0],stampName[c.chain[0]])+'<span></span>Finish '+art(c.chain[4],stampName[c.chain[4]])+'</div>'+strip+btn('flip',icon('flip')+(s.sel<0?'Flip strip':'Flip strip '+(s.sel+1)),'flip','',s.sel<0)+'</div>'
}
function moveMap(c,s){
 const ice=page===2,exit=ice?'vortex':'gate',land={S:'column',G:exit,'*':'column',O:'column',H:'raft',L:'sand','#':ice?'rock':'water','.':'water'};
 const names={S:'start',G:ice?'whirlpool':'moon gate','*':'stone',O:'stone',H:'raft',L:'sand','#':ice?'rock':'deep water','.':'open water'};
 const actions={};
 if(!current.won)for(const [d,k] of dirs.entries()){
  const n=travel(page,c,s,k);
  if(!n)continue;
  let j=s.pos;
  do{j=step(j,d,5);actions[j]=k}while(j!==n.pos)
 }
 let html=labels(5,c.map.map((ch,i)=>{
  const me=s.pos===i,gem=ch==='*'&&!on(s.got,c.pearls.indexOf(i)),blocked=!ice&&!dry(c,s,i);
  const desc=addr(i)+' '+(me?'Tide on ':'')+(gem?'pearl':names[ch])+(blocked?', underwater':'');
  const kind=gem?'pearl':ch==='*'&&ice?'water':land[ch];
  const body=art(kind,'','object')+(me?'<img class="pawn" src="../../assets/lyra/portrait.webp" alt="Tide">':'');
  const cls='seaCell '+kind+(me?' player':'')+(blocked?' under':'');
  const k=actions[i];
  if(!k)return inert(body,cls,desc);
  const nearby=dist(i,s.pos)===1;
  return btn(k,body+(nearby?'<span class="go '+k+'"></span>':''),cls+' canGo '+(nearby?'near':''),(ice?'Slide ':'Move ')+k+' via '+desc)
 }).join(''),'voyage '+(ice?'slide':s.high?'flood':'exposed'));
 if(ice)return html;
 return '<div class="withControls">'+html+'<div class="tides"><span>'+icon('wave')+(s.high?'High tide':'Low tide')+'</span>'+btn('tide',s.high?'Lower tide':'Raise tide','','',!safe(c,s.pos))+'</div></div>'
}
const markerTypes=['sunbell','moonlamp','valve'];
function vaultView(c,s){
 const clues=markerTypes.map((k,i)=>'<div class="range">'+art(k,stampName[k])+'<b>'+c.ranges[i]+'</b></div>').join('');
 const tiles=Array.from({length:25},(_,i)=>{
  const j=c.pins.indexOf(i);
  if(j>=0)return inert(art(markerTypes[j]),'stone',stampName[markerTypes[j]]+' at '+addr(i)+', distance '+c.ranges[j]);
  const sel=i===s.sel;
  return btn('cell'+i,sel?(s.opened?art('vault'):icon('aim')):'','digTile '+(sel?'selected':''),'Search '+addr(i)+(sel?', selected':''))
 }).join('');
 return '<div class="withControls"><div class="ranges">'+clues+'</div>'+labels(5,tiles,'vault')+btn('dig',s.sel<0?'Choose a square':s.opened?'Chest open':'Dig at '+addr(s.sel),'gold','',s.sel<0||s.opened)+'</div>'
}
function message(c,s){
 if(page===0||page===4){
  const flow=flowing(c,s),n=c.ends.filter(i=>flow.has(i)).length;
  return n+' / '+c.ends.length+(page?' valves flowing':' bells ringing')
 }
 if(page===1)return total(s.mask)+' / 9 lanterns lit';
 if(page===2)return s.got===3?'Both pearls found. Cross the whirlpool.':total(s.got)+' / 2 pearls · Tap a lit tile to slide';
 if(page===3)return s.sel<0?'Select a strip. Ticks show matching ends.':'Tap a second strip to swap, or flip this one.';
 if(page===5)return s.got?(s.high?'Lower the tide to open the gate.':'Pearl found. Reach the gate.'):(safe(c,s.pos)?'Move to a lit tile or change the tide.':'Find a stone to change the tide.');
 return s.sel<0?'Count from each marker.':'Does each distance match?'
}
function paint(){
 const {c,s,won}=current,old=document.activeElement?.dataset?.k;
 save();heading();paintTarget();
 $('board').innerHTML=[renderPipes,lamps,moveMap,bands,renderPipes,moveMap,vaultView][page](c,s);
 const buttons=[...$('board').querySelectorAll('button')];
 document.body.classList.toggle('solved',won);
 if(won)buttons.forEach(b=>b.disabled=true);
 const tip=buttons.find(b=>b.dataset.k===focusMove);if(tip)tip.classList.add('glow');
 $('feedback').className=won?'won':warning?'oops':'';
 $('feedback').innerHTML=won?btn('result',icon('check')+'Solved · Continue','gold'):warning||message(c,s);
 $('undo').disabled=won||current.history.length<=current.anchor;
 $('hint').disabled=won;
 if(old)buttons.find(b=>b.dataset.k===old&&!b.disabled)?.focus({preventScroll:true})
}
function move(k,assist=false){
 if(current.won)return;
 const {c,s}=current,n=act(page,c,s,k);
 focusMove='';warning='';
 if(!n){
  if(k==='dig'&&s.sel!==-1){
   const missed=c.pins.findIndex((i,j)=>dist(s.sel,i)!==c.ranges[j]);
   const stone=markerTypes[missed];
   warning='The '+stampName[stone]+' is '+dist(s.sel,c.pins[missed])+' steps away here. Look for '+c.ranges[missed]+'.';
   current.tries++;tone(4)
  }else if(page===2||page===5)warning='That way is blocked. Choose a lit tile.';
  paint();return
 }
 current.history.push(s);current.moves.push(k);current.s=n;
 current.won=cleared(page,c,n);
 if(current.won){
  recordResult(page,current);
  if(practice&&storyWins.has(page)&&!storyFlags.has(page)&&!guidedRun(current)&&reefCount(page,current)===current.target){
   session.flag(page);storyFlags.add(page)
  }
  paint();tone(3);result();return
 }
 if(assist)return;
 if((page===2||page===5)&&n.got!==s.got)tone(2);else tone(1);
 paint();
 if(page===2||page===5){
  const pawn=document.querySelector('.pawn');
  if(pawn&&s.pos!==n.pos&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const span=document.querySelector('.voyage .grid').getBoundingClientRect().width/5;
   const x=(s.pos%5-n.pos%5)*span,y=(Math.floor(s.pos/5)-Math.floor(n.pos/5))*span;
   pawn.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(0,0)'}],{duration:page===2?235:125,easing:'ease-out'})
  }
 }
}
function undo(){
 if(current.history.length<=current.anchor||current.won)return;
 current.s=current.history.pop();current.moves.pop();focusMove='';warning='';paint()
}
function hint(raise=true){
 if(current.won)return;
 if(raise)current.tips=Math.min(3,current.tips+1);
 const n=current.tips,h=guidance(page,current.c,current.s);
 const copy=n===3?h.text:episodes[page].tips[n-1];
 const note=n===3&&targets&&!guidedRun(current)?'<p class="aside">Make the move yourself to stay eligible for a flag. Automatic moves still count towards solving the puzzle.</p>':'';
 const guided=n===3&&(current.moves.length>=3||current.tries>=2||current.helps>=2);
 focusMove=n===3?h.k:'';paint();
 show('<div class="meta">HINT '+n+' / 3</div><h2 id="popTitle">'+['A little nudge','Look closer','Your next move'][n-1]+'</h2><p>'+copy+'</p>'+note+'<div class="actions">'+btn('close','Try it','gold')+(n<3?btn('hint','Next hint'):btn('step','Show this move'))+(guided?btn('help','Finish with help','plain'):'')+'</div>')
}
function assist(){
 hide();current.assisted=true;
 for(let t=0;t<48&&!current.won;t++)move(guidance(page,current.c,current.s).k,true)
}
function reset(shuffle){
 if(shuffle&&!practice)return;
 let d=reefFresh(page,shuffle?getSeed():current.seed);
 if(shuffle){
  for(let t=0;t<20&&JSON.stringify(d.c)===JSON.stringify(current.c);t++)d=reefFresh(page,getSeed());
  d.medal=current.medal;d.perfect=current.perfect
 }else reefKeep(page,current,d);
 bank[page]=d;openGame(page)
}
const flag=()=>art('flag','','flag');
function moveLabel(n){
 return n+(page===6?(n===1?' dig':' digs'):(n===1?' move':' moves'))
}
function paintTarget(){
 $('number').hidden=targets;
 $('target').hidden=!targets;
 document.body.classList.toggle('targets',targets);
 if(!targets)return;
 const n=reefCount(page,current);
 $('target').innerHTML='<span>'+moveLabel(n)+'</span><b>'+flag()+'Target '+current.target+'</b>';
 $('target').setAttribute('aria-label',moveLabel(n)+', target '+current.target+'. About move targets')
}
function targetDetails(){
 const rules=[
  'Each quarter turn counts once.',
  'Each lantern tap counts once, however many lights change.',
  'A slide counts once, no matter how far you travel.',
  'Each swap or flip counts once. Selecting a strip is free.',
  'Each quarter turn counts once.',
  'Each step and each tide change counts once.',
  'Only digging counts. You can check as many squares as you like. Undo changes your selection, but every dig still counts.'
 ];
 const best=current.best===null?'':'<p class="best">Best on this layout · '+moveLabel(current.best)+'</p>';
 const undo=page===6?'':' Undo reverses your last action.';
 show('<div class="meta">'+flag()+'Optional target</div><h2 id="popTitle">'+moveLabel(current.target)+' for a perfect solve</h2>'+
  '<p>'+rules[page]+undo+'</p>'+best+
  '<p class="note">Earn a flag by matching the shortest solution yourself. Hints are fine. If the game makes a move for you, you can still finish and try again. There’s no move limit.</p>'+
  '<div class="actions">'+btn('close','Back to puzzle','gold')+btn('toggleTargets','Hide targets','plain')+'</div><p class="aside">You can turn targets back on in '+(practice?'Puzzles':'Reset')+'.</p>')
}
function targetSwitch(){
 return '<button class="targetSwitch" role="switch" aria-label="Move targets" aria-checked="'+targets+'" data-k="toggleTargets">'+flag()+'Move targets<b>'+(targets?'On':'Off')+'</b></button>'
}
function renderRows(){
 $('puzzleRows').innerHTML=episodes.map((p,i)=>{
  const d=bank[i],earned=targets&&storyFlags.has(i);
  const status=earned?'Story flag':storyWins.has(i)?'Story solved':p.place;
  const badge=earned||targets&&d.perfect?art('flag',earned?'Perfect story solve':'Perfect practice solve','flag'):d.medal?icon('check'):'<em>'+(d.moves.length?'Resume':'Play')+'</em>';
  return btn('go'+i,art(p.icon)+'<span><b>'+p.title+'</b><small>'+status+'</small></span>'+badge,page===i?'current':'')
 }).join('');
 $('perfectCount').textContent=targets?' · '+storyFlags.size+(storyFlags.size===1?' story flag':' story flags'):''
}
function menu(){
 if(!practice)return exit();
 show('<div class="meta"><span>'+count()+' / 7 practice<span id="perfectCount"></span></span></div><h2 id="popTitle">The Tide Awakens</h2>'+targetSwitch()+'<div id="puzzleRows" class="list"></div><p class="note">Earn flags on cleared story puzzles. Practice never advances quests or grants rewards.</p><div class="actions">'+btn('return','Return to story','gold')+'</div>');
 renderRows()
}
function resultStats(){
 if(!targets)return '';
 const used=reefCount(page,current),guided=guidedRun(current);
 const perfect=!guided&&used===current.target;
 const detail=perfect?'Perfect solve':guided?'Guided solve':'Target '+current.target;
 const caption=guided?'Try the same layout without automatic moves to earn a flag.':
  perfect&&practice&&!storyWins.has(page)?'Clear this puzzle in Story Mode to keep a flag.':
  current.best<used?'Best on this layout · '+moveLabel(current.best):'';
 return '<div class="runStats'+(perfect?' perfect':'')+'">'+(perfect?flag():'')+detail+'<span>'+moveLabel(used)+'</span></div>'+(caption?'<p class="aside">'+caption+'</p>':'')
}
function result(){
 const p=episodes[page];
 const replay=btn('retry','Try again','','Try again on the same layout');
 const options=practice?'<div class="line replays">'+replay+btn('shuffle','New combination')+'</div>'+btn('menu','Puzzle list','plain'):replay;
 const caption=practice?'PRACTICE COMPLETE':guidedRun(current)?'COMPLETED WITH HELP':'PUZZLE SOLVED';
 const headline=['The bells sing!','The lanterns shine!','Safe passage!','Signal restored!','Low tide!','The gate opens!','The fourth knock!'][page];
 show(art(p.icon,'','prize')+'<div class="meta">'+caption+'</div><h2 id="popTitle">'+headline+'</h2><p>'+p.win+'</p>'+resultStats()+'<div class="actions">'+btn('return','Return to story','gold')+options+'</div>')
}
function showReset(){
 const copy=practice?'Retry this layout or draw a new combination. Your other puzzles will stay as they are.':current.medal?'Try the same layout again. You’ll keep your earlier solve when you return to the story.':'Start over with the same combination.';
 show('<div class="meta">'+episodes[page].place+'</div><h2 id="popTitle">Start over?</h2><p>'+copy+'</p><div class="actions">'+btn('retry','Same layout','gold')+(practice?btn('shuffle','New combination'):'')+targetSwitch()+btn('close','Cancel','plain')+'</div>')
}
function bindControls(){
$('pop').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const k=b.dataset.k;
 if(k==='close')return hide();
 if(k==='return')return exit();
 if(k==='toggleTargets'){
  targets=!targets;session.setTargets(targets);paintTarget();
  if(b.getAttribute('role')==='switch'){
   b.setAttribute('aria-checked',String(targets));
   b.querySelector('b').textContent=targets?'On':'Off';
   if(practice&&$('puzzleRows'))renderRows()
  }else hide();
  return
 }
 if(k==='hint')return hint();
 if(k==='step'){hide();current.helps++;return move(guidance(page,current.c,current.s).k)}
 if(k==='help')return show('<div class="meta">GUIDED FINISH</div><h2 id="popTitle">Reveal the solution?</h2><p>This will finish the current puzzle. You can try it again before returning to the story.</p><div class="actions">'+btn('solve','Show solution','gold')+btn('close','Keep trying')+'</div>');
 if(k==='solve')return assist();
 if(k==='retry')return reset(false);
 if(!practice)return;
 if(k==='shuffle')return reset(true);
 if(k==='menu')return menu();
 if(k.startsWith('go'))return openGame(Number(k.slice(2)))
};
$('board').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)move(b.dataset.k)};
$('feedback').onclick=e=>{if(e.target.closest('button')&&current.won)result()};
$('storyBtn').onclick=()=>{
 const p=episodes[page];
 show('<img class="face" alt="" src="'+portrait(p.guide)+'"><h2 id="popTitle">'+p.who+'</h2><p>'+p.line+'</p><div class="actions">'+btn('close','Back to puzzle','gold')+'</div>')
};
$('target').onclick=targetDetails;
$('sound').onclick=()=>{sound=!sound;heading();tone(0)};
$('undo').onclick=undo;$('hint').onclick=()=>hint();$('log').onclick=()=>menu();
$('reset').onclick=showReset;
document.addEventListener('keydown',e=>{
 if($('pop').open||e.ctrlKey||e.metaKey||e.altKey)return;
 if((page===2||page===5)&&e.key.startsWith('Arrow')){e.preventDefault();if(!e.repeat)move(e.key.slice(5).toLowerCase())}
 if(e.key==='Escape'){e.preventDefault();menu()}
});
}
if(session){
 if(practice){
  episodes.forEach((_,i)=>bank[i]=reefFresh(i,getSeed()))
 }else{
  bank[page]=reefRestore(page,session.seed,session.saved);
  $('log').removeAttribute('aria-haspopup')
 }
 bindControls();openGame(page);session.ready();
 if(practice)menu();
 else if(current.won)result()
}
