/* Seeker battle reactions. A single presentation covers both sides of the
   same result. It never advances the battle or writes to a player profile. */
(function(root){
 "use strict";
 const clamp=v=>Math.min(1,Math.max(0,v));
 const out=v=>1-(1-clamp(v))**3;
 const smooth=v=>clamp(v)**2*(3-2*clamp(v));
 const cues=[0,610,940,1260,1750,2470],length=3840;
 const frames={
   jw:[[5,9,409,613,224,602,590],[420,7,400,617,645,602,590],[846,31,395,592,1063,602,590],[1,631,436,604,247,1220,586],[419,634,437,604,667,1220,586],[838,630,413,610,1085,1220,586]],
   jl:[[7,5,421,609,230,603,595],[409,4,398,602,631,603,595],[833,8,420,620,1073,603,595],[25,631,360,606,237,1230,596],[448,661,328,574,626,1230,596],[860,641,345,594,1051,1230,596]],
   nw:[[28,5,390,602,223,604,596],[428,5,368,602,626,604,596],[846,26,341,581,1010,604,596],[20,639,414,600,254,1236,594],[424,639,425,600,655,1236,594],[836,637,409,602,1076,1236,594]],
   nl:[[27,8,388,594,217,599,587],[441,9,390,593,630,599,587],[862,11,383,592,1053,599,587],[44,629,324,603,229,1228,594],[469,665,329,567,613,1228,594],[878,632,312,600,1032,1228,594]]
 };
 let seed=3291;
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const particles=Array.from({length:82},()=>[rng(),rng(),rng(),rng()]);
 let prepared=null,active=null;
 function enabled(){
   return !document.hidden&&!document.documentElement.classList.contains("scanborn-reduced-motion")&&
     !root.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 }
 async function actorArt(state,won){
   const sheet=root.ScanbornSeekerAvatar.commandSheet(state);
   if(!sheet)return root.ScanbornSeekerPoses.loadEnding(state,won);
   const id=(sheet==="trail"?"j":"n")+(won?"w":"l");
   const image=new Image();
   image.src=new URL("assets/seeker/end/"+id+".webp",document.baseURI).href;
   await image.decode();
   return {id,image};
 }
 function load(won,profile,opponent){
   const api=root.ScanbornSeekerAvatar;
   const player=api.fromProfile(profile);
   // Uncustomised NPCs wear the same outfit as their scanner command.
   const rival=opponent&&(opponent.profile?api.fromProfile(opponent.profile):api.normalize({sex:1,jacket:3,hair:2}));
   const key=JSON.stringify([won,player,rival]);
   if(prepared?.key===key)return prepared.art;
   const art=Promise.all([actorArt(player,won),rival&&actorArt(rival,!won)]).catch(()=>null);
   prepared={key,art};
   document.fonts?.load?.("italic 700 36px SeekerScore").catch(()=>{});
   document.fonts?.load?.("700 18px SeekerTitle").catch(()=>{});
   return art;
 }
 function prepare(won,profile,opponent){
   if(enabled())load(won,profile,opponent);
 }
 function gradient(g,x,y,u,v,stops){
  const a=g.createLinearGradient(x,y,u,v);
  for(const [n,c] of stops)a.addColorStop(n,c);
  return a;
 }
 function wash(g,x,y,r,c){
  const f=g.createRadialGradient(x,y,0,x,y,r);
  f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');
  g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);
 }
 function line(g,x,y,u,v,color,w=1){
  g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
 }
 function poly(g,pts,c){
  g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();
  if(!c)return;
  g.fillStyle=c;g.fill();
 }
 function sparkle(g,x,y,w,angle,color){
  g.save();g.translate(x,y);g.rotate(angle);
  poly(g,[[0,-w],[w*.18,-w*.2],[w*.8,0],[w*.18,w*.2],[0,w],[-w*.18,w*.2],[-w*.8,0],[-w*.18,-w*.2]],color);
  g.restore();
 }
 function backdrop(g,win,t){
  g.fillStyle=gradient(g,50,-30,260,480,win?[[0,"#0f2039"],[.51,"#20334d"],[1,"#07111e"]]:[[0,"#0e1d32"],[.5,"#172f49"],[1,"#081323"]]);
  g.fillRect(-450,-100,1300,700);
  const acc=win?'#ffce65':'#8ab9e7';
  wash(g,60,248,266,win?'#ce7513c0':'#275674dd');
  wash(g,130,140,210,win?'#ffd7759c':'#81b4e57c');
  const hit=clamp(1-Math.abs(t-1400)/480);
  g.save();g.translate(99,207);
  g.rotate((win?-1:1)*t*.00007);
  for(let i=0;i<54;i++){
    g.rotate(Math.PI/27);
    const v=particles[i];
    g.globalAlpha=(.04+v[2]*.105)*(1+hit*.85);
    poly(g,[[62,0],[97+v[0]*280,-4],[96+v[1]*210,2]],acc);
  }
  g.globalAlpha=1;
  for(const [radius,thick,start,end] of [[168,1,0,6.29],[155,1,0,6.29],[161,3,.5,1.1],[163,2,-1.35,-.36],[187,1,0,6.29],[181,1,-1.3,-.4],[181,3,1,1.55]]){
    g.beginPath();g.arc(0,0,radius,start,end);g.strokeStyle=acc+(thick>1?'9c':'43');g.lineWidth=thick;g.stroke();
  }
  for(let i=0;i<96;i++){g.rotate(Math.PI*2/96);line(g,168,0,i%4===0?177:171,0,acc+(i%4===0?'cc':'53'),i%4===0?2:1);}
  g.restore();
  for(let i=-4;i<15;i++){
    const x=120+i*37-(t/35)%37;
    line(g,x,-40,x-213,600,acc+'0f',i%3===0?4:1);
  }
  g.fillStyle=gradient(g,204,0,383,24,[[0,'#07102300'],[1,'#020812a0']]);g.fillRect(204,-30,190,530);
  const flash=clamp(1-Math.abs(t-1330)/380);
  if(flash>0&&win){
    g.globalAlpha=flash*.78;wash(g,143,142,213,'#ffedb8ef');g.globalAlpha=1;
  }
  g.fillStyle=acc+"1b";
  for(let i=0;i<57;i++)for(let j=0;j<22;j++){
   if(i-j*.45>35||i-j*.45<7)g.fillRect(i*8,j*8,1.45,1.45);
  }
 }
 function flakes(g,win,t,front){
  const alive=out((t-(win?1140:300))/400);
  if(!alive)return;
  for(const [i,[a,b,c,d]] of particles.entries()){
   if((i%4===0)!==front)continue;
   const size=front?1.35:.78;
   const tt=t/1000,ang=a*20+tt*(1+c*3);
   const x=a*460-24+Math.sin(ang*.42)*19;
   const y=(b*540+tt*(win?-1:1)*(32+c*65)+1080)%540-24;
   if(front&&x>24&&x<198&&y>50&&y<204)continue;
   g.save();g.translate(x,y);g.globalAlpha=alive*(front?.72:.45);
   if(win){
    g.rotate(ang);g.fillStyle=d<.36?"#fff8dc":d<.7?"#ffb140":"#ffdc75";
    if(i%8===0)sparkle(g,0,0,size*(4+3*Math.sin(ang)),.25,'#fff2a2');
    else g.fillRect(0,0,size*(1.2+Math.abs(Math.cos(ang))*2),size*(3+4*d));
   }else{
    g.globalAlpha*=.44;line(g,0,0,-2-c*5,5+c*11,"#a1d7ff",.9*size);
   }
   g.restore();
  }
 }
 function actor(g,artist,f,t,rival){
   // The modular torsos include hands below the belt. Keep that open edge
   // outside the panel, including the bowed pose on the lower panel.
   const nx=artist.draw?108:(rival?115:124),ny=artist.draw?504:(rival?442:462);
   const height=artist.draw?442:(rival?392:403);

   g.save();
   g.translate(nx-296*(1-out((t-90)/405)),ny+18*(1-out((t-90)/405)));
   if(artist.draw){
     artist.draw(g,f,height);
     g.restore();
     return;
   }
   const {id,image}=artist;
   const [x,y,w,h,bx,by,body]=frames[id][f],k=height/body;
   g.scale(k,k);g.translate(-bx,-by);
   g.beginPath();g.rect(x,y,w,h);g.clip();
   const cut=(a,b,c,d)=>{g.beginPath();g.rect(x,y,w,h);g.rect(a,b,c-a,d-b);g.clip("evenodd");};
   if(id==='jl'){ if(f===0)cut(409,0,600,481); if(f===1)cut(0,481,428,630); }
   if(id==='nw'){
     if(f===3)cut(424,947,590,1254);
     if(f===4){cut(325,615,434,947);cut(836,947,1254,1254);}
     if(f===5)cut(729,600,849,947);
   }
   if(id==='jw'){
    if(f===3)cut(418,932,500,1300);
    if(f===4){cut(250,600,438,932);cut(838,932,1254,1254);}
    if(f===5)cut(700,600,856,932);
   }
   g.drawImage(image,x,y,w,h,x,y,w,h);
   g.restore();
 }
 function type(g,t,rival,win,name){
  const a=out((t-380)/410);
  if(!a)return;
  const gold=win?'#ffda76':'#bcd3e8',offset=66*(1-a);
  g.save();g.globalAlpha=a;
  g.translate(rival?21-offset:369+offset,rival?253:225);
  g.textAlign=rival?'left':'right';g.textBaseline='alphabetic';
  const tag=rival?"RIVAL":"YOU";
  const x=rival?1:-1;
  g.shadowColor='#020f20ee';g.shadowBlur=9;
  g.font="700 16px SeekerTitle";g.letterSpacing="3px";g.fillStyle=gold;
  g.fillText(tag,x*2,-23);
  g.shadowBlur=0;
  const width=g.measureText(tag).width+11;
  for(let i=0;i<3;i++){
   const s=(width+i*7)*x;
   poly(g,[[s,-34],[s+4,-34],[s,-23],[s-4,-23]],gold);
  }
  g.letterSpacing="0px";g.font="italic 700 51px SeekerScore";
  g.shadowColor="#01091e";g.shadowBlur=13;g.shadowOffsetY=3;
  g.fillStyle="#fff";g.fillText(name.toUpperCase(),rival?-2:0,26,151);
  g.shadowBlur=0;g.shadowOffsetY=0;
  const p=out((t-1290)/280);
  if(p>0){
   const w=149;
   g.save();
   g.translate(rival?-23:23,37);
   if(!rival)g.scale(-1,1);
   g.beginPath();g.rect(0,-2,(w+16)*p,50);g.clip();
   const band=win?gradient(g,0,0,w,35,[[0,'#ffac32'],[.62,'#ffe18c'],[1,'#ffd15a']]):gradient(g,0,0,w,30,[[0,'#2c4969'],[1,'#466080']]);
   poly(g,[[0,0],[w+(rival?9:-9),0],[w+(rival?-7:7),41],[0,41]],band);
   if(!win)line(g,0,1,w-9,1,'#bdddf4',1.3);
   if(win){
    const gl=(t-1490)*.33;
    poly(g,[[gl,0],[gl+22,0],[gl-4,41],[gl-26,41]],'#ffffff70');
   }
   g.font='italic 700 31px SeekerScore';g.letterSpacing="1.5px";g.fillStyle=win?"#162239":"#eff8ff";
   g.textAlign='center';g.translate(76,31);if(!rival)g.scale(-1,1);
   g.fillText(win?"VICTORY":"DEFEAT",0,0,121);g.restore();
  }
  g.restore();
 }
 function panel(g,t,rival,win,artist,index,stacked,solo=false){
   const dir=rival?-1:1;
   g.save();
   const slide=440*(1-out(t/370))*dir;
   g.translate(-slide,slide*.19);
   if(!stacked){
     g.translate(rival?390:0,0);
     poly(g,rival?[[18,0],[390,0],[390,430],[-18,430]]:[[0,0],[408,0],[372,430],[0,430]]);
   }else poly(g,rival?[[0,459],[390,385],[390,844],[0,844]]:[[0,0],[390,0],[390,385],[0,459]]);
   g.clip();
   if(rival){g.translate(390,stacked?402:0);g.scale(-1,1);}
   backdrop(g,win,t);
   flakes(g,win,t,false);
   actor(g,artist,index,t,rival);
   flakes(g,win,t,true);
   if(rival){g.scale(-1,1);g.translate(-390,0);}
   if(!stacked&&!solo)g.translate(rival?16:-16,rival?32:-85);
   type(g,t,rival,win,artist.name);
   g.restore();
 }
 function junction(g,t,win,stacked){
   const amt=out((t-175)/365);
   if(!amt)return;
   g.save();
   const angle=stacked?-Math.atan(74/390):-Math.atan(430/36);
   g.translate(stacked?195:390,stacked?422:215);g.rotate(angle);
   const k=230*amt;
   line(g,-k,0,k,0,"#050e1c",14);
   line(g,-k,-4,k,-4,win?"#ffdc76":"#a1c4e2",2);
   line(g,-k,4,k,4,win?"#a1c4e2":"#ffdc76",2);
   line(g,-k,0,k,0,'#f7fcff75',.8);
   const r=670*clamp((t-230)/690)-340;
   line(g,r-55,-4,r+55,-4,gradient(g,r-55,0,r+55,0,[[0,'#ffffff00'],[.5,'#ffffff'],[1,'#ffffff00']]),4);
   g.rotate(-angle);
   g.scale(amt,amt);
   for(const [rad,c] of [[35,'#071524'],[31,'#9fdafa'],[29,'#0b1d30'],[24,'#1b3553']])poly(g,[[0,-rad],[rad,0],[0,rad],[-rad,0]],c);
   g.strokeStyle='#b5eefd';g.lineWidth=2;
   for(let i=0;i<4;i++){
    g.beginPath();g.moveTo(-10,-5);g.lineTo(-10,-10);g.lineTo(-5,-10);g.stroke();g.rotate(Math.PI/2);
   }
   g.fillStyle="#e5fbff";
   for(let i=-2;i<=2;i++)g.fillRect(i*3-1,-6,i===0?2:1.5,12);
   line(g,-12,5*Math.sin(t/200),12,5*Math.sin(t/200),'#6eefff',1.4);
   g.restore();
 }
 function render(g,t,win,player,rival){
   let f=0;
   while(f<5&&t>=cues[f+1])f++;
   const canvas=g.canvas,w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
   const ratio=Math.min(root.devicePixelRatio||1,2,1800/Math.max(w,h));
   const width=Math.round(w*ratio),height=Math.round(h*ratio);
   if(canvas.width!==width||canvas.height!==height){
     canvas.width=width;canvas.height=height;
     g.imageSmoothingQuality="high";
   }
   const stacked=rival&&w<h*1.05;
   const cw=rival&&!stacked?780:390,ch=stacked?844:430;
   const k=Math.min(width/cw,height/ch);
   g.setTransform(1,0,0,1,0,0);
   g.clearRect(0,0,width,height);
   g.fillStyle="rgba(5,13,27,"+(.82*out(t/400))+")";g.fillRect(0,0,width,height);
   g.setTransform(k,0,0,k,(width-cw*k)/2,(height-ch*k)/2);
   g.save();
   g.beginPath();g.rect(0,0,cw,ch);g.clip();
   panel(g,t,false,win,player,f,stacked,!rival);
   if(rival){
     panel(g,t,true,!win,rival,f,stacked);
     junction(g,t,win,stacked);
   }else{
     const span=390*out((t-90)/405),accent=win?"#ffdc76":"#a1c4e2";
     line(g,0,2,span,2,accent,3);
     line(g,390,428,390-span,428,accent,3);
   }
   g.restore();
   canvas.style.opacity=String(1-smooth((t-length+310)/310));
   if(canvas.dataset.frame!==String(f))canvas.dataset.frame=String(f);
 }
 function cancel(){
   prepared=null;
   active?.();
 }
 function play(won,profile,opponent,isCurrent=()=>true){
   if(!enabled()||!isCurrent())return null;
   active?.();
   const ready=load(won,profile,opponent);
   prepared=null;
   return new Promise(resolve=>{
     let canvas,raf,timeout;
     function finish(){
       if(active!==finish)return;
       active=null;
       clearTimeout(timeout);
       if(raf)cancelAnimationFrame(raf);
       document.removeEventListener("visibilitychange",finish);
       canvas?.remove();
       if(canvas)canvas.width=canvas.height=0;
       resolve();
     }
     active=finish;
     document.addEventListener("visibilitychange",finish);
     // The final Scanborn poses give the selected sheets time to download.
     // Limit any extra wait on a slow connection, including a stalled decode.
     timeout=setTimeout(finish,500);
     ready.then(art=>{
       if(active!==finish)return;
       if(!art||!enabled()||!isCurrent())return finish();
       clearTimeout(timeout);
       timeout=setTimeout(finish,length+150);
       const [player,rival]=art;
       player.name=String(profile.name||"Seeker");
       if(rival)rival.name=String(opponent.name||"Opponent");
       canvas=document.createElement("canvas");
       canvas.id="pair-end";
       canvas.dataset.outcome=won?"won":"lost";
       canvas.dataset.rival=String(!!rival);
       canvas.setAttribute("aria-hidden","true");
       const g=canvas.getContext("2d");
       if(!g)return finish();
       const raid=document.getElementById("clubRaid");
       (raid?.open?raid:document.body).append(canvas);
       const start=performance.now();
       function next(){
         if(active!==finish)return;
         try{
           const t=performance.now()-start;
           if(t>=length||!canvas.isConnected||!isCurrent()||!enabled())return finish();
           render(g,t,won,player,rival);
           raf=requestAnimationFrame(next);
         }catch{finish();}
       }
       next();
     }).catch(finish);
   });
 }
 root.addEventListener?.("pagehide",cancel);
 root.ScanbornSeekerEndings=Object.freeze({prepare,play,cancel});
})(globalThis);
