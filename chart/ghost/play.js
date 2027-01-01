'use strict';
const region=pack?.region??'Aurora Spine & Frostlock Pass';
const award=pack?.award??'Gold Mastery';
const medalIcon=pack?.medal??goldMedal;
const episodes=pack?.episodes??[
 ['Rescue Radio','Frosthorn','Frosthorn','Frosthorn stops. Riven’s voice crackles on the radio. He’s right beside you, holding its battery.',
  '“We lost the trail.” Two more voices break through. Tali and Wes are out on the ice.','radio'],
 ['Whiteout Rescue','riven','Riven','“See those red flares? That’s Tali and Wes. Don’t follow the blue lights. They lead straight over the edge.”',
  'Back at camp, Wes points to a line of smoke. An airship came down on the next ridge.','sled'],
 ['Black Box','Glacierfang','Glacierfang','Glacierfang paws at a black box half buried in the wreck. Its last picture is in pieces.',
  'The wreck comes into focus. A cable runs from the ship to a steel bunker under the ice.','blackbox'],
 ['Bunker Cipher','lyra','Dr Lyra','“If the bunker seals, check the dials.” The voice on the recorder is Lyra’s. Her notes are still legible.',
  'The locks click open. Someone in a white mask is reaching for the tape.','lock'],
 ['Twin Voices','riven','Riven','“I said ‘us’ on that call. Who’s with me in three days?” The listening post picks up a second voice.',
  '“I should’ve let you answer in the bunker.” Riven pulls the headphones off. Three knocks echo from the frozen falls.','echo'],
 ['Echo Chamber','Frosttitan','Frosttitan','A knock from Frosttitan shakes the ice. A thread of light runs through the crystals beneath the falls.',
  '“Riven, hold on!” It’s the Masked Seeker. “It follows voices.” You’ll have to warn them with light.','prism'],
 ['Beacon Clock','riven','Riven','“Two red flashes, a pause, then one more. If we time this right, we’ll both see the safe path.”',
  'The beacon is set for three days from now. The red flares are ready to send.','clock']
];
const by=id=>document.getElementById(id);
const ids=range(7),listOrder=pack?.order??ids;
const freshSeed=()=>Math.floor(Math.random()*4294967296);
const session=window.frameElement?.[pack?.session??'ghostSession'];
const practice=session?.practice===true,storyWins=new Set(session?.won);
const collections={standard:[],expert:[]};
let page=session?.page??0,mode='standard',bank,targets=session?.targets!==false;
let sound=false,soundCtx,highlight='',dialogKind='',returned=false;
const expert=()=>mode==='expert';
const difficulty=()=>expert()?'Expert':'Standard';
const area=pack?.area??(i=>i<4?'Aurora Spine':'Frostlock Pass');
function game(id=page){return sets[mode][id]}
function here(){return bank[page]}
const solved=()=>game().win(here().c,here().s);
const count=field=>bank.filter(d=>d[field]).length;
const cleared=()=>modes.some(m=>collections[m][page].won);
function selectMode(next,keepList=false){
 if(returned||!modes.includes(next))return;
 mode=next;bank=collections[mode];
 document.body.dataset.mode=mode;
 by('standard').setAttribute('aria-pressed',String(!expert()));
 by('expert').setAttribute('aria-pressed',String(expert()));
 openBoard(page,keepList)
}
function switchMode(next){
 if(next!==mode)selectMode(next,by('pop').open&&dialogKind==='menu')
}
function save(){
 if(practice||returned)return;
 session.update(checkpoint(page,session.seed,mode,{
  standard:collections.standard[page],expert:collections.expert[page]
 }))
}
function exit(){
 if(returned)return;
 stopGuide();returned=true;
 if(soundCtx)soundCtx.close().catch(()=>{});
 if(practice||!cleared())return session.back();
 const results={};
 for(const m of modes){
  const d=collections[m][page];
  if(d.won)results[m]=d.perfect
 }
 session.finish(results)
}
function chime(high=false,button=''){
 if(!sound)return;
 try{
  const c=soundCtx??=new(window.AudioContext||window.webkitAudioContext)();
  if(c.state==='suspended')c.resume().catch(()=>{});
  const t=c.currentTime;
  // Short radio effects from a single glissando and a soft impact.
  const strike=(type,hz,end,duration,volume)=>{
   const o=c.createOscillator(),a=c.createGain();
   o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
   a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(volume,t+.004);
   a.gain.exponentialRampToValueAtTime(.0001,t+duration);
   o.connect(a);a.connect(c.destination);o.start(t);o.stop(t+duration+.01)
  };
  if(high){strike('sine',370,1620,.38,.065);strike('triangle',740,3240,.32,.018);return}
  const [hz,end,d]=[[380,126,.11],[280,620,.17],[1190,94,.14],[840,932,.09],[210,86,.09],[360,240,.19],[440,button.startsWith('p')?1020:660,.19]][page];
  strike('triangle',hz,end,d,.05);strike('sine',155,75,.07,.065)
 }catch{}
}
function stepText(n){return n+(n===1?' move':' moves')}
function updateHeader(){
 by('sound').innerHTML=icon(sound?'sound':'mute');
 by('sound').setAttribute('aria-label',sound?'Mute sounds':'Play sound effects');
 by('sound').setAttribute('aria-pressed',String(sound));
 const total=flagCount();
 by('master').innerHTML=medalIcon+'<span>'+total+'/14</span>';
 by('master').setAttribute('aria-label',award+' · '+total+' of 14 Perfect Move flags');
 by('master').classList.toggle('earned',total===14);
 if(practice){
  by('list').innerHTML=icon('tiles')+'Puzzles';
  by('list').setAttribute('aria-label','Puzzles · '+difficulty()+' · '+count('won')+' of 7 solved')
 }else{
  by('list').innerHTML=cleared()?icon('check')+'Return':icon('close')+'Back';
  by('list').setAttribute('aria-label','Return to story')
 }
 const d=here();
 by('target').innerHTML=`<span>${stepText(used(d))}</span>${targets?'<strong>'+flag+'<span class="target-label">Target</span> '+d.target+'</strong>':''}`;
 by('target').setAttribute('aria-label',stepText(used(d))+(targets?', target '+d.target:'')+'. About move targets')
}
function render(message=''){
 const d=here(),el=by('board'),active=document.activeElement?.dataset?.k;
 updateHeader();
 const [html,note]=game().render(d.c,d.s);
 el.innerHTML=html;
 const marked=highlight&&el.querySelector('[data-k="'+highlight+'"]');
 if(marked)marked.classList.add('highlight');
 const prev=active&&el.querySelector('[data-k="'+active+'"]');
 if(prev&&!prev.disabled)prev.focus({preventScroll:true});
 by('status').textContent=message||(marked?'Try the highlighted move.':note);
 by('undo').disabled=d.moves.length<=d.anchor||solved();
 by('hint').innerHTML=solved()?icon('check')+'Result':icon('hint')+'Hint';
}
function openBoard(i,keepList=false){
 stopGuide();
 if(returned||!ids.includes(i)||(!practice&&i!==session.page))return;
 if(!keepList)hide();
 page=i;
 highlight='';
 const [title,art,name,quote]=episodes[i];
 document.body.dataset.board=i;
 document.body.classList.toggle('monster',/^[A-Z]/.test(art));
 const src=art==='Tideclaw'&&name==='Tide'?'../../assets/lyra/portrait.webp':(/^[A-Z]/.test(art)?'../../artwork/roster-v2/':'../../assets/story/')+art+'.webp';
 by('portrait').src=src;by('portrait').alt=name;
 by('story').innerHTML='<img alt="" src="'+src+'">';
 by('name').textContent=name;by('quote').textContent=quote;
 by('area').textContent=area(i);
 by('title').textContent=title;by('task').textContent=game().task;
 save();render();if(keepList)menu();else if(solved())result();
}
function animateMove(k){
 if(!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const el=by('board').querySelector('[data-k="'+k+'"]');
 el?.animate?.([{filter:'brightness(1.6) drop-shadow(0 0 6px #7effff)'},{filter:'brightness(1)'}],{duration:245})
}
function move(k,auto=false){
 if(!auto)stopGuide();
 if(returned||solved())return;
 const d=here(),s=game().next(d.c,d.s,k);
 if(s==null)return;

 highlight='';d.s=s;d.moves.push(k);if(auto)d.guided=true;
 const win=solved(),before=win?flagCount():0;
 if(!practice)compact(page,d,game());
 if(win){
  recordWin(d);
  if(practice&&eligible(page))session.credit(page,mode,d.perfect)
 }
 save();render();animateMove(k);chime(win,k);if(win)result(before===13&&flagCount()===14)
}
function undo(){
 stopGuide();
 if(returned||here().moves.length<=here().anchor||solved())return;
 const d=here();d.moves.pop();highlight='';
 d.s=playTo(page,d.c,d.moves,game());save();render()
}
function retry(newBoard){
 if(returned||newBoard&&!practice)return;
 const old=here();
 let d=initial(page,newBoard?freshSeed():old.seed,mode);
 if(newBoard)for(let i=0;i<128&&JSON.stringify(d.c)===JSON.stringify(old.c);i++)
  d=initial(page,(d.seed+0x9e3779b9)>>>0,mode);
 d.won=old.won;d.perfect=old.perfect;
 if(!practice&&old.won){
  // A second attempt must not forfeit a clear or replace a better flag.
  const improved=solved()&&(!old.prior||(!old.guided&&used(old)===old.target));
  d.prior=improved?encode(old):old.prior
 }
 bank[page]=d;openBoard(page)
}
function hide(){if(by('pop').open)by('pop').close();dialogKind=''}
function show(kind,title,html,meta=region){
 stopGuide();dialogKind=kind;by('pop').dataset.kind=kind;
 by('content').innerHTML=slot('close',icon('close'),'close','Close')+
 `<div class="meta">${meta}</div><h2 id="dialogTitle">${title}</h2>${html}`;
 if(!by('pop').open)by('pop').showModal();
 by('content').scrollTop=0;
 by('dialogTitle').setAttribute('tabindex','-1');by('dialogTitle').focus({preventScroll:true})
}
const primary=(k,label)=>slot(k,label,'primary');
const actions=html=>'<div class="actions">'+html+'</div>';
// Completion on a locked practice board is temporary. Only count flags
// already earned in the world or on the current story interaction.
function eligible(i){return !practice||session.canEarn!==false&&storyWins.has(i)}
function earned(m,i){
 return session[m].perfect.includes(i)||(eligible(i)&&!!collections[m][i]?.perfect)
}
function progressFor(m){return ids.map(i=>earned(m,i))}
function flagCount(m){
 if(m)return ids.filter(i=>earned(m,i)).length;
 return flagCount('standard')+flagCount('expert')
}
function mastery(){
 const n=flagCount(),earned=n===14;
 return '<div class="mastery'+(earned?' earned':'')+'" role="status">'+medalIcon+'<div><b>'+award+(earned?' unlocked':'')+'</b><span>'+n+' / 14 Perfect Move flags</span><div class="bar"><i style="width:'+100*n/14+'%"></i></div></div></div>'
}
function medals(){
 const std=progressFor('standard'),exp=progressFor('expert');
 const cell=(i,m,ok)=>{
  const label=episodes[i][0]+', '+(m==='st'?'Standard':'Expert')+(ok?', flag earned':'');
  if(!practice)return '<span class="mark" aria-label="'+label+'">'+(ok?flag:'–')+'</span>';
  return slot(m+i,ok?flag:'<span>Play</span>',ok?'marked':'',label)
 };
 const note=!practice?'Earn a flag by meeting the target in each mode. Replay cleared puzzles from More, then Puzzles.':
  session.canEarn===false?'Chapter previews do not save flags.':'Tap a cell to play. You can earn flags once you’ve cleared that puzzle in the story.';
 show('medals','Perfect Moves',mastery()+'<div class="ledger"><span></span><b>Standard</b><b>Expert</b>'+
 listOrder.map(i=>'<span>'+episodes[i][0]+'</span>'+cell(i,'st',std[i])+cell(i,'ex',exp[i])).join('')+
 '</div><p class="caption">'+note+'</p>'+actions(primary('close','Back to puzzle')),pack?.chapter??'The Ghost Transmission')
}
function menu(){
 if(!practice)return exit();
 const rows=listOrder.map(i=>slot('go'+i,
  icon(episodes[i][5])+`<span><b>${episodes[i][0]}</b><small>${area(i)}</small></span>`+
  (targets&&earned(mode,i)?'<span class="badge" aria-label="Perfect Move">'+flag+'</span>':bank[i].won?icon('check'):'<em>'+(bank[i].moves.length?'Resume':'Play')+'</em>'),
  'row '+(i===page?'active':''))).join('');
 const choices='<div class="modes" role="group" aria-label="List difficulty">'+
  modes.map(k=>'<button type="button" data-k="'+k+'" aria-pressed="'+(k===mode)+'">'+(k==='expert'?'Expert':'Standard')+'</button>').join('')+'</div>';
 const note=session.canEarn===false?'Chapter previews do not save flags.':
  'Clear a puzzle in the story to earn flags on replays. Collect all seven in both modes for '+(pack?.award??'the gold badge')+'.';
 show('menu',region,mastery()+choices+'<div class="list">'+rows+'</div><p class="caption">'+note+'</p>'+
  actions(primary('return','Return to story')),count('won')+' / 7 solved'+(targets?' · '+flagCount(mode)+' / 7 flags':''))
}
function info(){
 show('info','Perfect Move',`<p>Finish this board in <b>${stepText(here().target)}</b> to earn a flag. There’s no move limit.</p>
 <p>Hints and Undo are allowed. If the game plays a move for you, retry the board for a fresh chance.</p>`+
 mastery()+actions(primary('close','Back to puzzle')+slot('toggle',targets?'Hide move targets':'Show move targets')),flag+' '+difficulty()+' challenge')
}
function reset(){
 const note=practice?'Keep the layout or try a new one. Your flags will stay saved.':
  cleared()?'You’ll keep your earlier solve when you return to the story.':'Start over with the same combination.';
 show('reset','Reset this puzzle?','<p>'+note+'</p>'+actions(primary('retry','Same layout')+
  (practice?slot('shuffle','New combination'):'')+slot('close','Keep playing')))
}
function hint(){
 if(solved())return result();
 const d=here(),path=game().solve(d.c,d.s);
 const tip=path?game().tip:(game().deadEnd||'No route from here. Undo a move or try the same layout again.');
 show('hint',episodes[page][0],'<p>'+tip+'</p>'+(path?'<p class="caption">Highlights keep your flag chance. Moves played for you count as a guided solve.</p>':'')+actions(path?primary('light','Highlight next move')+slot('step','Play one move for me')+slot('help','Show solution'):primary('back','Undo a step')+slot('retry','Start again')),icon('hint')+' '+difficulty()+' hint')
}
function result(unlocked=false){
 const d=here(),perfect=!d.guided&&used(d)===d.target;
 const meta=d.guided?'Guided solve':targets&&perfect&&eligible(page)?flag+' Perfect Move':'Puzzle solved';
 const n=practice?ids.slice(1).map(i=>listOrder[(i+listOrder.indexOf(page))%7]).find(i=>!bank[i].won):undefined;
 const change=slot(expert()?'standard':'expert',expert()?'Play Standard':'Try Expert','changeMode');
 const again=slot('retry','Try again');
 const controls=practice?
  (n===undefined?'':primary('go'+n,'Next · '+episodes[n][0]))+change+again+slot('shuffle','New combination')+
   slot('menu','Puzzle list')+slot('return','Return to story','plain'):
  primary('return','Return to story')+change+again;
 const note=!eligible(page)?(session.canEarn===false?'Chapter previews do not save flags.':'Clear this puzzle in Story Mode to earn a flag on replays.'):
  !earned(mode,page)?'Try the same layout again to earn a Perfect Move flag.':'';
 show('result',unlocked?'All 14 flags earned!':episodes[page][0],
  '<p>'+episodes[page][4]+'</p><div class="result'+(targets&&perfect?' perfect':'')+'">'+stepText(used(d))+
  (targets?' · Target '+d.target:'')+'</div>'+mastery()+(targets&&note?'<p class="caption">'+note+'</p>':'')+
  actions(controls),difficulty()+' · '+meta)
}
let guideTimer;
function stopGuide(){
 if(guideTimer==null)return;
 window.clearTimeout(guideTimer);guideTimer=null;
 highlight='';render()
}
function demonstrate(path){
 if(!window.setTimeout){for(const k of path)move(k,true);return}
 const queue=path.slice();
 const next=()=>{
  if(!queue.length||solved())return;
  highlight=queue.shift();render('Guided solve · Undo to stop');
  by('undo').disabled=false;
  guideTimer=window.setTimeout(()=>{
   const key=highlight;guideTimer=null;move(key,true);
   if(queue.length&&!solved())guideTimer=window.setTimeout(next,130)
  },540)
 };
 next()
}
function action(k){
 if(returned)return;
 if(k==='return')return exit();
 if(practice&&/^(st|ex)[0-6]$/.test(k)){
  page=+k[2];
  return selectMode(k.startsWith('ex')?'expert':'standard')
 }
 if(k==='standard'||k==='expert')return switchMode(k);
 if(k==='menu')return menu();
 if(k==='close')return hide();
 if(k==='toggle'){targets=!targets;session.setTargets(targets);updateHeader();return hide()}
 if(k==='retry'||k==='shuffle')return retry(k==='shuffle');
 if(k==='back'){hide();return undo()}
 if(/^go[0-6]$/.test(k))return openBoard(+k.slice(2));
 if(k==='help')return show('help','Show the solution?','<p>Watch each move or tap Undo to take over. Guided solves don’t earn flags. Retry for a fresh chance.</p>'+actions(primary('solve','Play the solution')+slot('close','Keep playing')));
 const d=here(),path=game().solve(d.c,d.s);hide();
 if(!path?.length)return;
 if(k==='light'){highlight=path[0];return render()}
 if(k==='step')return move(path[0],true);
 if(k==='solve')demonstrate(path)
}
function bindControls(){
by('standard').onclick=()=>switchMode('standard');
by('expert').onclick=()=>switchMode('expert');
by('board').addEventListener('click',e=>{
 const button=e.target.closest('button[data-k]');
 if(button&&!button.disabled&&!by('pop').open)move(button.dataset.k)
});
by('content').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)action(b.dataset.k)});
by('story').onclick=()=>show('clue',episodes[page][2],'<p>'+episodes[page][3]+'</p>'+actions(primary('close','Back to puzzle')),'Story clue');
by('master').onclick=medals;by('list').onclick=menu;by('target').onclick=info;by('hint').onclick=hint;
by('undo').innerHTML=icon('undo')+'Undo';by('undo').onclick=undo;
by('reset').innerHTML=icon('reset')+'Reset';by('reset').onclick=reset;
by('sound').onclick=()=>{sound=!sound;updateHeader();chime(true)};
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||by('pop').open)return;
 if(e.key==='Escape'){e.preventDefault();return menu()}
 if(e.key.toLowerCase()==='z')undo();
 if(e.key.toLowerCase()==='h')hint()
});
}
if(session){
 if(practice){
  for(const m of modes)for(const i of ids){
   const d=initial(i,freshSeed(),m);
   d.won=session[m].won.includes(i);
   d.perfect=session[m].perfect.includes(i);
   collections[m][i]=d
  }
 }else{
  const saved=restore(page,session.seed,session.saved);
  for(const m of modes)collections[m][page]=saved.boards[m];
  mode=saved.mode;
  by('list').removeAttribute('aria-haspopup')
 }
 bindControls();selectMode(mode,practice&&!session.direct);session.ready()
}else{
 const home=document.createElement('a');
 home.href='../../';home.textContent='Open Scanborn';home.style.color='white';
 document.body.replaceChildren(home)
}
