// Emberfang — approved fixed-image battle poses. No mesh, canvas skinning or body deformation.
// Shared WebP sheets are decoded once; each arena side has independent state.
(() => {
'use strict';
const w=window,d=document;
const names=['bite-closed','bite-open','charge','defeat-rest','defeat-sag','flinch','guard-0','guard-1','guard-2','guard-3','guard-4','idle-down','idle-mid','idle-up','launch','lunge-down','lunge-spread','ranged','recoil','return-flap','rush','settle','victory-settle','victory','wind-up'];
const urls={poses:'assets/emberfang/poses.webp?v=20261221-stills1',bite:'assets/emberfang/bite.webp?v=20261221-stills1'};
const media=w.matchMedia('(prefers-reduced-motion: reduce)');
// CSS also enforces the preference when the browser throttles JS change events
// (for example a completed battle with no active animation frame).
const css=d.createElement('style');
css.textContent='@media(prefers-reduced-motion:reduce){[data-emberfang-stills] > .emberfang-still-layer{visibility:hidden!important;display:none!important}[data-emberfang-stills] > img{visibility:visible!important}} .scanborn-reduced-motion [data-emberfang-stills] > .emberfang-still-layer{visibility:hidden!important;display:none!important}.scanborn-reduced-motion [data-emberfang-stills] > img{visibility:visible!important}';
d.head?.append(css);
const reduced=()=>media.matches||d.documentElement.classList.contains('scanborn-reduced-motion');
const hosts=['player','enemy'].map(side=>d.getElementById(side+'BattleMonster')).filter(Boolean);
const players=new Map(), assets={};let ready=false,raf=0;
const now=()=>performance.now(),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const norm=s=>String(s||'').toLowerCase().trim();
const attacks={
 'ember bite':'bite','fang strike':'bite','quick jab':'jab','fire spark':'projectile',
 'surge slam':'slam','rift breaker':'breaker','signal tap':'tap','energy ripple':'ripple',
 'ember pursuit':'pursuit','cinderstep strike':'dash','guard split':'split','pulse rush':'pulse',
 'inferno burst':'inferno','resonance burst':'resonance','titan crash':'crash','cinderheart rush':'signature'
};
const guard=/guard|shield|fortify|brace|firewall|block/i,heal=/heal|reconstruct|reboot|renewal/i;
const clip=(frames,duration,drift=0)=>({frames,duration,drift});
const clips={
 bite:clip([[0,'wind-up'],[85,'charge'],[155,'launch'],[220,'lunge-spread'],[280,'bite-open'],[340,'bite-closed'],[470,'recoil'],[620,'return-flap'],[850,'settle']],1020,1),
 jab:clip([[0,'wind-up'],[120,'launch'],[265,'bite-open'],[340,'bite-closed'],[445,'return-flap']],720,.80),
 projectile:clip([[0,'wind-up'],[100,'charge'],[220,'ranged'],[520,'return-flap']],820,0),
 slam:clip([[0,'charge'],[110,'lunge-spread'],[235,'lunge-down'],[340,'lunge-down'],[510,'return-flap']],1000,.85),
 breaker:clip([[0,'wind-up'],[155,'rush'],[340,'lunge-down'],[515,'return-flap']],940,.86),
 tap:clip([[0,'wind-up'],[130,'launch'],[340,'lunge-down'],[470,'return-flap']],720,.65),
 ripple:clip([[0,'wind-up'],[100,'charge'],[200,'ranged'],[590,'return-flap']],940,0),
 pursuit:clip([[0,'charge'],[100,'rush'],[340,'lunge-down'],[455,'return-flap'],[540,'rush'],[680,'lunge-down'],[810,'return-flap']],1100,.9),
 dash:clip([[0,'wind-up'],[100,'rush'],[340,'lunge-down'],[445,'return-flap']],750,1),
 split:clip([[0,'charge'],[170,'rush'],[340,'lunge-down'],[550,'return-flap']],930,.88),
 pulse:clip([[0,'charge'],[150,'ranged'],[480,'return-flap']],720,0),
 inferno:clip([[0,'wind-up'],[100,'charge'],[220,'ranged'],[800,'return-flap']],1100,0),
 resonance:clip([[0,'charge'],[220,'ranged'],[760,'return-flap']],1050,0),
 crash:clip([[0,'wind-up'],[100,'lunge-spread'],[270,'lunge-down'],[340,'lunge-down'],[620,'return-flap']],1200,1),
 signature:clip([[0,'charge'],[180,'rush'],[340,'lunge-down'],[550,'return-flap'],[700,'rush'],[870,'bite-open'],[1000,'bite-closed'],[1190,'recoil'],[1330,'return-flap']],1540,1),
 cinematic:clip([[0,'wind-up'],[330,'charge'],[620,'rush'],[970,'lunge-down'],[1150,'return-flap'],[1450,'rush'],[1850,'bite-open'],[2100,'bite-closed'],[2340,'recoil'],[2550,'return-flap']],2800,1),
 guard:clip([[0,'guard-0'],[90,'guard-1'],[180,'guard-2'],[260,'guard-3'],[340,'guard-4'],[900,'guard-3'],[1040,'guard-2'],[1160,'guard-1'],[1280,'guard-0']],1450),
 block:clip([[0,'guard-3'],[60,'guard-4'],[500,'guard-3'],[620,'guard-2'],[730,'guard-1'],[850,'guard-0']],1000),
 heal:clip([[0,'idle-mid'],[150,'victory-settle'],[880,'return-flap']],1100),
 hit:clip([[0,'flinch'],[210,'recoil'],[390,'return-flap']],550),
 victory:clip([[0,'idle-up'],[250,'victory'],[1350,'idle-down'],[1550,'victory-settle']],2400),
 defeat:clip([[0,'flinch'],[310,'defeat-sag'],[1020,'defeat-rest']],2100)
};
function load(key){const im=new Image();im.decoding='async';im.onload=()=>{assets[key]=im;if(key==='poses'){ready=true;refresh();wake();}};im.onerror=()=>{};im.src=urls[key];}
function detach(p){if(!p)return;p.img.style.visibility='';p.layer.remove();delete p.art.dataset.emberfangStills;players.delete(p.host);}
function mount(host){
 if(!hosts.includes(host))return null;
 const art=host.querySelector('.battle-artwork'),img=art?.querySelector('img[alt="Emberfang"]'),old=players.get(host);
 if(old&&old.art===art&&old.img===img&&img?.dataset?.radiant!=='true')return old;
 if(old)detach(old);
 if(!img||img.dataset?.radiant==='true')return null;
 const layer=d.createElement('span');layer.className='emberfang-still-layer';layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;pointer-events:none;visibility:hidden;left:50%;top:50%;display:block;z-index:2;background-repeat:no-repeat;background-size:500% 500%;background-image:url("'+urls.poses+'");will-change:transform';
 art.append(layer);art.dataset.emberfangStills='true';art.style.setProperty('animation','none','important');
 const p={host,art,img,layer,side:host.id==='playerBattleMonster'?1:-1,start:now(),clip:null,at:0,guardUntil:0,terminal:false,signatureAt:-Infinity};
 players.set(host,p);return p;
}
function refresh(){for(const host of hosts)mount(host);wake();}
function active(art){const img=art?.querySelector?.('img[alt="Emberfang"]');return !!img&&img.dataset?.radiant!=='true'&&hosts.includes(art.parentElement);}
function start(p,key,delay=0,aim=0){
 if(!p||p.terminal||!clips[key])return false;
 const at=now()+Math.max(0,delay);
 if(delay>0)p.pending={key,at,aim};else {p.pending=null;p.clip=key;p.at=at;p.aim=aim;}
 if(key==='victory'||key==='defeat')p.terminal=true;
 wake();return true;
}
function poseAt(c,t){let result=c.frames[0][1];for(const [at,p] of c.frames){if(at>t)break;result=p;}return result;}
function visible(p){return p.art.isConnected&&p.host.offsetWidth>0&&p.host.offsetHeight>0;}
function show(p,t){
 if(!ready||reduced()||!visible(p)){p.img.style.visibility='';p.layer.style.visibility='hidden';return;}
 const width=Math.min(p.art.clientWidth*1.27,p.art.clientHeight*1.76,320);
 if(width<=0)return;
 if(p.pending&&t>=p.pending.at){p.clip=p.pending.key;p.at=p.pending.at;p.aim=p.pending.aim;p.pending=null;}
 let pose=['idle-up','idle-mid','idle-down','idle-mid'][Math.floor((t-p.start)/125)%4],x=0,y=2*Math.sin((t-p.start)/210),dt=t-p.at;
 if(p.clip&&dt>=0){
  const c=clips[p.clip],key=p.clip;
  if(dt>=c.duration&&key!=='victory'&&key!=='defeat'){p.clip=null;}
  else{
   pose=poseAt(c,dt);y=0;
   if(c.drift){
    const contact=key==='cinematic'?970:340,back=key==='cinematic'?1150:contact+145;
    let f=ease((dt-125)/(contact-125))*(1-ease((dt-back)/350));
    if(key==='pursuit')f=Math.max(f,ease((dt-525)/155)*(1-ease((dt-780)/245)));
    if(key==='signature')f=Math.max(f,ease((dt-650)/350)*(1-ease((dt-1120)/320)));
    if(key==='cinematic')f=Math.max(f,ease((dt-1450)/650)*(1-ease((dt-2330)/350)));
    x=p.side*p.aim*c.drift*f;
    if(['slam','crash'].includes(key))y=-14*Math.sin(Math.PI*ease(dt/contact))*(1-ease((dt-contact)/200));
   }
   if(key==='hit')x=-p.side*12*(1-ease(dt/490));
   if(key==='victory')y=-15*ease(dt/370)*(1-ease((dt-1200)/400));
   if(key==='defeat')y=16*ease((dt-310)/710);
  }
 }
 const i=names.indexOf(pose);
 p.layer.style.width=width+'px';p.layer.style.height=(width*427/560)+'px';
 p.layer.style.backgroundPosition=(i%5)*25+'% '+(Math.floor(i/5)*25)+'%';
 p.layer.style.setProperty('transform','translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scaleX('+(-p.side)+')','important');
 p.layer.dataset.pose=pose;p.layer.style.visibility='visible';p.img.style.visibility='hidden';
}
let last=0;
function frame(t){raf=0;if(d.hidden||reduced())return;for(const p of [...players.values()])if(!p.art.isConnected)detach(p);else if(t-last>=45)show(p,t);if(t-last>=45)last=t;wake();}
function wake(){if(!raf&&ready&&!d.hidden&&!reduced()&&[...players.values()].some(p=>visible(p)&&(!p.terminal||p.pending||!p.clip||now()-p.at<clips[p.clip].duration+100||p.layer.style.visibility!=='visible')))raf=requestAnimationFrame(frame);}
function preference(){if(reduced()||d.hidden){if(raf)cancelAnimationFrame(raf);raf=0;for(const p of players.values()){p.img.style.visibility='';p.layer.style.visibility='hidden';}}else refresh();}
function aim(p,target){const a=p.art.getBoundingClientRect(),b=target?.querySelector('.creature-artwork')?.getBoundingClientRect();return b?Math.max(20,Math.min(105,Math.abs(b.left+b.width/2-a.left-a.width/2)*.62)):45;}
function hook(api,key,handler){if(!api?.[key])return;const original=api[key];api[key]=function(...args){return handler(original,this,args);};}
const playMove=w.scanbornMoves?.play;
hook(w.scanbornMoves,'play',(original,self,args)=>{
 const [target,source,title]=args,result=original.apply(self,args),p=mount(source);
 if(!p||reduced()||d.hidden||p.terminal)return result;
 if(target===source){if(guard.test(title)){p.guardUntil=now()+3100;start(p,'guard');}else if(heal.test(title))start(p,'heal');else if(/focus|amplify|accelerate|battery/i.test(title))start(p,'heal');}
 else {const key=attacks[norm(title)]||'jab';if(!(key==='signature'&&now()-p.signatureAt<3700))start(p,key,0,aim(p,target));}
 return result;
});
hook(w.scanbornReactions,'hit',(original,self,args)=>{
 const result=original.apply(self,args),[target,,,delay]=args,p=mount(target);
 if(p&&!p.terminal&&!reduced())start(p,now()+Number(delay||0)<p.guardUntil?'block':'hit',Number(delay)||0);
 return result;
});
hook(w.scanbornReactions,'finish',(original,self,args)=>{
 // Keep existing feedback and other monsters' independent rig hooks.
 const result=original.apply(self,args);
 for(const [art,key] of [[args[0],'victory'],[args[1],'defeat']]){
  if(!active(art))continue;
  const p=mount(art.parentElement);if(p&&!p.terminal)start(p,key,650);
 }
 return result;
});
// Full signature in the same battle arena, preserving the existing one-shot completion callback.
hook(w.scanbornSurges,'play',(original,self,args)=>{
 const [id,title,source,target,,resolve]=args,p=mount(source);
 if(id!=='Emberfang'||!p)return original.apply(self,args);
 if(!ready||reduced()||d.hidden||!visible(p))return false;
 if(!start(p,'cinematic',0,aim(p,target)))return false;
 p.signatureAt=now();
 let done=false,timers=[],sound;
 try{sound=w.ScanbornBattleAudio?.play({kind:'surge',monster:id,side:p.side===1?'enemy':'player',type:source.dataset?.element||'fire',delay:2100});}catch{}
 function end(){
  if(done)return;
  done=true;for(const tm of timers)clearTimeout(tm);
  d.removeEventListener('visibilitychange',end);
  try{sound?.stop();}catch{}
  resolve?.();
 }
 // Direct the effects independently from the fixed monster sprites.
 timers.push(setTimeout(()=>{if(p.art.isConnected)playMove?.(target,source,'Ember Pursuit',source.dataset.element);},620));
 timers.push(setTimeout(()=>{if(p.art.isConnected)playMove?.(target,source,title,source.dataset.element);},1750));
 // Prevent the normal move wrapper from replacing the cinematic sequence.
 timers.push(setTimeout(end,2800));d.addEventListener('visibilitychange',end,{once:true});return true;
});
// Separate visual layers; only the approved atlas is used for monster poses.
function effect(g,title,t,dx,dy){
 const key=attacks[norm(title)];if(!key)return false;
 const C='#ff914b',hot='#ffe4a2',bright='#fff8d7',side=dx<0?1:-1;
 const ring=(x,y,rx,ry,col,width)=>{g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);g.strokeStyle=col;g.lineWidth=width;g.stroke();};
 const glow=(x,y,r,col)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);};
 const line=(x,y,X,Y,col,width)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=width;g.stroke();};
 const burst=(at,size=1)=>{const u=(t-at)/.56;if(u<0||u>=1)return;g.save();g.globalAlpha=1-u;glow(0,-5,65*size,'#ff7a3d88');ring(0,-5,(12+68*u)*size,(8+47*u)*size,C,2.5);for(let i=0;i<22;i++){const a=i*2.39996,r=(12+u*(38+i%5*9))*size,x=r*Math.cos(a),y=r*Math.sin(a)*.75;line(x,y,x+9*Math.cos(a),y+9*Math.sin(a),i%3?C:bright,2);}g.restore();};
 const slash=(at,reverse=1)=>{let u=(t-at)/.29;if(u<-.25||u>1)return;g.save();g.globalAlpha=Math.sin(Math.PI*clamp((u+.25)/1.25));g.scale(side*reverse,1);g.rotate(-.35+u*.6);let d=g.createLinearGradient(-56,-56,57,57);d.addColorStop(0,'transparent');d.addColorStop(.45,C);d.addColorStop(.65,bright);d.addColorStop(1,'transparent');g.fillStyle=d;g.beginPath();g.moveTo(-62,-43);g.quadraticCurveTo(15,-95,66,-35);g.quadraticCurveTo(0,-42,-62,62);g.quadraticCurveTo(-24,-4,-62,-43);g.fill();g.restore();};
 const bite=()=>{const im=assets.bite;if(!im)return false;const f=Math.min(31,Math.floor(t<.44?t/.44*7:7+(t-.44)/.56*24));g.drawImage(im,f%8*250,Math.floor(f/8)*210,250,210,-103,-86,206,172);return true;};
 g.save();g.globalCompositeOperation='screen';
 try{
  if(key==='bite'||key==='jab'||key==='signature'){if(!bite())return false;burst(.44,key==='signature'?1.1:.78);return true;}
  if(['projectile','pulse','ripple','resonance','inferno'].includes(key)){
   const f=ease(t/.44),x=dx*(1-f),y=dy*(1-f)-7;
   if(t<.44){
    if(key==='ripple'||key==='resonance'){for(let i=0;i<4;i++){const z=(t*4+i/4)%1;ring(x-side*i*9,y,12+z*24,18+z*29,i%2?C:hot,3*(1-z)+1);}}
    else if(key==='inferno'){const grad=g.createLinearGradient(dx,dy,x+side*40,y);grad.addColorStop(0,hot);grad.addColorStop(.55,C);grad.addColorStop(1,'transparent');for(let i=0;i<3;i++){g.strokeStyle=grad;g.lineWidth=22-i*6;g.beginPath();g.moveTo(dx,dy);g.quadraticCurveTo((dx+x)/2,y+Math.sin(t*65+i)*12,x+side*28,y);g.stroke();}}
    else{glow(x,y,36,'#ff6a2366');g.fillStyle=hot;g.beginPath();g.ellipse(x,y,19,13,0,0,Math.PI*2);g.fill();for(let i=0;i<12;i++)line(x-side*i*5,y+Math.sin(i*2+t*30)*8,x-side*(i*5+8),y+Math.sin(i*2+t*30)*8,C,1.8);}
   }
   burst(.44,key==='inferno'||key==='resonance'?1.3:1);return true;
  }
  if(['pursuit','dash','breaker','split'].includes(key)){slash(.44);if(key==='pursuit'){slash(.8,-1);burst(.79,.8);}if(key==='breaker'||key==='split'){let u=(t-.44)/.4;if(u>=0&&u<1){g.globalAlpha=1-u;ring(0,0,49+u*18,63+u*13,hot,2.5);for(let i=0;i<8;i++){let a=i*Math.PI/4;line(42*Math.cos(a),52*Math.sin(a),68*Math.cos(a+.16),76*Math.sin(a+.16),bright,2);}}}burst(.44);return true;}
  burst(.44,key==='crash'?1.4:key==='slam'?1.15:.75);return true;
 }finally{g.restore();}
}
w.EmberfangRig=Object.freeze({active,effect,clips:Object.freeze(Object.keys(attacks)),poseAt:(name,t)=>poseAt(clips[attacks[norm(name)]||name]||clips.jab,t)});
for(const host of hosts)new MutationObserver(refresh).observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['data-radiant','alt']});
new MutationObserver(preference).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
if(media.addEventListener)media.addEventListener('change',preference);else media.addListener?.(preference);
d.addEventListener('visibilitychange',preference);
w.addEventListener('resize',wake);
if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(wake);for(const host of hosts)observer.observe(host);}
load('poses');load('bite');refresh();
})();
