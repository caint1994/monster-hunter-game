/* Scanborn • Honour Shop. No storage, networking or game economy globals other than the shared ledger. */
(()=>{
'use strict';
const ledger=window.ScanbornHCLedger;
const themes=['#62eddd','#c396ff','#ffd071','#ff987a'];
const slots={
 summon:['Summon','Summon effects',['Tidal Rift','Crystal Veil','Solar Flare'],['Surface in a spiral of sea foam.','Shatter a ring of amethyst.','Ascend in a burst of sunlight.']],
 victory:['Victory','Victory effects',['Skyward','Moonbloom','Sovereign Crown'],['Let a flock of feathers fly.','Scatter a shower of petals.','Raise a crown of golden leaves.']],
 habitat:['Habitat','Habitat décor',['Harbour Lights','Moonlit Arch','Gilded Grove'],['Hang lanterns along the path.','Open a violet gateway.','Plant a pair of golden trees.']],
 frame:['Frames','Profile frames',['Sea Glass','Nightfall','Suncrest'],['A silver frame with tide gems.','An amethyst border.','A border of golden filigree.']],
 title:['Titles','Seeker titles',['Wave Rider','Veil Walker','Dawn Sovereign'],['A title from the Sunwake coast.','A title from the Mirror Shoals.','A title from the Sky Vault.']],
 badge:['Badges','Seeker badges',['Pearl Keeper','Lunar Crest','Dragonheart'],['A pearl in a silver shell.','A crescent cut in amethyst.','A golden dragon in profile.']]
};
const eclipseStyles={
 summon:['Black Sun','A ring of fire opens beneath your Scanborn.'],
 victory:['Ashen Phoenix','A phoenix rises through a spiral of embers.'],
 habitat:['Dusk Gate','A ruby arch frames the entrance to each habitat.'],
 frame:['Obsidian','A dark silver frame set with crimson gems.'],
 badge:['Eclipse Wolf','Wear the silver wolf beside your Seeker name.'],
 title:['Sunbreaker','Display Sunbreaker below your Seeker name.']
};
for(const [slot,[name,note]] of Object.entries(eclipseStyles)){
  slots[slot][2].push(name);slots[slot][3].push(note);
}
const items=ledger.items.map(it=>{const n=Number(it.id.slice(-1))-1;return {...it,n,name:slots[it.slot][2][n],note:slots[it.slot][3][n],color:themes[n]}});
const byId=id=>items.find(i=>i.id===id);
const stats={hp:'HP',attack:'Attack',defence:'Defence',specialAttack:'Sp. Attack',specialDefence:'Sp. Defence',speed:'Speed'};
const total=m=>Object.values(m.stats).reduce((a,b)=>a+b,0);
const per=m=>Math.min(30,Math.floor(m.level/3));
const fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:1});
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const paths={
 eclipse:'M21.7 10a9.5 9.5 0 1 1-7.4-7.4 7.5 7.5 0 1 0 7.4 7.4Zm-1.5-7v5m-2.5-2.5h5',
 shop:'M3 10v11h18V10M2 10l3-7h14l3 7c-1 4-6 3-6 0-1 4-7 4-8 0 0 3-5 4-6 0ZM9 21v-6h6v6M9 3l-1 7m7-7 1 7',
 train:'m3 3 4 1 12 12-3 3L4 7ZM14 20l6-6m-2 4 4 4M3 21l4-4m-3-3 6 6m-2-4 2-2m4-4 6-6 1-1-1 5-4 4',
 settings:'m9 3 1-1h4l.8 2.4 2 .9 2.3-.9 2.2 3.8-1.8 1.9.2 2.9 1.6 2-2.2 3.8-2.6-.5-1.7 1L14 22h-4l-.9-2.7-2-.9-2.3.4L2.6 15l1.9-2v-2.9L2.6 8.2l2.2-3.8 2.6.9 1.5-1ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 summon:'M16 5c6 1 7 8 4 12s-9 6-14 2C1 16 1 10 5 6s12-4 13 3-7 10-10 6c-3-4 3-9 6-5 1 1 1 4-2 4',
 victory:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 6 2 7 5 7m9-7h4c0 6-2 7-5 7m-4 2v4m-4 3h8m-7 0 1-3h4l1 3',
 habitat:'M1 19h22L16 6l-4 7-3-4ZM5 14l3 1 2-2 2 1m2-4 2 2 2-1M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 frame:'M3 4h6l3-2 3 2h6v16h-6l-3 2-3-2H3ZM7 8h10v8H7Z',
 title:'M2 6l5 5 5-8 5 8 5-5-3 11H5Zm4 14h12',
 badge:'m8 14-3 8 5-2 2 2 2-2 5 2-3-8M19 9A7 7 0 1 1 5 9a7 7 0 1 1 14 0M12 5l3 4-3 4-3-4Z',
 replay:'M4 10a8.5 8.5 0 1 1 1 7M3 4v6h6',close:'M5 5 19 19M19 5 5 19',check:'M4 12l5 5L20 6',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 hp:'M12 21C-9 7 8-2 12 7c4-9 21 0 0 14', attack:'M4 20 17 7l4-4-1 6L9 20M4 13l7 7', defence:'M12 2 3 6l1 8 8 8 8-8 1-8ZM12 6v11',
 specialAttack:'M2 14 14 2l-2 9h10L9 22l2-8Z',specialDefence:'m12 2 9 8-9 12-9-12ZM12 7l4 4-4 5-4-5Z',speed:'m3 6 7 6-7 6m9-12 7 6-7 6',
 info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 11v6m0-10v.5',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7'
};
const icon=k=>`<svg class="hc5-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const coin='<span class="hc5-coin" aria-hidden="true"><b></b></span>';
const crest=`<svg viewBox="0 0 62 54" width="52" height="47" aria-hidden="true"><path fill="#f6d392" d="M31 0 41 14 60 7 51 24 42 27 38 34 48 30 31 53 14 30 24 34 20 27 11 24 2 7 21 14ZM31 6 17 25 31 46 45 25Z" fill-rule="evenodd"/><path fill="#65fbe3" d="M31 13 39 25 31 39 23 25Z"/><path fill="#188e9e" d="m31 13 8 12-8 14Z"/><path fill="#c4fdf4" d="M31 13v12h-8Z"/></svg>`;
const money=amount=>`<span class="hc5-money">${coin}${fmt(amount)}<span>HC</span></span>`;
const artIndex={summon:0,victory:1,habitat:0,badge:1,title:1,frame:0};
function swatch(item){
 const {slot,n}=item;
 if(n===3){
   if(slot==='frame'||slot==='title')return `<i class="ec-emblem ec-${slot}" aria-hidden="true"><svg viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M42 2 50 11 73 11 73 34 82 42 73 50 73 73 50 73 42 82 34 73 11 73 11 50 2 42 11 34 11 11 34 11Z" stroke-width="2" fill="#221526"/><path d="M8 8 30 17H54L76 8 67 30V54L76 76 54 67H30L8 76 17 54V30Z" stroke-width="1.8" stroke="#ffd0a2"/><path d="m42 6 6 8-6 8-6-8ZM42 62l6 8-6 8-6-8Z" fill="#ff4936" stroke="#ffe1bb"/>${slot==='frame'?'<circle cx="42" cy="42" r="16" stroke-width="3"/><path d="M49 32a12 12 0 1 0 1 19 10.8 10.8 0 0 1-1-19Z" fill="#ffd498"/>':'<path d="M22 32 35 43 42 26 49 43 62 32 56 51H28Z M29 55H55" stroke-width="2" fill="#ffc288"/>'}</svg></i>`;
   return `<i class="hc5-tile ec-tile ec-icon-${slot}" aria-hidden="true"></i>`;
 }
 const block=`<i class="hc5-tile ${['badge','habitat'].includes(slot)?'hc5-relic':''}" style="--col:${50*n}%;--row:${100*artIndex[slot]}%" aria-hidden="true"></i>`;
 if(slot==='frame')return `<i class="hc5-gemframe frame${n+1}" style="--ink:${themes[n]}"><b>${icon('frame')}</b></i>`;
 if(slot==='title')return `<i class="hc5-scroll" style="--ink:${themes[n]}">${icon('title')}</i>`;
 return block;
}
function habitat(it){
 return `<div class="hc5-decor hc5-decor-${it.n}" aria-hidden="true">${swatch(it).repeat(it.n%2===1?1:2)}</div>`;
}
function decorate(node,item,slot){
 if(!node)return;
 const it=typeof item==='string'?byId(item):item;
 if(slot==='frame'){
   node.classList.remove('hc5-frame1','hc5-frame2','hc5-frame3','hc5-frame4');if(it)node.classList.add('hc5-'+it.id);
 }else if(slot==='habitat'){
   node.querySelectorAll('.hc5-decor').forEach(n=>n.remove());if(it)node.insertAdjacentHTML('beforeend',habitat(it));
 }else if(slot==='title'||slot==='badge'){
   node.innerHTML=it?slot==='badge'?`<span class="hc5-pin" role="img" aria-label="${it.name}">${swatch(it)}</span>`:`<span class="hc5-title" style="--ink:${it.color}">${it.name}</span>`:'';
 }else if(it)effect(node,it,false);
}
function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('scanborn-reduced-motion')||!!session?.quiet}
// Short, finite particle pass. One canvas per effect, no hit boxes or battle state.
function effect(container,it,stage){
 const canvas=document.createElement('canvas');canvas.className='hc5-magic';canvas.setAttribute('aria-hidden','true');
 container.querySelectorAll('.hc5-magic,.hc5-sigil').forEach(n=>n.remove());container.append(canvas);
 const c=canvas.getContext('2d'),sz=container.getBoundingClientRect(),W=sz.width,H=sz.height;
 if(!W||!H||!c){canvas.remove();return}
 const ratio=Math.min(devicePixelRatio||1,2,1500/Math.max(W,H));
 canvas.width=Math.ceil(W*ratio);canvas.height=Math.ceil(H*ratio);c.scale(ratio,ratio);
 const size=Math.min(W*.93,H*.91),cx=W*.5,cy=H*(stage?.662:.82),n=it.n,vin=it.slot==='victory',tau=2*Math.PI;
 const dots=Array.from({length:76},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
 const sigil=document.createElement('div');sigil.className='hc5-sigil '+(vin?'hc5-winsigil':'hc5-sunsigil');
 if(vin||n===2||n===3){sigil.innerHTML=swatch(it);container.append(sigil)}
 const still=reduced(),start=performance.now();
 function render(t){
  if(!canvas.isConnected)return;
  const q=still?.47:Math.min(1,(t-start)/2450);
  c.clearRect(0,0,W,H);
  const fade=Math.min(1,q*6,(1-q)*3.2);
  if(q>=1){sigil.remove();canvas.remove();return}
  const col=it.color;
  sigil.style.opacity=fade;sigil.style.transform=`translate(-50%,-50%) scale(${.7+Math.min(q*1.5,.4)})`;
  if(n===3){
    sigil.classList.add('ec-flare');
    const y=vin?.49-.42*Math.sin(Math.PI*q*.62):.15;
    sigil.style.top=(y*100)+'%';
    sigil.style.transform='translate(-50%,-50%) scale('+(.32+Math.sin(q*Math.PI)*.87)+')';
  }
  c.save();c.translate(cx,cy);c.globalCompositeOperation='lighter';
  c.globalAlpha=fade;c.shadowBlur=9*ratio;c.shadowColor=col;c.strokeStyle=col;
  if(n===3){
    c.save();
    for(let i=0;i<4;i++){
      const a=(q+i/4)%1;
      c.beginPath();c.globalAlpha=fade*(1-a)*.9;
      c.strokeStyle=i%2?'#ffbb63':'#ff3014';
      c.lineWidth=(1-a)*3+.75;
      const angle=tau*(a+i*.25);
      c.ellipse(0,-size*(vin?.26:.06)*a,size*(.12+a*.36),size*(.045+a*.092),vin?(i%2?1:-1)*.38:0,angle,angle+Math.PI*1.48);c.stroke();
    }
    for(const [a,b,d,j] of dots){
      const f=(q*1.5+a)%1;
      const x=Math.cos(b*tau+f*2.35)*size*(.15+.33*d);
      const y=-(f*f)*size*(.48+.43*j);
      c.globalAlpha=Math.sin(f*Math.PI)*fade;
      c.strokeStyle=j>.5?'#ff5612':'#ffac43';c.lineWidth=1+d*2;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+(b-.5)*10,y+3+9*d);c.stroke();
    }
    c.restore();
  }
  if(!vin){
    for(let j=0;j<4;j++){
      const a=(q*1.5+j*.25)%1;
      c.globalAlpha=fade*(1-a);c.lineWidth=3*(1-a)+.6;
      c.beginPath();c.ellipse(0,0,size*(.08+.42*a),size*(.016+.09*a),0,0,tau);c.stroke();
    }
    if(n===0){
      for(let j=0;j<7;j++){
        c.beginPath();
        for(let i=0;i<=32;i++){
          const p=i/32,theta=q*tau*1.85+j*tau/7+p*1.55;
          const r=size*(.29+.12*p);const x=Math.cos(theta)*r,y=Math.sin(theta)*r*.18-size*(p*.35+.08)*Math.sin(q*Math.PI);
          if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
        }
        c.lineWidth=2.5;c.globalAlpha=fade*.66;c.stroke();
      }
    }
    if(n===1)for(let j=0;j<12;j++){
      const a=j*tau/12,r=.39*size,x=r*Math.cos(a),y=r*.15*Math.sin(a);
      c.save();c.translate(x,y);c.rotate(.38*Math.cos(a));c.globalAlpha=.75*fade;
      const h=(.09+.21*dots[j][1])*size*Math.sin(q*Math.PI);
      const grad=c.createLinearGradient(-12,0,14,0);grad.addColorStop(0,'#7c41df');grad.addColorStop(.5,'#fbcfff');grad.addColorStop(1,'#893ce3');
      c.fillStyle=grad;c.beginPath();c.moveTo(-10,0);c.lineTo(-9,-h*.68);c.lineTo(0,-h);c.lineTo(10,-h*.62);c.lineTo(11,0);c.closePath();c.fill();c.restore();
    }
  }
  c.shadowBlur=4*ratio;
  for(const [a,b,d,j] of dots){
    const f=(q*1.35+a)%1,phi=tau*b+q*(n===0?4:.6);
    const r=size*(.21+.28*d),x=vin?(b-.5)*size+Math.sin(j*tau+q*7)*20:Math.cos(phi)*r;
    const y=vin?size*(-.78+f*.88):r*.21*Math.sin(phi)-size*f*.75;
    c.globalAlpha=fade*Math.sin(f*Math.PI)*.86;c.fillStyle=j>.7?'#ffffea':col;
    c.beginPath();c.ellipse(x,y,(vin?6:2)*d+.8,vin?2.8:1.2+d*1.4,phi*2+q*9,0,tau);c.fill();
  }
  c.restore();if(!still)requestAnimationFrame(render);else setTimeout(()=>{canvas.remove();sigil.remove()},1450);
 }
 requestAnimationFrame(render);
}
let session;
function unmount(){
 if(!session)return;
 session.release();session=null;
}


function mount(root,api){
 unmount();
 root.classList.add('hc5');
 const $=selector=>root.querySelector(selector);
 const initial=api.read();
 let mode='shop',slot='summon',selected=0,index=0,stat='attack',drill=null,noticeTimer,advanceTimer,dialogTask;
 let team=initial.monsters.filter(m=>ledger.canTrain(m,stat)).slice(0,2).map(m=>m.id);
 const target=()=>api.read().monsters[index], item=()=>byId(slot+(selected+1));
 const effectSlot=()=>['summon','victory'].includes(slot);
 const worn=()=>{const s=api.read();return effectSlot()?s.effects[target()?.id]?.[slot]:s.equipped[slot]};
 function avatar(m,sm){
   const img=api.art(m.id,sm);
   if(!img)return document.createElement('span');if(sm&&img.tagName==='IMG')img.alt='';return img;
 }
 function paintArt(){
   const {monsters}=api.read();
   root.querySelectorAll('[data-image]').forEach(box=>{
    const m=monsters[Number(box.dataset.image)];if(!m)return;
    box.append(avatar(m,!box.classList.contains('hc5-star')));
   });
 }
 const btn=(cmd,html,cls='',extra='')=>`<button type="button" class="${cls}" data-do="${cmd}" ${extra}>${html}</button>`;
 const pressed=v=>`aria-pressed="${!!v}"`;
 const label=s=>`aria-label="${esc(s)}"`;
 const heading=(a,b)=>`<header class="hc5-headline"><h1>${a}</h1>${b||''}</header>`;
 function top(s){
  const nav=[['shop','Honour Shop'],['eclipse','Eclipse'],['train','Squad Drill']];
  return `<header class="hc5-bar">
   <div class="hc5-brand">${crest}<div>SCANBORN</div></div>
   <nav aria-label="Honour Shop sections">${nav.map(([key,title])=>btn('page:'+key,icon(key)+title,'hc5-link',pressed(mode===key))).join('')}</nav>
   <div class="hc5-tools">${btn('wallet',money(s.coins),'hc5-wallet',label('Honour Coins, '+fmt(s.coins)+' HC. View details'))}
   ${btn('settings',icon('settings'),'hc5-small',label('Settings'))}${api.close?btn('close',icon('close'),'hc5-small',label('Close Honour Shop')):''}</div></header>`;
 }
 function picker(s){
  if(!s.monsters.length)return '';
  const from=Math.max(0,Math.min(index-2,s.monsters.length-5)),list=s.monsters.slice(from,from+5);
  const choice=(m,i)=>btn('member:'+(i+from),`<span data-image="${i+from}"></span>${m.radiant?'<i>R</i>':''}`,'hc5-thumb',pressed(i+from===index)+' '+label('Preview on '+m.name)+(m.busy||m.reserved?' title="Unavailable"':''));
  return `<div class="hc5-picker">${s.monsters.length>5?btn('member:'+((index-1+s.monsters.length)%s.monsters.length),icon('left'),'hc5-small',label('Previous Scanborn')):''}${list.map(choice).join('')}${s.monsters.length>5?btn('member:'+((index+1)%s.monsters.length),icon('right'),'hc5-small',label('Next Scanborn')):''}</div>`;
 }
 function stage(s){
  const m=target(),profile=mode!=='train'&&['frame','title','badge'].includes(slot);
  const hab=slot==='habitat'&&mode!=='train'?item():byId(s.equipped.habitat);
  const it=key=>key===slot?item():byId(s.equipped[key]);
  const profileCard=`<div class="hc5-profile ${it('frame')?'hc5-'+it('frame').id:''}">
    <div class="hc5-emblem">${crest}</div><div class="hc5-profName">${esc(s.name||'Seeker')}${it('badge')?`<span class="hc5-pin">${swatch(it('badge'))}</span>`:''}</div>
    <div class="hc5-title" style="--ink:${it('title')?.color||'#d1dce9'}">${it('title')?.name||'Seeker'}</div>
  </div>`;
  const drillScene=mode==='train',lineup=team.map(id=>s.monsters.findIndex(e=>e.id===id)).filter(i=>i>=0);
  const meta=drillScene?'Squad drill':profile?'Seeker profile':slot==='habitat'?'Habitat décor':slot==='summon'?'Summon effect':'Victory effect';
  return `<section class="hc5-stage ${drillScene?'hc5-field':''}" aria-label="Preview">
   <div class="hc5-land"></div>${hab?habitat(hab):''}
   <div class="hc5-sky"></div><div class="hc5-ground"></div>
   <div class="hc5-topline"><span class="hc5-flag"><i></i><span>${meta}${drillScene?'':' preview'}</span><strong>Preview</strong></span>
   ${!drillScene&&effectSlot()?btn('replay',icon('replay')+'<span>Replay</span>','hc5-glass',label('Replay effect')):''}</div>
   ${drillScene?`<div class="hc5-lineup count-${lineup.length}">${lineup.map(i=>`<div class="hc5-star" data-image="${i}"></div>`).join('')}</div>`:profile?profileCard:
    m?`<div class="hc5-star" data-image="${index}"></div>`:`<div class="hc5-profile">${crest}Choose a Scanborn to wear effects.</div>`}
   <div class="hc5-fx"></div>
   <div class="hc5-caption">
   ${drillScene?`<h2>${drill?('Round '+drill.round+' of 5'):stats[stat]+' drill'}</h2><span>${drill?drill.score+' successful · 3 needed':team.length+' of 3 selected'}</span>`:
     profile?`<h2>${item().name}</h2><span>${slots[slot][1]}</span>`:
     `<div class="hc5-heroLabel"><h2>${esc(m?.name||'Sanctuary')}</h2>${m?`<small>${m.radiant?'Radiant &nbsp;·&nbsp; ':''}Lv. ${m.level}</small>`:''}</div>${picker(s)}`}
   </div></section>`;
 }
 function animate(){
  if(!['shop','eclipse'].includes(mode)||!effectSlot())return;
  const holder=$('.hc5-fx'),el=$('.hc5-star');
  if(!holder)return;
  effect(holder,item(),true);
  if(!el||reduced())return;
  if(slot==='summon'){
    el.getAnimations?.().forEach(a=>a.cancel());
    el.animate?.([{opacity:.14,filter:'brightness(4)'},{opacity:1,filter:'brightness(1.8)',offset:.46},{opacity:1,filter:'brightness(1)'}],{duration:900,easing:'ease-out'});
  }else if(api.victory&&target()){
    const fresh=el.cloneNode(false);fresh.append(avatar(target(),false));el.replaceWith(fresh);api.victory(fresh,target());
  }
 }
 function shop(s){
  const it=item(),m=target(),own=s.owned.includes(it.id),active=worn()===it.id,poor=!own&&s.coins<it.price;
  const unavailable=effectSlot()&&(!m||m.reserved||m.busy||m.donated);
  const detail=unavailable?'Choose an available Scanborn.':poor?`You need ${fmt(it.price-s.coins)} more HC.`:
    active?'Equipped. Restore the original for free.':
    effectSlot()?`${own?'Equip':'Unlock'} for ${esc(m.name)}. Reuse for free.`:
    slot==='habitat'?'Applies to all habitats. Mastery rewards stay intact.':'This changes your Seeker profile only.';
  return `<section class="hc5-panel hc5-shop">
   ${heading('Honour Shop',btn('collection',icon('badge')+'<span>'+s.owned.length+' / 24 owned</span>','hc5-closet'))}
   <div class="hc5-cats">${Object.keys(slots).map(key=>btn('slot:'+key,icon(key)+slots[key][0],'',pressed(slot===key))).join('')}</div>
   <div class="hc5-type"><strong>${slots[slot][1]}</strong><span>${s.owned.filter(id=>byId(id).slot===slot&&byId(id).n<3).length} / 3</span></div>
   <div class="hc5-products">${[0,1,2].map(n=>{
    const product=byId(slot+(n+1)),have=s.owned.includes(product.id),on=worn()===product.id;
    return btn('show:'+n,`<span class="hc5-art">${swatch(product)}</span><span class="hc5-productCopy"><b>${product.name}</b><small>${product.note}</small></span>${have?`<span class="hc5-have">${on?icon('check')+'Equipped':'Owned'}</span>`:money(product.price)}`,'hc5-product',pressed(n===selected)+` style="--ink:${product.color}"`);
   }).join('')}</div>
   <div class="hc5-foot"><div class="hc5-note">${icon('info')}<span>${detail}</span></div>
   ${btn('purchase',active?'Restore original':own?'Equip '+it.name:`Unlock &amp; equip <i></i>${money(it.price)}`,'hc5-cta',poor||unavailable?'disabled':'')}</div>
  </section>`;
 }
 function training(s){
  if(drill)return drillPanel();
  const price=team.length*ledger.perMember,ok=team.length>=2&&s.coins>=price;
  return `<section class="hc5-panel hc5-train">
    ${heading('Squad Drill',btn('rules',icon('info')+'How to play','hc5-closet'))}
    <div class="hc5-cats">${Object.entries(stats).map(([key,k])=>btn('stat:'+key,icon(key)+k,'',pressed(stat===key))).join('')}</div>
    <div class="hc5-type"><strong>Choose 2 or 3 Scanborn</strong><span>${team.length} / 3</span></div>
    <div class="hc5-members">${s.monsters.map((m,i)=>{
     const on=team.includes(m.id),enabled=ledger.canTrain(m,stat),v=m.stats[stat]||0;
     const msg=m.busy||m.reserved||m.donated?'Unavailable':v>=10?'Stat at maximum':total(m)>=per(m)?'Training limit reached':`${stats[stat]} +${v}% · ${total(m)}/${per(m)} points used`;
     return btn('pick:'+i,`<span class="hc5-face" data-image="${i}"></span><span><b>${esc(m.name)}</b> <small>Lv. ${m.level}</small><small>${msg}</small></span><em>${on?icon('check'):''}</em>`,'hc5-person',pressed(on)+(!enabled?' disabled':''));
    }).join('')||'<p>Collect two eligible Scanborn to start.</p>'}</div>
    <div class="hc5-foot"><div class="hc5-note">${icon('info')}<span>${s.coins<price?'You need '+fmt(price-s.coins)+' more HC.':'Pass 3 of 5 for +1 '+stats[stat]+' each. Pay on success.'}</span></div>
    ${btn('start','Start drill <i></i>'+money(price),'hc5-cta',ok?'':'disabled')}</div></section>`;
 }
 const runes=['hp','speed','defence','specialAttack'];
 const runeLabels=['Heart','Dash','Shield','Bolt'];
 function drillPanel(){
  const {round,stage:part,seq,pos,score,results}=drill;
  const title={watch:'Watch the runes',input:'Repeat the sequence',hit:'Round cleared',miss:'Sequence missed',done:score>=3?'Training complete':'Try again',stopped:'Drill cancelled'}[part];
  const msg={watch:'Memorise the order as each rune lights up.',input:'Tap the runes in order, or use keys 1 to 4.',hit:'One step closer. Your squad stays together.',miss:'You can keep playing. Three correct rounds pass the drill.',done:drill.final,stopped:drill.final}[part];
  const over=part==='done'||part==='stopped';
  const description=round===5&&['hit','miss'].includes(part)?(score>=3?'You passed. Select See results to apply your training.':'Drill complete. No coins will be charged.'):msg;
  return `<section class="hc5-panel hc5-game">
    <div class="hc5-score" aria-label="${score} of 5 correct">${[0,1,2,3,4].map(i=>`<i class="${i<results.length?results[i]?'win':'lost':i===round-1?'now':''}">${i<results.length?icon(results[i]?'check':'close'):i+1}</i>`).join('')}</div>
    <h1 aria-live="polite">${title}</h1><p>${esc(description||'')}</p>
    ${over?`<div class="hc5-fin">${team.map((id,i)=>{const m=api.read().monsters.find(e=>e.id===id);return `<div>${esc(m?.name)} <b>${stats[stat]} +${m?.stats[stat]||0}%</b></div>`}).join('')}</div>${btn('finish','Back to squad','hc5-cta')}`:
    `<div class="hc5-runes">${runes.map((r,i)=>btn('rune:'+i,icon(r)+'<span>'+(i+1)+' · '+runeLabels[i]+'</span>','hc5-rune',`style="--ink:${[...themes,'#ff958f'][i]}" ${part!=='input'?'disabled':''}`)).join('')}</div>
    <div class="hc5-order" aria-live="polite">${seq.map((r,i)=>`<span>${i<pos||['hit','miss'].includes(part)?icon(runes[r]):'·'}</span>`).join('')}</div>
    ${['hit','miss'].includes(part)?btn('next',round===5?'See results':'Next round','hc5-cta'):`<div class="hc5-signal" role="status">${part==='watch'?'Get ready':'Your turn'}</div>`}
    ${btn('stop','Leave drill','hc5-plain')}`}</section>`;
 }
 function playRound(){
  const d=drill;
  d.stage='watch';d.pos=0;d.seq=Array.from({length:[3,4,4,5,6][d.round-1]},()=>Math.floor(Math.random()*4));render();
  let i=0;
  const tick=()=>{
   if(d!==drill||!$('.hc5-runes'))return;
   if(i===d.seq.length){d.stage='input';render();return}
   const key=d.seq[i++],tile=$('[data-do="rune:'+key+'"]');
   tile.classList.add('hc5-flash');$('.hc5-signal').textContent=(key+1)+' · '+runeLabels[key];
   advanceTimer=setTimeout(()=>{tile.classList.remove('hc5-flash');if($('.hc5-signal'))$('.hc5-signal').textContent='';advanceTimer=setTimeout(tick,190)},reduced()?850:630);
  };advanceTimer=setTimeout(tick,660);
 }
 function rune(n){
  const d=drill;if(d?.stage!=='input')return;
  const pass=n===d.seq[d.pos];
  if(pass)d.pos++;
  if(!pass||d.pos===d.seq.length){
   d.stage=pass?'hit':'miss';d.results.push(pass);if(pass)d.score++;
  }
  render();
 }
 function settle(){
   const d=drill;
   if(d.settled)return;d.settled=true;
   d.stage='done';
   if(d.score>=3){
    const res=api.act(d.request);
    if(!res.ok){d.stage='stopped';d.final=res.message}
    else d.final='Each member gained 1 '+stats[stat]+' point. '+fmt(team.length*ledger.perMember)+' HC spent.';
   }else d.final='Your squad got '+d.score+' of 5. No HC spent or stats changed.';
   render();
 }

 function eclipse(s){
  const it=item(),m=target(),own=s.owned.includes(it.id),active=worn()===it.id;
  const locked=effectSlot()&&(!m||m.reserved||m.busy||m.donated),poor=!own&&s.coins<it.price;
  const list=['summon','victory','habitat','frame','badge','title'].map(k=>byId(k+'4'));
  const remaining=list.filter(e=>!s.owned.includes(e.id));
  const full=remaining.length===0;
  const labels={summon:'Summon',victory:'Victory',frame:'Frame',title:'Title',badge:'Badge',habitat:'Habitat'};
  const detail=locked?'Select an available Scanborn.':poor?'You need '+fmt(it.price-s.coins)+' more HC.':active?'Equipped. Restore the original for free.':own?'Equip this style again at no cost.':it.note;
  const titles=`<div class="ec-title"><div><div class="ec-kicker">Prestige collection</div><h1>Eclipse</h1></div>${btn('set:3',icon('badge')+'<span>'+(6-remaining.length)+' / 6 owned</span>','hc5-closet',label('View Eclipse set, '+(6-remaining.length)+' of 6 owned'))}</div>`;
  const tiles=list.map(e=>{
   const have=s.owned.includes(e.id),equipped=(['summon','victory'].includes(e.slot)?s.effects[m?.id]?.[e.slot]:s.equipped[e.slot])===e.id;
   return btn('eclipse:'+e.slot,`<span class="ec-art">${swatch(e)}</span><span class="ec-copy"><small>${labels[e.slot]}</small><b>${e.name}</b>
    ${have?`<span class="ec-own">${icon('check')} ${equipped?'Equipped':'Owned'}</span>`:money(e.price)}</span>`,'ec-card',pressed(slot===e.slot));
  }).join('');
  const action=btn('purchase',active?'Restore original':own?'Equip '+it.name:`Unlock &amp; equip <i></i>${money(it.price)}`,'hc5-cta',poor||locked?'disabled':'');
  return `<section class="hc5-panel ec-shop">
   ${titles}
   <div class="ec-cards">${tiles}</div>
   <div class="ec-choice"><div><b>${it.name}</b><small>${effectSlot()&&m?esc(m.name):slot==='habitat'?'All habitats':'Seeker profile'}</small></div><p>${detail}</p></div>
   <div class="hc5-foot">${action}<small class="ec-hint">${full?'Eclipse complete. Switch styles for free.':'Buy individually · No stat bonuses'}</small></div>
   </section>`;
 }
 function render(play=false){
   const s=api.read();if(!s){api.close?.();return}
   const scroll=$('.hc5-members')?.scrollTop||0;
   const focus=document.activeElement?.dataset?.do;
   root.classList.toggle('ec-look',mode==='eclipse');
   root.innerHTML=top(s)+`<div class="hc5-grid">${stage(s)}${mode==='train'?training(s):mode==='eclipse'?eclipse(s):shop(s)}</div>`+'<div class="hc5-toast" role="status" aria-live="polite"></div>';
   paintArt();if(play)animate();
   if($('.hc5-members'))$('.hc5-members').scrollTop=scroll;
   if(focus)Array.from(root.querySelectorAll('button[data-do]')).find(b=>b.dataset.do===focus)?.focus({preventScroll:true});
 }
 function notify(text){
   const el=$('.hc5-toast');if(!el)return;clearTimeout(noticeTimer);
   el.textContent=text;el.classList.add('hc5-shown');noticeTimer=setTimeout(()=>el.classList.remove('hc5-shown'),3100);
 }
 function closeDialog(){const d=$('dialog');if(d){d.close();d.remove()}dialogTask=null}
 function modal(title,body,action,task,cancel='Cancel'){
  closeDialog();const dialog=document.createElement('dialog');dialog.className='hc5-modal';dialog.setAttribute('aria-label',title);
  dialog.innerHTML=`<div class="hc5-modalTop"><h2>${title}</h2>${btn('dismiss',icon('close'),'hc5-small',label('Close dialog'))}</div>
  ${body}${action?`<div class="hc5-modalActs">${btn('dismiss',cancel,'hc5-ghost')}${btn('confirm',action,'hc5-cta')}</div>`:''}`;
  root.append(dialog);dialogTask=task;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dispatch('dismiss')});
  dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX!==0){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dispatch('dismiss')}});
  dialog.showModal();
 }
 const breakdown=(cost,balance)=>`<div class="hc5-fin"><div>Available ${money(balance)}</div><div>Cost ${money(cost)}</div><div>Remaining ${money(balance-cost)}</div></div>${balance-cost<1000?'<p class="hc5-budget">You’ll have less than 1,000 HC for supplies or training.</p>':''}`;
 function transact(req){
   const r=api.act(req);render(r.ok&&req.kind!=='train'&&!!req.id);
   notify(r.message);
 }
 function balance(){
  const s=api.read();
  modal('Honour Coins',`<h2>${money(s.coins)}</h2>
    <p>Earn Honour Coins through battles, missions and discoveries. Cosmetic unlocks last across your collection. Squad drills apply the usual training limits.</p>`);
 }
 function choosePage(page){
  clearTimeout(advanceTimer);drill=null;mode=page;
  if(mode==='eclipse'){selected=3;slot='summon'}
  if(mode==='shop'){selected=0;slot='summon'}
  render(page==='shop'||page==='eclipse');
  root.scrollTop=0;
 }
 function endDrill(page){
   if(!drill||drill.settled)return choosePage(page);
   clearTimeout(advanceTimer);
   modal('Leave drill?','<p>The current attempt will end. No coins or points will change.</p>','Leave',()=>choosePage(page),'Stay');
   if(drill.stage==='watch')dialogTask.cancel=playRound;
 }
 function settings(){
   modal('Settings',`<div class="hc5-fin"><div>Reduced motion${(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('scanborn-reduced-motion'))?'<b>Device setting</b>':btn('motion',reduced()?'On':'Off','hc5-ghost',pressed(reduced()))}</div></div>
   <p>Try styles before unlocking them. Tap an owned style to equip it for free.</p>`);
 }
 function dispatch(cmd){
  const [key,value]=cmd.split(':'),n=Number(value),s=api.read();if(!s)return;
  if(key==='confirm'){
    const task=dialogTask;closeDialog();if(task)task();return;
  }
  if(key==='dismiss'){
    const resume=dialogTask?.cancel;closeDialog();resume?.();return;
  }
  if(key==='page'){if(mode!==value)endDrill(value);return}
  if(key==='close'){if(drill&&!drill.settled)return notify('Finish or leave the drill first.');api.close?.();return}
  if(drill&&!['stop','finish','next','rune'].includes(key)){notify('Finish or leave the drill first.');return}
  switch(key){
   case 'show':selected=n;render(true);break;
   case 'member':index=n;render(true);break;
   case 'slot':slot=value;selected=byId(worn())?.n??0;if(selected===3)selected=0;render(true);break;
   case 'eclipse':slot=value;selected=3;render(true);break;
   case 'replay':animate();break;
   case 'collection':{
     modal('Your collection',`<p>${s.owned.length} of 24 unlocked. Pick a set to see its six styles. Each is sold separately.</p>
      <div class="hc5-sets">${['Tide','Amethyst','Sun','Eclipse'].map((theme,n)=>btn('set:'+n,swatch(byId('badge'+(n+1)))+'<span>'+theme+'<small>'+s.owned.filter(id=>byId(id).n===n).length+' of 6 owned</small></span>')).join('')}</div>
      <h3>Owned styles</h3>${s.owned.length?`<div class="hc5-shelf">${s.owned.map(id=>{const it=byId(id);return btn('open:'+id,swatch(it)+'<span>'+it.name+'<small>'+slots[it.slot][1]+'</small></span>')}).join('')}</div>`:'<p>You can preview every item free of charge.</p>'}`);
     break;
   }
   case 'set':{
     const matches=items.filter(it=>it.n===n).sort((a,b)=>a.price-b.price);
     const left=matches.filter(it=>!s.owned.includes(it.id)).reduce((t,it)=>t+it.price,0);
     modal(['Tide','Amethyst','Sun','Eclipse'][n]+' set',`<p>${left?fmt(left)+' HC for the remaining styles. Select one to try it.':'Set complete. Select a style to equip it in the shop.'}</p>
       <div class="hc5-shelf">${matches.map(it=>btn('open:'+it.id,swatch(it)+'<span>'+it.name+'<small>'+slots[it.slot][1]+'</small></span><b>'+(s.owned.includes(it.id)?'Owned':fmt(it.price)+' HC')+'</b>')).join('')}</div>
       ${btn('collection','Your collection','hc5-plain')}`);
     break;
   }
   case 'open':closeDialog();slot=byId(value).slot;selected=byId(value).n;mode=selected===3?'eclipse':'shop';render(true);break;
   case 'purchase':{
     const it=item(),own=s.owned.includes(it.id),equipped=worn()===it.id;
     const req={kind:own?'equip':'buy',slot,id:equipped?'':it.id,target:target()?.id};
     if(own){transact(req);break}
     modal('Unlock '+it.name+'?',`<p>${effectSlot()?'Equip on '+esc(target().name)+' and unlock for every Scanborn.':'Equip this style immediately.'} You can switch back for free.</p>${breakdown(it.price,s.coins)}`,'Confirm',()=>transact(req));
     break;
   }
   case 'wallet':balance();break;
   case 'settings':settings();break;
   case 'motion':session.quiet=!session.quiet;root.classList.toggle('hc5-reduced',session.quiet);settings();break;
   case 'rules':modal('Squad drill rules','<p>Choose a stat and two or three eligible Scanborn. Memorise the order of the four glowing runes. Repeat the pattern by tapping the tiles or using keys 1 to 4.</p><p>Pass at least three rounds out of five. Each participant gains one point in the chosen stat for 500 HC. Leaving or failing costs nothing.</p><p>One training point opens every three levels. The limit is 10 per stat and 30 total per Scanborn. Occupied or reserved Scanborn cannot train.</p>');break;
   case 'stat':stat=value;team=team.filter(id=>ledger.canTrain(s.monsters.find(m=>m.id===id),stat));render();break;
   case 'pick':{
     const id=s.monsters[n].id;
     if(team.includes(id))team=team.filter(i=>i!==id);
     else if(team.length<3)team.push(id);else return notify('Select a teammate to remove them first.');
     render();break;
   }
   case 'start':{
     const request={kind:'train',stat,ids:[...team],before:team.map(id=>s.monsters.find(m=>m.id===id).stats[stat]||0)};
     const price=team.length*500;
     modal('Start '+stats[stat]+' drill?',`<p>Watch the glowing tiles and repeat each sequence. Win at least three of five rounds to gain one point per member. You only pay on success.</p>${breakdown(price,s.coins)}<small>Failure or cancellation costs 0 HC.</small>`,'Play',()=>{
       drill={round:1,score:0,results:[],request};playRound();
     });break;
   }
   case 'rune':rune(n);break;
   case 'stop':endDrill('train');break;
   case 'next':if(['hit','miss'].includes(drill?.stage)){if(drill.round===5)settle();else{drill.round++;playRound()}}break;
   case 'finish':team=team.filter(id=>ledger.canTrain(s.monsters.find(m=>m.id===id),stat));choosePage('train');break;
  }
 }
 function click(e){
   const control=e.target.closest?.('button[data-do]');if(!control||control.disabled||!root.contains(control))return;
   dispatch(control.dataset.do);
 }
 function keydown(e){
   if(!drill||e.repeat||$('dialog')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(/^[1-4]$/.test(e.key)&&drill.stage==='input'){e.preventDefault();rune(Number(e.key)-1)}
 }
 session={quiet:false,release(){
   root.removeEventListener('click',click);document.removeEventListener('keydown',keydown);
   clearTimeout(noticeTimer);clearTimeout(advanceTimer);drill=null;closeDialog();root.innerHTML='';
 }};
 root.addEventListener('click',click);document.addEventListener('keydown',keydown);
 render(false);
}
window.ScanbornHC={items,mount,unmount,decorate};
})();
