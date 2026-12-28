const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const rigs=new Map();
const window={ScanbornStills:{register(name,moves,names,dims,frame){
 rigs.set(name,{name,moves,names,dims,frame});
}}};
class Path2D{
 constructor(d){if(/NaN|undefined|Infinity/.test(d))assert.fail('Invalid path '+d);}
}
const context=vm.createContext({window,Path2D,console:{warn(...args){throw args.at(-1);}}});
const load=file=>vm.runInContext(read(file),context,{filename:file});
for(const file of ['normal-surges','normal-arcana','normal-move-effects','artwork-portraits','roster-still-frames'])load(file+'.js');
for(const name in window.ScanbornMonsterPortraits){
 if(name!=='Luminox'&&name!=='Emberfang')load(name.toLowerCase()+'.js');
}
const fx=window.ScanbornNormalFX;
// Use the production easing and drawing helpers, with a recording context in
// place of a GPU. The browser suite separately checks both actual canvases.
const player=read('battle-stills.js');
const drawing=vm.runInContext(player.slice(player.indexOf('const C=x=>'),player.indexOf('function load(rig)'))+'\ndrawing',context);
function recorder(){
 const stack=[];
 const check=(...args)=>{
  for(const a of args)if(a===undefined||typeof a==='number'&&!Number.isFinite(a))assert.fail('Invalid canvas argument '+a);
 };
 const gradient=(...args)=>{check(...args);return {addColorStop:check}};
 function mark(...args){check(...args);if(g.globalAlpha>0)g.paints++;}
 const g={
  paints:0,globalAlpha:1,createRadialGradient:gradient,createLinearGradient:gradient,
  save(){stack.push(this.globalAlpha);},
  restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();},
  balanced(){assert.equal(stack.length,0);assert.equal(this.globalAlpha,1);},
  fill:mark,stroke:mark,fillRect:mark
 };
 for(const key of ['beginPath','closePath','moveTo','lineTo','ellipse','arc','bezierCurveTo','quadraticCurveTo','rect','clip','translate','scale','rotate','transform','setLineDash'])g[key]=check;
 return g;
}
test('normal move art is loaded and the original 51 atlas rigs are present',()=>{
 assert.equal(rigs.size,51);
 const html=read('index.html');
 for(const file of ['normal-surges','normal-arcana','normal-move-effects']){
  const index=html.indexOf('src="'+file+'.js');
  assert.ok(index>=0&&index<html.indexOf('src="battle-stills.js'));
 }
});
const samples=[.04,.18,.33,.44,.50,.56,.69,.82,.97];
test('energy accents follow both forms and leave physical, special, and recovery frames alone',()=>{
 const g=recorder(),d=drawing(g);
 for(const name of ['Prismwing','Gearmantis','Knockturn','Ferravex'])for(const radiant of [false,true]){
  for(let i=0;i<22;i++)for(const ms of [0,250,340,445,580]){
   const before=g.paints;
   fx.energyAccent({name,radiant},i,ms,g,d);
   const visible=name!=='Ferravex'&&[2,7,11,13].includes(i)&&ms>0&&ms<580;
   assert.equal(g.paints>before,visible,name+' '+i+' at '+ms);
   g.balanced();
  }
 }
});
for(const [name,rig] of rigs)test(name+' keeps every pose and paints each normal move',()=>{
 const g=recorder(),d=drawing(g,rig.dims),variant={...rig,radiant:true};
 assert.equal(rig.moves.length,21);
 for(const [i,spec] of rig.moves.entries()){
  const before=g.paints;
  for(const u of samples){
   const h=spec.contact;
   const time=Number.isFinite(h)?(u<.5?h*2*u:h+(spec.duration-h)*(2*u-1)):u*spec.duration;
   const pose=Object.freeze(rig.frame(spec,time,g,d,i));
   assert.equal(fx.frame(variant,i,time,g,d,pose),pose);
   const updated=fx.frame(rig,i,time,g,d,pose);
   if([0,17,19,20].includes(i)){assert.equal(updated,pose);continue;}
   assert.notEqual(updated.under,pose.under);
   assert.notEqual(updated.fx,pose.fx);
   for(const key in pose)if(key!=='under'&&key!=='fx')assert.equal(updated[key],pose[key],spec.name+' '+key);
   for(const fn of [...updated.under,...updated.fx]){fn();g.balanced();}
   if(i===15&&u===.5){
    const state={...d,name,g,x:pose.x,y:pose.y,t:1,colors:['#ffffff','#ffccff','#ff1111','#992222','#5555ff'],under:false};
    const count=g.paints;
    const matches=[window.ScanbornNatureSurges(state),window.ScanbornArcaneSurges(state)];
    assert.equal(matches.filter(Boolean).length,1,spec.name+' needs exactly one signature effect');
    assert.ok(g.paints>count,spec.name+' needs its own impact art');
    g.balanced();
   }
  }
  if(![0,17,19,20].includes(i))assert.ok(g.paints>before,spec.name+' has no visible effect');
 }
});
test('Emberfang attacks and support paint on both sides without taking over a Radiant',()=>{
 const g=recorder(),d=drawing(g);
 const attacks=['Ember Bite','Fire Spark','Quick Jab','Surge Slam','Rift Breaker','Signal Tap','Energy Ripple',
  'Ember Pursuit','Cinderstep Strike','Guard Split','Pulse Rush','Inferno Burst','Resonance Burst','Titan Crash','Cinderheart Rush'];
 for(const side of [-1,1])for(const title of [...attacks,'Guard','Healing / Support']){
  const own=!attacks.includes(title),paint=fx.overlay(g,d,'Emberfang',title,own,side);
  assert.equal(fx.overlay(g,d,'Radiant Emberfang',title,own,side),undefined);
  const before=g.paints;
  for(const u of samples){
   assert.equal(paint(u,own?0:-210*side,own?0:12),true,title);
   g.balanced();
  }
  assert.ok(g.paints>before,title+' has no visible effect');
 }
});
test('preserve the existing signature layer if an effects bundle is unavailable',()=>{
 const rig=rigs.get('Gearmantis'),pose=Object.freeze({}),original=window.ScanbornArcaneSurges;
 try{
  delete window.ScanbornArcaneSurges;
  assert.equal(fx.frame(rig,15,1,{},null,pose),pose);
 }finally{window.ScanbornArcaneSurges=original;}
});
