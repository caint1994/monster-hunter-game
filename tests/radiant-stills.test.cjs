const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const rigs=new Map(),window={ScanbornStills:{register(name,moves,names,dims,frame){rigs.set(name,{name,moves,names,dims,frame});}}};
const context=vm.createContext({window});
function load(file){vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});}
load('artwork-portraits.js');load('radiant-stills.js');load('roster-still-frames.js');
// Luminox is the legacy identity of Luminala, not an extra playable species.
const roster=Object.keys(window.ScanbornMonsterPortraits).filter(name=>name!=='Luminox');
function webp(file){
 const b=fs.readFileSync(path.join(root,'assets/radiant',file+'.webp'));
 assert.equal(b.toString('ascii',8,12),'WEBP');
 const offset=b.indexOf('VP8X');
 assert.ok(offset>=0&&b[offset+8]&16,file+' needs transparency');
 return [b.readUIntLE(offset+12,3)+1,b.readUIntLE(offset+15,3)+1];
}
const noop=()=>{},C=x=>Math.max(0,Math.min(1,x)),E=x=>C(x)**2*(3-2*C(x));
const R=(t,a,b)=>E((t-a)/(b-a)),P=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const draw={C,E,R,P,lerp:(a,b,v)=>a+v*(b-a),rand:i=>(Math.sin(i*36.153+4.78)*43232.2%1+1)%1,TAU:2*Math.PI,
 path:noop,ring:noop,ellipse:noop,line:noop,glow:noop,fangs:noop};
test('all Radiant sheets and portraits match the roster and have alpha',()=>{
 assert.equal(roster.length,52);
 assert.equal(window.ScanbornRadiantStills.make('../x'),undefined);
 for(const name of roster)assert.deepEqual(webp('portraits/'+name.toLowerCase()),[448,448]);
});
for(const name of roster)test('Radiant '+name+' held poses, effects and reactions',()=>{
 if(name!=='Emberfang')load(name.toLowerCase()+'.js');
 const base=rigs.get(name),rig=window.ScanbornRadiantStills.make(name,base);
 assert.equal(rig.name,name);assert.equal(rig.moves.length,21);
 if(base)assert.deepEqual(rig.moves,base.moves);
 const [w,h]=webp(name.toLowerCase());
 assert.equal(w,rig.columns*300);assert.equal(h,Math.ceil(rig.names.length/rig.columns)*300);
 const d={...draw,dims:rig.dims};
 let stack=0;
 const gradient=()=>({addColorStop:noop});
 const g=new Proxy({globalAlpha:1,save(){stack++;},restore(){stack--;assert.ok(stack>=0);},
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop});
 const seen=new Set(),paths=[];
 for(const [idx,spec] of rig.moves.entries()){
  const frames=[];
  for(let i=0;i<spec.duration*20;i++){
   const t=i/20,f=rig.frame(spec,t,g,d,idx);
   assert.ok(Number.isInteger(f.k)&&rig.names[f.k],spec.name+' at '+t+' incorrect pose '+f.k);
   assert.ok(Number.isFinite(f.x+f.y+f.width)&&f.width>0,spec.name+' at '+t+' invalid position');
   assert.equal(f.ghost,0);
   for(const fn of [...f.under,...f.fx])fn();
   assert.equal(stack,0,spec.name+' unbalanced canvas save');
   if(frames.at(-1)!==f.k)frames.push(f.k);
   seen.add(f.k);
  }
  if(idx!==0)assert.ok(frames.length>=2,spec.name+' needs at least two held poses');
  paths.push(frames);
 }
 assert.notEqual(paths[19].at(-1),paths[20].at(-1));
 if(name==='Smokewraith'){assert.ok(paths[1].includes(48));assert.ok(paths[3].includes(54));}
 if(name==='Reefrazor'){assert.ok(paths[1].includes(14)&&paths[1].includes(17));}
 if(name==='Emberfang'){assert.ok(paths[1].includes(0));assert.equal(paths[20].at(-1),3);}
 assert.equal(seen.size,rig.names.length,"All approved poses should be reachable");
});
