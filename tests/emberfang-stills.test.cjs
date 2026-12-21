const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('emberfang.js','utf8');
function harness(){
 let clock=10000,frame=null,callbacks={},counter={move:0,hit:0,finish:0,signature:0};
 class Node {
  constructor(id){this.id=id;this.style={setProperty(n,v){this[n]=v}};this.dataset={};this.isConnected=true;this.children=[];this.offsetWidth=this.clientWidth=130;this.offsetHeight=this.clientHeight=108;}
  querySelector(sel){return sel==='.battle-artwork'?this.art:sel==='img[alt="Emberfang"]'?this.img:null}
  append(n){this.children.push(n);n.parentElement=this;}
  setAttribute(){}remove(){this.isConnected=false;}
  getBoundingClientRect(){return {left:this.left||0,width:130,height:108};}
 }
 function host(id,left){const n=new Node(id),art=new Node(),img=new Node();art.img=img;art.left=left;n.art=art;art.parentElement=n;return n}
 const p=host('playerBattleMonster',0),e=host('enemyBattleMonster',150);
 const media={matches:false,addEventListener(k,f){callbacks.reduce=f}};
 const document={hidden:false,documentElement:{classList:{contains(){return false}}},getElementById(id){return id===p.id?p:id===e.id?e:null},createElement(){return new Node()},addEventListener(k,f){callbacks[k]=f},removeEventListener(){}};
 class Image {set src(v){this.onload?.();}};class Observer{constructor(fn){this.fn=fn;}observe(){}}
 const window={matchMedia:()=>media,addEventListener(){},scanbornMoves:{play(){counter.move++;return true}},scanbornReactions:{hit(){counter.hit++},finish(){counter.finish++}},scanbornSurges:{play(){counter.signature++;return false}}};
 const ctx={window,document,Image,MutationObserver:Observer,IntersectionObserver:Observer,performance:{now:()=>clock},requestAnimationFrame:f=>(frame=f,1),cancelAnimationFrame:()=>{frame=null},setTimeout:()=>1,clearTimeout(){}};
 vm.runInNewContext(src,ctx);
 function advance(ms){clock+=ms;const f=frame;frame=null;f?.(clock);}
 const pose=n=>n.art.children.at(-1).dataset.pose;
 return {window,p,e,advance,pose,media,callbacks,counter};
}
test('approved 25-frame atlas + bite effects are present',()=>{
 for(let [f,w,h] of [['poses.webp',2800,2135],['bite.webp',2000,840]]){
  const b=fs.readFileSync('assets/emberfang/'+f);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  const i=b.indexOf(Buffer.from('VP8X'));assert.ok(i>=0);assert.equal(b.readUIntLE(i+12,3)+1,w);assert.equal(b.readUIntLE(i+15,3)+1,h);assert.ok(b.length<850000);
 }
});
test('all 15 attack routes registered; closed-eye bite and guard coincide with impact',()=>{
 const h=harness(),rig=h.window.EmberfangRig;assert.equal(rig.clips.length,16); // 15 moves + Fang Strike alias
 assert.equal(rig.poseAt('Ember Bite',340),'bite-closed');assert.equal(rig.poseAt('Fang Strike',340),'bite-closed');
 assert.equal(rig.poseAt('guard',340),'guard-4');assert.equal(rig.poseAt('defeat',1200),'defeat-rest');
 for(const title of ['Quick Jab','Surge Slam','Fire Spark','Rift Breaker','Signal Tap','Energy Ripple','Ember Pursuit','Cinderstep Strike','Guard Split','Pulse Rush','Inferno Burst','Resonance Burst','Titan Crash','Cinderheart Rush'])assert.ok(rig.clips.includes(title.toLowerCase()),title);
});
test('opposite facing, simultaneous independent states, delayed flinch, persistent terminal pose, reduced motion',()=>{
 const h=harness(),{p,e,window:w}=h;h.advance(61);
 assert.match(p.art.children.at(-1).style.transform,/scaleX\(-1\)/);assert.match(e.art.children.at(-1).style.transform,/scaleX\(1\)/);
 w.scanbornMoves.play(e,p,'Ember Bite','fire');w.scanbornReactions.hit(e,null,'enemy',340);h.advance(360);
 assert.equal(h.pose(p),'bite-closed');assert.equal(h.pose(e),'flinch');
 w.scanbornMoves.play(e,e,'Guard','fire');h.advance(350);assert.equal(h.pose(e),'guard-4');
 w.scanbornReactions.finish(p.art,e.art);h.advance(700);assert.equal(h.pose(p),'idle-up');assert.equal(h.pose(e),'flinch');
 h.advance(1200);assert.equal(h.pose(e),'defeat-rest');h.advance(1200);assert.equal(h.pose(p),'victory-settle');assert.equal(h.pose(e),'defeat-rest');
 h.media.matches=true;h.callbacks.reduce();assert.equal(p.art.img.style.visibility,'');assert.equal(e.art.img.style.visibility,'');
 assert.equal(h.counter.move,2);assert.equal(h.counter.hit,1);assert.equal(h.counter.finish,1);
});
