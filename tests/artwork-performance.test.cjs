const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {createHash}=require("node:crypto");
const vm=require("node:vm");
const root=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f));
const digest=b=>createHash("sha256").update(b).digest("hex");
const html=read("index.html").toString();
const game=read("script.js").toString();
const sandbox={window:{}};
vm.runInNewContext(read("artwork-portraits.js").toString(),sandbox);
const portraits=sandbox.window.ScanbornMonsterPortraits;

test("every roster portrait has a verified 3x thumbnail and the original bytes are retained",()=>{
  const sources=fs.readdirSync(path.join(root,"artwork/roster-v2"))
    .filter(x=>/^[A-Z][A-Za-z0-9]*\.webp$/.test(x));
  assert.equal(sources.length,Object.keys(portraits).length);
  assert.ok(sources.length>=52);
  let originalBytes=0, previewBytes=0, originalPixels=0, previewPixels=0;
  for(const file of sources){
    const name=file.slice(0,-5);
    const original=read("artwork/roster-v2/"+file),preview=read("artwork/roster-thumbs/"+file);
    const [w,h,tw,th,sourceHash,thumbHash]=portraits[name];
    assert.equal(digest(original),sourceHash,"Original changed: "+name);
    assert.equal(digest(preview),thumbHash,"Regenerate stale thumbnail: "+name);
    assert.ok(tw<=420&&tw<=w&&th<=h&&Math.abs(th-h*tw/w)<=1);
    originalBytes+=original.length;previewBytes+=preview.length;
    originalPixels+=w*h;previewPixels+=tw*th;
  }
  assert.ok(previewBytes<originalBytes*.75,"Material aggregate network reduction");
  assert.ok(previewPixels<originalPixels*.5,"Material decoded pixel reduction");
});

test("portrait URLs preserve full-resolution combat artwork and reject unknown names",()=>{
  vm.runInNewContext(read("artwork-loading.js").toString(),sandbox);
  const api=sandbox.window.ScanbornArtwork;
  assert.equal(api.portrait("Emberfang",true).src,"artwork/roster-v2/Emberfang.webp");
  assert.match(api.portrait("Emberfang",false).src,/^artwork\/roster-thumbs\/Emberfang\.webp\?v=[a-f0-9]{12}$/);
  assert.equal(api.portrait("Tempestalon",true).src,"artwork/roster-v2/Tempestalon.webp?v=swoop3");
  assert.equal(api.portrait("Nebuloom",true).src,"artwork/roster-v2/Nebuloom.webp");
  assert.equal(api.portrait("Nebuloom",true,true).src,"assets/stills/nebuloom-neutral.webp?v=2");
  assert.equal(api.portrait("Emberfang",true,true).src,"artwork/roster-v2/Emberfang.webp");
  assert.equal(api.portrait("../test",false),null);
  assert.equal(api.portrait("constructor",false),null);
  assert.match(game,/if\(battle\)image\.fetchPriority="high"/);
  assert.match(game,/image\.src=portrait\.original/);
});

test("individual monster rig scripts are omitted from startup; core effects precede the loader",()=>{
  const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(scripts.findIndex(x=>x.startsWith("battle-moves.js"))<scripts.findIndex(x=>x.startsWith("artwork-loading.js")));
  assert.ok(scripts.findIndex(x=>x.startsWith("reactions.js"))<scripts.findIndex(x=>x.startsWith("artwork-loading.js")));
  assert.ok(!scripts.some(x=>/^(emberfang|blazetail|prismwing|tempestalon|solmystra|ferravex|gearmantis)\.js/.test(x)));
});

test("motion loader deduplicates per species, rejects unsafe requests, and retries failed files",async()=>{
  const appended=[];
  const sb={window:{ScanbornMonsterPortraits:portraits},document:{
    createElement:()=>({remove(){this.removed=true;}}),
    head:{append(node){appended.push(node);}}
  }};
  vm.runInNewContext(read("artwork-loading.js").toString(),sb);
  const api=sb.window.ScanbornArtwork;
  const a=api.loadMotion("Emberfang"),b=api.loadMotion("Emberfang");
  assert.equal(a,b);assert.equal(appended.length,1);
  assert.equal(appended[0].src,"emberfang.js?v=20261227-radiant1");
  assert.equal(await api.loadMotion("../script"),false);
  appended[0].onload();assert.equal(await a,true);
  assert.equal(await api.loadMotion("Emberfang"),true);
  const fail=api.loadMotion("Prismwing");appended[1].onerror();
  assert.equal(await fail,false);assert.ok(appended[1].removed);
  const retry=api.loadMotion("Prismwing");appended[2].onload();
  assert.equal(await retry,true);assert.equal(appended.length,3);
});

test("Ferravex and Gearmantis request their battle renderers once on demand",async()=>{
  const loaded=[];
  const sb={window:{ScanbornMonsterPortraits:portraits},document:{
    createElement:()=>({}),head:{append(node){loaded.push(node.src);node.onload();}}
  }};
  vm.runInNewContext(read("artwork-loading.js").toString(),sb);
  const api=sb.window.ScanbornArtwork;
  assert.equal(loaded.length,0);
  for(const name of ["Ferravex","Gearmantis"]){
    assert.equal(await api.loadMotion(name),true);
    assert.equal(await api.loadMotion(name),true);
    assert.match(api.portrait(name,true).src,/\.webp\?v=/);
  }
  assert.deepEqual(loaded,["ferravex.js?v=20261222-poses8","gearmantis.js?v=20261222-poses9"]);
});
