'use strict';
// Tide markers, encounters and the Moonwake field journal.
const moonScenes=(()=>{
 const lilac='#d4b9ff',deep='#101c39';
 function sparkle(c,x,y,t){
  const r=pencil(c);
  for(let j=0;j<3;j++){
   const f=(j/3+t/1150)%1,a=Math.round(Math.sin(f*Math.PI)*2),u=x+j*8-8,v=y-Math.round(f*17);
   r(u-a,v,1+a*2,1,'#ffffc9');r(u,v-a,1,1+a*2,'#ffffc9')
  }
 }
 function treasure(c,o,t){
  const x=px(o.x),y=py(o.y),r=pencil(c),golden=o.group==='Vault';
  r(x-10,y,21,4,'#09143b7a');
  if(o.group==='Seal'){
   r(x-9,y-20,19,22,'#101342');r(x-8,y-19,17,18,'#826ab9');
   r(x-6,y-17,13,16,'#303067');r(x-11,y,23,3,'#9684d2');
   for(let i=-4;i<=4;i++)r(x-4+Math.abs(i),y-10+i,9-2*Math.abs(i),1,i===0?'#f1fff2':'#43efdc')
  }else{
   const col=golden?'#ffce61':o.group==='Net'?'#ffc1a4':'#56f0ee';
   r(x-9,y-12,19,14,deep);r(x-7,y-14,15,4,deep);
   r(x-7,y-11,15,10,golden?'#ad4772':'#895281');r(x-6,y-12,13,4,col);
   for(let i of [-6,5])r(x+i,y-11,2,10,col);
   r(x-8,y-8,17,2,deep);r(x-2,y-8,5,4,'#fff7b6');
   if(o.group==='Net')for(let i=0;i<3;i++)r(x-6+i*4,y-12,2,11,'#f8d099')
  }
  sparkle(c,x,y-14,t)
 }
 function nets(c,t,torn){
  const r=pencil(c),x=px(41),y=py(37);
  for(let side of [-1,1]){
   const u=x+side*28;
   r(u-3,y-15,7,22,deep);r(u-2,y-14,5,18,'#99607a');r(u-3,y-16,7,4,'#ffe0a2');
   for(let a=0;a<28;a++){
    const v=y-11+Math.round(4*Math.sin(a*.05))+(torn?Math.floor(a/6):0);
    if(torn&&a>16)continue;
    r(u-side*a,v,2,2,'#fdd496');
    for(let j=0;j<12;j++)if((a+j)%6===0||(a+12-j)%6===0)r(u-side*a,v+j,1,1,torn?'#f499ab':'#9ffae0')
   }
  }
  if(!torn)return;
  for(let i=0;i<15;i++){
   const f=(t/2300+i/15)%1;
   r(x-2+Math.sin(f*13)*4,y+5-f*49,4,2,i%3?'#e5fbff':'#e75e99')
  }
 }
 function beast(c,a,t){
  const r=pencil(c),x=a.x,y=a.y;
  for(let i=0;i<18;i++){
   const f=i*2.41+t/480;
   r(x+Math.sin(f)*23-1,y+Math.cos(f)*5-2,4,2,i%4?'#49e0ef':'#fff8d0')
  }
  drawReefrazor(c,x,y,t)
 }
 function label(o,at,active){
  if(o.type==='treasure'){
   hit(at.x-22,at.y-35,44,48,o.name,()=>walkTo(o,o));
   if(active)drawPointer(at.x,at.y-47);
   return true
  }
  if(o.type==='exit'){
   if(at.y<H-45){
    sign(at.x,at.y+18,'Leave');
    hit(at.x-42,at.y-5,84,42,'Leave',()=>go('moonExit'))
   }
   return true
  }
  if(o.type!=='person'||o.local||o.walker||active)return false;
  const y=at.y-29*Z;
  if(y>90&&y<H-78){
   const label=names[o.kind]||o.name;
   if(!label)return false;
   const sx=clamp(at.x,60,W-60);
   sign(sx,y,label+(moon.cleared(o.id||o.kind)?' ✓':''),o.kind==='moonLost');
   hit(sx-50,y-13,100,29,label,()=>walkTo(o,o))
  }
  return true
 }
 function card(d){
  if(d.rival)return duel(d);
  const j=moon.entry(d.job),{x,y,w,h,cx,b}=centered(420,390),l=x+20,s=w-40,short=h<350;
  text(j.owner+'   ·   '+(j.done?'Complete':j.ready?'Ready':j.accepted?'In progress':'Side quest'),l,y+26,13,aqua,'left',800,w-76);
  closeButton(x+w-29,y+26);
  text(j.title,l,y+61,short?20:24,cream,'left',900,s);
  const line=d.failure?'Couldn’t save the reward. Check your bag space and your save, then try again.':j.done?j.thanks:j.line;
  para(line,l,y+94,s,short?13:15,cream,short?16:20);
  const q=b-(short?122:159);
  if(!short)text(j.done?'Request fulfilled':j.count+' of '+j.total+' complete',l,q-15,13,aqua,'left',750,s);
  box(l,q,s,7,4,ink);
  if(j.count||j.done)box(l,q,j.done?s:s*j.count/j.total,7,4,aqua);
  text(j.done?(d.received?'Reward received':'Already collected'):'Reward',l,q+26,13,dim);
  text(j.prize,l,q+47,15,gold,'left',850,s);
  const act=j.done?'Keep exploring':!j.accepted?'Accept request':j.ready?'Claim reward':'Show me the way';
  button(l,b-61,s,44,act,()=>{
   if(j.done)return closePanel();
   if(!j.accepted){moon.accept(j.id);return moon.request(j.id)}
   if(j.ready)return moon.claim(j.id);
   moon.guide(j.id)
  },j.done?'subtle':'gold')
 }
 function duel(d){
  const o=d.rival,plan=chartHost.plan('moon:'+o.id),{x,y,w,h,cx,b}=centered(446,447);
  const l=x+16,s=w-32,short=h<370,row=(s-12)/3,top=y+78,body=b-top-(short?133:171);
  text(o.ruin?'SUNKEN RUINS   ·   WARDEN':'MOONWAKE   ·   OPTIONAL RIVAL',l,y+22,12,lilac,'left',800,s-35);
  text(o.name,l,y+52,23,cream,'left',880,s);closeButton(x+w-30,y+27);
  plan.names.forEach((name,i)=>{
   const left=l+i*(row+6);box(left,top,row,body,12,deep,'#5a6690',1.4);
   drawImageFit(name,left+4,top+4,row-8,body-32);
   text(name,left+row/2,top+body-16,13,aqua,'center',800,row-10)
  });
  para(o.line,l,top+body+21,s,short?13:15,cream,short?15:20);
  button(l,b-64,s*.30,46,'Later',closePanel,'subtle');
  button(l+s*.30+7,b-64,s*.70-7,46,moon.cleared(o.id)?'Rematch':'Challenge '+o.name,()=>moon.fight(o))
 }
 function ebb(d){
  if(City3.active()){
   const low=progress.low,w=Math.min(381,W-26),x=(W-w)/2,c=W/2;
   box(x,12,w,49,16,'#0a1736ec','#8edbed',1.5);
   text(low?'The water recedes':'The tide returns',x+17,37,19,cream,'left',800,w-62);
   closeButton(x+w-25,36);
   box(x,H-108,w,96,16,'#0a1736ec','#8edbed',1.5);
   text(low?'Moon Gate, ruins and caverns revealed':'The outer islands are submerged',c,H-86,14,aqua,'center',780,w-18);
   button(x+11,H-69,w-22,46,low?'Cross the causeway':'View reef map',()=>low?go('vault'):openPanel('map'));
   return
  }
  const {x,y,w,h,cx,b}=centered(435,558),l=x+16,s=w-32,low=progress.low;
  const mh=h-174,my=y+59,k=reduced?1:clamp((now-d.started)/2050,0,1);
  text(low?'The water recedes':'The tide returns',l,y+28,22,cream,'left',900,s-40);closeButton(x+w-29,y+27);
  g.save();g.beginPath();g.roundRect(l,my,s,mh,12);g.clip();
  const ratio=Math.max(s/world.cv.width,mh/world.cv.height),sw=s/ratio,sh=mh/ratio;
  const sx=clamp(px(44)-sw/2,0,world.cv.width-sw),sy=(world.cv.height-sh)/2;
  g.drawImage(d.old.cv,sx,sy,sw,sh,l,my,s,mh);
  const edge=my+mh*(low?k:1-k);
  g.beginPath();g.rect(l,low?my:edge,s,mh*k);g.clip();g.drawImage(world.cv,sx,sy,sw,sh,l,my,s,mh);
  if(k<1)box(l,edge-2,s,5,1,aqua);
  g.restore();
  text(low?'Moon Gate, ruins and caverns revealed':'The outer islands are submerged',cx,b-87,15,aqua,'center',800,s);
  button(l,b-63,s,46,low?'Cross the causeway':'View reef map',()=>low?go('vault'):openPanel('map'))
 }
 const start=part=>{openPanel('moonFilm',{part,started:now});chartHost.coveSound?.(part==='restore'?'tower':part==='rise'?'echo':'forge')};
 function finish(d){
  if(modal!==d)return;
  closePanel();
  if(d.part==='repair')return talk('marina',['The nets are holding. Dr. Oriel found a black star on the bait label, right where the barcode tore.','That pulse is coming from below the Moon Gate. Let’s find out who’s answering Sol’s shell.'],nextReef().title,()=>go(nextReef().target));
  if(d.part==='rise')return lineup('sovereign');
  talk('marina',['The tide is following the moon again. Abyssalord has trusted you with the Tidal Crest.','Listen. That’s Cinder’s beacon. Another anchor needs us.'],'Take the Tidal Crest',showCrest)
 }
 function film(d){
  const rise=d.part==='rise',repair=d.part==='repair',mx=W/2,my=H*.48,t=reduced?5000:now-d.started;
  const k=clamp((t-170)/2400,0,1),ease=k*k*(3-2*k);
  if(!repair&&!City3.active()){
   drawShrineArena(g,0,0,W,H,reduced?0:t);
   const size=Math.min(W/122,H/169),water=my+size*26;
   g.save();g.imageSmoothingEnabled=false;
   const beam=g.createRadialGradient(mx,my,0,mx,my,W*.68);
   beam.addColorStop(0,rise?'#955fee84':'#acfbea97');beam.addColorStop(1,'#4335a000');
   g.fillStyle=beam;g.fillRect(0,0,W,H);
   g.beginPath();g.rect(0,0,W,water);g.clip();
   g.translate(mx,water+size*(rise?93*(1-ease):44*ease));g.scale(size,size);
   drawGuardian(g,0,0,reduced?0:t);g.restore();
   if(!rise&&ease>.4){
    g.save();g.globalAlpha=(ease-.4)/.6;
    crestEmblem(mx,my-size*8,Math.min(W*.15,H*.112));g.restore()
   }
   for(let j=0;j<35;j++){
    const a=(j*.57+t/3100)%1;
    disk(mx+Math.sin(j*17+a*4)*size*48,water-a*size*(35+j*2),1.3+j%4,'#aef7ff73')
   }
   for(let i=0;i<6;i++){
    const f=(t/1600+i/6)%1;
    g.beginPath();g.ellipse(mx,water,Math.max(1,size*(12+54*f)),size*(2+7*f),0,0,Math.PI*2);
    g.strokeStyle='rgba(152,247,255,'+(.84*(1-f))+')';g.lineWidth=2;g.stroke()
   }
  }else if(repair){
   const p=City3.active()?City3.projectPier(41,37):worldPoint(px(41),py(37));
   for(let i=0;i<26;i++){
    const a=i*2.399,f=(t/1700+i/26)%1;
    disk(p.x+Math.cos(a)*f*95,p.y+Math.sin(a)*f*48-f*79,2+i%4,'#cbffffbd')
   }
  }
  const w=Math.min(W-22,473),x=mx-w/2,y=H<470?13:42;
  box(x,y,w,70,19,'#0a1736e8','#83ddff',1.25);
  text(rise?'ANCHOR SHRINE':repair?'MOONWAKE HARBOUR':'THE TIDAL CREST',mx,y+19,12,aqua,'center',900,w-20);
  text(rise?'Abyssalord rises':repair?'The nets hold again':'The reef falls quiet',mx,y+45,22,cream,'center',900,w-20);
  box(x,H-126,w,110,16,'#0a1736ee','#8479b9',1.5);
  text(rise?'Guard when the wave warning appears.':repair?'Reefrazor vanished. The sluice is safe.':'The anchor settles. The tide finds its rhythm.',mx,H-102,15,cream,'center',800,w-28);
  button(x+12,H-79,w-24,50,rise?'Battle Abyssalord':repair?'Check the label':'Speak to Marina',()=>finish(d))
 }
 function map(d){
  const tab=d.tab??0,wide=H<540&&W>520,land=chart('reef'),s=progress.moon,low=progress.low;
  const {x,y,w,h,b}=centered(wide?840:460,wide?515:718),l=x+14,S=w-28;
  text('Moonwake Reef',l,y+27,21,cream,'left',900,w-175);
  button(x+w-149,y+9,94,34,'World map',openAtlas,'subtle');closeButton(x+w-27,y+27);
  const col=wide?S*.46:S,maxH=wide?h-80:Math.max(1,h-371);
  const mw=Math.min(col,maxH*land.W/land.H),mh=mw*land.H/land.W,mx=l+(col-mw)/2,my=y+54+(wide?(h-73-mh)/2:0);
  const left=wide?l+col+12:l,A=l+S-left,top=wide?y+53:my+mh+12,mid=left+A/2;
  const q=nextReef(),goto=kind=>go(kind);
  if(mh>49){
   const point=o=>[mx+(o.x+.5)*mw/land.W,my+(o.y+.5)*mh/land.H];
   box(mx-2,my-2,mw+4,mh+4,12,ink,'#7edbc9',1.7);
   g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
   g.drawImage(land.cv,mx,my,mw,mh);
   const doors=moon.doors,me=scene==='reef'?player:doors.find(a=>a.kind===scene);
   if(scene==='reef')hit(mx,my,mw,mh,'Walk here',(a,v)=>{
    closePanel();walkTo(loc(Math.floor((a-mx)*land.W/mw),Math.floor((v-my)*land.H/mh)))
   });
   const targets=[...doors,...thirdSitesOnReef(),...moon.people(),...(moon.loose()?[{kind:'escapee',x:41,y:37,name:'Reefrazor'}]:[])];
   if(tab===0)for(const o of visibleTracks()){
    const [x,y]=point(o),k=Math.min(7,mw/38);
    disk(x,y,k,'#113453',aqua,1.4);disk(x,y+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(x+j*k*.43,y-k*(j?.26:.4),k*.155,aqua);
    hit(x-10,y-10,20,20,o.name,()=>goto(o.kind))
   }
   const labels={moonClinic:'+',moonMart:'$',moonHome:'H',moonLab:'L',moonCave:'◇',vault:'M',altar:'≈',skipper:'‹',upLift:'↑',escapee:'!',moonLost:'!',moonMara:'?',moonFinn:'?'};
   const trainers=['rivenReef','nella',...moon.rivals.map(r=>r.kind)];
   for(const o of targets){
    const j=trainers.indexOf(o.kind),focus=q.target===o.kind;
    if(!focus&&(tab===1?j===-1:tab===2?!['moonMara','moonLab','moonHome','moonFinn','moonLost'].includes(o.kind):!labels[o.kind]||o.walker))continue;
    const [u,v]=point(o),done=moon.cleared(o.id||o.kind),r=Math.min(focus?12:9,mw/27);
    disk(u,v,r,focus?gold:done?aqua:cream,ink,1.4);
    text(done?'✓':j===-1?labels[o.kind]:j+1,u,v,r*1.3,ink,'center',900);
    hit(u-13,v-13,26,26,o.name||names[o.kind],()=>goto(o.kind))
   }
   const [u,v]=point(me);disk(u,v,5,'#f44177','#ffffff',2);g.restore()
  }
  const row=(b-top-13)/6.85,hh=row-6,tw=(A-18)/4,half=(A-7)/2;
  ['Village','Rivals','Quests','Tides'].forEach((name,i)=>button(left+i*(tw+6),top,tw,hh,name,()=>{d.tab=i},tab===i?'sea':'subtle'));
  const start=top+row;
  const line=(n,msg,c=aqua)=>text(msg,mid,start+row*n,14,c,'center',760,A-4);
  function halfBtn(n,label,fn,style='subtle'){
   button(left+n%2*(half+7),start+(Math.floor(n/2)+.78)*row,half,hh,label,fn,style)
  }
  const tide=low?'Low tide':'High tide';
  if(tab===0){
   line(.35,tide+'    ·    '+progress.wins.length+' / 2 keys    ·    '+s.found.length+' / 4 kits found');
   const locations=[['Healing Centre','moonClinic'],['Reef Shop','moonMart'],['Cottage','moonHome'],['Research Lab','moonLab'],['Coral Steps','reefWalk'],['Moon Gate','vault']];
   locations.forEach(([name,kind],j)=>halfBtn(j,name,()=>goto(kind)));
   halfBtn(6,'Heal · Kit ×'+moon.kits(),moon.heal,moon.kits()&&!previewMode?'sea':'off');
   halfBtn(7,progress.message&&!chartBeta?'Crater lift':'Tide sluice',()=>goto(progress.message&&!chartBeta?'upLift':'altar'))
  }else if(tab===1){
   line(.35,moon.victories()+' / 6 defeated   ·   '+(low?'Wardens ashore':'Wardens at low tide'));
   [...reefPeople.slice(1),...moon.rivals].forEach((o,j)=>{
    const name=o.name||names[o.kind],done=moon.cleared(o.id||o.kind);
    halfBtn(j,(done?'✓  ':'')+name,()=>o.ruin&&!low?moon.submerged():goto(o.kind),done?'sea':'subtle')
   });
   button(left,start+row*3.78,A,hh,'Reef Champion',()=>moon.request('champion'),'subtle')
  }else if(tab===2){
   Object.keys(moon.jobs).forEach((id,i)=>{
    const j=moon.entry(id),msg=j.done?'✓':j.ready?'Ready':j.count+' / '+j.total;
    button(left,start+row*i*.96,A,hh,j.title+'    ·    '+msg,()=>moon.request(id),j.ready&&!j.done?'sea':'subtle')
   })
  }else{
   line(.31,tide+'   ·   '+(s.unlocked?'Sluice restored':'Two keys open the sluice'));
   halfBtn(0,'Tide sluice',()=>goto('altar'));
   halfBtn(1,'Moon Gate',()=>goto('vault'));
   halfBtn(2,'Crystal Caverns',()=>goto('moonCave'));
   halfBtn(3,'Sunken Ruins',()=>moon.request('ruins'));
   halfBtn(4,'Shipwreck',()=>moon.request('fisher'));
   halfBtn(5,moon.loose()?'Track Reefrazor':'Sluice secured',()=>goto(moon.trail().target),moon.loose()?'sea':'off');
   line(4.15,s.shards.length+' / 5 fragments    ·    '+s.seals.length+' / 3 tablets',lilac)
  }
  button(left,b-14-hh,A,hh,q.title,()=>goto(q.target))
 }
 function thirdSitesOnReef(){
  return scene==='reef'?thirdSites():[{kind:'altar',name:'Tide sluice',x:44,y:30},{kind:'vault',name:'Moon Gate',x:44,y:9},...(!chartBeta&&progress.message?[liftStop]:[])]
 }
 function interior(){
  const top=worldPoint(0,0).y,bottom=worldPoint(0,208).y,cx=W/2,w=Math.min(362,W-28),a=beings()[0];
  if(top>174){
   box(cx-w/2,top-82,w,65,14,'#111c3cf2','#7fd2f0',1.5);
   text('CRESCENT VILLAGE',cx,top-64,11,lilac,'center',850);
   text(areaNames[scene],cx,top-38,22,cream,'center',880,w-18)
  }
  if(bottom<H-198){
   button(cx-w/2,bottom+19,w-95,44,(scene==='moonClinic'?'Heal with ':scene==='moonMart'?'Shop with ':'Talk to ')+a.name,()=>go(a.kind),'sea');
   button(cx+w/2-86,bottom+19,86,44,'Leave',()=>go('moonExit'),'subtle')
  }
 }
 return {interior,map,card,ebb,film,finish,treasure,nets,beast,label,rise:()=>start('rise'),restore:()=>start('restore'),repair:()=>start('repair')}
})();
