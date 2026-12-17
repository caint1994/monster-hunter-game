/* Scanborn discovery VFX — approved artwork and saved game state are never changed. */
(() => {
'use strict';
let g;
const TAU=Math.PI*2;
const colors={Common:'#94a3b8',Uncommon:'#4ade80',Rare:'#60a5fa',Epic:'#c084fc',Legendary:'#fbbf24',Mythical:'#f0abfc'};
const clamp=(x)=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},rand=i=>{let z=Math.sin(i*127.1+311.7)*43758.5453;return z-Math.floor(z)};
function rgba(hex,a){return hex+Math.floor(clamp(a)*255).toString(16).padStart(2,'0')}
function text(t,x,y,size=14,col='#eef5fd',weight='normal',align='left'){g.font=weight+' '+size+'px "DejaVu Sans"';g.fillStyle=col;g.textAlign=align;g.fillText(t,x,y);g.textAlign='left'}
function rr(x,y,w,h,r,fill,stroke=null,sw=1){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke()}}
function pathline(p,col,w=1,a=1){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore()}
function poly(p,fill,stroke=null,w=1){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function ellipse(x,y,rx,ry,col,w=1,a=1,rotation=0){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,TAU);g.stroke();g.restore()}
function arc(x,y,r,start,end,col,w=1,a=1){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,r,start,end);g.stroke();g.restore()}
function dot(x,y,r,col,a=1){g.save();g.globalAlpha*=a;g.fillStyle=col;g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.fill();g.restore()}
function glow(x,y,r,col,a=.6){g.save();g.globalAlpha*=a;let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,rgba(col.slice(0,7),0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function spark(x,y,r,c,a=1){g.save();g.globalAlpha*=a;poly([[x-r,y],[x-r*.18,y-r*.18],[x,y-r],[x+r*.18,y-r*.18],[x+r,y],[x+r*.18,y+r*.18],[x,y+r],[x-r*.18,y+r*.18]],c);g.restore()}
function gradient(x,y,x2,y2,stops){let gr=g.createLinearGradient(x,y,x2,y2);for(const [n,v] of stops)gr.addColorStop(n,v);return gr}
function bolt(x,y,x2,y2,col,seed,a=1){let p=[[x,y]];for(let i=1;i<8;i++){let u=i/8;p.push([x+(x2-x)*u+(rand(seed+i)-.5)*26,y+(y2-y)*u+(rand(seed+i+12)-.5)*20])}p.push([x2,y2]);pathline(p,col,10,a*.10);pathline(p,col,3,a*.6);pathline(p,'#f6ffff',.9,a);let z=p[3];pathline([z,[z[0]+13,z[1]-12],[z[0]+23,z[1]-8]],col,1,a*.85)}
function particleBurst(x,y,t,col,n=24,r=100,at=.9,dur=1.3){let q=clamp((t-at)/dur);if(t<at||q>=1)return;let a=Math.sin(Math.PI*q)**.7;for(let i=0;i<n;i++){let th=i*TAU/n+rand(i+6)*.4,d=(14+r*ease(q))*(.6+rand(i+20)*.6);let px=x+Math.cos(th)*d,py=y+Math.sin(th)*d*.82;pathline([[px,py],[px-Math.cos(th)*12*(1-q),py-Math.sin(th)*12*(1-q)]],col,1.2,a*.5);spark(px,py,1.5+rand(i+40)*4,col,a)}}
function portal(t,col,rank,x=180,y=280){let opening=ease(t/.85),a=opening*(.6+.4*Math.sin(Math.min(t,3)*.9));let r=61+rank*7;
glow(x,y,r*1.55,col,.20*a);
for(let i=0;i<2+Math.min(rank,3);i++){let z=(t*.67+i*.18)%1,rx=r+z*(13+rank*5);ellipse(x,y,rx*opening,rx*opening,col,1+rank*.18,(1-z)*a*.6)}
for(let i=0;i<8+rank*4;i++){let an=i*TAU/(8+rank*4)+t*.23;arc(x,y,(r+10+rank*3)*opening,an,an+.1+rank*.035,col,1.4,a)}
if(rank>=1)for(let i=0;i<13+rank*5;i++){let an=i*TAU/(13+rank*5)+t*.57,rr=r+12+Math.sin(t*2+i)*8;let px=x+Math.cos(an)*rr*opening,py=y+Math.sin(an)*rr*opening;dot(px,py,1.2,col,.75*a);if(rank>=2)spark(px,py,1.7+rand(i+5)*2,col,a*.9)}
if(rank===2)for(let i=0;i<6;i++){let an=i*TAU/6-t*.36,px=x+Math.cos(an)*(r+18),py=y+Math.sin(an)*(r+18);crystal(px,py,9,col,an+Math.PI/2,a)}
if(rank===3){for(let i=0;i<4;i++){let an=t*.42+i*TAU/4;arc(x,y,r+22,an,an+.62,'#e8c7ff',2,a);pathline([[x+Math.cos(an)*(r-5),y+Math.sin(an)*(r-5)],[x+Math.cos(an)*(r+21),y+Math.sin(an)*(r+21)]],col,2,a)}}
if(rank===4){for(let i=0;i<10;i++){let an=i*TAU/10+t*.19;pathline([[x+Math.cos(an)*r,y+Math.sin(an)*r],[x+Math.cos(an)*(r+38),y+Math.sin(an)*(r+38)]],col,1.7,a*.65);spark(x+Math.cos(an)*(r+39),y+Math.sin(an)*(r+39),5,'#ffe6a0',a)}g.save();g.globalAlpha*=a;for(let k of [-1,1]){poly([[x+k*106,y-110],[x+k*119,y-65],[x+k*119,y+82],[x+k*105,y+112],[x+k*99,y+80],[x+k*99,y-65]],gradient(x+k*120,y,x+k*95,y,[[0,'#593b1733'],[.6,'#ffdc8455'],[1,'#8a522233']]),col,.8)}g.restore()}
if(rank===5){for(let i=0;i<3;i++){let an=t*.45+i*TAU/3;ellipse(x,y,r+33,r*.44,['#f0abfc','#74e9ff','#d4a5ff'][i],1.5,a*.9,an);let px=x+Math.cos(an)*(r+29),py=y+Math.sin(an)*(r+29);glow(px,py,18,['#f0abfc','#74e9ff','#d4a5ff'][i],a*.6);spark(px,py,5,'#ebf7ff',a)}for(let i=0;i<48;i++){let an=rand(i)*TAU+t*.12,d=83+rand(i+12)*70;dot(x+Math.cos(an)*d,y+Math.sin(an)*d,.5+rand(i+22)*1.6,i%3?'#e7a4ff':'#8af4ff',a*.6)}}
}
function crystal(x,y,r,col,an=0,a=1){g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(an);const light='#e9faff',d=rgba(col,.8);poly([[-r*.58,-r*.35],[0,-r*1.45],[r*.65,-r*.45],[r*.63,r*.45],[0,r*1.05],[-r*.62,r*.38]],gradient(-r,-r,r,r,[[0,light],[.3,col],[1,'#19354b']]),light,.7);poly([[0,-r*1.45],[0,r*1.05],[r*.63,r*.45],[r*.65,-r*.45]],rgba(col,.48));pathline([[0,-r*1.45],[0,r*1.05]],light,.8,.65);g.restore()}
function icon(kind,x,y,r,c,t=0){g.save();g.translate(x,y);let bob=Math.sin(t*2.5)*3;g.translate(0,bob);glow(0,0,r*1.65,c,.23);
if(kind==='potion'){let body=gradient(-r,0,r,0,[[0,'#18354a'],[.22,'#b8fafb'],[.48,'#2bdca6'],[.8,'#117b87'],[1,'#14374a']]);rr(-r*.48,-r*.30,r*.96,r*1.04,r*.27,body,'#d5f9f1',1.6);rr(-r*.23,-r*.70,r*.46,r*.39,r*.07,'#bcd4d9','#ffffff');rr(-r*.32,-r*.81,r*.64,r*.23,4,'#758da8','#e0edf5');rr(-r*.30,-r*.13,r*.60,r*.5,8,'#4cf2af','#8bffe0');pathline([[-r*.40,-r*.08],[-r*.4,r*.32]],'#e7ffff',3,.7);for(let i=0;i<4;i++)dot(-r*.16+rand(i)*r*.35,r*.27-((t*.6+rand(i+12))%1)*r*.46,r*.035,'#ecfff8',.85)}
else if(kind==='battery'){rr(-r*.40,-r*.72,r*.80,r*1.44,9,gradient(-r,0,r,0,[[0,'#253d57'],[.3,'#c4d6ef'],[.52,'#506c8b'],[1,'#0d253d']]),'#d7edff',1.7);rr(-r*.18,-r*.86,r*.36,r*.16,3,'#bed0df');rr(-r*.29,-r*.47,r*.58,r*.94,5,'#153750','#5badd2');poly([[-r*.08,-r*.38],[r*.17,-r*.38],[r*.03,-r*.03],[r*.22,-r*.03],[-r*.13,r*.39],[-r*.04,r*.07],[-r*.22,r*.07]],'#b3fbff','#fff',.7)}
else if(kind==='shield'||kind==='gear'){let fill=gradient(-r,-r,r,r,[[0,'#e8f5ff'],[.26,c],[.63,'#47657e'],[1,'#102b42']]);poly([[-r*.72,-r*.52],[0,-r*.82],[r*.72,-r*.52],[r*.61,r*.21],[0,r*.82],[-r*.61,r*.21]],fill,'#ecf7ff',2);poly([[-r*.49,-r*.36],[0,-r*.56],[r*.49,-r*.36],[r*.4,r*.12],[0,r*.53],[-r*.4,r*.12]],'#132b42',c,1.5);if(kind==='gear'){crystal(0,-r*.04,r*.35,c,0,1)}else{pathline([[0,-r*.4],[0,r*.37]],c,5);pathline([[-r*.27,-r*.03],[r*.27,-r*.03]],c,5)}}
else if(kind==='essence'){for(let i=0;i<3;i++){let z=t*.8+i*TAU/3;ellipse(0,0,r*.68,r*.36,c,1.1,.77,z)}let gr=g.createRadialGradient(-r*.26,-r*.25,1,0,0,r*.61);gr.addColorStop(0,'#ffffff');gr.addColorStop(.23,c);gr.addColorStop(.68,rgba(c,.75));gr.addColorStop(1,'#132035');dot(0,0,r*.58,gr);ellipse(0,0,r*.59,r*.59,'#d5faff',1.2,.8);spark(-r*.2,-r*.22,r*.13,'#fff',.94)}
else if(kind==='crystal'||kind==='relic'){crystal(0,0,r*.69,c,Math.sin(t*1.4)*.13,1);if(kind==='relic'){for(let i=0;i<3;i++){let z=t*.4+i*TAU/3;arc(0,0,r*.84,z,z+.7,'#ffe8b2',3,.9)}}}
else if(kind==='egg'){let gr=gradient(-r,-r,r,r,[[0,'#eaf9ff'],[.24,'#91bde0'],[.58,'#5271b4'],[1,'#1e3557']]);g.beginPath();g.moveTo(0,-r*.81);g.bezierCurveTo(-r*.76,-r*.77,-r*.95,r*.74,0,r*.83);g.bezierCurveTo(r*.95,r*.74,r*.76,-r*.77,0,-r*.81);g.fillStyle=gr;g.fill();g.strokeStyle='#dcecff';g.lineWidth=1.7;g.stroke();for(let i=0;i<6;i++){let z=i*TAU/6;arc(0,0,r*.39,z,z+.4,'#b6faff',2,.75)}glow(0,0,r*.42,'#83f3ff',.5);spark(0,0,r*.15,'#eaffff',.9)}
else if(kind==='key'){let fill=gradient(-r,-r,r,r,[[0,'#fff2c2'],[.35,c],[1,'#795a33']]);g.rotate(-.6);ellipse(0,-r*.39,r*.33,r*.33,c,11,.95);ellipse(0,-r*.39,r*.33,r*.33,'#f9f1c1',2,.95);rr(-r*.075,-r*.11,r*.15,r*.91,4,fill);rr(0,r*.40,r*.34,r*.14,3,fill);rr(0,r*.61,r*.25,r*.14,3,fill)}
else if(kind==='coins'){for(let i=0;i<4;i++){let y=r*.36-i*r*.17;g.beginPath();g.ellipse(0,y,r*.61,r*.18,0,0,TAU);g.fillStyle=gradient(-r,y,r,y,[[0,'#82521f'],[.5,c],[1,'#8e611e']]);g.fill();g.strokeStyle='#fff0b0';g.lineWidth=1.5;g.stroke()}g.save();g.rotate(-.12);dot(0,-r*.28,r*.42,'#c8892f');ellipse(0,-r*.28,r*.41,r*.41,'#fff0b0',3);ellipse(0,-r*.28,r*.32,r*.32,'#895b24',1);text('HC',0,-r*.22,r*.24,'#fff3bc','bold','center');g.restore()}
g.restore()}
function emblem(x,y,r,col,t,q){g.save();g.translate(x,y);g.scale(.7+.3*q,.7+.3*q);g.globalAlpha*=q;let gr=gradient(-r,-r,r,r,[[0,'#effbff'],[.3,col],[.63,'#345d85'],[1,'#172942']]);poly([[0,-r], [r*.87,-r*.5],[r*.87,r*.48],[0,r],[-r*.87,r*.48],[-r*.87,-r*.5]],gr,'#e8f8ff',2);poly([[0,-r*.75],[r*.66,-r*.37],[r*.66,r*.37],[0,r*.75],[-r*.66,r*.37],[-r*.66,-r*.37]],'#101f32',col,1);for(let i=0;i<2;i++){let yy=(-.12+i*.36)*r;poly([[-r*.49,yy+12],[0,yy-r*.34],[r*.49,yy+12],[r*.49,yy+23],[0,yy-r*.15],[-r*.49,yy+23]],col); }g.restore()}

const tierNames=Object.keys(colors),media=window.matchMedia('(prefers-reduced-motion: reduce)');
const jobs=new Map();
let frame=null,last=-Infinity;
const now=()=>performance.now();
const tierIndex=tier=>typeof tier==='number'?Math.max(0,Math.min(5,tier|0)):Math.max(0,tierNames.findIndex(k=>k.toLowerCase()===String(tier).toLowerCase()));
const visible=node=>node?.isConnected&&node.getBoundingClientRect().width>0&&node.getBoundingClientRect().height>0;
function removeJob(job,remove=true){jobs.delete(job.canvas);if(remove)job.canvas.remove();if(job.toast&&remove)job.toast.remove();}
function stopFrame(){if(frame!==null)cancelAnimationFrame(frame);frame=null;last=-Infinity;}
function paint(job,t){
 const {canvas,kind,rank,col,items,theme}=job;
 g=canvas.getContext('2d');if(!g)return;
 const w=canvas.width,h=canvas.height;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
 const s=Math.min(w/360,h/300);g.setTransform(s,0,0,s,w/2-180*s,h/2-150*s);
 if(kind==='art'){
  const q=clamp(t/job.duration),fade=1-smooth((q-.72)/.28);
  g.globalAlpha=fade;portal(t,col,rank,180,150);particleBurst(180,150,t,col,12+rank*8,111,.25+rank*.09,1.2+rank*.12);
  if(theme==='wild'){for(let z=0;z<3;z++){let u=(t*.75+z*.33)%1;ellipse(180,150,58+u*90,50+u*70,col,1.7,1-u);}for(let i=0;i<4;i++)arc(180,150,128,i*TAU/4+t*.4,i*TAU/4+t*.4+.4,col,2,.8);}
  if(theme==='duplicate'){for(let j=0;j<5;j++){let u=(t*.9+j*.2)%1;pathline([[155+j*12,238-u*105],[155+j*12,215-u*105]],col,2,Math.sin(u*Math.PI));}}
  if(rank===5&&theme==='thunder'){let a=Math.sin(Math.PI*clamp(t/1.5));bolt(80,35,132,115,'#f9d978',Math.floor(t*5),a);bolt(280,28,226,115,'#b0e4ff',Math.floor(t*5)+17,a);}
 }else if(kind==='item'){
  let q=media.matches?1:ease((t-.22)/.5);
  portal(t,col,rank,180,150);g.save();g.globalAlpha=q;g.translate(180,150);g.scale(.76+.24*q,.76+.24*q);
  if(items.length>1){let n=Math.min(3,items.length);for(let j=0;j<n;j++){let a=items[j];icon(a.kind,(j-(n-1)/2)*88,j===1?-10:5,49,a.col,t+j*.4);}}
  else{let a=items[0];icon(a.kind,0,0,83,a.col,t);}
  g.restore();particleBurst(180,150,t,col,24+rank*4,105,.25,1.25);
 }else if(kind==='warning'){
  portal(t,col,3,180,150);for(let i=0;i<3;i++){let q=(t*.8+i/3)%1;ellipse(180,150,38+q*80,38+q*80,col,2,1-q);}
  poly([[180,67],[255,207],[105,207]],'#3b1629',col,3);text('!',180,176,72,'#ffe0e6','bold','center');particleBurst(180,150,t,col,20,100,.2,1.1);
 }else if(kind==='rank'){
  portal(t,col,rank,180,150);emblem(180,150,76,col,t,media.matches?1:ease(t/.45));particleBurst(180,150,t,col,24+rank*4,105,.25,1.4);
 }
 g.globalAlpha=1;
}
function tick(time){frame=null;if(document.hidden){clear();return;}if(time-last<40){frame=requestAnimationFrame(tick);return;}last=time;
 for(const job of [...jobs.values()]){
  if(!visible(job.canvas)){removeJob(job);continue;}
  let t=(time-job.start)/1000;
  try{
   if(t>=job.duration){if(job.persist){paint(job,job.duration);removeJob(job,false);}else removeJob(job);continue;}
   paint(job,t);
  }catch(error){job.target.classList.remove('scanborn-reward-custom');removeJob(job);console.warn('Discovery visual unavailable',error);}
 }
 if(jobs.size)frame=requestAnimationFrame(tick);else stopFrame();
}
function clear(){for(const job of [...jobs.values()]){if(job.persist&&visible(job.canvas)){paint(job,job.duration);removeJob(job,false);}else removeJob(job);}stopFrame();}
function put(target,kind,rank,col,opts={}){
 if(!target?.isConnected)return false;
 // A replaced panel or dialog must never retain an old overlay.
 for(const job of [...jobs.values()])if(job.target===target)removeJob(job);
 target.querySelectorAll(':scope > .scanborn-discovery-canvas').forEach(n=>n.remove());
 const canvas=document.createElement('canvas');canvas.className='scanborn-discovery-canvas '+(kind==='art'?'scanborn-discovery-overlay':'scanborn-discovery-icon');
 canvas.setAttribute('aria-hidden','true');
 // One bounded retina canvas per visible effect, no image or video downloads.
 const dpr=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.ceil(360*dpr);canvas.height=Math.ceil(300*dpr);if(!canvas.getContext('2d'))return false;
 if(kind==='item'&&opts.prepend)target.prepend(canvas);else target.append(canvas);
 const duration=opts.duration||[.65,.85,1.1,1.4,2,2.7][rank];
 const job={canvas,target,kind,rank,col,...opts,duration,start:now()};
 if(media.matches||document.hidden){if(opts.persist){paint(job,duration);return true;}canvas.remove();return true;}
 jobs.set(canvas,job);if(frame===null){last=-Infinity;frame=requestAnimationFrame(tick);}return true;
}
const itemColors={potion:'#69f3b9',battery:'#73dfff',shield:'#9cc8ff',xp_lesser:'#d7dfea',xp_charged:'#4ade80',xp_refined:'#60a5fa',xp_superior:'#c084fc',xp_primal:'#fbbf24',xp_genesis:'#fb7185',stat_hp:'#f58a9a',stat_attack:'#ff9b50',stat_defence:'#91baff',stat_specialAttack:'#ff7bae',stat_specialDefence:'#c084fc',stat_speed:'#f7d574',crystal:'#a78bfa',training:'#7ae7e6'};
function itemSpec(id){
 return {kind:id.startsWith('xp_')?'essence':id.startsWith('stat_')||id==='crystal'||id==='training'?'crystal':id==='battery'?'battery':id==='shield'?'shield':'potion',col:itemColors[id]||'#a7d5ff'};
}
function art(target,tier,theme){
 let node=target?.querySelector('.creature-artwork')||target;
 if(!node)return false;
 let rank=tierIndex(tier),col=theme==='wild'?'#f16c81':theme==='duplicate'?'#74c4ff':colors[tierNames[rank]];
 node.classList.add('scanborn-discovery-art');
 return put(node,'art',theme==='wild'?3:theme==='duplicate'?1:rank,col,{theme,duration:theme==='wild'?1.5:theme==='duplicate'?1.1:undefined});
}
function loot(target,items,tier){
 const ids=Object.keys(items||{}).filter(k=>Number(items[k])>0&&Object.hasOwn(itemColors,k));
 if(!ids.length)return false;let specs=ids.map(itemSpec),rank=tierIndex(tier);
 return put(target,'item',rank,specs.length>1?'#b2e2ff':specs[0].col,{items:specs,prepend:true,persist:true,duration:Math.max(1.15,[.8,1,1.3,1.6,2,2.5][rank])});
}
function expansion(target,reward,tier){
 let rank=tierIndex(tier),col=colors[tierNames[rank]],kind={equipment:'gear',fragment:'relic',key:'key',egg:'egg',essence:'essence',secret:'relic'}[reward?.kind];
 if(!kind)return false;
 if(reward.kind==='fragment'||reward.kind==='key')col=['#f49a61','#64cffa','#9ed18b','#f7d574'][reward.element]||col;
 return put(target,'item',rank,col,{items:[{kind,col}],prepend:true,persist:true,duration:Math.max(1.2,[.8,1,1.3,1.6,2,2.5][rank])});
}
function reward(target,tier,symbol,detail=''){
 const rank=tierIndex(tier),col=colors[tierNames[rank]];
 const id=Object.keys(itemColors).find(k=>k!=='training'&&String(detail).toUpperCase().includes(({xp_lesser:'LESSER ESSENCE',xp_charged:'CHARGED ESSENCE',xp_refined:'REFINED ESSENCE',xp_superior:'SUPERIOR ESSENCE',xp_primal:'PRIMAL ESSENCE',xp_genesis:'GENESIS ESSENCE',potion:'HEALING POTION',battery:'SIGNAL BATTERY',shield:'SHIELD CAPSULE'})[k]||'__NOT_A_MATCH__'));
 const spec=id?itemSpec(id):symbol==='🪙'||/HONOUR COINS|HUNTER COINS|HC/i.test(detail)?{kind:'coins',col:'#fbbf24'}:symbol==='🥚'?{kind:'egg',col:'#a7bdff'}:symbol==='⚒️'||symbol==='🏺'?{kind:'gear',col}:null;
 if(!spec)return false; // Preserve existing artwork/symbol for other reward categories.
 const ok=put(target,'item',rank,col,{items:[spec],persist:true,duration:1.5});
 if(ok)target.classList.add('scanborn-reward-custom');return ok;
}
function awakening(stage,monster,kind){
 if(!stage)return false;
 if(kind!=='mythical'&&kind!=='egg')return false;
 const rank=kind==='mythical'?5:tierIndex(monster?.rarity);
 stage.classList.add('scanborn-discovery-art');
 return put(stage,'art',rank,colors[tierNames[rank]],{theme:monster?.familyId==='mythelectric'?'thunder':'normal',duration:kind==='mythical'?3:2.2});
}
function rankUp(before,after,title,rewardLabel){
 if(!(Number.isSafeInteger(before)&&Number.isSafeInteger(after)&&after>before))return false;
 // A compact, non-blocking celebration: rank rewards stay claimable, not auto-claimed.
 document.querySelectorAll('.scanborn-rank-notice').forEach(n=>n.remove());
 const notice=document.createElement('aside');notice.className='scanborn-rank-notice';notice.setAttribute('role','status');
 const header=document.createElement('strong');header.textContent=after>=25&&after%25===0?'SEEKER MILESTONE':'SEEKER RANK UP';
 const label=document.createElement('span');label.textContent='Rank '+after+' · '+title;
 const sub=document.createElement('small');sub.textContent=rewardLabel?'Rank rewards ready · '+rewardLabel:'Rank rewards ready to claim';
 notice.append(header,label,sub);document.body.append(notice);
 const rank=after>=100&&after%25===0?4:after%25===0?3:1,col=rank===4?'#fbbf24':rank===3?'#a7d5ff':'#75dfff';
 notice.style.setProperty('--discovery-accent',col);
 const timeout=rank===4?4600:rank===3?3900:3000;
 setTimeout(()=>notice.remove(),timeout);
 if(!media.matches)put(notice,'rank',rank,col,{duration:timeout/1000-.2,toast:notice});
 return true;
}
function warning(){const n=document.createElement('aside');n.className='scanborn-rank-notice scanborn-wild-notice';n.setAttribute('role','status');n.textContent='⚠ Wild encounter · Resolve before scanning again';document.body.append(n);setTimeout(()=>n.remove(),2200);if(!media.matches)put(n,'warning',3,'#f16c81',{duration:2,toast:n});}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
window.addEventListener('pagehide',clear);media.addEventListener?.('change',clear);
// Old animation fallback remains if no new renderer is available.
const safe=fn=>(...args)=>{try{return fn(...args);}catch(e){console.warn('Discovery visual unavailable',e);return false;}};
window.ScanbornDiscoveryFX=Object.freeze({art:safe(art),loot:safe(loot),expansion:safe(expansion),reward:safe(reward),awakening:safe(awakening),rank:safe(rankUp),warning:safe(warning),clear:safe(clear)});
})();
