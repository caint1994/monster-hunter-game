// Session-only challenge. The parent owns the practice battle and validates the slot.
(function(W){
 'use strict';
 let panel,round=0,attempts=0,active=null;
 const make=(tag,parent,text,cls)=>{
  const el=document.createElement(tag);if(cls)el.className=cls;
  if(text)el.textContent=text;parent.append(el);return el
 };
 function button(label,key,action,primary=false){
  const b=make('button',panel,label,primary?'start':'');
  b.type='button';b.id='gr-'+key;b.addEventListener('click',action);return b
 }
 function init(){
  if(panel)return;
  make('style',document.head,`
   #guardianRush{width:min(420px,94vw);padding:clamp(14px,4vw,25px);box-sizing:border-box;
    max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;
    border:1px solid #81ddd577;border-radius:22px;box-shadow:0 22px 70px #010814bb;
    background:radial-gradient(ellipse at 93% 0,#235b6d,transparent 55%),#08192d;
    color:#f5fbff;text-align:left;font:500 15px/1.4 system-ui,sans-serif}
   #guardianRush::backdrop{background:#030d20bd}
   #guardianRush h2{margin:.28em 0 .12em;font-size:27px;letter-spacing:-.03em}
   #guardianRush small{color:#7bf6da;font-weight:750;letter-spacing:.11em}
   #guardianRush p{color:#cee8f5;margin:10px 0}
   #guardianRush .markers{display:flex;gap:4px;margin:18px 0}
   #guardianRush i{flex:1;height:6px;border-radius:5px;background:#376073}
   #guardianRush i.done{background:#6ef0ce}
   #guardianRush i.next{background:#ffda84}
   #guardianRush .card{display:flex;align-items:center;gap:14px;border:1px solid #86d8ef40;
    border-radius:16px;background:#081e3599;line-height:1.45;white-space:pre-line;padding:10px;font-weight:700}
   #guardianRush img{width:30%;height:95px;object-fit:contain}
   #guardianRush button{display:block;width:100%;padding:10px;margin-top:8px;
    min-height:44px;color:inherit;border:1px solid #88cbe04d;border-radius:12px;background:#12304a;
    font:700 15px system-ui;cursor:pointer;touch-action:manipulation}
   #guardianRush button.start{color:#0b2233;background:#7bf6da}
   #guardianRush button:focus-visible{outline:3px solid #ffda84;outline-offset:2px}
   #guardianRush button:disabled{opacity:.55}
   @media(max-height:490px){#guardianRush{width:min(620px,96vw);padding:12px}
    #guardianRush .markers{margin:6px 0}#guardianRush h2{font-size:19px}
    #guardianRush button{display:inline-block;width:48%;margin-right:1%}
    #guardianRush img{height:48px}#guardianRush p{font-size:13px;margin:5px 0}}
  `);
  panel=make('dialog',document.body);panel.id='guardianRush';panel.setAttribute('aria-labelledby','gr-heading');
  panel.addEventListener('cancel',e=>{e.preventDefault();close()});
  panel.addEventListener('keydown',e=>e.stopPropagation())
 }
 function close(){
  if(!panel?.open)return;
  panel.close();
  if(modal?.type==='guardianRush')closePanel();
  lastTime=0;screenEl.focus({preventScroll:true});draw()
 }
 function launch(){
  if(active||!panel.open||modal?.type!=='guardianRush')return;
  const story=W.GuardianStories[round];if(!story)return;
  const token=active={};close();
  function finish(won){
   if(active!==token)return;
   active=null;attempts++;
   if(won===true)round++;
   open(won===true?'Victory over '+story.foe+'.':'Round incomplete. Try another team or retry.')
  }
  try{if(chartHost.rush(story.id,finish))return}catch(error){console.warn('Guardian Rush unavailable',error)}
  if(active===token){active=null;open('Battle unavailable. Check your team and save before retrying.')}
 }
 function render(message){
  const all=W.GuardianStories,stage=all[round],data=chartHost.party('view');
  const team=(data?.order||[]).map(c=>data.roster.find(m=>m.code===c)).filter(Boolean);
  panel.replaceChildren();
  make('small',panel,'PRACTICE   /   '+round+' OF '+all.length+' CLEARED');
  make('h2',panel,stage?'Guardian Rush':'All guardians defeated').id='gr-heading';
  const track=make('div',panel,'','markers');track.setAttribute('aria-hidden','true');
  all.forEach((_,i)=>make('i',track,'',i<round?'done':i===round?'next':''));
  if(message)make('p',panel,message).setAttribute('role','status');
  if(stage){
   const card=make('div',panel,'','card'),url=chartHost.portrait(stage.foe,false);
   if(url){const img=make('img',card);img.alt='';img.src=url}
   const lvl=chartHost.plan(stage.id)?.level;
   make('span',card,stage.foe+(lvl?'  ·  Lv. '+lvl:'')+'\n'+stage.place);
   make('p',panel,team.map(m=>(m.radiant?'✦ ':'')+m.name).join('  ·  ')||'Choose a team before starting.');
   make('p',panel,'Each round uses a full-health copy of your team. No items, rewards or story progress carry over. This run ends when you leave Story Mode.');
   button('Fight round '+(round+1),'start',launch,true).disabled=!team.length;
   button('Change team','team',()=>{close();towns.team()})
  }else make('p',panel,'You cleared all '+all.length+' rounds in '+attempts+' attempts.');
  button('Back to the field','close',close);
  if(attempts)button('Restart run','reset',()=>{
   panel.replaceChildren();make('h2',panel,'Restart Guardian Rush?').id='gr-heading';
   make('p',panel,'This clears your '+round+' wins from this practice run.');
   button('Keep run','keep',()=>render(),true).focus();
   button('Restart','confirm',()=>{round=attempts=0;render()})
  })
 }
 function open(message){
  if(active||chartHost.paused||!chartHost.world3D||chartHost.beta||previewMode||modal||!W.GuardianStories?.length)return;
  init();openPanel('guardianRush');
  if(modal?.type!=='guardianRush')return;
  fieldUI.hide();render(message);panel.showModal()
 }
 W.GuardianRush=Object.freeze({open})
})(window);
