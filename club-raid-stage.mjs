// Raid art owns its own canvas and playback clock. The main arena can resume
// untouched, and a late image, hidden tab or interrupted animation costs no turn.
const W=360,H=162,TAU=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const noise=n=>Math.abs(Math.sin(n*142.71+73.2)*43617.81)%1;
const palette={aqua:"#45dfff",earth:"#ffaf47",frost:"#a5f9ff",rally:"#ffe16b",ward:"#74ffdf",surge:"#e2aaff"};
const allies={aqua:"Riptalon",earth:"Tremormaw",frost:"Frosthorn"};

function glow(g,x,y,r,col){
  const halo=g.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,col);halo.addColorStop(1,col.slice(0,7)+"00");
  g.fillStyle=halo;g.fillRect(x-r,y-r,2*r,2*r);
}
function polygon(g,color,...xy){
  g.fillStyle=color;g.beginPath();g.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
  g.closePath();g.fill();
}
function ring(g,x,y,rx,ry,color,line=1,tilt=0){
  g.strokeStyle=color;g.lineWidth=line;g.beginPath();
  g.ellipse(x,y,rx,ry,tilt,0,TAU);g.stroke();
}

// Cache the pixel landscape separately. The hot rim, distant basalt, glassy
// lava and rock shelves are drawn once, not regenerated with every attack.
function caldera(phase){
  const bg=document.createElement("canvas");bg.width=W;bg.height=H;
  const g=bg.getContext("2d");
  const pixel=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const sky=g.createLinearGradient(0,0,0,105);
  const hues=[["#111734","#422153","#a43c60"],["#1e1236","#5f1e51","#c63c46"],["#170e29","#7a1e43","#eb4932"]][phase-1];
  [...hues,"#fe8448","#ffe287"].forEach((c,i)=>sky.addColorStop(i/4,c));
  pixel(0,0,sky,W,H);
  for(let i=0;i<170;i++){
    const x=W*noise(i),y=60*noise(i+300);
    pixel(x,y,i%3?"#ffe1cc80":"#fffbbb");
    if(i%21===0){pixel(x-1,y,"#fff9cf88",3);pixel(x,y-2,"#fff9cf66",1,5)}
  }
  const sx=154,sy=34,r=16+phase;
  glow(g,sx,sy,83,"#fa412cdb");glow(g,sx,sy,37,"#ffb845");
  for(let y=-30;y<=30;y++)for(let x=-30;x<=30;x++){
    const d=Math.hypot(x,y),a=Math.atan2(y,x);
    const flare=1.6*Math.sin(9*a)+.87*Math.cos(21*a)+2.5*noise(Math.floor(54*a));
    if(d>r+2+flare)continue;
    pixel(sx+x,sy+y,d>r+1?"#ff9d41":d>r-1?"#fff3a4":d>r-2.1?"#ec5935":
      d>r-4?"#682341":y<-6?"#201735":"#301938");
  }
  pixel(sx-r-10,sy-1,"#ffdb7270",21);pixel(sx+r-5,sy+1,"#ffdb72ad",25);
  // Backlit, broken banks of volcanic cloud.
  for(let i=0;i<70;i++){
    const cx=noise(i+13)*W,cy=noise(i+95)*66;
    if(Math.abs(cx-sx)<39&&cy<50)continue;
    const sw=8+noise(i+100)*42,depth=3+noise(i+180)*7;
    for(let j=0;j<sw;j+=2){
      const a=j/sw,dy=Math.floor(depth*(Math.sin(a*Math.PI)*.67+.26*noise(i+Math.floor(j/8))));
      const x=cx+j-sw/2,y=cy+Math.sin(a*5);
      pixel(x,y-dy,"#3e173d66",2,dy);
      if(noise(i+j)>.15)pixel(x,y,"#ffa36388",2);
    }
  }
  for(const [base,mass,light,color,seed] of [[84,34,"#d45554","#842449",34],[98,28,"#b34155","#561b3a",109],[106,23,"#753048","#331734",271]]){
    for(let x=0;x<W;x++){
      const crag=mass*(.4+.22*Math.cos(x*.09+seed)+.15*Math.sin(x*.31+seed)+.15*Math.cos(x*.62)+.1*noise(x+seed));
      const y=base-crag+10*Math.max(0,1-Math.abs(x-sx)/60);
      pixel(x,y,color,1,115-y);pixel(x,y,light,1,noise(x+seed)*4);
    }
  }
  // Two-sided cone and narrow lava channels lead the eye down to the rift.
  for(const side of [-1,1]){
    for(let i=0;i<66;i++){
      const dist=Math.max(0,i-9),y=72+Math.sqrt(dist)*3+dist*.24+noise(15+i)*2;
      const x=sx+i*side;
      pixel(x,y,"#491832",1,115-y);pixel(x,y,"#b53941",1,2+3*noise(i+1));
      if(i<12)pixel(x,y,"#ffdd6f",1,2);
    }
    for(let j=0;j<3;j++)for(let i=0;i<34;i++){
      const x=sx+side*(2+3*j+i*(.22+j*.13)+1.6*Math.sin(i*.53+j));
      pixel(x,74+i,"#d72b27",3);pixel(x+1,74+i,j===1?"#ffdb63":"#ff7732");
    }
  }
  glow(g,sx,74,24,"#ff6626c7");
  for(let i=0;i<38;i++)pixel(sx+noise(i-8)*24-12,71-11*noise(i+441),"#ffcc55",1,2);
  for(let y=105;y<H;y++){
    pixel(0,y,"#a2263a",W);
    for(let j=0;j<32;j++){
      const i=y*32+j,x=noise(i)*W;
      pixel(x,y,["#ef4430","#e03c27","#ff9a36","#781c35"][j%4],1+noise(i+1)*36);
    }
    pixel(sx-6-8*noise(y),y,y%3?"#ff983a":"#ffda70",12+noise(y+7)*21);
  }
  // Basalt piers cut across the lava at different heights, with broken,
  // glowing strata beneath their rims and pools of reflected sky above.
  function pier(cx,cy,rx){
    for(let x=cx-rx;x<cx+rx;x++){
      const f=(x-cx)/rx,h=11*Math.sqrt(1-f*f),lip=cy+h+noise(x)*1.4;
      const seam=Math.floor(x/8),cut=2+noise(seam)*6;
      pixel(x,cy-h+noise(x)*1.5,"#542740",1,h*2+2);
      pixel(x,cy-h+noise(x)*1.5,"#ff8e3e",1,2);
      pixel(x,cy-h+3,"#8f3945",1,noise(x)*h*.7);
      pixel(x,lip,"#ff6740",1,2);
      pixel(x,lip+1.4,"#30162f",1,32);
      pixel(x,lip+cut,"#180f26",1,24);
      if(x%8===0)pixel(x,lip+1,"#9e2936",1,cut+noise(x)*11);
      if(noise(x+157)>.88)pixel(x,lip+noise(x+139)*6,"#ffba68",2);
    }
    for(let i=0;i<140;i++){
      const angle=i*2.4,q=Math.sqrt(noise(i+cy));
      pixel(cx+Math.cos(angle)*q*(rx-6),cy+Math.sin(angle)*q*8,i%3?"#31142fb0":"#94506399",1+noise(i)*9);
    }
  }
  pier(270,124,103);pier(66,139,90);
  for(let i=0;i<48;i++){
    const x=noise(i+801)*W,y=154+noise(i+34)*13,w=3+noise(i+56)*11;
    if(x>127&&x<200)continue;
    polygon(g,"#110e22",x-w,H,x-w*.6,y+1,x+2,y-3,x+w,H);
    polygon(g,"#592038",x-w*.6,y+1,x+2,y-3,x+w*.5,y+2);
  }
  return bg;
}

// The game's five-column, 448px normal pose atlases are left-trimmed.
// [source width, source height, displayed width], keyed by the same held
// frames as riptalon.js, tremormaw.js and frosthorn.js. No sprite warping.
const frames={
  Riptalon:{0:[442,410,109],1:[442,209,121],2:[442,239,135],3:[442,322,129],4:[442,322,128],6:[442,363,114],7:[442,357,115],8:[442,432,108],9:[442,425,107],10:[442,419,110],11:[442,162,126],12:[439,442,104],13:[442,322,123],14:[426,442,90],17:[442,407,109],18:[442,442,105]},
  Tremormaw:{6:[442,351,108],7:[434,442,97],8:[415,442,100],9:[381,442,98],10:[380,442,99],11:[442,188,122],12:[361,442,94],13:[442,321,125],14:[424,442,103],17:[442,332,115],19:[407,442,102],20:[437,442,104],21:[442,398,111],22:[442,402,111],23:[442,387,113],24:[442,389,112]},
  Frosthorn:{0:[378,442,94],1:[442,412,104],2:[442,316,124],3:[413,442,99],4:[442,328,113],6:[442,364,108],7:[442,339,109],8:[418,442,99],9:[388,442,91],10:[361,442,96],11:[442,221,111],12:[397,442,95],13:[442,435,101],14:[395,442,95],17:[442,320,114],18:[442,442,101]}
};
// Radiant Lavathan uses seven 300px columns. Preserve the authored
// relative scale and floor pivot of each pose from radiant-stills.js.
const bossFrames={0:[327,111],1:[309,109],4:[385,100],8:[304,115],9:[328,111],10:[322,113],11:[326,107],12:[326,110],13:[338,110],14:[326,122],18:[324,111],19:[324,111],20:[326,111],25:[319,110],26:[335,113],27:[347,110],28:[307,109],29:[319,107],34:[350,100]};
function actor(g,art,k,x,y,air){
  const {sheet,portrait,name}=art,boss=name==="Lavathan";
  g.save();g.translate(x,y);
  g.fillStyle="#100b22a8";g.beginPath();g.ellipse(0,0,boss?66:43,6,0,0,TAU);g.fill();
  g.translate(0,-air);
  if(sheet.complete&&sheet.naturalWidth){
    if(boss){
      const [width,pivot]=bossFrames[k],size=width*.486;
      g.drawImage(sheet,k%7*300+2,Math.floor(k/7)*300+2,296,296,-size/2,-pivot*.486-size/2,size,size);
    }else{
      const [w,h,width]=frames[name][k],height=h*width/w;
      g.scale(-1,1);
      g.drawImage(sheet,k%5*448+3,Math.floor(k/5)*448+3,w,h,-width/2,-height,width,height);
    }
  }else if(portrait.complete&&portrait.naturalWidth){
    const size=boss?158:108;
    if(!boss)g.scale(-1,1);
    g.drawImage(portrait,-size/2,-size+(boss?24:2),size,size);
  }
  g.restore();
}
function sparks(g,x,y,t,color,size){
  if(t<0||t>=1)return;
  g.save();g.globalAlpha=1-t;
  glow(g,x,y,size,color+"ac");ring(g,x,y,7+size*t,4+size*.7*t,"#fff9ce",2);
  for(let i=0;i<23;i++){
    const a=i*2.4,r=(.35+.7*noise(i))*size,l=r*(1-t)*.35;
    const X=x+Math.cos(a)*r*t,Y=y+Math.sin(a)*r*t+8*t*t;
    polygon(g,i%3?color:"#fffffe",X-1,Y-1,X+1,Y+1,X+Math.cos(a)*l,Y+Math.sin(a)*l);
  }
  g.restore();
}
function shield(g,t,ward){
  if(t<0||t>1)return;
  const color=ward?palette.ward:palette.rally;
  g.save();g.globalAlpha=Math.sin(t*Math.PI)**.4;
  glow(g,75,83,67,color+"66");
  for(let i=0;i<3;i++){
    if(ward)ring(g,75,84,55+i*4,53+i*3,i===2?color:"#dfffffbb",i===2?2:.8);
    else ring(g,75,134-((t+i/3)%1)*101,57,10,color,1.6,-.12);
  }
  if(ward)for(let i=0;i<7;i++){
    const a=(i-3)*.43,x=75+Math.cos(a)*57,y=85+Math.sin(a)*55;
    polygon(g,"#8ffde6a0",x,y-7,x+5,y,x,y+7,x-5,y);
  }
  g.restore();
}
function comet(g,x,y,X,Y,t,color,size){
  if(t<0||t>=1)return;
  g.save();
  const dx=X-x,dy=Y-y;
  g.translate(x+dx*t,y+dy*t-17*Math.sin(Math.PI*t));
  g.rotate(Math.atan2(dy-17*Math.PI*Math.cos(Math.PI*t),dx));g.scale(size,size);
  glow(g,0,0,34,color);glow(g,0,0,18,"#ffffff");
  polygon(g,color+"bf",-85,-13,4,-9,12,0,-1,10,-64,10,-31,1);
  polygon(g,"#ffffff",-55,-4,6,-5,10,0,0,5,-31,3,-14,0);
  for(let i=0;i<10;i++){const p=(noise(i)+t*2)%1;g.fillStyle=color;g.fillRect(-58*p,Math.sin(i)*20*p,3,2)}
  g.restore();
}
function strike(g,m,t,h){
  const v=(t-h)/310,color=palette[m];
  sparks(g,217,76,v,color,m==="surge"?95:64);
  if(m==="earth"||m==="frost"){
    for(let i=0;i<6;i++){
      const f=clamp((t-h+190-i*37)/294);
      if(!f||f>=1)continue;
      const x=130+i*22,y=124+(i<2?7:0),a=Math.sin(f*Math.PI),tip=y-(43+i*8)*a;
      if(m==="frost"){
        polygon(g,"#378df4",x-11,y,x+16,tip,x+12,y);
        polygon(g,"#e1ffff",x-11,y,x+16,tip,x+1,y-13*a);
      }else{
        polygon(g,"#7e3524",x-16,y,x-12,tip+13*a,x+5,tip,x+11,tip+6*a,x+16,y);
        polygon(g,"#ffcd7b",x-12,tip+13*a,x+5,tip,x+11,tip+6*a,x,tip+15*a);
        polygon(g,"#d4672d",x-16,y,x-12,tip+13*a,x,tip+15*a,x+6,y);
      }
    }
  }else if(m==="aqua"&&v>-.3&&v<.68){
    g.save();g.globalAlpha=Math.sin((v+.3)*Math.PI);
    for(let i=-1;i<=1;i++)ring(g,203+i*9,76,56,9,i?"#55edff":"#e4ffff",i?2:4,-.9+.83*v);
    g.restore();
  }else if(m==="surge"){
    comet(g,119,73,229,68,(t-h+236)/237,color,1.42);
    g.save();g.globalAlpha=Math.sin(Math.PI*clamp((t-55)/(h-180)));
    glow(g,108,72,41,color);g.restore();
  }
}
function label(g,x,text,t,color){
  if(t<0||t>=1)return;
  g.save();g.globalAlpha=clamp((1-t)*6);
  g.font="900 17px system-ui,sans-serif";g.textAlign="center";g.lineJoin="round";
  const y=27-6*ease(t*2);
  g.strokeStyle="#130e24";g.lineWidth=4;g.strokeText(text,x,y);
  g.fillStyle=color;g.fillText(text,x,y);g.restore();
}

// Use the accepted action only. hp/score updates and subsequent inputs are
// owned by the raid controller, independently of the visual frame clock.
function draw(g,land,player,boss,state,time,clip){
  g.imageSmoothingEnabled=false;
  g.drawImage(land,0,0);
  g.imageSmoothingEnabled=true;
  for(let i=0;i<38;i++){
    const u=(time/4600+noise(i))%1;
    g.fillStyle=i%3?"#ffbd65bb":"#fff4a9";
    g.fillRect(Math.round(noise(73+i)*W+6*Math.sin(u*5+i)),Math.round(160-u*84),1,i%3?1:2);
  }
  const {move,won,lost,taken,hit}=state,cycle=time%2300,earth=player.name==="Tremormaw";
  let a=earth?(cycle<620?19:20):(cycle<720?0:18);
  let b=cycle<800?18:cycle<1400?19:cycle<2000?0:cycle<2130?20:18;
  let x=73,y=0,z=265,fade=1;
  const t=clip?.time??0,h=!move?0:move==="surge"?565:360,after=t-h,counter=after-603;
  const casting=move==="ward"||move==="rally";
  if(clip&&casting){
    if(move==="ward")a=t<100||t>684?6:7;
    else if(t<735)a=t<250?12:t<590?13:9;
  }else if(clip){
    if(move==="surge"){
      a=t<200?12:t<330?14:t<680?13:17;
      y=25*Math.sin(Math.PI*clamp((t-110)/600));
    }else if(move&&earth){
      a=t<80?19:t<150?20:t<250?21:t<425?22:t<507?23:t<579?24:20;
      x+=41*(ease((t-121)/218)-ease((t-458)/248));
    }else if(move&&after<420){
      a=t<90?1:t<152?3:t<295?2:t<445?4:t<594?2:t<706?17:18;
      x+=87*(ease((t-102)/245)-ease((t-443)/244));
      y=29*Math.sin(Math.PI*clamp((t-120)/265))+24*Math.sin(Math.PI*clamp((t-437)/230));
    }
    if(after>=0){
      z+=10*Math.sin(Math.PI*clamp(after/208));
      if(won){
        b=after<160?8:after<370?28:after<550?29:11;
        fade=1-.42*ease((after-455)/370);
        if(after>402)a=after<566?9:after<749?14:10;
      }else{
        b=after<150?8:after<269?28:after<346?25:after<441?12:after<680?(taken>=32?34:27):after<804?13:9;
        z-=16*(ease((after-331)/132)-ease((after-640)/192));
        if(!taken&&counter>-125)a=counter<280?7:6;
        if(taken&&counter>=0){
          x-=11*Math.sin(Math.PI*clamp(counter/244));
          a=counter<198?8:counter<316?6:earth?20:18;
          if(lost){
            a=counter<248?8:counter<606?(earth?6:1):11;
            b=counter<320?9:counter<570?14:10;
          }
        }
      }
    }
  }else if(won){a=10;b=11;fade=.58}
  else if(lost){a=11;b=10}
  g.save();g.globalAlpha=fade;actor(g,boss,b,z,124,0);g.restore();
  actor(g,player,a,x,139,y);
  if(!clip)return;
  if(casting){
    shield(g,t/834,move==="ward");
    label(g,74,move==="ward"?"Ward":"Rally",(t-150)/670,palette[move]);
    return;
  }
  if(move){
    strike(g,move,t,h);
    label(g,268,"−"+hit.toLocaleString(),after/589,"#ffed9b");
  }
  if(won){
    sparks(g,262,101,(after-441)/538,"#ffdf5d",73);
    label(g,74,"Victory",(after-540)/631,"#fff3a9");
  }else{
    const color=taken>=32?"#e294ff":"#4eafff";
    comet(g,218,66,93,81,(counter+217)/218,color,taken>=32?1.48:1);
    if(!taken)shield(g,(counter+153)/508,true);
    sparks(g,100,83,counter/275,color,47);
    label(g,74,taken?"−"+taken:"Blocked",counter/498,taken?"#ffd2cb":"#9dffe9");
    if(lost)label(g,74,"Knockout",(counter-570)/596,"#ffd2cb");
  }
}

export function createRaidStage(host){
  const canvas=document.createElement("canvas");
  canvas.className="club-raid-stage";canvas.width=W*2;canvas.height=H*2;
  canvas.setAttribute("role","img");
  host.replaceChildren(canvas);
  const g=canvas.getContext("2d");
  g?.scale(2,2);
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced=()=>media.matches||document.documentElement.classList.contains("scanborn-reduced-motion");
  let closed=false,visible=true,frame=0,timeout=0,next=0,state,player,land,clip;
  let cues=[];
  const images=new Map();
  function artwork(name){
    if(images.has(name))return images.get(name);
    const radiant=name==="Lavathan";
    const portrait=new Image(),sheet=new Image();
    portrait.decoding=sheet.decoding="async";
    portrait.onload=sheet.onload=wake;
    portrait.src=window.ScanbornArtwork?.portrait(name,false,true,radiant)?.src||
      (radiant?"assets/radiant/portraits/lavathan.webp?v=1":"artwork/roster-thumbs/"+name+".webp");
    const art={name,portrait,sheet,src:"assets/"+(radiant?"radiant/":"stills/")+name.toLowerCase()+".webp?v=1"};
    images.set(name,art);
    return art;
  }
  const boss=artwork("Lavathan");
  function tick(now){
    frame=0;
    if(closed||!visible||!state||!g||document.hidden)return;
    const still=reduced();
    if(clip&&still)finish();
    if(now>=next){
      // Fetch only the current pair, and only if motion is enabled. A change
      // of the system preference can enable the original poses mid-raid.
      if(!still)for(const art of [boss,player]){
        if(!art.sheet.hasAttribute("src"))art.sheet.src=art.src;
      }
      if(clip)clip.time=Math.max(0,now-clip.start);
      draw(g,land,player,boss,state,still?0:now,clip);
      next=now+(clip?31:119);
    }
    if(!still&&!frame)frame=requestAnimationFrame(tick);
  }
  function wake(){
    next=0;
    if(!closed&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function finish(){
    clearTimeout(timeout);
    for(const sound of cues)sound?.stop();
    cues=[];
    if(!clip)return;
    const {resolve}=clip;
    clip=null;resolve();wake();
  }
  function show(data){
    if(closed)return;
    if(state?.phase!==data.phase||!land)land=caldera(data.phase);
    state=data;
    player=artwork(allies[data.element]||"Riptalon");
    canvas.setAttribute("aria-label",player.name+(data.won?" defeated Radiant Lavathan":data.lost?" fell to Radiant Lavathan":" faces Radiant Lavathan"));
    wake();
  }
  async function play(data){
    finish();show(data);
    if(closed||document.hidden||!visible)return;
    const still=reduced()||!g;
    const support=data.move==="rally"||data.move==="ward";
    const impact=!data.move?0:data.move==="surge"?565:360;
    const duration=support?845:impact+(data.won?1185:data.lost?1790:1110);
    const cue=event=>cues.push(window.ScanbornBattleAudio?.play(event));
    if(support)cue({kind:data.move==="ward"?"guard":"amplify",side:"player",delay:90});
    else{
      if(data.move==="surge")cue({kind:"surge",monster:allies[data.element]||"Riptalon",compact:true,side:"enemy",delay:impact});
      else if(data.move)cue({kind:"hit",side:"enemy",delay:impact,type:data.element==="aqua"?"water":data.element});
      if(!data.won)cue({kind:data.taken?"hit":"guard",side:"player",delay:impact+603,type:"fire",strong:data.taken>=32});
      if(data.won||data.lost)cue({kind:"ko",side:data.won?"enemy":"player",delay:impact+(data.won?430:1120)});
    }
    // No turn delay or extra animation for reduced motion. Keep audible feedback.
    if(still)return;
    return new Promise(resolve=>{
      clip={resolve,start:performance.now(),time:0};
      timeout=setTimeout(finish,duration);
    });
  }
  function visibility(){
    if(document.hidden||!visible)finish();
    else wake();
  }
  const observer=window.IntersectionObserver&&new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;visibility();
  });
  observer?.observe(canvas);
  document.addEventListener("visibilitychange",visibility);
  media.addEventListener?.("change",wake);
  function destroy(){
    closed=true;finish();cancelAnimationFrame(frame);observer?.disconnect();
    document.removeEventListener("visibilitychange",visibility);
    media.removeEventListener?.("change",wake);
    for(const {sheet,portrait} of images.values())sheet.onload=portrait.onload=null;
    images.clear();canvas.remove();
  }
  return {show,play,destroy};
}
