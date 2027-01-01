/* Lyra's Tideclaw only. The story engine owns eligibility and turn resolution.
   Images and sound never gate an action. Only load them in a guest encounter. */
(() => {
  'use strict';
  const panel=document.getElementById('guestTideclaw');
  if(!panel)return;
  const buttons=panel.querySelectorAll('[data-guest-action]');
  const summary=panel.querySelector('summary');
  const line=panel.querySelector('#guestLine');
  let current=null, atlas, audio, decodedCry, voice, action=null;
  const media='assets/lyra/';
  function warmArt(){
    if(atlas)return;
    const image=new Image();
    image.onload=()=>{if(atlas===image)image.ready=true};
    image.onerror=()=>{if(atlas===image)atlas=null};
    atlas=image;
    image.src=media+'battle.webp';
  }
  function mixer(){
    const bus=window.ScanbornSound;
    if(document.hidden||!bus||!(bus.status().volume>0))return;
    const ctx=bus.context(),output=ctx&&bus.output(ctx);
    if(output&&ctx.state!=='closed')return {ctx,output};
  }
  function warmCry(){
    const m=mixer();
    if(!m)return;
    if(!audio)audio=fetch(media+'call.mp3').then(r=>{
      if(!r.ok)throw Error('Unavailable guest cry');
      return r.arrayBuffer();
    }).then(bytes=>m.ctx.decodeAudioData(bytes)).then(buffer=>decodedCry=buffer).catch(()=>{audio=null});
    return audio;
  }
  async function call(ticket){
    try{
      const buffer=decodedCry||await warmCry(),m=mixer();
      if(!m||!buffer||m.ctx.state!=='running'||ticket!==action||performance.now()-ticket.start>515)return;
      window.ScanbornCries?.stop?.('battle');
      const source=m.ctx.createBufferSource(),gain=m.ctx.createGain();
      gain.gain.value=.81;
      source.buffer=buffer;source.connect(gain);gain.connect(m.output);
      voice=source;
      source.onended=()=>{source.disconnect();gain.disconnect();if(source===voice)voice=null};
      source.start();window.ScanbornMusic?.duck?.(buffer.duration);
    }catch{/* The guest can always be played with sound off. */}
  }
  function sync(state){
    current=state;
    // Keep a stable row while the guest is on the field. The next turn
    // restores the original action layout without jumping at impact.
    const playing=action&&(state?.used||!state);
    panel.hidden=!playing&&(!state||state.used);
    summary.querySelector('strong').textContent=playing?'Lyra’s Tideclaw':'Call Tideclaw';
    summary.querySelector('span').textContent=playing?(action.kind==='strike'?'Relay Rush':'Beacon Guard'):'Guest · 1 turn';
    panel.toggleAttribute('data-acting',!!playing);
    panel.setAttribute('aria-disabled',String(!state?.ready));
    for(const button of buttons)button.disabled=!state?.ready;
    if(!state?.ready)panel.open=false;
    if(!panel.hidden&&!playing){
      line.textContent='Dr. Lyra’s Tideclaw taps twice. Let it step in for '+(state.ally==='Tideclaw'?'your Tideclaw':state.ally||'your partner')+'?';
      warmArt();
      if(!audio)warmCry();
    }
  }
  summary.addEventListener('click',event=>{
    if(!current?.ready){event.preventDefault();return}
    if(!panel.open){warmArt();warmCry()}
  });
  for(const b of buttons)b.addEventListener('click',()=>{
    if(!current?.ready||!panel.open||panel.hidden)return;
    const state=current;
    panel.open=false;
    state.choose(b.dataset.guestAction);
  });

  // 18 illustrated cels, aligned to the supporting foot. The atlas faces left
  // like the roster. Mirror at draw time to strike across the player lane.
  const foot=[472,464,467,476,475,474,475,450,467,357,438,436,487,487,487,483,484,487];
  const rush=[[0,6],[82,7],[175,8],[260,9],[345,10],[470,11],[615,0],[725,1],[825,2],[970,3],[1120,5],[1280,4],[1470,2]];
  const guard=[[0,0],[75,1],[155,12],[235,13],[330,14],[430,15],[690,16],[805,15],[1010,14],[1160,17],[1410,4]];
  const clamp=n=>Math.max(0,Math.min(1,n));
  function paint(g,t,kind,w,h,reduced){
    const hit=kind==='strike',keyframes=hit?rush:guard;
    const u=clamp((t-175)/180),v=clamp((t-450)/315),dash=u*u*(3-2*u)-v*v*(3-2*v);
    const size=Math.min(h*1.06,w*.445);
    const lift=hit?(Math.sin(Math.PI*u)*.26+Math.sin(Math.PI*v)*.15)*size:0;
    const x=w*(.25+(hit ? .295*dash:.075*dash)),floor=h*.956;
    const frame=reduced?(hit?10:15):keyframes.reduce((f,[at,i])=>t>=at?i:f,0);
    g.clearRect(0,0,w,h);
    g.save();
    g.globalAlpha=reduced?1:Math.min(clamp((t+18)/73),clamp((1650-t)/160));
    const shade=g.createRadialGradient(x,floor-size*.4,0,x,floor-size*.4,size*.61);
    shade.addColorStop(0,'#03dbff83');shade.addColorStop(1,'#02c6ff00');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    g.beginPath();g.ellipse(w*.25,floor,size*.36,size*.053,0,0,Math.PI*2);
    g.fillStyle='#022238be';g.fill();g.strokeStyle='#60e7fd';g.lineWidth=1.5;g.stroke();
    const arc=(px,py,r,a,b,col,width,ratio=1)=>{
      g.beginPath();g.ellipse(px,py,r*ratio,r,0,a,b);g.strokeStyle=col;g.lineWidth=width;g.stroke();
    };
    g.lineCap='round';
    const aura=hit?clamp((t-154)/160)*clamp((850-t)/350):clamp((t-188)/165)*clamp((1310-t)/370);
    const centre=floor-.46*size;
    g.save();g.globalAlpha*=aura;
    if(hit&&!reduced){
      for(let i=0;i<3;i++){
        const y=centre+(i-1)*size*.17;
        g.beginPath();g.moveTo(.095*w,y);g.quadraticCurveTo(x*.77,y-h*.22,x,y);
        g.lineWidth=size*(.046-.009*i);g.strokeStyle=['#6defff9e','#ebffff','#fcc45a'][i];g.stroke();
      }
    }
    g.restore();
    g.save();g.translate(x,floor-lift);g.scale(-1,1);
    if(atlas?.ready){
      const anchor=(3+foot[frame]*378/512)/384;
      g.drawImage(atlas,frame%6*384,Math.floor(frame/6)*384,384,384,-size*.5,-size*anchor,size,size);
    }else{
      const face=summary.querySelector('img');
      if(face?.naturalWidth)g.drawImage(face,-size*.41,-size*.85,size*.82,size*.82);
    }
    g.restore();
    g.save();g.globalAlpha*=aura;
    if(hit){
      for(let i=0;i<3;i++){
        arc(.65*w,centre-.12*size,.44*size+i*size*.09,-.62,.97,['#ffd775','#53e6fd','#fff4ce'][i],size*.032);
      }
    }else{
      for(let i=0;i<3;i++){
        const r=size*(.395+i*.064);
        arc(.478*w,centre,r,0,Math.PI*2,['#5df2febb','#fff5b3','#88faff'][i],size*.019,.285);
        if(i===0){g.fillStyle='#20e8fa35';g.fill()}
      }
    }
    if(!reduced)for(let i=0;i<14;i++){
      const a=i*2.4+t*.002,r=size*(.12+.37*((i/14+t/820)%1));
      g.fillStyle=i%3?'#8cffff':'#ffd171';g.beginPath();
      g.arc((hit ? .712:.49)*w+Math.cos(a)*r*.5,centre+Math.sin(a)*r,Math.max(1,size*(.008+i%3*.006)),0,Math.PI*2);g.fill();
    }
    g.restore();g.restore();
  }
  function clear(){
    if(!action)return;
    cancelAnimationFrame(action.frame);clearTimeout(action.timer);action.canvas.remove();action=null;
    if(panel.hasAttribute('data-acting'))sync(current);
    if(voice){try{voice.stop()}catch{}voice=null}
  }
  function play(kind){
    clear();
    const stage=document.querySelector('#battleArena .battle-stage-3d');
    const anchor=stage?.querySelector('#playerBattleMonster .creature-artwork');
    if(!anchor)return;
    const a=anchor.getBoundingClientRect(),s=stage.getBoundingClientRect();
    const w=stage.clientWidth,h=Math.max(58,a.height);
    if(!w)return;
    const canvas=document.createElement('canvas'),dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.className='lyra-action';canvas.setAttribute('aria-hidden','true');
    canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
    canvas.style.top=(a.top-s.top-stage.clientTop)+'px';canvas.style.height=h+'px';
    const g=canvas.getContext('2d');if(!g)return;
    const reduced=document.documentElement.classList.contains('scanborn-reduced-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ticket=action={canvas,kind,start:performance.now()};
    g.scale(dpr,dpr);stage.append(canvas);call(ticket);
    function draw(){
      if(action!==ticket)return;
      const t=performance.now()-ticket.start;
      if(!canvas.isConnected||document.hidden||t>=1650){clear();return}
      paint(g,reduced?395:t,kind,w,h,reduced);
      if(!reduced)ticket.frame=requestAnimationFrame(draw);
    }
    ticket.timer=setTimeout(()=>{if(action===ticket)clear()},1660);
    draw();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
  window.ScanbornTideclawGuest={sync,play};
})();
