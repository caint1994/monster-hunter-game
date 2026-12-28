/* Scanborn: persistent, turn-driven weather visuals. No combat or artwork mutation. */
(() => {
  "use strict";
  const keys = new Set(["heat","rain","snow","sand","storm","growth","eclipse","dawn"]);
  const canvas = document.getElementById("battleWeatherFX");
  if (!canvas) return;
  const stage = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  let key = null, frame = null, width = 0, height = 0, last = -Infinity, epoch = null, observer = null;
  const tau = Math.PI * 2, wrap = n => ((n % 1) + 1) % 1;
  const seed = (i, salt=0) => wrap(Math.sin((i+1)*127.1 + salt*311.7)*43758.5453);
  // Sparse foreground silhouettes and several depths of finer particles.
  // All motion follows the clock, so a dropped frame cannot cause a burst.
  const dots = Array.from({length:88}, (_,i)=>[seed(i),seed(i,1),seed(i,2),seed(i,3)]);
  const reduced=()=>media.matches || document.documentElement?.classList?.contains("scanborn-reduced-motion");
  const {sin,cos,min,max,PI}=Math;
  const clamp=x=>min(1,max(0,x));
  const pulse=x=>sin(PI*clamp(x));
  const initial=()=>key==="storm" ? (reduced() ? .61 : 0) : 1.2;
  let unit=1;
  function fill(color,alpha){
    ctx.globalAlpha=clamp(alpha);ctx.fillStyle=color;ctx.fill();
  }
  function stroke(color,alpha,size=1){
    ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke();
  }
  function segment(x,y,dx,dy){
    ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);
  }
  function dot(x,y,r,color,alpha){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);fill(color,alpha);
  }
  function light(x,y,r,color,alpha,aspect=1){
    ctx.save();ctx.translate(x,y);ctx.scale(1,aspect);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);g.addColorStop(1,"transparent");
    ctx.fillStyle=g;ctx.globalAlpha=clamp(alpha);ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
  }
  function glint(x,y,r,color,alpha){
    ctx.beginPath();ctx.moveTo(x,y-r);
    for(const f of [-1,1]){
      ctx.quadraticCurveTo(x,y,x+f*r*.72,y);ctx.quadraticCurveTo(x,y,x,y-f*r);
    }
    fill(color,alpha);
  }
  // Dim fine foreground details over the central parts of each fighter.
  const edge=x=>.48+.52*Math.pow(cos(x/width*tau),2);

  function rain(t,electric){
    const wind=(electric ? .61 : .31)+.09*sin(2*t);
    const count=electric ? 53 : 88;
    const pale=electric?"#b2cbff":"#b2eeff";
    light(width*.5,height,width*.6,pale,electric ? .08 : .15,.12);
    for(let i=0;i<count;i++){
      const [a,b,c,d]=dots[i];
      const depth=.35+c*.65;
      const floor=height*(.85+d*.13);
      const travel=height*1.45;
      const q=t*(1.28+c*.95)+b, lap=Math.floor(q), distance=(q-lap)*travel;
      const hit=wrap(a+lap*.381966)*width;
      const y=distance-8;
      const len=unit*(5+18*depth*depth), tail=min(floor,y-len);
      const x=hit+(floor-y)*wind;
      if(tail<floor){
        const tip=min(y,floor), drift=(y-tip)*wind;
        ctx.beginPath();segment(x+drift,tip,(tip-tail)*wind,tail-tip);
        stroke(pale,(.21+.53*c)*edge(x),.45+.85*depth);
        if(c>.72){
          ctx.beginPath();segment(x+drift,tip,wind*2.1,-2.1);stroke("#f1ffff",.7,1.15);
        }
      }
      // The raindrop that touches down creates the expanding ring and crown.
      if(y<=floor||c<.43)continue;
      const u=(y-floor)/(travel-8-floor), fade=(1-u)*depth;
      const r=unit*(1+11*u*depth);
      ctx.beginPath();ctx.ellipse(hit,floor,r,r*.21,0,0,tau);stroke(pale,fade*.92,.98);
      if(u<.67){
        const f=u/.67;
        for(const k of [-1,1]){
          const dx=k*(4+5*d)*f*unit;
          const dy=(5+5*c)*4*f*(1-f)*unit;
          dot(hit+dx,floor-dy,unit*(1.1-.55*f),"#e1fcff",fade);
        }
      }
    }
  }
  // A faint descending leader, a fast return stroke and a fading afterimage.
  // The branch network stays fixed through a strike. No screen flash.
  function lightning(t){
    const n=Math.floor(t/3.35), phase=t-n*3.35;
    if(phase>1.22)return;
    const flash=clamp((phase-.44)*9)*Math.exp(-max(0,phase-.68)*6.5);
    const lead=clamp(phase/.53);
    const side=n%2?-1:1;
    const root=width*(n%2 ? .44 : .56), end=root+side*width*.09;
    light(root,0,width*.26,"#8391ff",.28*lead+.44*flash,.46);
    const bolt=(x,y,X,Y,k,amp,power)=>{
      ctx.beginPath();ctx.moveTo(x,y);
      const steps=power===1?17:8;
      for(let j=1;j<=steps;j++){
        const p=j/steps;
        const dx=width*amp*(seed(j,k)-.5)*pulse(p);
        const dy=(Y-y)*(seed(j+1,k)-.5)*pulse(p)*.102;
        ctx.lineTo(x+(X-x)*p+dx,y+(Y-y)*p+dy);
      }
      stroke("#766cff",.36*flash,unit*power*11);
      stroke("#70baff",.80*flash,unit*power*4.4);
      stroke("#fafaff",.18*lead*(1-clamp(phase-.26))+.87*flash,unit*power*1.6);
    };
    ctx.save();ctx.beginPath();ctx.rect(0,0,width,height*lead);ctx.clip();
    bolt(root,0,end,height*.94,n+47,.079,1);
    for(let j=0;j<6;j++){
      const step=3+j*2, p=step/17;
      const x=root+(end-root)*p+width*.079*(seed(step,n+47)-.5)*pulse(p);
      const y=.94*height*(p+(seed(step+1,n+47)-.5)*pulse(p)*.102);
      bolt(x,y,x+(j%2?1:-1)*width*(.056+.082*seed(j,n+4)),
        y+height*(.16+.14*seed(j,n)),j+2+n,.045,.43);
    }
    ctx.restore();
    light(end,height*.94,42*unit,"#c5e9ff",flash,.59);
    if(flash>.1)glint(end,height*.94,14*unit,"#ffffff",flash);
  }

  function flake(x,y,r,a,alpha){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();
    for(let i=0;i<6;i++){
      segment(0,0,r,0);
      segment(.57*r,0,.22*r,.24*r);segment(.57*r,0,.22*r,-.24*r);
      ctx.rotate(tau/6);
    }
    stroke("#f2ffff",alpha,unit*.97);ctx.restore();
  }
  function blizzard(t){
    // Gusts carry dry snow over the ridges. Big crystals tumble separately.
    const gust=.066*sin(1.75*t)+.033*sin(3.1*t);
    for(let i=0;i<80;i++){
      const [a,b,c,d]=dots[i], speed=.3+c*.55;
      const v=wrap(b+t*speed*.43), y=v*(height+20)-10;
      const x=wrap(a+t*speed*.37+gust*speed+.033*sin(t*3+d*tau))*(width+20)-10;
      const alpha=edge(x)*(.37+.58*d);
      if(i<14)flake(x,y,(4.3+c*4.1)*unit,t*(d-.5)*3+b*tau,alpha);
      else if(i<40)dot(x,y,(.65+c*1.1)*unit,"#efffff",alpha);
      else{
        ctx.beginPath();segment(x,y,(-3-7*c)*unit,(-1-c)*unit);
        stroke("#d5f4ff",alpha*.45,.7+c*.65);
      }
    }
    for(let j=0;j<2;j++){
      ctx.beginPath();ctx.moveTo(0,height);
      for(let x=0;x<=width+4;x+=4){
        ctx.lineTo(x,height-unit*(3+2*sin(x*.08+j*2)+1.5*sin(x*.24)+3.5*edge(x)+3*j));
      }
      ctx.lineTo(width,height);fill(j?"#99ccff":"#ecffff",j ? .26 : .59);
    }
  }
  function sandstorm(t){
    const gust=t+.16*sin(t*2.4);
    // Dunes stay low. Narrow curved streamers rise over each crest.
    for(let i=0;i<5;i++){
      const progress=wrap(gust*.33+i*.2);
      const x=width*(progress*1.48-.24);
      light(x,height*(.9-.28*sin(progress*4+i)),width*.28,"#ffbb52",.19,.31);
    }
    for(let j=0;j<3;j++){
      const drift=gust*(41+17*j);
      ctx.beginPath();ctx.moveTo(0,height);
      for(let x=0;x<=width+4;x+=4){
        const h=3+3*j+sin((x-drift)*.03+j*1.7)*(4+2*j)+2*cos(x*.069-j);
        ctx.lineTo(x,height-unit*h);
      }
      ctx.lineTo(width,height);fill(["#ffdc88","#f59437","#f4ba66"][j],.3);
    }
    for(let i=0;i<84;i++){
      const [a,b,c,d]=dots[i];
      const u=wrap(a+gust*(.41+c*.62));
      const x=u*(width+84)-50;
      const y=height*(.06+.89*Math.sqrt(b)+.08*sin(u*tau+d*3+t));
      const alpha=edge(x)*(.31+c*.56);
      if(i<17){
        const l=(23+51*c)*unit;
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+l*.56,y-11*cos(t+b*4),x+l,y-6*sin(u*tau+t));
        stroke("#ffcc70",alpha*.69,.58+c*.98);
      }else{
        ctx.save();ctx.translate(x,y);ctx.rotate(t*5+d*tau);
        const r=unit*(1+c*2.1);
        ctx.beginPath();ctx.moveTo(-r,-.6*r);ctx.lineTo(r,-.2*r);ctx.lineTo(.3*r,r);
        fill(d>.4?"#ffd383":"#dd8a39",alpha);ctx.restore();
      }
    }
  }
  function heat(t){
    light(width*.5,height,width*.63,"#ff5620",.5,.27);
    for(let i=0;i<5;i++){
      const x=width*(.05+.22*i);
      light(x,height,width*.17,"#ff8120",.37+.2*sin(5*t+i*2.2),.31);
    }
    // Slender, curling columns of rising hot air at the floor.
    for(let i=0;i<15;i++){
      const [a,b,c]=dots[i];
      const p=wrap(b+t*(.48+c*.25)), x=width*(i+a)/15;
      const h=(27+44*c)*unit, y=height-h*p;
      const drift=sin(x+t*3)*7*unit;
      ctx.beginPath();ctx.moveTo(x,y+h*.6);
      ctx.bezierCurveTo(x+drift*2,y+h*.38,x-drift,y+h*.19,x+drift,y);
      stroke("#ffb755",.18*pulse(p),3.8*unit);
      stroke("#ffdd91",.62*pulse(p),unit);
    }
    for(let i=0;i<48;i++){
      const [a,b,c,d]=dots[i];
      const q=wrap(b+t*(.36+c*.42)), y=(1-q*1.08)*height;
      const x=a*width+(q*13+3)*sin(4*t+b*20);
      const f=clamp((1-q)*2)*edge(x)*(.58+.42*sin(d*tau+t*6)**2);
      const r=(.92+1.44*c)*unit;
      if(i%4===0)light(x,y,r*5,"#ff6920",.74*f);
      ctx.beginPath();segment(x,y,r*sin(4*t+b*20),r*(1+2*q));
      stroke(d>.46?"#ff712e":"#ffd06a",f,r*1.27);
      if(c>.64)dot(x,y,r*.58,"#fff5a9",f);
    }
  }
  function leaf(x,y,r,angle,alpha){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();
    ctx.moveTo(0,0);ctx.quadraticCurveTo(-r*.61,-r*.62,.15*r,-r);
    ctx.quadraticCurveTo(.48*r,-r*.33,0,0);fill("#80dd61",alpha);
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-r*.61,-r*.62,.15*r,-r);
    fill("#d2fa78",alpha*.86);ctx.restore();
  }
  function overgrowth(t){
    for(const a of [.035,.115,.433,.565,.885,.965]){
      const x=width*a, side=a<.5?1:-1;
      const h=(a<.1||a>.9?46:24)*unit;
      const stalk=q=>x+side*h*(.24*sin(q*4)+q*.26)+q*4*sin(t*1.6+a*21);
      ctx.beginPath();ctx.moveTo(x,height);
      for(let j=1;j<=16;j++)ctx.lineTo(stalk(j/16),height-h*j/16);
      stroke("#8ad15f",.84,1.55*unit);
      for(let j=1;j<=5;j++){
        const q=j/6;
        leaf(stalk(q),height-h*q,(16-j)*unit,(j%2?1:-1)*1.1+sin(t+a+j)*.25,.91);
      }
      const r=unit*(2.6+.45*sin(t*2+a*14));
      const end=stalk(1);
      for(let k=0;k<5;k++){
        const angle=k*tau/5+t*.32;
        dot(end+cos(angle)*r,height-h+sin(angle)*r,r*.82,"#fff2d3",.95);
      }
      dot(end,height-h,.86*r,"#ffbd38",1);
    }
    for(let i=0;i<38;i++){
      const [a,b,c,d]=dots[i], p=wrap(b+t*(.13+c*.21));
      const x=width*wrap(a+t*.13+.048*sin(2*t+d*9)),y=height*(1-p);
      if(i<14)leaf(x,y,(7+c*9)*unit,t*2+a*7,pulse(p)*edge(x));
      else{
        const alpha=pulse(p)*(.68+.32*sin(t*5+d*tau));
        dot(x,y,(1+c)*unit,"#f4ff94",alpha);if(c>.5)light(x,y,6*unit,"#bbff57",.51*alpha);
      }
    }
  }
  function sky(t,dark){
    // The weather disc occupies the gap between the two portraits.
    const x=width*.5, r=min(14*unit,height*.13);
    const y=height*.25;
    const color=dark?"#d580ff":"#ffe199";
    light(x,y,dark?r*4:width*.58,color,dark ? .48 : .35);
    for(let i=0;i<18;i++){
      const [a,b,c,d]=dots[i];
      const angle=dark?i*tau/18+t*.14:PI*(.02+.96*i/18)+sin(t*.54+i)*.035;
      const size=dark?r*(1.47+c):height*(.51+c);
      const thick=dark ? .092 : .018+d*.027;
      ctx.beginPath();ctx.moveTo(x+r*.65*cos(angle),y+r*.65*sin(angle));
      ctx.lineTo(x+size*cos(angle-thick),y+size*sin(angle-thick));
      ctx.lineTo(x+size*cos(angle+thick),y+size*sin(angle+thick));
      const g=ctx.createLinearGradient(x,y,x+size*cos(angle),y+size*sin(angle));
      g.addColorStop(0,color);g.addColorStop(1,"transparent");
      fill(g,.32+.26*cos(t*1.4+a*14));
    }
    if(dark){
      dot(x,y,r+1.8,"#ffcdff",.95);dot(x,y,r,"#130f2c",1);
      const a=t*.52-1;
      light(x+cos(a)*r,y+sin(a)*r,13*unit,"#ffc9ff",.85);
      glint(x+cos(a)*r,y+sin(a)*r,7*unit,"white",1);
    }else{
      light(x,y,r*3,"#fff488",.84);dot(x,y,r,"#fffbdc",1);
      light(x,y,width*.38,"#fff1bb",.8,.037);
      for(let i=0;i<12;i++){
        const a=t*.12+i*tau/12;
        const len=r*(i%2?1.8:2.4);
        ctx.beginPath();ctx.moveTo(x+cos(a)*len,y+sin(a)*len);
        ctx.lineTo(x+r*cos(a-.19),y+r*sin(a-.19));
        ctx.lineTo(x+r*cos(a+.19),y+r*sin(a+.19));
        fill("#ffec95",.47+.24*sin(i+t*2));
      }
    }
    for(let i=0;i<46;i++){
      const [a,b,c,d]=dots[i], q=wrap(b+t*(.08+c*.13));
      const px=width*a+sin(t*.87+b*tau)*8,py=height*(1-q);
      const distance=(px-x)**2+(py-y)**2;
      const fade=dark?clamp((distance-r*r*1.6)/(r*r)):1;
      const alpha=pulse(q)*(.63+.37*sin(3*t+d*tau))*fade;
      if(i<14){
        const size=(3.9+4*c)*unit;
        glint(px,py,size,dark?"#edd7ff":"#fff7c4",alpha);
        light(px,py,size*1.45,color,alpha*.37);
      }else dot(px,py,unit*(.57+c),dark?"#c292ff":"#fff0af",alpha);
    }
  }
  const scenes={rain:t=>rain(t,false),storm:t=>{rain(t,true);lightning(t)},
    heat,sand:sandstorm,snow:blizzard,growth:overgrowth,eclipse:t=>sky(t,true),dawn:t=>sky(t,false)};
  function paint(t) {
    if(!ctx||!width||!height||!key)return;
    ctx.clearRect(0,0,width,height);
    ctx.lineCap="round";ctx.lineJoin="round";
    unit=max(.8,min(width/350,height/108,1.42));
    scenes[key](t);
    ctx.globalAlpha=1;
  }
  function halt() {
    if(frame!==null)window.cancelAnimationFrame(frame);
    frame=null; last=-Infinity; epoch=null;
  }
  function tick(now) {
    frame=null;
    if(!key||document.hidden||!width||!height||reduced())return;
    if(epoch===null)epoch=now;
    if(now-last>=1000/24){last=now;paint((now-epoch)/1000+initial());}
    frame=window.requestAnimationFrame(tick);
  }
  function refresh(){
    if(!key){halt();return;}
    const rect=stage.getBoundingClientRect();
    const a=stage.querySelector("#playerBattleMonster .creature-artwork")?.getBoundingClientRect();
    const b=stage.querySelector("#enemyBattleMonster .creature-artwork")?.getBoundingClientRect();
    if(document.hidden||!rect.width||!rect.height||!a?.height||!b?.height){
      canvas.hidden=true;halt();return;
    }
    // Only the shared artwork band, never the action buttons or health readouts.
    const top=Math.max(0,Math.min(a.top,b.top)-rect.top);
    const h=Math.max(0,Math.min(a.bottom,b.bottom)-rect.top-top);
    const w=Math.floor(stage.clientWidth);
    if(w<1||h<1){canvas.hidden=true;halt();return;}
    const dpr=Math.min(1.5,window.devicePixelRatio||1);
    const nextH=Math.floor(h), pw=Math.round(w*dpr), ph=Math.round(nextH*dpr);
    canvas.style.top=top+"px";canvas.style.height=nextH+"px";
    const resized=canvas.width!==pw||canvas.height!==ph||width!==w||height!==nextH;
    if(resized){canvas.width=pw;canvas.height=ph;width=w;height=nextH;ctx?.setTransform(pw/w,0,0,ph/nextH,0,0);}
    canvas.hidden=!ctx;
    if(!ctx)return;
    if(reduced()){halt();paint(initial());return;}
    if(resized||frame===null)paint(initial());
    if(frame===null)frame=window.requestAnimationFrame(tick);
  }
  function sync(next) {
    next=keys.has(next)?next:null;
    if(next===key){if(key)refresh();return;}
    halt();key=next;
    if(!key){
      delete stage.dataset.weather;canvas.hidden=true;
      observer?.disconnect();observer=null;
      if(ctx){ctx.clearRect(0,0,width,height);canvas.width=1;canvas.height=1;}
      width=height=0;return;
    }
    stage.dataset.weather=key;
    if(!observer&&typeof ResizeObserver==="function"){
      observer=new ResizeObserver(refresh);observer.observe(stage);
      for(const id of ["playerBattleMonster","enemyBattleMonster"]){const node=stage.querySelector("#"+id);if(node)observer.observe(node);}
    }
    refresh();
  }
  // The in-game motion preference can be changed independently of the OS.
  if(typeof MutationObserver==="function"&&document.documentElement){
    new MutationObserver(()=>{if(key)refresh()})
      .observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  }
  document.addEventListener("visibilitychange",refresh);
  window.addEventListener("resize",refresh);
  if(media.addEventListener)media.addEventListener("change",refresh);else media.addListener?.(refresh);
  window.ScanbornWeather=Object.freeze({sync(next){
    try{sync(next);}catch{halt();key=null;delete stage.dataset.weather;canvas.hidden=true;observer?.disconnect();observer=null;}
  }});
})();
