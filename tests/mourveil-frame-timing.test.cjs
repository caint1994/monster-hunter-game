// A requestAnimationFrame timestamp can precede performance.now() sampled when a
// new monster is mounted in the same frame, especially after an online switch.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('Mourveil renders a newly mounted fighter even when the next RAF timestamp slightly precedes its start',()=>{
 let now=1000,raf=[],idle=[],observers=[],warnings=[];
 const context=()=>new Proxy({
  globalAlpha:1,
  drawImage(source){assert.ok(source&&typeof source==='object','drawImage requires a prepared photo or cloth frame')},
  getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4)}},
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
  createRadialGradient(){return {addColorStop(){}}}
 },{get:(o,k)=>k in o?o[k]:()=>{}});
 const canvas=()=>({style:{setProperty(){}},setAttribute(){},getContext:context,remove(){},width:0,height:0});
 function host(){
  const h={querySelector(){return h.art}};
  h.art=null;return h;
 }
 function mountArt(h){
  const img={alt:'Mourveil',naturalWidth:1254,style:{}};
  h.art={parentElement:h,style:{},querySelector(){return img},append(){},getBoundingClientRect(){return {width:150,height:170}}};
  return img;
 }
 const player=host(),enemy=host(),img=mountArt(player);
 const doc={hidden:false,createElement:canvas,getElementById:id=>id==='playerBattleMonster'?player:enemy,addEventListener(){}};
 const window={};
 const globals={window,document:doc,matchMedia:()=>({matches:false,addEventListener(){}}),performance:{now:()=>now},
  requestAnimationFrame(cb){raf.push(cb);return raf.length},
  requestIdleCallback(cb){idle.push(cb);return idle.length},
  IntersectionObserver:class{constructor(cb){this.cb=cb}observe(art){this.cb([{target:art,isIntersecting:true}])}unobserve(){}},
  MutationObserver:class{constructor(cb){observers.push(cb)}observe(){}},
  console:{warn(...args){warnings.push(args.map(String).join(' '))}},
 };
 vm.runInNewContext(fs.readFileSync(new URL('../mourveil.js', 'file://'+__filename),'utf8'),globals);
 assert.equal(raf.length,1);
 raf.shift()(1000); // prepares photo, schedules cloth atlas incrementally
 assert.equal(img.style.visibility,'hidden');
 // Complete the shared cloth cache, then switch the creature to a fresh slot.
 while(idle.length)idle.shift()();
 now=2000;
 player.art=null;
 const replacement=mountArt(enemy);
 observers.forEach(cb=>cb());
 // The RAF timestamp is from just before performance.now() during mount.
 raf.shift()(1999.5);
 assert.equal(replacement.style.visibility,'hidden','new battle artwork must remain animated');
 assert.deepEqual(warnings,[]);
});
