// Cosmetic only. Each call owns its drawing surface and never advances the turn.
(() => {
  const styles = {
    bite:/bite|fang|nip|snap|nibble|maul/,
    shield:/guard$|aegis|fortify|shield|brace|firewall|sanctuary|citadel|bastion|dominion|fortress$|wall/,
    heal:/heal|renewal|reconstruct|reboot|starfall shift/,
    buff:/amplify|focus|accelerate|battery/,
    debuff:/jam|disrupt|expose|slow|lock|silence|requiem/,
    split:/breaker|split|magnetic break|rupture|fault|quake|gravity trap|mine/,
    roots:/root|twig|bramble|overgrowth|canopy|forest|thorn charge/,
    slash:/slash|claw|scratch|swipe|rend|talon|cleave|cut|razor|sweep|lash|whip|arc$|sawtooth/,
    clamp:/pinch|pincer|vice|clamp|grapple/,
    lance:/lance|sting|dart|thread|peck|jab|skyline blitz/,
    lightning:/lightning|thunderstorm|volt spark|arc flash|static bolt/,
    storm:/storm|tempest|blizzard|rain$|dust|spray|mist|veil|puff|grit/,
    vortex:/cyclone|spiral|vortex|wheel|maelstrom|spin|undertow|eclipse|collapse|gravity/,
    beam:/prism wing|ray|sunbeam|beacon|jet|torrent|solar flare/,
    rain:/barrage|volley|fall|shard field|cascade/,
    drain:/drain|siphon/,
    wave:/wave|tide|tidal|tsunami|surge|roar|howl|pulse|ripple|current|clear|signal tap|ocean crush/,
    slam:/slam|hammer|smash|crush|crash|bash|impact|dive|eruption|cataclysm|heavy attack/,
    bolt:/spark|shot|bolt|drop|bubble|lantern|spring/,
    burst:/solar blaze|burst|blast|nova|flare|heat|dawn|resurrection|flicker|elemental strike/,
    dash:/rush|hunt|ambush|charge|stampede|pounce|strike|fist|paw|bump|roll|tap|attack/
  };
  const colors = {
    fire:'#ff751f',water:'#29ccff',electric:'#ffda32',leaf:'#83ef51',earth:'#ec994f',
    frost:'#8ceaff',metal:'#b9d4f8',toxic:'#b9fa36',psychic:'#eb87ff',light:'#ffef93',
    wind:'#63ffdc',shadow:'#a68aff',undead:'#b990ff'
  };
  const palettes = [
    [/glacier|ice |frost|snow|polar|frozen|whiteout|blizzard/,'frost'],
    [/ember|blaz|flame|fire|magma|volcan|lava|inferno|cinder|coal|eruption|heat|caldera/,'fire'],
    [/lightning|thunder|electric|storm|static|volt|spark pounce|spark talon/,'electric'],
    [/reef|aqua|bubble|pearl|ocean|tidal|tide|foam|brine|abyss|water|rain$|coral|trench/,'water'],
    [/root|thorn|briar|moss|forest|seed|nature|canopy|growth|twig|oak/,'leaf'],
    [/rock|stone|boulder|shale|quake|seismic|sand|earth|tremor|fault/,'earth'],
    [/toxi|venom|scorpion|poison|viper/,'toxic'],[/steel|iron|metal|gear|magnet/,'metal'],
    [/prism|light |sun|solar|dawn|radiant/,'light'],[/cyclone|wind|gust|gale/,'wind'],
    [/nebula|cosmic|gravity|rift|dream|astral|star/,'psychic'],[/ash |wraith|smoke|ghost|phantom|soul|eclipse/,'undead']
  ];
  function recipe(title,element){
    const name=title.toLowerCase();
    const specific={
      'thunder barrage':'rain','storm arc':'lightning','thunder nova':'burst','spark talon':'slash',
      'flash strike':'dash','solar cataclysm':'burst','frozen tempest':'storm','shard field':'rain',
      'signal battery':'buff','lightning surge':'lightning','sunbeam nova':'beam','seismic wave':'split',
      'soul drain':'drain','earth siphon':'drain','gravity ripple':'wave','arc flash':'lightning',
      'glacier crush':'slam','primal quake':'split','ocean crush':'slam','bramble burst':'roots',
      'thunderhead dive':'slam','crown of lightning':'lightning','flywheel slash':'slash',
      'fire spark':'bolt','volcanic guard':'slam','ash lock':'debuff','starfall shift':'heal',
      'frost nip':'bite','storm silence':'debuff','rainbow ray':'beam','firewall':'shield',
      'hoarfrost stampede':'dash','signal jam':'debuff','ash veil':'storm','spark pounce':'dash'
    };
    const type=specific[name]||Object.keys(styles).find(k=>styles[k].test(name))||'impact';
    const hue=palettes.find(([re])=>re.test(name))?.[1]||element;
    const color=type==='heal'?'#63ffb6':type==='shield'?'#76dcff':type==='debuff'?'#ff78cb':colors[hue]||'#80dcff';
    return {type,color,name};
  }

  function paint(g,fx,t,dx,dy){
    const {type,color:C,name}=fx, W='#fffbed',tau=Math.PI*2;
    const {sin,cos,pow}=Math, clamp=v=>Math.min(1,Math.max(0,v));
    const progress=clamp(t/.44), after=clamp((t-.44)/.56);
    const grow=1-pow(1-progress,3), travel=progress**2;
    const rainbow=/prism|rainbow|mirage/.test(name);
    const tint=k=>rainbow?'hsl('+((k*51+t*180)%360)+' 100% 70%)':C;
    const line=(points,c=C,w=3,fill=false)=>{
      g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
      g.lineWidth=w;g.strokeStyle=c;g.fillStyle=c;
      if(fill)g.fill();else g.stroke();
    };
    const ring=(x,y,r,c=C,w=3,ratio=1)=>{
      g.beginPath();g.ellipse(x,y,r,r*ratio,0,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke();
    };
    const star=(x,y,r,c=C)=>{
      line([[x-r,y],[x-r*.16,y-r*.17],[x,y-r],[x+r*.16,y-r*.17],[x+r,y],[x+r*.16,y+r*.17],[x,y+r],[x-r*.16,y+r*.17]],c,1,true);
    };
    g.save();g.globalAlpha=clamp(t*12)*(1-after**2);
    g.lineCap='round';g.lineJoin='round';g.shadowColor=C;g.shadowBlur=6;
    const px=dx*(1-travel),py=dy*(1-travel)-24*sin(progress*Math.PI);
    switch(type){
      case 'bite': {
        const snap=clamp((t-.29)/.15)**2;
        const gap=47+8*sin(progress*Math.PI)-43*snap+13*after;
        for(const side of [-1,1]){
          g.save();g.scale(1,side);g.translate(0,-gap);
          g.beginPath();g.moveTo(-64,12);g.quadraticCurveTo(0,-39,64,12);
          g.quadraticCurveTo(0,-13,-64,12);g.fillStyle=C;g.fill();g.strokeStyle=W;g.lineWidth=1.4;g.stroke();
          for(let j=-4;j<=4;j++){
            g.save();g.translate(j*13+side*2,j*j*.68-5);g.rotate(j*.035);
            const H=Math.abs(j)===3?40:19-Math.abs(j);
            const grad=g.createLinearGradient(-7,0,7,0);
            grad.addColorStop(0,C);grad.addColorStop(.6,W);grad.addColorStop(1,'#fff');
            g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(0,-5,7,0);
            g.quadraticCurveTo(5,H*.7,0,H);g.quadraticCurveTo(-6,H*.6,-7,0);
            g.fillStyle=grad;g.fill();g.strokeStyle='#361e46';g.lineWidth=.8;g.stroke();g.restore();
          }g.restore();
        }
        if(/thunder|static/.test(name)){
          for(const side of [-1,1])line(Array.from({length:10},(_,i)=>[side*51+8*sin(i*12+t*60),gap*(i/4.5-1)]),W,2);
        }
        break;
      }
      case 'slash':
        for(let k=-1;k<=1;k++){
          const f=clamp((t-.06*(k+1))*3);
          g.save();g.translate(16*k,0);if(dx>0)g.scale(-1,1);
          g.beginPath();g.moveTo(-47,-52);g.quadraticCurveTo(-47+23*f,-52+83*f,-47+94*f,-52+104*f);
          g.quadraticCurveTo(-47+43*f,-52+66*f,-47,-52);g.fillStyle=tint(k+1);g.fill();
          g.strokeStyle=W;g.lineWidth=1.4;g.stroke();g.restore();
        }break;
      case 'lance':case 'bolt':case 'dash':case 'beam':case 'drain': {
        const reverse=type==='drain', f=reverse?1-t:travel;
        const x=reverse?dx*t:px,y=reverse?dy*t:py;
        if(name==='prism wing'){
          for(let k=0;k<7;k++)line([[dx,dy],[dx*(1-f),dy*(1-f)+(k-3)*13]],tint(k),5);
        }else if(type==='beam'||reverse){
          for(let k=-2;k<=2;k++)line([[dx,dy+k*2],[dx*(1-f),dy*(1-f)+k*6]],k===0?W:tint(k+2),k===0?4:6);
        }
        g.translate(x,y);g.rotate(Math.atan2(-dy,-dx));
        if(type==='lance'){
          line([[19,0],[-56,-12],[-80,0],[-56,12]],C,1,true);
          line([[19,0],[-56,-12],[-42,0]],W,1,true);line([[-42,0],[-80,0]],'#2e63b9');
        }else if(type==='dash'){
          for(let k=-2;k<=2;k++)line([[-73+9*Math.abs(k),k*8],[4,k*5]],k===0?W:C,4);
          star(0,0,25,W);
        }else{
          for(let k=1;k<=10;k++)star(-k*6,sin(k+t*18)*8,9-k*.65,tint(k));
          if(/bubble|pearl|orb|drop/.test(name))ring(0,0,16,W);
          star(0,0,25,C);star(0,0,14,W);
        }break;
      }
      case 'shield':
        g.scale(grow,grow);
        for(const scale of [1,.81]){
          const pts=[[-44,-32],[0,-48],[44,-32],[39,16],[0,53],[-39,16],[-44,-32]];
          g.scale(scale,scale);line(pts,C+'38',1,true);line(pts,scale===1?C:W,3);
        }star(0,-4,19,W);break;
      case 'heal':case 'buff':case 'debuff':
        for(let k=0;k<6;k++){
          const x=55*sin(k*2.4),y=((t+k/6)%1-.5)*(type==='debuff'?110:-110);
          if(type==='heal'){line([[x-7,y],[x+7,y]],C,5);line([[x,y-7],[x,y+7]],W,5)}
          else{const d=type==='buff'?1:-1;line([[x-10,y+7*d],[x,y],[x+10,y+7*d]],C,4)}
        }ring(0,40,54*grow,C,3,.25);break;
      case 'roots':
        for(let k=-2;k<=2;k++){
          const pts=[];
          for(let j=0;j<=18;j++){
            const h=j*grow;const x=k*20+sin(k+h*.45)*10,y=49-h*5;
            pts.push([x,y]);if(j%4===2)line([[x,y],[x+12,y-10],[x+3,y+4]],'#c5ff74',1,true);
          }line(pts,C,5);
        }break;
      case 'split':case 'lightning':
        for(let k=-1;k<=1;k++){
          const pts=Array.from({length:12},(_,j)=>[k*26+sin(19*j+k+Math.floor(t*18))*10,(j*12*grow-70)*(type==='split'?-1:1)]);
          line(pts,type==='split'?'#190d30':C,9);line(pts,type==='split'?C:W,3);
        }break;
      case 'vortex':case 'wave':
        for(let k=0;k<4;k++){
          const r=type==='wave'?((t+k/4)%1)*76:65*(1-t*.7)-k*5;
          g.beginPath();g.ellipse(0,type==='wave'?0:k*17-27,r,r*(type==='wave'?.8:.36),0,t*10+k,t*10+k+5);
          g.strokeStyle=tint(k);g.lineWidth=4;g.stroke();
        }
        if(/collapse|eclipse/.test(name)){g.fillStyle='#120825';g.beginPath();g.arc(0,0,33*grow,0,tau);g.fill()}
        break;
      case 'rain':case 'storm':
        for(let k=0;k<17;k++){
          const y=((t*1.7+k*.37)%1-.5)*138,x=sin(k*4)*52-y*.18;
          if(type==='rain')line([[x,y],[x-3,y-21],[x+9,y-18]],tint(k),1,true);
          else if(/snow|blizzard|dust|mist|puff|veil/.test(name))star(x,y,8,W);
          else line([[x,y],[x+6,y-15]],C,3);
        }break;
      case 'clamp':
        for(const d of [-1,1]){g.save();g.scale(d,1);g.translate(48*(1-travel),0);
          line([[1,-43],[37,-28],[50,0],[37,28],[1,43],[24,11],[24,-11],[1,-43]],C,1,true);
          line([[1,-43],[37,-28],[50,0],[37,28],[1,43]],W,2);g.restore()}break;
      case 'slam':
        for(let k=-1;k<=1;k++){
          const y=32-106*(1-travel);
          line([[k*24-9,y-36],[k*24,y],[k*24+9,y-36]],C,1,true);
        }ring(0,34,64*progress,C,5,.24);break;
      case 'burst':default:
        for(let k=0;k<10;k++){g.rotate(tau/10);star(0,50*(1-progress)+after*60,12,tint(k))}
        star(0,0,42*grow,W);break;
    }
    g.restore();
    if(after>0&&!['heal','shield','buff','debuff'].includes(type)){
      g.save();g.globalAlpha=(1-after)**2;g.shadowBlur=5;g.shadowColor=C;
      const r=65*Math.sqrt(after);
      ring(0,0,r,C,3);star(0,0,32*(1-after)**5,W);
      for(let j=0;j<14;j++){
        g.rotate(tau/14);const z=r*(1+.22*sin(j*21));
        line([[0,z],[0,z+8+j%4*4]],j%2?W:tint(j),2);
      }g.restore();
    }
  }
  const active=new WeakMap();
  function play(target,source,title,element){
    if(!target||!title||document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    try{
      const anchor=target.querySelector?.('.creature-artwork')||target;
      const box=anchor.getBoundingClientRect();
      if(!box.width||!box.height)return;
      const center=r=>[r.left+r.width/2,r.top+r.height/2];
      const [x,y]=center(box);
      const origin=source?.querySelector?.('.creature-artwork')||source;
      const [ox,oy]=origin?.offsetWidth?center(origin.getBoundingClientRect()):[x,y];
      const scale=Math.min(1.6,box.width/150,Math.max(.46,box.height/108));
      const pad=104*scale,left=Math.min(x,ox)-pad,top=Math.min(y,oy)-pad;
      const w=Math.abs(ox-x)+2*pad,h=Math.abs(oy-y)+2*pad;
      const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
      if(!g)return;
      const fx=recipe(title,element),density=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.ceil(w*density);canvas.height=Math.ceil(h*density);
      Object.assign(canvas.style,{position:'fixed',left:left+'px',top:top+'px',width:w+'px',height:h+'px',
        maxWidth:'none',pointerEvents:'none',zIndex:'1000',background:'transparent',margin:'0',padding:'0'});
      canvas.setAttribute('aria-hidden','true');
      canvas.dataset.move=title;
      active.get(target)?.();
      (target.closest('dialog[open]')||document.body).append(canvas);
      const start=performance.now(),duration=780;
      let frame;
      function stop(){
        cancelAnimationFrame(frame);canvas.remove();active.delete(target);
        window.removeEventListener('scroll',stop,true);
        window.removeEventListener('resize',stop);
      }
      active.set(target,stop);
      window.addEventListener('scroll',stop,true);
      window.addEventListener('resize',stop);
      function draw(now){
        const t=Math.max(0,(now-start)/duration);
        if(t>=1||!target.offsetWidth||!canvas.isConnected||document.hidden)return stop();
        try{
          g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
          g.setTransform(scale*density,0,0,scale*density,(x-left)*density,(y-top)*density);
          paint(g,fx,t,(ox-x)/scale,(oy-y)/scale);
          frame=requestAnimationFrame(draw);
        }catch{stop()}
      }
      frame=requestAnimationFrame(draw);
      return true;
    }catch{return false}
  }
  window.scanbornMoves={play};
})();
