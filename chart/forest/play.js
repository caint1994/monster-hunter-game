'use strict';
const episodes=[
 ['Willow in Bloom','Mossback','Mossback','Mossback nudges a bud. The flowers beside it open, but the one in front snaps shut.',
  'Open all nine flowers. Tap a tile to flip it and its neighbours above, below and on either side.',
  'A corner touches just two neighbours. The middle touches four. Two taps on the same flower cancel out.',
  'The willow lights up. Mossback follows the glow towards the birch grove.','flower'],
 ['Birch Leaf Order','riven','Riven','The wind’s mixed up the leaves. I remember which ones fell first. Here, I wrote it down.',
  'Each clue shows which leaf comes first. Swap neighbours until all four clues match.',
  'Which leaf never comes second in a clue? Move it to the far left first.',
  'The birch rustles. A second trail of light runs under your feet.','leaf'],
 ['Cedar Branches','terra','Guardian Terra','The oldest cedar on Fernway feeds the whole grove. Look for the acorn at its heart.',
  'Tap branches to turn them clockwise. Join all nine tiles to the golden acorn.',
  'No branch can point off the edge. Fit the corners first, then look for branches with three tips.',
  'The cedar wakes. When all three altars glow, the roots can carry you between flowers.','branch'],
 ['Briarhorn’s Print','Briarhorn','Briarhorn','A hoofprint! The torn barcode has a faint grid on the back. Orla holds it up to the light.',
  'Tap to mark the print. Each number gives the length of one unbroken group in that row or column.',
  'A line of five fills the whole row. For four, the middle three squares must be marked. Tap again to erase.',
  'The print matches the trail by the bridge. Briarhorn is caught in the thorns. Orla needs your help.','print'],
 ['Nursery Sluice','Blazetail','Blazetail','Smoke drifts over the seedlings. Beyond the nursery fence, a burning tail flickers in the reeds.',
  'Tap a gate to send its water to the next bed. Match the three amounts without overflowing.',
  'Start with the three-drop gate. Only a bed that needs at least three drops can take it. Gates cycle through Dew, Fern and Sun.',
  'Water pours into the beds. The seedlings are safe. It’s time to lead Blazetail away.','drop'],
 ['Highbough Chimes','lyra','Archivist Ivy','The bridge is swaying. Nora has scratched a little pattern into the beam above her bells.',
  'Ring the first symbol. Follow each arrow from the last correct bell. A double arrow means two places.',
  'Count from the bell marked in gold. Skip one bell when you see two arrowheads.',
  'A second note answers from below. Amber begins to glow between the roots.','bell'],
 ['Rootheart Bridge','Oaklord','Oaklord','Three beats. A pause. Deep under Verdant Hollow, something is waiting for an answer.',
  'Grow from the sprout through Dew, Fern, Sun and Bloom in order. Never cross your vine.',
  'Plan backwards from the pink flower. Leave a way from the sun to the flower, even if you need to approach the sun from another side.',
  'The vine stretches over the water. On the far bank, Oaklord opens its eyes.','vine']
];
const expertClues=[
 ['Open all 16 flowers. Each tap flips its tile and its neighbours above, below and on either side.',
  'Try a few taps in the top row. For every closed bud left there, tap directly below it. Repeat down the rows. If the bottom row has buds left, try a different start.'],
 ['Swap neighbouring leaves until all five clues match. Watch for both “before” and “after”.',
  'Read each “after” clue backwards. Which leaf never comes later than another? Slide it all the way left.'],
 ['Tap branches to turn them clockwise. Connect all 16 tiles to the golden acorn.',
  'Fit the corners first. Two single tips can’t point at one another or they’ll be cut off from the rest of the tree.'],
 ['Tap to mark each group in order. Leave at least one blank tile between groups.',
  'Read from the left or the top. A clue of 2 2 fills all but the middle square. Tap a mark again to erase it.'],
 ['Match the water levels in all three beds. Each wheel turns both gates above it to the next symbol.',
  'The gates cycle through Dew, Fern and Sun. Each end gate has just one wheel. Try setting those first, then work inwards.'],
 ['Ring the first symbol. Follow the arrows, but go the opposite way when you see a crescent moon.',
  'Count from the last correct bell. A crescent flips left and right. A double arrow still means two places.'],
 ['Grow through Dew, Fern, Sun and Bloom in order. Collect both amber seeds before Bloom. Never cross your vine.',
  'You can pick up the seeds in either order. Decide which one to visit first and leave space to reach the other.']
];
const by=id=>document.getElementById(id);
const ids=range(7);
const freshSeed=()=>Math.floor(Math.random()*4294967296);
const session=window.frameElement?.forestSession;
const practice=session?.practice===true,storyWins=new Set(session?.won);
const collections={standard:[],expert:[]};
let page=session?.page??0,mode='standard',bank,targets=session?.targets!==false;
let sound=false,soundCtx,highlight='',dialogKind='',returned=false;
const expert=()=>mode==='expert';
const difficulty=()=>expert()?'Expert':'Standard';
const area=i=>i<4?'Fernway':i===5?'Highbough':'Verdant Hollow';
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
 returned=true;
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
  const o=c.createOscillator(),a=c.createGain(),t=c.currentTime;
  o.type=high?'sine':'triangle';o.frequency.setValueAtTime((page===5&&button)?[380,524,710,928][+button[1]]:high?1050:320,t);
  o.frequency.exponentialRampToValueAtTime(page===5&&button?o.frequency.value:high?1360:145,t+.075);
  a.gain.setValueAtTime(.04,t);a.gain.exponentialRampToValueAtTime(.0001,t+(high?.36:.11));
  o.connect(a);a.connect(c.destination);o.start();o.stop(t+.4)
 }catch{}
}
function stepText(n){return n+(n===1?' move':' moves')}
function updateHeader(){
 by('sound').innerHTML=icon(sound?'sound':'mute');
 by('sound').setAttribute('aria-label',sound?'Mute sounds':'Play sound effects');
 by('sound').setAttribute('aria-pressed',String(sound));
 if(practice){
  by('list').innerHTML=icon('map')+'Puzzles <b>'+count('won')+'/7</b>';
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
 if(returned||!ids.includes(i)||(!practice&&i!==session.page))return;
 if(!keepList)hide();
 page=i;
 highlight='';
 const [title,art,name,quote,task]=episodes[i];
 document.body.dataset.board=i;
 document.body.classList.toggle('monster',/^[A-Z]/.test(art));
 const src=(/^[A-Z]/.test(art)?'../../artwork/roster-v2/':'../../assets/story/')+art+'.webp';
 by('portrait').src=src;by('portrait').alt=name;
 by('story').innerHTML='<img alt="" src="'+src+'">';
 by('name').textContent=name;by('quote').textContent=quote;
 by('area').textContent=area(i);
 by('title').textContent=title;by('task').textContent=expert()?expertClues[i][0]:task;
 save();render();if(keepList)menu();else if(solved())result();
}
function animateMove(k){
 if(!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const el=by('board').querySelector('[data-k="'+k+'"]');
 if(page===5)el?.querySelector('svg')?.animate?.([{transform:'rotate(0)'},{transform:'rotate(8deg)'},{transform:'rotate(-7deg)'},{transform:'rotate(0)'}],{duration:300});
 else el?.animate?.([{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:245})
}
function move(k,auto=false){
 if(returned||solved())return;
 const d=here(),s=game().next(d.c,d.s,k);
 if(s==null)return;

 highlight='';d.s=s;d.moves.push(k);if(auto)d.guided=true;
 const win=solved();
 if(!practice)compact(page,d,game());
 if(win){
  recordWin(d);
  if(practice&&storyWins.has(page))session.credit(page,mode,d.perfect)
 }
 save();render();animateMove(k);chime(win,k);if(win)result()
}
function undo(){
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
function show(kind,title,html,meta='Fernway & Verdant Hollow'){
 dialogKind=kind;by('pop').dataset.kind=kind;
 by('content').innerHTML=slot('close',icon('close'),'close','Close')+
 `<div class="meta">${meta}</div><h2 id="dialogTitle">${title}</h2>${html}`;
 if(!by('pop').open)by('pop').showModal();
 by('content').scrollTop=0;
 by('dialogTitle').setAttribute('tabindex','-1');by('dialogTitle').focus({preventScroll:true})
}
const primary=(k,label)=>slot(k,label,'primary');
const actions=html=>'<div class="actions">'+html+'</div>';
function menu(){
 if(!practice)return exit();
 const rows=bank.map((d,i)=>slot('go'+i,
  icon(episodes[i][7])+`<span><b>${episodes[i][0]}</b><small>${area(i)}</small></span>`+
  (targets&&d.perfect?'<span class="badge" aria-label="Perfect solve">'+flag+'</span>':d.won?icon('check'):'<em>'+(d.moves.length?'Resume':'Play')+'</em>'),
  'row '+(i===page?'active':''))).join('');
 const choices='<div class="modes" role="group" aria-label="List difficulty">'+
  modes.map(k=>'<button type="button" data-k="'+k+'" aria-pressed="'+(k===mode)+'">'+(k==='expert'?'Expert':'Standard')+'</button>').join('')+'</div>';
 const note='Earn flags separately on Standard and Expert after clearing each story puzzle. Practice never advances quests.';
 show('menu','Forest puzzles',choices+'<div class="list">'+rows+'</div><p class="caption">'+note+'</p>'+
  actions(primary('return','Return to story')),count('won')+' / 7 solved'+(targets?' · '+count('perfect')+' / 7 flags':''))
}
function info(){
 show('info','Perfect Move',`<p>Finish this board in <b>${stepText(here().target)}</b> to earn a flag. There’s no move limit.</p>
 <p>Hints and Undo are allowed. If the game plays a move for you, retry the board for a fresh chance.</p>`+
 actions(primary('close','Back to puzzle')+slot('toggle',targets?'Hide move targets':'Show move targets')),flag+' '+difficulty()+' challenge')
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
 const tip=path?(expert()?expertClues[page][1]:episodes[page][5]):'This vine can’t reach the flower. Undo the last turn and try a different path.';
 show('hint',episodes[page][0],'<p>'+tip+'</p>'+actions(path?primary('light','Highlight next move')+slot('step','Play one move for me')+slot('help','Show solution'):primary('back','Undo a step')+slot('retry','Start again')),icon('hint')+' '+difficulty()+' hint')
}
function result(){
 const d=here(),perfect=!d.guided&&used(d)===d.target;
 const meta=d.guided?'Guided solve':targets&&perfect?flag+' Perfect solve':'Puzzle solved';
 const n=practice?ids.slice(1).map(i=>(i+page)%7).find(i=>!bank[i].won):undefined;
 const change=slot(expert()?'standard':'expert',expert()?'Play Standard':'Try Expert','changeMode');
 const again=slot('retry','Try again');
 const controls=practice?
  (n===undefined?'':primary('go'+n,'Next · '+episodes[n][0]))+change+again+slot('shuffle','New combination')+
   slot('menu','Puzzle list')+slot('return','Return to story','plain'):
  primary('return','Return to story')+change+again;
 const note=!perfect?'Try the same layout again to earn a Perfect Move flag.':
  practice&&!storyWins.has(page)?'Clear this puzzle in Story Mode to keep a flag.':'';
 show('result',practice&&count('won')===7?'The forest is awake!':episodes[page][0],
  '<p>'+episodes[page][6]+'</p><div class="result'+(targets&&perfect?' perfect':'')+'">'+stepText(used(d))+
  (targets?' · Target '+d.target:'')+'</div>'+(targets&&note?'<p class="caption">'+note+'</p>':'')+
  actions(controls),difficulty()+' · '+meta)
}
function action(k){
 if(returned)return;
 if(k==='return')return exit();
 if(k==='standard'||k==='expert')return switchMode(k);
 if(k==='menu')return menu();
 if(k==='close')return hide();
 if(k==='toggle'){targets=!targets;session.setTargets(targets);updateHeader();return hide()}
 if(k==='retry'||k==='shuffle')return retry(k==='shuffle');
 if(k==='back'){hide();return undo()}
 if(/^go[0-6]$/.test(k))return openBoard(+k.slice(2));
 if(k==='help')return show('help','Show the solution?','<p>You can replay this board afterwards. A guided solve won’t earn a flag.</p>'+actions(primary('solve','Finish with help')+slot('close','Keep playing')));
 const d=here(),path=game().solve(d.c,d.s);hide();
 if(!path?.length)return;
 if(k==='light'){highlight=path[0];return render()}
 if(k==='step')return move(path[0],true);
 if(k==='solve')for(const step of path)move(step,true)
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
by('list').onclick=menu;by('target').onclick=info;by('hint').onclick=hint;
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
 bindControls();selectMode(mode,practice);session.ready()
}else{
 const home=document.createElement('a');
 home.href='../../';home.textContent='Open Scanborn';home.style.color='white';
 document.body.replaceChildren(home)
}
