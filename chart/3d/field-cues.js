// Presentation observes the live story. No separate quest, inventory or battle state.
(function(W){
'use strict';
const panel=document.getElementById('reward7'),card=document.getElementById('wild7');
const toolbar=document.getElementById('trailActions'),run=document.getElementById('sprint');
const visits=new Set(),moods=new WeakMap();
let shown=null,expiry=0,nextShot=null,seenAt=0,shift=false,running=false;
let active=null,burst=null,system=null,last=null,lastPoll=-Infinity,response=null;
// Settle the existing operation first. An action waits for the field to regain control.
function respond(move){response={move,journey:progress}}
function sprintInput(e){
 if(e.key==='Shift')shift=e.type==='keydown'&&!e.ctrlKey&&!e.altKey&&!e.metaKey
}
W.addEventListener('keydown',sprintInput);
W.addEventListener('keyup',sprintInput);
W.addEventListener('blur',()=>{shift=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)shift=false});
run.addEventListener('click',()=>{
 running=!running;run.setAttribute('aria-pressed',String(running))
});
toolbar.addEventListener('click',event=>{
 event.stopPropagation();screenEl.focus({preventScroll:true})
});
card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')e.stopPropagation()});
function toolbarReady(){
 if(!toolbar.hidden)return;
 const row=document.querySelector('#explore .fieldRow');
 if(!row)return;
 row.append(toolbar);toolbar.hidden=false
}
function hide(){
 clearPrompt();
 if(!panel.hidden)hideReward()
}
function celebrate(q){
 if(!q?.title)return;
 panel.querySelector('small').textContent='Quest updated';
 panel.querySelector('strong').textContent=q.title;
 panel.hidden=false;panel.classList.remove('earned');void panel.offsetWidth;
 if(!reduced)panel.classList.add('earned');
 expiry=now+2850;
 W.Sfx7?.play('collect');
 pulse(player.x,player.y);
 if(!active)W.FieldMotion.play('win')
}
function trackQuest(){
 const key=[progress.stage,progress.lit?.length,progress.roads?.won?.length,progress.field?.stamps?.length].join('.');
 const q=objective();
 if(last?.progress===progress&&(last.key!==key||last.clicked&&last.area===scene&&last.title&&last.title!==q?.title))celebrate(q);
 last={progress,key,area:scene,title:q?.title,clicked:false}
}
const bold=/^(Emberfang|Blazetail|Razorfinn|Gearmantis|Thundermaw|Briarhorn|Venomcoil)$/,
      shy=/^(Gustrel|Zephyris|Glacierfang|Frosthorn|Virofang)$/;
function hideReward(){panel.hidden=true;expiry=0}
function clearPrompt(){if(shown){shown=null;card.hidden=true}}
function show(o,message){
 if(!card.hidden&&shown===o&&message===card.querySelector('span').textContent)return;
 card.querySelector('b').textContent=o.kind;card.querySelector('span').textContent=message;
 shown=o;card.hidden=false;
}
card.addEventListener('click',()=>{
 if(!shown||modal||chartHost.paused||!City3.active()||travelling()||!wanderers().includes(shown))return;
 const wild=shown;clearPrompt();pause();
 screenEl.focus({preventScroll:true});
 if(distance(wild,player)<=1)interact(wild);else go(wild.kind)
});
function move(o,to){
 o.prev=loc(o.x,o.y);o.t=now;o.dir=facing(o,to);o.x=to.x;o.y=to.y;o.next=now+1060;
}
function react(o){
 if(!City3.active()||chartHost.paused||modal||reduced||travelling())return false;
 const d=distance(o,player);
 let m=moods.get(o);
 if(d>6){if(m)moods.delete(o);return false}
 if(d>4&&!m)return false;
 if(!m){
  m={at:now,last:now-650,steps:0,how:bold.test(o.kind)?'bold':shy.test(o.kind)?'shy':'calm'};
  moods.set(o,m);
  if(now-seenAt>2100||!seenAt){seenAt=now;W.Sfx7?.play('cry',o.kind);FieldMotion.play('alert')}
 }
 if(now-o.t<440||now-m.at<600||now-m.last<990||m.steps>=2)return true;
 if(d>5||m.how==='calm'&&(m.steps||d<3)||m.how==='shy'&&d>2||m.how==='bold'&&d<=1)return true;
 const fleeing=m.how==='shy';
 const cells=Object.values(dirs).map(([dx,dy])=>loc(o.x+dx,o.y+dy)).filter(a=>
  (fleeing?distance(a,player)>d:distance(a,player)<d)&&distance(a,o.home)<=3&&distance(a,player)>0&&
  !same(a,follower)&&(!guideTile||!same(a,guideTile))&&walkable(a.x,a.y));
 if(cells.length){
  m.steps++;m.last=now;move(o,cells[0]);if(fleeing)W.Sfx7?.play('step')
 }
 return true
}
function travelling(){return !!(route.length||step||arrive||routeTarget||holding!==null||pressed.length||padDir)}
function transition(from,id){
 nextShot=null;hide();seenAt=0;active=burst=null;lastPoll=-Infinity;
 if(!from||!now||from===id||reduced||!W.Cinema7||visits.has(id)||!W.Cinema7.scenes.some(o=>o.id===id))return;
 // Town interiors return to a familiar area. Reserve the shot for a crossing.
 if(['trail','coast','cove','reef','nightferry','oldtown'].includes(from))nextShot={id,at:now}
}
function tick(){
 if(active&&now-active.at>=active.duration)active=null;
 if(expiry&&now>=expiry)hideReward();
 if(modal||chartHost.paused||!City3.active()||W.Cinema7?.active){hide();return}
 toolbarReady();
 if(travelling()){clearPrompt();return}
 if(nextShot){
  const shot=nextShot;nextShot=null;
  if(scene===shot.id&&now-shot.at<18000&&!reduced){
   visits.add(shot.id);W.Cinema7.arrival(shot.id);return
  }
 }
 // Quest and wildlife labels do not need to refresh on every render.
 if(response){
  const {move,journey}=response;response=null;
  if(journey===progress){
   W.FieldMotion.play(move);
   if(move==='win')pulse(player.x,player.y)
  }
 }
 if(now-lastPoll<150)return;
 lastPoll=now;trackQuest();
 if(!panel.hidden){clearPrompt();return}
 let best=null,min=5;
 for(const wild of wanderers()){
  const d=distance(wild,player);
  if(d<min){best=wild;min=d}
 }
 if(!best){clearPrompt();return}
 const m=moods.get(best);
 const msg=m?.how==='shy'&&m.steps?'Slipping away · Follow':bold.test(best.kind)&&min<=2?'Challenges you · Meet':'Watching you · Approach';
 show(best,msg)
}
 function pulse(x,z){burst={x,z,at:now,map:scene}}
 function action(move,o){
  const duration=reduced?210:({scan:1900,collect:1600,switch:1500,win:1880})[move]||1550;
  window.Sfx7?.play(move);active={move,o,at:now,duration};window.FieldMotion?.play(move);
  return active
 }
 function reactToObject(o){
  if(last)last.clicked=true;
  if(o.type==='treasure'||/shard|seed|ore|feather|ticket|token/i.test(o.kind||''))action('collect',o);
  else if(/switch|valve|lever|terminal|relay|button|console/i.test(o.kind||''))action('switch',o);
  else if(o.type==='person'||o.walker)window.FieldMotion?.play('wave');
  else if(o.type==='wild')window.FieldMotion?.play('alert');
 }
 function fx(T,stage){
  const group=new T.Group();stage.add(group);
  const gold=0xffc540,mint=0x65ffe0,ivory=0xfff2ba,ink=0x143654;
  function part(parent,geo,c,x=0,y=0,z=0,lit=false){
   const m=new T.Mesh(geo,new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({color:c,side:T.DoubleSide}));parent.add(m);m.position.set(x,y,z);return m
  }
  const ring=(p,r,c,y)=>{const s=part(p,new T.TorusGeometry(r,.024,5,28),c,0,y);s.rotation.x=Math.PI*.5;return s};
  const sweep=ring(group,.55,mint,0),ping=ring(group,.25,ivory,0);
  const beam=part(group,new T.CylinderGeometry(.011,.045,1,6),mint);
  const start=new T.Vector3(),end=new T.Vector3(),d=new T.Vector3(),up=new T.Vector3(0,1,0);
  const stones=Array.from({length:22},(_,n)=>part(group,new T.OctahedronGeometry(.043+n%4*.009),[gold,mint,ivory][n%3]));
  return {stage,render(t,x,z){
   const a=active?.o&&active.o.x!=null?active:null,u=a?Math.min(1,(now-a.at)/a.duration):0;
   const age=burst?.map===scene?(now-burst.at)*.001:2;
   group.visible=!reduced&&(!!a||age<1.4);
   if(!group.visible)return;
   sweep.visible=beam.visible=!!a&&a.move==='scan'&&!reduced&&u>.12&&u<.92;
   if(beam.visible){
    const q=(u-.12)/.8;
    start.set(x,.95,z);end.set(a.o.x,.31+Math.sin(q*Math.PI)*.87,a.o.y);
    sweep.position.copy(end);sweep.scale.setScalar(.54+.28*Math.sin(q*Math.PI));
    d.subVectors(end,start);beam.position.lerpVectors(start,end,.5);
    beam.scale.y=d.length();beam.quaternion.setFromUnitVectors(up,d.normalize())
   }
   ping.visible=!reduced&&age>=0&&age<.86;
   if(ping.visible){ping.position.set(burst.x,.137+.26*age,burst.z);ping.scale.setScalar(1+age*5.8);ping.material.color.setHex(mint)}
   stones.forEach((m,i)=>{
    const u=(age-i%4*.056)/1.03;
    m.visible=!reduced&&u>=0&&u<=1;
    if(!m.visible)return;
    const k=i*2.4,r=(.5+i%7*.177)*u;
    m.position.set(burst.x+r*Math.cos(k),.27+u*(6.6+i%5*.65)-6.1*u*u,burst.z+r*Math.sin(k));
    m.scale.setScalar(Math.sin(Math.PI*u)**.5);m.rotation.set(k+u*3,k-u*4,u*6)
   })
  }}
 }
 function visual(T,stage,t,x,z){
  if(!system||system.stage!==stage){
   if(reduced||!active&&!burst)return;
   system=fx(T,stage)
  }
  system.render(t,x,z)
 }

 W.FieldCues=Object.freeze({get sprint(){return running||shift},hide,transition,react,tick,respond,interact:reactToObject,pulse,action,visual});
})(window);
