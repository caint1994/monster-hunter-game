const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const expected={
 Cindercub:['Cinder Paw','Coal Shot','Ember Pounce','Cinder Fury','Volcanic Guard','Coalheart Roar'],
 Lavabastion:['Lava Maul','Magma Burst','Molten Hammer','Lava Rampart','Volcanic Guard','Caldera Wall'],
 Volcanox:['Volcanic Slam','Eruption','Caldera Collapse','Caldera Bulwark','Volcanic Guard','Magma Fault'],
 Gravolith:['Pebble Tap','Grit Shot','Gravitic Break','Stone Bulwark','Fortress Slam','Shale Barrage'],
 Bouldrake:['Boulder Roll','Rock Volley','Bedrock Split','Boulder Bastion','Fortress Slam','Avalanche Wheel'],
 Monolithorn:['Monolith Smash','Mountain Quake','Continental Crush','Monolith Barrier','Fortress Slam','Bedrock Bastion'],
 Reefrazor:['Reef Razor','Reef Tsunami','Armoured Undertow','Reef Rampart','Coral Rush','Sawtooth Surge'],
 Aquavelle:['Bubble Tail','Foam Bolt','Dolphin Echo','Aqua Renewal','Pearl Renewal','Foam Fortress'],
 Pearlora:['Pearl Sweep','Pearl Wave','Pearl Resonance','Pearl Barrier','Pearl Renewal','Moonpool Pulse'],
 Tidalume:['Tidal Spin','Luminous Tide','Luminous Current','Luminous Renewal','Pearl Renewal','Beacon of the Deep'],
 Lavathan:['Titan Smash','Solar Blaze','Magma Cataclysm','Molten Wrath','Solar Cataclysm','Ashen Resurrection'],
 Krakenor:['Abyssal Grapple','Ocean Crush','Abyssal Resonance','Trench Disruption','Ocean Aegis','Abyssal Undertow'],
 Oaklord:['Root Colossus','Ancient Roots','Ancient Sap','Ancient Renewal Strike','Ancient Renewal','Ancient Sanctuary'],
 Thundoraptor:['Raptor Slash','Thunder Barrage','Lightning Talon','Storm Ascendant','Storm Silence','Stormfront Rush']
};
const clamp=x=>Math.max(0,Math.min(1,x)),R=(t,a,b)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)},P=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const noop=()=>{},d={R,P,lerp:(a,b,f)=>a+(b-a)*f,rand:i=>(Math.sin(i*36.153+4.78)*43232.2%1+1)%1,TAU:2*Math.PI,path:noop,ellipse:noop,ring:noop,glow:noop,line:noop};
for(const [name,required] of Object.entries(expected))test(name+' complete still-pose rig',()=>{
 const rows=new Map(),window={ScanbornStills:{register:(...args)=>rows.set(args[0],args)}};const context=vm.createContext({window});
 vm.runInContext(read('roster-still-frames.js'),context);
 vm.runInContext(read(name.toLowerCase()+'.js'),context);
 assert.ok(rows.has(name));const [,moves,names,dims,frame]=rows.get(name);
 assert.equal(moves.length,21);assert.equal(names.length,10);
 const ids=new Set(moves.map(m=>m.name));assert.equal(ids.size,21);
 for(const m of required)assert.ok(ids.has(m),name+' missing '+m);
 const atlas=fs.readFileSync(path.join(root,'assets/stills',name.toLowerCase()+'.webp'));
 assert.equal(atlas.toString('ascii',0,4),'RIFF');assert.equal(atlas.toString('ascii',8,12),'WEBP');
 assert.equal(dims.length,10);for(const [w,h] of dims)assert.ok(w>50&&w<=442&&h>50&&h<=442);
 let depth=0;const g=new Proxy({globalAlpha:1,save(){depth++},restore(){assert.ok(depth>0);depth--}},{get:(o,k)=>o[k]??noop,set:(o,k,v)=>{o[k]=v;return true}});
 const seen=new Set();let frames=0;
 for(const move of moves){
  for(let i=0;i<=Math.ceil(move.duration*24);i++){
   const t=Math.min(i/24,move.duration-.001),f=frame(move,t,g,d);assert.ok(Number.isInteger(f.k)&&f.k>=0&&f.k<10);seen.add(names[f.k]);
   for(const k of ['x','y','width','rightInset','hit'])assert.ok(Number.isFinite(f[k]),move.name+' '+k);
   assert.equal(f.ghost,0);assert.ok(f.width>0&&f.width<=340&&f.rightInset>=0&&f.rightInset<=f.width);
   for(const draw of [...f.under,...f.fx])draw();assert.equal(depth,0);frames++;
  }
  if(move.contact)assert.equal(frame(move,move.contact,g,d).hit,move.contact);
 }
 assert.equal(seen.size,10);assert.equal(names[frame(moves[19],2.99,g,d).k],'proud');assert.equal(names[frame(moves[20],3.39,g,d).k],'rest');
 if(['Pearlora','Aquavelle','Tidalume','Krakenor','Oaklord'].includes(name)){assert.equal(moves[12].self,true);assert.equal(moves[12].kind,'heal');}
 assert.ok(frames>1300);
});

// Check the lazy-loaded remakes as well as the original fallback sets in this suite.
require('./roster-remakes.test.cjs');
