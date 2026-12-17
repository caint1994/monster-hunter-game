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
  const dots = Array.from({length:52}, (_,i)=>[seed(i),seed(i,1),seed(i,2),seed(i,3)]);
  function line(x,y,dx,dy,color,size=1) {
    ctx.strokeStyle=color; ctx.lineWidth=size; ctx.beginPath(); ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();
  }
  function circle(x,y,r,color) {
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function glow(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));
    g.addColorStop(0,color);g.addColorStop(1,"transparent");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function lightning(t) {
    // Brief, local forked bolts; no full-screen flashes or strobe effects.
    const phase=t%4.8;
    if(phase>.50) return;
    const index=Math.floor(t/4.8), x=width*(.22+.56*seed(index,7));
    const points=[[x,0],[x-8,height*.13],[x+6,height*.22],[x-13,height*.33],[x-5,height*.49],[x-24,height*.64]];
    const alpha=.65*(1-phase/.5);
    const trace=(p,color,size)=>{
      ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(...p[0]);for(const point of p.slice(1))ctx.lineTo(...point);ctx.stroke();
    };
    trace(points,"rgba(77,157,255,"+alpha*.55+")",5);
    trace(points,"rgba(225,245,255,"+alpha+")",1.7);
    trace([points[2],[x+23,height*.32],[x+15,height*.44]],"rgba(174,221,255,"+alpha+")",1.2);
    trace([points[3],[x-34,height*.38],[x-39,height*.52]],"rgba(174,221,255,"+alpha+")",1.1);
  }
  function paint(t) {
    if(!ctx||!width||!height||!key)return;
    ctx.clearRect(0,0,width,height);
    ctx.lineCap="round";
    if(key==="heat") {
      glow(width*.5,0,width*.58,"rgba(255,139,53,.19)");
      for(let j=0;j<5;j++){
        const y=height*(.45+j*.105);
        ctx.strokeStyle="rgba(255,185,93,.15)";ctx.lineWidth=1.4;ctx.beginPath();
        for(let x=0;x<=width;x+=6){const yy=y+Math.sin(x*.055+t*2.1+j)*3.4; x===0?ctx.moveTo(x,yy):ctx.lineTo(x,yy);}ctx.stroke();
      }
    }
    if(key==="storm"||key==="rain") {
      for(let j=0;j<3;j++)glow(width*(.14+j*.36),-height*.04,width*.34,key==="storm"?"rgba(102,119,192,.16)":"rgba(124,181,221,.13)");
    }
    if(key==="eclipse") {
      const x=width*.5,y=height*.10,r=Math.min(width,height)*.11;
      glow(x,y,r*2.6,"rgba(164,89,228,.37)");
      circle(x,y,r+1,"rgba(184,113,233,.54)");circle(x,y,r,"rgba(15,12,30,.9)");
      for(let j=0;j<3;j++)glow(width*(.18+j*.34)+Math.sin(t*.25+j)*15,height*.86,width*.28,"rgba(106,54,160,.16)");
    }
    if(key==="dawn"){
      const x=width*.5,y=-height*.08;
      glow(x,y,width*.67,"rgba(255,222,133,.29)");
      for(let j=0;j<7;j++){
        const angle=Math.PI*(.14+j*.12)+Math.sin(t*.4+j)*.035;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(angle-.025)*height*1.3,y+Math.sin(angle-.025)*height*1.3);
        ctx.lineTo(x+Math.cos(angle+.025)*height*1.3,y+Math.sin(angle+.025)*height*1.3);ctx.closePath();ctx.fillStyle="rgba(255,231,162,.055)";ctx.fill();
      }
    }
    if(key==="growth") {
      for(let j=0;j<4;j++){
        const x=width*(.07+j*.29), y=height;
        glow(x,y,width*.24,"rgba(116,211,94,.18)");
        ctx.strokeStyle="rgba(95,187,82,.46)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+12*Math.sin(t+j),height*.84,x+8*Math.cos(t*.7+j),height*.72);ctx.stroke();
        for(let k=0;k<3;k++){
          ctx.save();ctx.translate(x+4*Math.sin(t+j),height*(.94-k*.065));ctx.rotate((k%2?1:-1)*.8+Math.sin(t+j)*.15);
          ctx.fillStyle="rgba(146,224,106,.54)";ctx.beginPath();ctx.ellipse(0,-5,3.2,8,0,0,tau);ctx.fill();ctx.restore();
        }
      }
    }
    if(key==="sand"){
      for(let j=0;j<5;j++){
        const x=wrap(t*.12+j*.22)*width;
        glow(x,height*(.32+j*.15),width*.37,"rgba(210,160,86,.12)");
      }
    }
    const count={rain:52,storm:44,snow:40,sand:48,heat:24,growth:25,eclipse:25,dawn:25}[key];
    for(let i=0;i<count;i++){
      const [a,b,c,d]=dots[i];
      let x,y,r;
      switch(key){
        case "rain":case "storm":
          x=wrap(a-t*(.13+c*.06))*width;y=wrap(b+t*(.65+c*.38))*height;
          line(x,y,-5-c*4,12+c*13,"rgba(156,216,255,"+(.22+d*.31)+")",.7+c*.65);
          if(i%9===0){const yy=height*(.89+d*.07),progress=wrap(t*1.1+b);ctx.strokeStyle="rgba(164,224,255,"+(.34*(1-progress))+")";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,yy,2+progress*8,1+progress*2,0,0,tau);ctx.stroke();}
          break;
        case "snow":
          x=wrap(a+t*.05+Math.sin(t*1.3+b*6)*.025)*width;y=wrap(b+t*(.11+c*.12))*height;r=1+c*2.4;
          circle(x,y,r,"rgba(228,247,255,"+(.38+d*.48)+")");
          if(i%7===0){line(x-r*1.6,y,r*3.2,0,"rgba(229,247,255,.56)",.8);line(x,y-r*1.6,0,r*3.2,"rgba(229,247,255,.56)",.8);}break;
        case "sand":
          x=wrap(a+t*(.28+c*.38))*width;y=wrap(b+t*.035+Math.sin(t+b*6)*.035)*height;
          line(x,y,8+c*19,1+c*2,"rgba(235,188,114,"+(.18+d*.34)+")",.7+c);break;
        case "heat":
          x=wrap(a+Math.sin(t*.7+b*9)*.035)*width;y=height*(1-wrap(b+t*(.08+c*.19)));
          circle(x,y,.8+c*1.8,"rgba(255,168,67,"+(.28+d*.48)+")");if(i%5===0)glow(x,y,5,"rgba(255,104,32,.35)");break;
        case "growth":
          x=wrap(a+t*.08+Math.sin(t+b*9)*.03)*width;y=height*(1-wrap(b+t*(.05+c*.10)));
          ctx.save();ctx.translate(x,y);ctx.rotate(t*.8+b*tau);
          ctx.fillStyle="rgba(144,231,112,"+(.32+d*.36)+")";ctx.beginPath();ctx.ellipse(0,0,2+c,4+c*2,0,0,tau);ctx.fill();ctx.restore();break;
        case "eclipse":
          x=wrap(a+Math.sin(t*.45+b*9)*.05)*width;y=height*(1-wrap(b+t*(.04+c*.08)));
          glow(x,y,3+c*5,"rgba(180,108,238,"+(.25+d*.37)+")");break;
        case "dawn":
          x=wrap(a+Math.sin(t*.5+b*9)*.035)*width;y=height*(1-wrap(b+t*(.05+c*.09)));
          r=1+c*2;circle(x,y,r,"rgba(255,240,183,"+(.30+d*.51)+")");
          if(i%5===0){line(x-r*2,y,r*4,0,"rgba(255,235,167,.62)",.8);line(x,y-r*2,0,r*4,"rgba(255,235,167,.62)",.8);}break;
      }
    }
    if(key==="storm")lightning(t);
  }
  function halt() {
    if(frame!==null)window.cancelAnimationFrame(frame);
    frame=null; last=-Infinity; epoch=null;
  }
  function tick(now) {
    frame=null;
    if(!key||document.hidden||!width||!height||media.matches)return;
    if(epoch===null)epoch=now;
    if(now-last>=1000/24){last=now;paint((now-epoch)/1000+(key==="storm"?.08:1.2));}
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
    if(media.matches){halt();paint(key==="storm"?.08:1.2);return;}
    if(resized||frame===null)paint(key==="storm"?.08:1.2);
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
  document.addEventListener("visibilitychange",refresh);
  window.addEventListener("resize",refresh);
  if(media.addEventListener)media.addEventListener("change",refresh);else media.addListener?.(refresh);
  window.ScanbornWeather=Object.freeze({sync(next){
    try{sync(next);}catch{halt();key=null;delete stage.dataset.weather;canvas.hidden=true;observer?.disconnect();observer=null;}
  }});
})();
