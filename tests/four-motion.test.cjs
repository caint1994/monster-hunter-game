// Run the production lazy loader, both slots and the scanner with a simulated
// animation clock. No external browser, art server, or canvas module needed.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname,"..",file.split("?")[0]));
const run = (url,context) => vm.runInNewContext(read(url).toString(),context,{filename:url});
const roster = {
  Rimebell: ["Ice Claw","Echo Chime","Rime Rake","Mind Prism","Psychic Bastion","Winter Requiem","Fortify"],
  Frillure: ["Leaf Slash","Poison Pollen","Briar Snare","Venom Bite","Nectar Fang","Closing Time","Signal Jam"],
  Wreckhelm:["Anchor Strike","Phantom Pulse","Breakwater","Lifeline","Harbour Guard","Safe Harbour","Team Heal"],
  Hypnook:  ["Skip Strike","Mind Burst","Mirror Pounce","Backecho","Spiral Stare","Borrowed Second","Power Strike"],
  Sicklecap:["Frost Carve","Spore Burst","Crosscut","Venom Hook","Switchback","Whiteout Waltz","Power Strike"],
  Phantarc: ["Wraith Lash","Heartbolt","Shroud Scythe","Chain Lightning","Grave Dive","Deadstorm","Power Strike"],
  Spartant: ["Shield Bash","Chitin Pulse","Twin Shear","Breach Call","Shield Lock","Phalanx Rush","Fortify"],
  Ginkata:  ["Fan Slash","Razor Leaves","Whirl Kick","Fan Flurry","Healing Winds","Autumn Tempest","Team Heal"],
  Wickid:   ["Hook Slash","Lantern Flash","Wing Rattle","Shadow Snare","False Beacon","Lights Out","Signal Jam"],
  Tundrum:  ["Rime Knuckle","War Drum","One-Two Break","Glacier Roll","Icebound Heart","Avalanche Encore","Fortify"],
  Maplance: ["Needle Pass","Maple Volley","Crosswind Cut","Slipstream","Snap Turn","Falling Crown","Power Strike"],
  Galemur:  ["Gale Heel","Echo Palm","False Step","Ringtail Sweep","Vanishing Act","Cyclone Heist","Signal Jam"],
  Solotl:   ["Cinder Tap","Halo Flare","Warm Current","Beacon Rush","Kindled Chorus","Solar Sanctuary","Team Heal"],
  Brontide: ["Wake Slice","Volt Whistle","Crest Dash","Storm Siphon","Breaker Roll","Riptide Blitz","Power Strike"],
  Spirlock: ["Bolt Ram","Mind Tumbler","Lockpick","Recall Pulse","Vault Seal","Memory Vault","Fortify"],
  Skirmusk: ["Paw Clout","Musk Spray","Switchpaw","Heel Hook","Parting Shot","Last Warning","Signal Jam"],
  Aureign:  ["Crown Strike","Sunstream","Dawn Dash","Sky Relay","First Light","Sovereign Gale","Team Heal"],
  Orcaldera:["Furnace Fang","Scalding Jet","Faultline Bite","Trenchfall","Pressure Roll","Caldera Breach","Power Strike"],
  Pangavolt:["Quarry Claw","Arc Lash","Dynamo Tap","Relay Guard","Plate Reset","Closed Circuit","Fortify"]
};
function dimensions(url){
  const b=read(url);
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.readUInt32LE(4),b.length-8);
  assert.equal(b.toString('ascii',8,16),'WEBPVP8X');
  assert.ok(b[20]&16,'WebP has an alpha channel');
  return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
}
function canvas(){
  const stack=[];
  const check=(...args)=>{
    for(const x of args)if(typeof x==="number")assert.ok(Number.isFinite(x));
  };
  const gradient=(...args)=>{check(...args);return {addColorStop:check}};
  const g={
    globalAlpha:1, save(){stack.push(this.globalAlpha)},
    restore(){assert.ok(stack.length);this.globalAlpha=stack.pop()},
    check(){assert.equal(stack.length,0);assert.equal(this.globalAlpha,1)},
    stamps:[], clearRect(){this.stamps=[]},
    drawImage(sheet,x,y,w,h,...args){
      check(x,y,w,h,...args);
      assert.ok(x>=0&&y>=0&&x+w<=sheet.naturalWidth&&y+h<=sheet.naturalHeight,sheet.src);
      this.stamps.push([sheet.src,x,y]);
    },
    createLinearGradient(...args){this.gradients++;return gradient(...args)},gradients:0,createRadialGradient:gradient,
    setTransform(a,b,c,d,e,f){check(a,b,c,d,e,f);this.transform={a,d}},
    getTransform(){return this.transform}
  };
  for(const k of ['resetTransform','fillRect','beginPath','closePath','rect','clip','moveTo','lineTo',
      'ellipse','arc','translate','rotate','scale','fill','stroke','quadraticCurveTo','bezierCurveTo'])g[k]=check;
  return {dataset:{},isConnected:true,style:{setProperty(){}},getContext:()=>g,setAttribute(){},width:512,height:512};
}
function arena(name){
  let clock=0,scheduled,timer,hidden;
  const images=[],scripts=[];
  class Image{
    set src(url){
      images.push(url);this.url=url;[this.naturalWidth,this.naturalHeight]=dimensions(url);this.onload?.();
    }
    get src(){return this.url}
    decode(){return Promise.resolve()}
  }
  const actors=[false,true].map(r=>{
    const img={style:{},parentElement:{className:"type-shadow"},dataset:{radiant:String(r)},alt:(r?"Radiant ":"")+name};
    const art={isConnected:true,querySelector:()=>img,dataset:{},append(c){art.layer=c},
      getBoundingClientRect:()=>({left:r?207:17,width:147,height:136})};
    return art.parentElement={querySelector:()=>art,style:{},offsetWidth:147,art,img};
  });
  const voices=[],surges=[],reactions=[];
  const window={devicePixelRatio:2,
    ScanbornBattleAudio:{
      prepareVoice(name,radiant){voices.push([name,radiant])},
      reaction(...args){reactions.push(args)},
      play({monster,radiant}){surges.push([monster,radiant])}
    },addEventListener(){},matchMedia:()=>({matches:false}),
    ScanbornNormalFX:{frame(){throw Error('Duplicate move effects')}},
    scanbornSurges:{play(){throw Error('Expected a custom Surge')}}};
  const env={window,Image,MutationObserver:class{observe(){}},performance:{now:()=>clock},
    console:{warn(...args){throw args.at(-1)}},requestAnimationFrame(fn){scheduled=fn;return 1},
    setTimeout(fn){timer=fn;return 1},clearTimeout(){},
    document:{getElementById:id=>actors[Number(id.startsWith('enemy'))],documentElement:{classList:{contains:()=>false}},
      addEventListener(e,fn){if(e==='visibilitychange')hidden=fn},removeEventListener(){},
      head:{append(obj){if(obj.src){scripts.push(obj.src);run(obj.src,env);obj.onload()}}},
      createElement:tag=>tag==='canvas'?canvas():{}}};
  for(const file of ['battle-stills.js','artwork-portraits.js','artwork-loading.js'])run(file,env);
  let map;
  const stage=window.ScanbornStills;
  window.ScanbornStills={...stage,register(...args){map=args;stage.register(...args)}};
  function tick(ms){
    clock+=ms;scheduled(clock);
    for(const a of actors)a.art.layer.getContext().check();
  }
  return {actors,images,scripts,window,tick,voices,surges,reactions,stage,registration:()=>map,finish:()=>{timer();hidden()}};
}

test("reaction cues follow visible actions once and respect delayed or cancelled hits",async()=>{
  const name='Brontide';
  const {actors:[p,e],stage,window,tick,reactions}=arena(name);
  await window.ScanbornArtwork.loadMotion(name);
  tick(0); tick(300);
  assert.deepEqual(reactions,[],'Leave the entrance clear for the cry');
  stage.hit(p,350); tick(210);
  assert.deepEqual(reactions,[]);
  tick(141); tick(200); tick(600); tick(1000);
  assert.deepEqual(reactions,[[name,false,17,'player'],[name,false,0,'player']]);
  stage.hit(e,180); stage.move(e,e,'Healing'); tick(45); tick(240); tick(1620);
  assert.deepEqual(reactions.slice(2),[[name,true,18,'enemy'],[name,true,0,'enemy']]);
  stage.move(p,p,'Healing'); tick(50); tick(1500);
  assert.deepEqual(reactions.slice(4),[[name,false,18,'player']],'Idle only plays on first return');
  stage.finish(p.art,e.art); tick(600);
  assert.equal(reactions.length,5);
  tick(60); tick(500); tick(3000);
  assert.deepEqual(reactions.slice(5),[[name,false,19,'player'],[name,true,20,'enemy']]);
});
for(const [name,titles] of Object.entries(roster)){
  const id=name.toLowerCase();
  test(name+" loads one rig, preserves portrait aspect ratios and samples both sheets",async()=>{
    const {window,scripts,images,actors,stage,registration}=arena(name);
    const art=window.ScanbornArtwork;
    assert.ok(art.names.includes(name));
    assert.equal(art.portrait("../"+name,true),null);
    const urls=new Set();
    for(const radiant of [false,true])for(const full of [false,true]){
      const p=art.portrait(name,full,true,radiant);
      assert.deepEqual(dimensions(p.src),[p.width,p.height]);
      assert.deepEqual(dimensions(p.original),[p.originalWidth,p.originalHeight]);
      assert.equal(p.width*p.originalHeight,p.height*p.originalWidth);
      assert.equal(p.original,art.portrait(name,true,false,radiant).src);
      if(radiant){
        assert.equal(p.src.split('?')[0],'assets/radiant/portraits/'+id+'.webp');
        assert.deepEqual([p.width,p.height],[448,448]);
      }else if(!full)assert.equal(p.width,420);
      urls.add(p.src);
    }
    assert.equal(urls.size,3);
    assert.deepEqual(scripts,[]);assert.deepEqual(images,[]);
    const request=art.loadMotion(name);
    assert.equal(request,art.loadMotion(name,true));
    assert.equal(await request,true);
    assert.deepEqual(scripts,['artwork/'+id+'/'+id+'.js?v=1']);
    assert.deepEqual(images,['assets/stills/'+id+'.webp?v=1','assets/radiant/'+id+'.webp?v=1']);
    const [registered,moves,poses]=registration();
    assert.equal(registered,name);assert.equal(moves.length,22);
    for(const t of titles)assert.ok(moves.some(m=>m.name===t),t);
    for(const [i,a] of actors.entries()){
      const tile=i?300:448;
      assert.deepEqual(dimensions(images[i]),[tile*5,tile*Math.ceil(poses.length/5)]);
      const out=canvas(),g=out.getContext(),play=await stage.scanner(a.img,out);
      play(600);assert.notEqual(out.dataset.pose,'0');
      assert.equal(g.stamps[0][0],images[i]);
      if(name==='Wreckhelm')assert.equal(g.stamps.length,2,'scanner must draw the tethered anchor');
      if(name==='Wickid'&&i===1){
        const before=g.gradients;
        play(750);
        assert.ok(g.gradients>before,'the extended Radiant claw must be present in close-ups');
      }
      play(1560);play(600,true);assert.equal(out.dataset.pose,'0');g.check();
    }
  });

  test(name+" routes each action in both slots and completes each Surge exactly once",async()=>{
    const a=arena(name),{window,actors,stage,tick}=a;
    await window.ScanbornArtwork.loadMotion(name);
    const [,moves,poses]=a.registration();
    assert.deepEqual(a.voices,[[name,false],[name,true]]);
    tick(0);
    for(const [side,actor] of actors.entries()){
      const other=actors[1-side],state=actor.art.layer.dataset,g=actor.art.layer.getContext();
      for(const [i,m] of moves.entries()){
        if([0,17,19,20].includes(i))continue;
        let calls=0;
        if(i===15)assert.ok(window.scanbornSurges.play(name,m.name,actor,other,null,()=>calls++));
        else assert.ok(stage.move(m.self?actor:other,actor,m.name),m.name);
        const steps=[...new Set([40,110,190,266,340,470,666,m.end-10,...m.hits.map(v=>v+m.land)]
          .filter(t=>t<m.end).sort((x,y)=>x-y))];
        let last=0,extra=false;
        for(const t of steps){
          tick(t-last);last=t;
          assert.equal(state.move,m.name,name+' at '+t);
          assert.ok(poses.includes(state.pose));
          if(g.stamps.some(([,x,y])=>y>=3*(side?300:448)))extra=true;
        }
        if((name==='Wreckhelm'&&i===1)||(name==='Hypnook'&&i===8))assert.ok(extra,'missing anchor or double');
        if(i===15){a.finish();assert.equal(calls,1)}
        tick(1300);assert.equal(state.move,'Idle');
        for(const alias of m.aliases){
          assert.ok(stage.move(other,actor,alias));tick(340);assert.equal(state.move,m.name);
        }
        if(m.guard){
          assert.ok(stage.move(actor,actor,m.name));tick(210);
          stage.hit(actor,0);tick(45);assert.equal(state.move,'Guard');
        }
      }
      stage.hit(actor,0);tick(100);assert.equal(state.move,'Taking damage');
    }
    assert.deepEqual(a.surges,[[name,false],[name,true]]);
    stage.finish(actors[0].art,actors[1].art);tick(651);tick(3000);
    assert.deepEqual(actors.map(a=>a.art.layer.dataset.move),['Victory','Defeat']);
  });
}

test("Memory Vault returns shards in proportion to Signal actually stolen",async()=>{
  for(const radiant of [false,true]){
    for(const [amount,count] of [[0,0],[1,1],[10,2],[25,5]]){
      const a=arena("Spirlock"),[actor,other]=radiant?[...a.actors].reverse():a.actors;
      await a.window.ScanbornArtwork.loadMotion("Spirlock");
      a.tick(0);
      const g=actor.art.layer.getContext(),radial=g.createRadialGradient;
      let shards=0;
      g.createRadialGradient=(...args)=>{
        if(args[5]===34)shards++; // One glow per returning shard.
        return radial(...args);
      };
      assert.ok(a.window.scanbornSurges.play("Spirlock","Memory Vault",actor,other,null,()=>{},amount));
      a.tick(2590); // All five paths overlap here.
      assert.equal(shards,count);
      a.finish();
    }
  }
});
