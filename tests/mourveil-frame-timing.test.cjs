// The shared pose renderer must keep its first frame visible even when the
// requestAnimationFrame timestamp slightly precedes the new slot's start time.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
test('Mourveil renders a newly mounted fighter even when the next RAF timestamp slightly precedes its start',()=>{
 let now=1000,raf=[],observers=[],warnings=[],draws=0;
 const context=()=>new Proxy({
  globalAlpha:1,
  drawImage(source){assert.ok(source&&typeof source==='object','drawImage requires a decoded pose atlas');draws++},
  createRadialGradient(){return {addColorStop(){}}}
 },{get:(o,k)=>k in o?o[k]:()=>{}});
 const style=()=>({setProperty(key,value){this[key]=value}});
 const canvas=()=>({style:style(),dataset:{},setAttribute(){},getContext:context,remove(){this.isConnected=false},isConnected:true,width:0,height:0});
 function host(){return {style:style(),offsetWidth:300,art:null,querySelector(){return this.art}}}
 function mountArt(h){
  const img={alt:'Mourveil',naturalWidth:768,style:style()};
  const art={parentElement:h,isConnected:true,dataset:{},style:style(),querySelector(){return img},append(c){this.layer=c},getBoundingClientRect(){return {left:h===player?0:180,width:150,height:170}}};
  h.art=art;return img;
 }
 const player=host(),enemy=host(),img=mountArt(player);
 const media={matches:false,addEventListener(){}};
 const document={hidden:false,head:{append(){}},documentElement:{classList:{contains:()=>false}},createElement:canvas,getElementById:id=>id==='playerBattleMonster'?player:enemy,addEventListener(){},removeEventListener(){}};
 const window={matchMedia:()=>media,addEventListener(){},devicePixelRatio:1};
 const globals={window,document,performance:{now:()=>now},Image:class{constructor(){this.naturalWidth=2240}},
  requestAnimationFrame(cb){raf.push(cb);return raf.length},
  MutationObserver:class{constructor(cb){observers.push(cb)}observe(){}},
  console:{warn(...args){warnings.push(args.map(String).join(' '))}},
 };
 for(const file of ['battle-stills.js','mourveil.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),globals);
 assert.equal(raf.length,1);raf.shift()(1000);
 assert.equal(img.style.visibility,'hidden');assert.equal(player.art.layer.dataset.pose,'alert');assert.ok(draws>0);
 now=2000;player.art.isConnected=false;player.art.layer.isConnected=false;player.art=null;
 const replacement=mountArt(enemy);observers.slice(0,2).forEach(cb=>cb());
 assert.ok(raf.length>0);raf.shift()(1999.5);
 assert.equal(replacement.style.visibility,'hidden','new battle artwork must remain animated');
 assert.equal(enemy.art.layer.style.visibility,'visible');
 assert.equal(enemy.art.layer.dataset.pose,'alert');assert.deepEqual(warnings,[]);
});
