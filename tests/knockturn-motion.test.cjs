const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file.split('?')[0]));
const run=(file,env)=>vm.runInNewContext(read(file).toString(),env,{filename:file});
function size(file){
 const b=read(file);
 assert.equal(b.toString('ascii',0,4),'RIFF');
 assert.equal(b.readUInt32LE(4),b.length-8);
 assert.equal(b.toString('ascii',8,12),'WEBP');
 if(b.toString('ascii',12,16)==='VP8L'){
  const packed=b.readUInt32LE(21);
  return [(packed&16383)+1,((packed>>>14)&16383)+1];
 }
 assert.equal(b.toString('ascii',12,16),'VP8X');
 return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
}
const moduleURL='artwork/knockturn/knockturn.js';
const sheet=r=>'assets/'+(r?'radiant':'stills')+'/knockturn.webp?v=1';
test('Knockturn has a Standard thumbnail, a shared Radiant portrait and lazy fallback sheets',async()=>{
 const loaded=[];
 const env={window:{},document:{head:{append(script){loaded.push(script.src);script.onload()}},createElement:()=>({})}};
 run('artwork-portraits.js',env);run('artwork-loading.js',env);
 const art=env.window.ScanbornArtwork;
 const playable=Object.keys(env.window.ScanbornMonsterPortraits).filter(n=>n!=='Luminox');
 assert.deepEqual([...art.names],[...playable,'Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook','Sicklecap','Phantarc','Spartant','Ginkata','Wickid','Tundrum','Maplance','Galemur','Solotl','Brontide','Spirlock','Skirmusk','Aureign','Orcaldera','Pangavolt'].sort());
 assert.equal(art.portrait('../Knockturn',true),null);
 const urls=new Set();
 for(const r of [false,true]){
  for(const full of [false,true]){
   const p=art.portrait('Knockturn',full,true,r);
   urls.add(p.src);
   assert.deepEqual(size(p.src),[p.width,p.height]);
   assert.equal(p.original,art.portrait('Knockturn',true,false,r).src);
   if(r){
    assert.equal(p.src.split('?')[0],'assets/radiant/portraits/knockturn.webp');
    assert.deepEqual([p.width,p.height],[448,448]);
   }else assert.equal(p.width,full?1254:420);
  }
  const tile=r?300:448;
  assert.deepEqual(size(sheet(r)),[5*tile,3*tile]);
 }
 assert.equal(urls.size,3);
 assert.equal(loaded.length,0);
 const a=art.loadMotion('Knockturn'),b=art.loadMotion('Knockturn',true);
 assert.equal(a,b);
 assert.equal(await a,true);
 assert.deepEqual(loaded,[moduleURL+'?v=1']);
});

function context(){
 const stack=[];
 const check=(...args)=>{for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v))};
 const gradient=(...args)=>{check(...args);return {addColorStop:check}};
 const g={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){
   assert.ok(stack.length);this.globalAlpha=stack.pop()
 },balanced(){assert.equal(stack.length,0);assert.equal(this.globalAlpha,1)},
 drawImage(img,...args){check(...args);this.stamp=[img.src,...args]},
 createLinearGradient:gradient,createRadialGradient:gradient};
 for(const key of ['setTransform','resetTransform','clearRect','fillRect','beginPath','closePath','rect','clip',
   'moveTo','lineTo','ellipse','translate','rotate','scale','fill','stroke','quadraticCurveTo'])g[key]=check;
 return g;
}

test('22 battle actions use all 15 held poses with synchronised punches and mouth shots in both forms',()=>{
 let normal;
 run(moduleURL,{window:{ScanbornStills:{register(name,moves,names,dims,frame,radiant){
   normal={name,moves,names,dims,frame,radiant}
 }}}});
 assert.equal(normal.name,'Knockturn');
 for(const rig of [normal,normal.radiant()]){
  const g=context(),seen=new Set();
  assert.equal(rig.moves.length,22);assert.equal(rig.names.length,15);
  for(const [i,m] of rig.moves.entries()){
   for(let t=0;t<m.duration;t+=1/25){
    const f=rig.frame(m,t,g,null,i);
    assert.ok(f.k>=0&&f.k<15);assert.ok(f.ownEffects);
    assert.ok(Number.isFinite(f.x+f.y+f.width));seen.add(f.k);
    for(const draw of [...f.under,...f.fx])draw();
    g.balanced();
   }
   if(m.kind==='ranged'){
    assert.equal(rig.frame(m,m.contact*.75,g,null,i).k,12);
    assert.equal(rig.frame(m,m.contact,g,null,i).k,12);
   }
  }
  assert.equal(seen.size,15);
  for(const [i,poses] of [[1,[3]],[8,[4,3,6]],[10,[7]],[12,[4,6,7]],[15,[3,4,6,7]],[21,[6]]]){
   const m=rig.moves[i],indices=Array.from(m.hits,offset=>rig.frame(m,m.contact+offset/(i===15?740:410),g,null,i).k);
   assert.deepEqual(indices,poses,m.name);
  }
 }
});

// Exercise the battle player's real register/move/finish/scanner API.
function arena(){
 let clock=0,scheduled;
 const images=[];
 class Image{
  set src(url){images.push(url);this.url=url;this.naturalWidth=size(url)[0];this.onload?.()}
  get src(){return this.url}
  decode(){return Promise.resolve()}
 }
 function canvas(){
  const g=context();
  return {dataset:{},isConnected:true,style:{setProperty(){}},getContext:()=>g,setAttribute(){},width:512,height:512};
 }
 const actors=[false,true].map(r=>{
  const img={style:{},parentElement:{className:'type-shadow'},dataset:{radiant:String(r)},alt:(r?'Radiant ':'')+'Knockturn'};
  const art={isConnected:true,querySelector:()=>img,dataset:{},append(c){art.layer=c},
   getBoundingClientRect:()=>({left:r?209:14,width:150,height:150})};
  const host=art.parentElement={querySelector:()=>art,style:{},offsetWidth:150,art,img};
  return host;
 });
 const window={devicePixelRatio:2,addEventListener(){},matchMedia:()=>({matches:false}),
  ScanbornNormalFX:{frame(){throw Error('Knockturn already rendered its own FX')}}};
 const env={window,Image,MutationObserver:class{observe(){}},performance:{now:()=>clock},
  console:{warn(...args){throw args.at(-1)}},requestAnimationFrame(fn){scheduled=fn;return 1},
  document:{getElementById:id=>actors[Number(id.startsWith('enemy'))],documentElement:{classList:{contains:()=>false}},
   addEventListener(){},head:{append(obj){if(obj.src){run(obj.src,env);obj.onload()}}},
   createElement:tag=>tag==='canvas'?canvas():{}}};
 for(const file of ['battle-stills.js','artwork-portraits.js','artwork-loading.js'])run(file,env);
 function tick(ms){clock+=ms;scheduled(clock);for(const a of actors)a.art.layer.getContext().balanced()}
 return {actors,images,window,canvas,tick};
}
test('Power Strike recovers, guards block, aliases resolve and only the end poses stay held',async()=>{
 const {actors:[p,e],images,window,tick}=arena(),s=window.ScanbornStills;
 await window.ScanbornArtwork.loadMotion('Knockturn');
 assert.deepEqual(images,[sheet(false),sheet(true)]);
 tick(0);
 for(const [a,b] of [[p,e],[e,p]]){
  const state=a.art.layer.dataset;
  assert.ok(s.move(b,a,'Power Strike'));tick(340);
  assert.equal(state.pose,'rear cross');
  tick(620);assert.equal(state.move,'Idle');
  assert.ok(s.move(b,a,'Razor Arc'));tick(340);assert.equal(state.move,'Inside Flurry');
  assert.ok(s.move(b,a,'Guard Split'));tick(340);assert.equal(state.pose,'uppercut');
  assert.ok(s.move(a,a,'Guard'));tick(230);assert.equal(state.pose,'block');
  s.hit(a,45);tick(46);assert.equal(state.pose,'block');
  s.hit(a,0);tick(50);assert.equal(state.pose,'flinch');
 }
 s.finish(p.art,e.art);tick(651);tick(3000);
 assert.equal(p.art.layer.dataset.pose,'celebrate');
 assert.equal(e.art.layer.dataset.pose,'down');
 assert.equal(s.move(e,p,'Power Strike'),false);
});
test('scanner loads each form on demand, jabs first and resets to guard for idle and reduced motion',async()=>{
 const {actors,window,canvas}=arena();
 for(const [i,a] of actors.entries()){
  const out=canvas(),play=await window.ScanbornStills.scanner(a.img,out);
  play(600);assert.equal(out.dataset.pose,'3');assert.equal(out.getContext().stamp[0],sheet(i));
  play(1560);assert.equal(out.dataset.pose,'0');
  play(600,true);assert.equal(out.dataset.pose,'0');out.getContext().balanced();
 }
});
