// Scanner presentation only. Scan results, saves and routes are already settled by the host.
(() => {
 'use strict';
 const doc=document,media=matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=()=>media.matches||doc.documentElement.classList.contains('scanborn-reduced-motion');
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>(x=clamp(x),x*x*(3-2*x));
 const ramp=(t,a,b)=>ease((t-a)/(b-a));
 const tau=Math.PI*2;
 const warningTime=2400,attackTime=1320;
 let current=null;
 function drawWarning(canvas,ms,still){
  const g=canvas.getContext('2d'),s=canvas.width/390;
  g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,390,510);
  const t=still?1210:ms;
  const appear=.79+.21*ramp(t,0,250),end=ramp(t,2050,2310),lock=ramp(t,50,495);
  const ping=(t%840)/840;
  const red='#ff424c',orange='#ff7550',pale='#fff6ec';
  function line(points,col,w){
   g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=w;g.stroke();
  }
  function arc(r,a,b,w,c){
   g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function chevrons(x,y,side){
   for(let k=0;k<3;k++){
    const v=x+side*k*7;
    line([[v,y-7],[v+side*5,y],[v,y+7]],'rgba(255,95,83,'+(.27+.70*(.5+.5*Math.cos(k*1.4-t*.008)))+')',2.6);
   }
  }
  g.save();g.globalAlpha=(1-end)*appear;
  g.translate(195,181);g.scale(.75+.25*appear+.17*end,.75+.25*appear+.17*end);
  const halo=g.createRadialGradient(0,0,20,0,0,170);
  halo.addColorStop(0,'#ff331357');halo.addColorStop(.64,'#ff2d2a17');halo.addColorStop(1,'#ff2d2a00');
  g.fillStyle=halo;g.fillRect(-173,-173,346,346);
  arc(80+61*ping,0,tau,1.9,'rgba(255,80,58,'+(.8*(1-ping))+')');
  arc(96,0,tau,1,'#ff674f6f');arc(131,0,tau,1,'#fb50364a');
  g.save();g.rotate(-.7*(1-lock)+t*.00025);
  for(let i=0;i<96;i++){
   const a=i*tau/96,big=i%4===0;
   arc(big?122:124,a,a+(big?.019:.009),big?10:4,i%12===0?'#ffb496':'#ff55568f');
  }
  for(let j=0;j<4;j++){
   const a=j*tau/4+.09;
   arc(110,a,a+1.39*lock,4,'#ff634fc0');arc(110,a,a+.35*lock,4.5,pale);
   arc(137,a+.3,a+.54,2,orange);
  }
  g.restore();
  for(const side of [-1,1]){
   line([[side*144,0],[side*188,0]],'#ff675577',1);
   chevrons(side*(188-lock*8),0,-side);
  }
  const pop=.63+.37*ramp(t,0,230);
  g.save();g.scale(.64+.36*pop,.64+.36*pop);g.globalAlpha*=pop;g.translate(0,3);
  g.lineJoin='round';g.beginPath();
  g.moveTo(-6,-72);g.quadraticCurveTo(0,-82,6,-72);
  g.lineTo(76,50);g.quadraticCurveTo(82,60,70,60);
  g.lineTo(-70,60);g.quadraticCurveTo(-82,60,-76,50);g.closePath();
  const fill=g.createLinearGradient(0,-72,0,60);
  fill.addColorStop(0,'#ff7644');fill.addColorStop(1,'#e9143a');
  g.shadowColor='#ff2d20';g.shadowBlur=s*13;g.fillStyle=fill;g.fill();
  g.shadowBlur=0;g.strokeStyle='#ffb69e';g.lineWidth=2.3;g.stroke();
  g.scale(.844,.844);g.strokeStyle='#480f22';g.lineWidth=3.6;g.stroke();
  g.fillStyle=pale;g.beginPath();g.moveTo(-10,-30);g.lineTo(10,-30);
  g.lineTo(6,14);g.lineTo(-6,14);g.closePath();g.fill();
  g.beginPath();g.arc(0,30,8,0,tau);g.fill();g.restore();g.restore();
  // The two diagonal safety strips close before the first frame of the Scanborn.
  const title=.84+.16*ramp(t,0,295),span=1-end;
  g.save();g.globalAlpha=span*title;g.translate(195,394);g.scale(1,title*(1-.7*end));
  g.beginPath();g.rect(-195,-67,390,134);g.clip();
  const band=g.createLinearGradient(-195,0,195,0);
  band.addColorStop(0,'#ff2b4612');band.addColorStop(.5,'#ff2b4640');band.addColorStop(1,'#ff2b4612');
  g.fillStyle=band;g.fillRect(-195,-65,390,130);
  for(const dir of [-1,1]){
   const y=dir*61;
   g.save();g.translate(dir*((t*.055)%18),y);g.transform(1,0,-.63,1,0,0);
   for(let i=-13;i<14;i++){g.fillStyle=Math.abs(i)%5?'#ff5446':'#ff9764';g.fillRect(i*18,-4,10,8);}
   g.restore();
  }
  g.save();g.transform(1,0,-.12,1,0,0);g.textAlign='center';
  g.font='900 54px Arial, sans-serif';g.scale(294/g.measureText('WARNING').width,1);
  g.fillStyle='#ff382f';g.fillText('WARNING',2,10);g.fillStyle=pale;
  g.lineWidth=1.6;g.strokeStyle=pale;g.strokeText('WARNING',0,7);g.fillText('WARNING',0,7);g.restore();
  g.textAlign='center';g.font='bold 16px Arial, sans-serif';g.fillStyle='#ffcabf';
  g.fillText('Hostile Scanborn detected',0,38);
  g.restore();
 }
 function begin(dialog,panel,next,onReveal){
  const art=panel.querySelector('.creature-artwork'),img=art?.querySelector('img');
  if(!img||!window.ScanbornStills?.scanner)return false;
  stop();
  const wild=dialog.dataset.rarity==='wild',rad=img.dataset.radiant==='true';
  const header=doc.createElement('div'),alert=doc.createElement('div'),warning=doc.createElement('canvas');
  const kicker=doc.createElement('div'),field=doc.createElement('div'),canvas=doc.createElement('canvas');
  const heading=panel.querySelector('h2'),oldTitle=heading?.textContent,oldLabel=dialog.getAttribute('aria-label');
  header.className='scan-device';header.setAttribute('aria-hidden','true');
  const logo=doc.createElement('img');logo.src='artwork/scanborn-wordmark.webp';logo.alt='';
  const channel=doc.createElement('span');channel.textContent='Scanner';
  header.append(logo,channel);dialog.prepend(header);
  kicker.className='scan-kicker';
  kicker.textContent=wild?'Wild encounter':rad?'Radiant discovery':
    panel.querySelector('.eyebrow')?'Scanborn discovered':panel.querySelector('p')?.textContent.includes('Already collected')?'Already collected':'Scan complete';
  panel.prepend(kicker);
  if(wild&&heading){
   const challenge=doc.createElement('span');challenge.textContent=' challenges you!';
   heading.replaceChildren(img.alt,challenge);
  }
  const ratio=Math.min(2.5,window.devicePixelRatio||1);
  canvas.width=canvas.height=Math.round(390*ratio);
  canvas.className='scan-poses';canvas.setAttribute('aria-hidden','true');
  field.className='scan-frame';field.setAttribute('aria-hidden','true');
  art.classList.add('scanborn-discovery-art','scan-target');art.append(field,canvas);
  const former=dialog.getAttribute('aria-labelledby'),originalDisplay=panel.style.display;
  let phase='',ms=0,age=0,stamp=null,raf=0,play=null,ready=false,dead=false,last=-Infinity;
  const block=()=>{
   next.disabled=true;panel.style.setProperty("display","none","important");
   panel.inert=true;panel.setAttribute('aria-hidden','true');
   dialog.removeAttribute('aria-labelledby');dialog.setAttribute('aria-label','Warning. Hostile Scanborn detected.');
  };
  function phaseTo(p){
   phase=dialog.dataset.scanPhase=p;age=0;last=-Infinity;
  }
  function release(){
   alert.remove();if(wild)panel.style.display=originalDisplay;panel.inert=false;panel.removeAttribute('aria-hidden');
   if(former)dialog.setAttribute('aria-labelledby',former);
   if(oldLabel!==null)dialog.setAttribute('aria-label',oldLabel);else dialog.removeAttribute('aria-label');
  }
  function enter(){
   release();
   if(play&&!reduced()){
    phaseTo('attack');play(0);art.classList.add('scan-painted');
   }else{
    phaseTo('idle');art.classList.remove('scan-painted');
   }
   next.disabled=false;
   if(wild&&dialog.open)next.focus({preventScroll:true});
   // The warning and loading phases hide the monster. A later animation
   // fallback may re-enter this function, so consume the reveal only once.
   const reveal=onReveal;onReveal=null;
   reveal?.();
  }
  function wake(){if(!dead&&!raf&&!doc.hidden)raf=requestAnimationFrame(tick);}
  function tick(now){
   raf=0;if(dead||doc.hidden)return;
   if(!dialog.open||!art.isConnected){stop();return;}
   const dt=stamp===null?0:Math.max(0,Math.min(90,now-stamp));stamp=now;
   ms+=dt;age+=dt;
   try{
    if(phase==='warning'){
     if(age>=warningTime){
      phaseTo('lock');alert.remove();
      if(ready||reduced())enter();
     }else if((!reduced()&&ms-last>30)||last===-Infinity){drawWarning(warning,age,reduced());last=ms;}
    }else if(phase==='lock'){
     if(ready||reduced()||age>2000)enter();
    }else if(reduced()){
     phaseTo('idle');art.classList.remove('scan-painted');return;
    }else if(phase==='attack'&&age>=attackTime){
     phaseTo('idle');play(attackTime);last=ms;
    }else if(play&&ms-last>=(phase==='idle'?65:28)){
     play(phase==='idle'?attackTime+age:age);art.classList.add('scan-painted');last=ms;
    }
   }catch{
    play=null;
    if(phase!=='warning'||age>=warningTime)enter();
   }
   if(phase!=='idle'||(play&&!reduced()))wake();
  }
  function resume(){
   stamp=null;
   if(doc.hidden){cancelAnimationFrame(raf);raf=0;return;}
   last=-Infinity;wake();
  }
  const prefs=new MutationObserver(resume);
  current=()=>{
   dead=true;cancelAnimationFrame(raf);prefs.disconnect();
   media.removeEventListener?.('change',resume);doc.removeEventListener('visibilitychange',resume);
   release();header.remove();field.remove();kicker.remove();canvas.remove();
   art.classList.remove('scan-target','scan-painted','scanborn-discovery-art');
   if(wild&&heading)heading.textContent=oldTitle;
   delete dialog.dataset.scanPhase;next.disabled=false;play=null;
  };
  if(wild){
   phaseTo('warning');block();
   alert.className='scan-warning';alert.setAttribute('role','alert');alert.setAttribute('aria-label','Warning. Hostile Scanborn detected.');
   warning.width=Math.round(390*ratio);warning.height=Math.round(510*ratio);
   warning.setAttribute('aria-hidden','true');alert.append(warning);dialog.append(alert);
  }else phaseTo('lock');
  if(reduced()){ready=true;canvas.dataset.ready='yes';}
  else window.ScanbornStills.scanner(img,canvas).then(fn=>{
   if(!dead&&phase!=='idle'){play=fn;ready=true;canvas.dataset.ready=fn?'yes':'fallback';}
  }).catch(()=>{ready=true;});
  doc.addEventListener('visibilitychange',resume);media.addEventListener?.('change',resume);
  prefs.observe(doc.documentElement,{attributes:true,attributeFilter:['class']});
  wake();return true;
 }
 function stop(){if(current){current();current=null;}}
 window.ScanbornEncounter=Object.freeze({
  start(...args){try{return begin(...args);}catch{stop();return false;}},
  active:()=>Boolean(current),stop
 });
})();
