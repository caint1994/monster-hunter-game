'use strict';
const episodes=[
 ['West Signal','cinder','Warden Cinder','The ore train’s stuck on the lift. Those little lamps tell you which light goes on each line.',
  'Match each row to the symbol on its left. Tap a brass dial to turn the four lights around it clockwise.',
  'Try the corners first. Each corner can only be moved by one dial.',
  'The west signal clicks into place. Across the valley, the lift begins to turn.','turn'],
 ['Blazetail’s Trail','Blazetail','Blazetail','The crate is empty. A flash of orange darts behind the scorched beams.',
  'Tap each print once, starting beside the crate. Move up, down or sideways and finish at the flame.',
  'Keep a way out of each corner. If an empty print gets cut off, retrace your last step with Undo.',
  'Blazetail is stranded on the burning bridge. Now you know where to find it.','crate'],
 ['East Signal','riven','Riven','Those dials share a chain. I turned one and the next one spun with it!',
  'Point all three needles up. Each switch turns its pair a quarter turn clockwise.',
  'Look at which dial needs the most turns. A needle pointing right needs three more turns.',
  'The east signal glows green. A whistle echoes back from the ridge.','dial'],
 ['Rail Vault','cinder','Warden Cinder','The pass is on that gold trolley. The other wagons are blocking the exit.',
  'Tap the ends of the wagons to move them one space. Get the gold trolley to the right edge.',
  'Find the wagon blocking the centre line. Work out which end needs space before you move it.',
  'The trolley rolls out with the pass. The first ore train whistles for Emberfall.','rail'],
 ['Runaway Cart','Cragclaw','Cragclaw','Cragclaw is caught in a coupling! Rook points to the weights stamped on the brake panel.',
  'Add up each wagon’s load using the key. Lock the brakes from lightest to heaviest.',
  'Count every piece of ore, even when the same symbol appears twice. A full wagon can still be the lightest.',
  'The wheels grind to a halt. Cragclaw is still trapped. You can reach it now.','cart'],
 ['Fireglass Lens','lyra','Dr Lyra','Lumi’s fireglass catches a thread of sunlight. Let’s see what’s hidden in the ink.',
  'Tap mirrors to guide the beam through every blue crystal and into the gold socket.',
  'Follow the beam from the bright spark. Mirrors turn the light at right angles. Try one near the start.',
  'The glass throws a black star onto the wall. It’s the same mark that was on the crate.','lens'],
 ['Cool the Crossing','Infernodrake','Infernodrake','Two tremors shake the cave. Beyond the molten stone, Infernodrake opens one eye.',
  'Get exactly 4 units in tank A. Each pour ends when the source empties or the other tank fills.',
  'Try leaving a little water behind. Empty the full tank, then pour the leftover water back in.',
  'Steam lifts from the basalt. The path to the Heart of the Crater is clear.','tank']
];
const by=id=>document.getElementById(id);
const session=window.frameElement?.emberSession,practice=session?.practice===true;
const storyWins=new Set(session?.won),storyFlags=new Set(session?.perfect);
const ids=range(7),bank=[];
const freshSeed=()=>Math.floor(Math.random()*4294967296);
let page=session?.page??0,targets=session?.targets!==false,sound=false,soundCtx,highlight='',returned=false;
const area=i=>i<4?'Cinder Cut':'Emberfall';
const here=()=>bank[page];
const solved=()=>games[page].win(here().c,here().s);
const count=field=>bank.filter(d=>d[field]).length;
function save(){
 if(!practice&&!returned)session.update(checkpoint(page,here()))
}
function exit(){
 if(returned)return;
 returned=true;
 if(soundCtx)soundCtx.close().catch(()=>{});
 const d=here();
 if(!practice&&d.won&&(solved()||d.prior))session.finish(d.perfect);
 else session.back()
}
function chime(high=false){
 if(!sound)return;
 try{
  const c=soundCtx??=new(window.AudioContext||window.webkitAudioContext)();
  if(c.state==='suspended')c.resume().catch(()=>{});
  const o=c.createOscillator(),a=c.createGain(),t=c.currentTime;
  o.type=high?'sine':'triangle';o.frequency.setValueAtTime(high?1050:320,t);
  o.frequency.exponentialRampToValueAtTime(high?1360:145,t+.075);
  a.gain.setValueAtTime(.04,t);a.gain.exponentialRampToValueAtTime(.0001,t+(high?.36:.11));
  o.connect(a);a.connect(c.destination);o.start();o.stop(t+.4)
 }catch{}
}
function stepText(n){return n+(n===1?' move':' moves')}
function updateHeader(){
 by('sound').innerHTML=icon(sound?'sound':'mute');
 by('sound').setAttribute('aria-label',sound?'Mute sounds':'Play sound effects');
 by('sound').setAttribute('aria-pressed',String(sound));
 by('list').innerHTML=practice?icon('map')+'Puzzles <b>'+count('won')+'/7</b>':
   here().won?icon('check')+'Return':icon('close')+'Back';
 const d=here();
 by('target').innerHTML=`<span>${stepText(used(d))}</span>${targets?'<strong>'+flag+' Target '+d.target+'</strong>':''}`;
 by('target').setAttribute('aria-label',stepText(used(d))+(targets?', target '+d.target:'')+'. About move targets')
}
function render(message=''){
 const d=here(),el=by('board'),active=document.activeElement?.dataset?.k;
 updateHeader();
 const [html,note]=panels[page](d.c,d.s);
 el.innerHTML=html;
 const marked=highlight&&el.querySelector('[data-k="'+highlight+'"]');
 if(marked)marked.classList.add('highlight');
 const prev=active&&el.querySelector('[data-k="'+active+'"]');
 if(prev&&!prev.disabled)prev.focus({preventScroll:true});
 by('status').textContent=message||(marked?'Try the highlighted move.':note);
 by('undo').disabled=d.moves.length<=d.anchor||solved();
 by('hint').innerHTML=solved()?icon('check')+'Result':icon('hint')+'Hint';
}
function openBoard(i){
 if(returned||!bank[i]||(!practice&&i!==session.page))return;
 hide();page=i;highlight='';
 const [title,art,name,quote,task]=episodes[i];
 document.body.dataset.board=i;
 document.body.classList.toggle('monster',/^[A-Z]/.test(art));
 const src=(/^[A-Z]/.test(art)?'../../artwork/roster-v2/':'../../assets/story/')+art+'.webp';
 by('portrait').src=src;by('portrait').alt=name;
 by('story').innerHTML='<img alt="" src="'+src+'">';
 by('name').textContent=name;by('quote').textContent=quote;
 by('area').innerHTML=icon('pin')+area(i);
 by('title').textContent=title;by('task').textContent=task;
 save();render();if(solved())result();
}
function animateMove(k,from){
 if(!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const tiles=q=>by('board').querySelectorAll(q);
 const glide=(el,frames,t=185)=>el?.animate?.(frames,{duration:t,easing:'ease-out'});
 const n=+k.slice(1);
 if(page===0){
  const a=[0,1,3,4][n],items=tiles('.bulb .pixel');
  for(const [i,x,y] of [[a,0,1],[a+1,-1,0],[a+4,0,-1],[a+3,1,0]]){
   glide(items[i],[{transform:'translate('+x*205+'%,'+y*205+'%)'},{transform:'translate(0,0)'}])
  }
  glide(tiles('.gear .ico')[n],[{transform:'rotate(-90deg)'},{transform:'rotate(0deg)'}])
 }else if(page===1){
  glide(tiles('.tile')[n],[{filter:'brightness(2)'},{filter:'none'}])
 }else if(page===2){
  tiles('.meter .needle').forEach((el,i)=>{
   if(here().s[i]!==from[i])glide(el,[{transform:'rotate('+from[i]*90+'deg)'},{transform:'rotate('+(from[i]+1)*90+'deg)'}])
  })
 }else if(page===3){
  const delta=(from[n]-here().s[n])/5*tiles('.yard')[0].clientWidth;
  glide(tiles('.wagon')[n],[{transform:'translate'+(here().c.cars[n].v?'Y('+delta/5:'X('+delta)+'px)'},{transform:'none'}])
 }else if(page===4){
  glide(tiles('.minecart')[n],here().s.miss===n?[{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}]:[{filter:'brightness(1.8)'},{filter:'none'}])
 }else if(page===5){
  const dir=here().s[here().c.mirrors.indexOf(n)]==='/'?45:-45;
  glide(by('board').querySelector('[data-k="'+k+'"] .glass'),[{transform:'rotate('+(-dir)+'deg)'},{transform:'rotate('+dir+'deg)'}])
 }else{
  tiles('.water').forEach((el,i)=>glide(el,[{height:100*from[i]/here().c.size[i]+'%'},{height:el.style.height}],260))
 }
}
function move(k,auto=false){
 if(returned||solved())return;
 const d=here(),s=games[page].next(d.c,d.s,k);
 if(!s)return;
 const from=d.s;
 highlight='';d.s=s;d.moves.push(k);if(auto)d.guided=true;
 const win=solved();
 if(win){
  recordWin(page,d);
  if(practice&&d.perfect&&storyWins.has(page)&&!storyFlags.has(page)){
   storyFlags.add(page);session.flag(page)
  }
 }
 save();render();animateMove(k,from);chime(win);if(win)result()
}
function undo(){
 if(returned||here().moves.length<=here().anchor||solved())return;
 const d=here();d.moves.pop();highlight='';
 d.s=playTo(page,d.c,d.moves);save();render()
}
function retry(newBoard){
 if(returned||newBoard&&!practice)return;
 const old=here();
 let d=initial(page,newBoard?freshSeed():old.seed);
 if(newBoard)for(let i=0;i<128&&JSON.stringify(d.c)===JSON.stringify(old.c);i++)
  d=initial(page,(d.seed+0x9e3779b9)>>>0);
 if(practice){d.won=old.won;d.perfect=old.perfect}
 else keepWin(page,old,d);
 bank[page]=d;openBoard(page)
}
function hide(){if(by('pop').open)by('pop').close()}
function show(kind,title,html,meta='The Ember Line'){
 by('pop').dataset.kind=kind;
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
 const rows=bank.map((d,i)=>{
  const earned=targets&&storyFlags.has(i);
  const label=earned?'Story flag':storyWins.has(i)?'Story solved':area(i);
  const badge=earned||targets&&d.perfect?'<span class="badge" aria-label="Perfect solve">'+flag+'</span>':
    d.won?icon('check'):'<em>'+(d.moves.length?'Resume':'Play')+'</em>';
  return slot('go'+i,icon(episodes[i][7])+`<span><b>${episodes[i][0]}</b><small>${label}</small></span>`+badge,
   'row '+(i===page?'active':''))
 }).join('');
 show('menu','The Ember Line','<div class="list">'+rows+'</div><p class="caption">Earn flags on cleared story puzzles. Practice never advances quests or grants rewards.</p>'+
  actions(primary('return','Return to story')),count('won')+' / 7 practice'+(targets?' · '+storyFlags.size+' story flags':''))
}
function info(){
 show('info','Perfect Move',`<p>Finish this board in <b>${stepText(here().target)}</b> to earn a flag. There’s no move limit.</p>
 <p>Hints and Undo are allowed. If the game plays a move for you, retry the board for a fresh chance.</p>`+
 actions(primary('close','Back to puzzle')+slot('toggle',targets?'Hide move targets':'Show move targets')),flag+' Optional challenge')
}
function reset(){
 const note=practice?'Keep this layout or try another. Your other puzzles will stay as they are.':
  here().won?'You’ll keep your earlier solve when you return to the story.':'Start over with the same combination.';
 show('reset','Reset this puzzle?','<p>'+note+'</p>'+
  actions(primary('retry','Same layout')+(practice?slot('shuffle','New combination'):'')+slot('close','Keep playing')))
}
function hint(){
 if(solved())return result();
 const d=here(),path=games[page].solve(d.c,d.s);
 const tip=path?episodes[page][5]:'There’s no way to reach the flame from here. Undo your last turn until you can reach every print.';
 show('hint',episodes[page][0],'<p>'+tip+'</p>'+actions(path?primary('light','Highlight next move')+slot('step','Play one move for me')+slot('help','Show solution'):primary('back','Undo a step')+slot('retry','Start again')),icon('hint')+' Field hint')
}
function result(){
 const d=here(),perfect=!d.guided&&used(d)===d.target;
 const meta=d.guided?'Guided solve':targets&&perfect?flag+' Perfect solve':'Puzzle solved';
 const n=practice?ids.slice(1).map(i=>(i+page)%7).find(i=>!bank[i].won):undefined;
 const next=n===undefined?'':primary('go'+n,'Next · '+episodes[n][0]);
 const controls=practice?next+slot('retry','Try again')+slot('shuffle','New combination')+
  slot('menu','Puzzle list','plain')+slot('return','Return to story'):primary('return','Return to story')+slot('retry','Try again');
 const note=!perfect?'Try the same layout again to earn a Perfect Move flag.':
  practice&&!storyWins.has(page)?'Clear this puzzle in Story Mode to keep a flag.':'';
 const winLine=!practice&&(page===0||page===2)&&storyWins.has(2-page)?
  'Both signals are clear. A shutter slides open at the rail vault.':episodes[page][6];
 show('result',practice&&count('won')===7?'The line is open!':episodes[page][0],
  `<p>${winLine}</p><div class="result${targets&&perfect?' perfect':''}">${stepText(used(d))}${targets?' · Target '+d.target:''}</div>`+
  (targets&&note?'<p class="caption">'+note+'</p>':'')+actions(controls),meta)
}
function action(k){
 if(returned)return;
 if(k==='return')return exit();
 if(k==='menu'&&practice)return menu();
 if(k==='close')return hide();
 if(k==='toggle'){targets=!targets;session.setTargets(targets);updateHeader();return hide()}
 if(k==='retry'||k==='shuffle')return retry(k==='shuffle');
 if(k==='back'){hide();return undo()}
 if(k.startsWith('go')&&practice)return openBoard(+k.slice(2));
 if(k==='help')return show('help','Show the solution?','<p>You can replay this board afterwards. A guided solve won’t earn a flag.</p>'+actions(primary('solve','Finish with help')+slot('close','Keep playing')));
 const d=here(),path=games[page].solve(d.c,d.s);hide();
 if(!path?.length)return;
 if(k==='light'){highlight=path[0];return render()}
 if(k==='step')return move(path[0],true);
 if(k==='solve')for(const step of path)move(step,true)
}
function bindControls(){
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
  for(const i of ids)bank[i]=initial(i,freshSeed())
 }else{
  bank[page]=restore(page,session.seed,session.saved);
  by('list').removeAttribute('aria-haspopup');
  by('list').setAttribute('aria-label','Return to story')
 }
 bindControls();openBoard(page);session.ready();
 if(practice)menu()
}else{
 const home=document.createElement('a');
 home.href='../../';home.textContent='Open Scanborn';home.style.color='white';
 document.body.replaceChildren(home)
}


