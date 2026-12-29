'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const dir=path.join(__dirname,'../chart/petal');
const files=['../ghost/art','../lotus/path','way','spring','pack','../ghost/puzzles','../ghost/checkpoint'];
const source=files.map(file=>fs.readFileSync(path.join(dir,file+'.js'),'utf8')).join('\n');
function journey(call){
 return Function('window',source+'\nreturn {pack,modes,sets,inputs,createBoard,playTo,initial,checkpoint,restore,compact,used}')(
  {frameElement:{petalSession:{call}}})
}
const {modes,sets,inputs,createBoard,playTo,initial,checkpoint,restore,compact,used}=journey('below');

// Measure the shortest route from the displayed position without using
// the tables, heuristics or hints that determine the player's target.
function distance(g,c,keys,start){
 const queue=[[start,0]],seen=new Set([start]);
 for(const [s,d] of queue){
  if(g.win(c,s))return d;
  for(const k of keys){
   const v=g.next(c,s,k);
   if(v==null||seen.has(v))continue;
   seen.add(v);queue.push([v,d+1])
  }
 }
 return Infinity
}

for(const mode of modes)test('Moonpetal Way & The Wellspring · '+mode+' move targets and hints survive detours',()=>{
 assert.equal(sets[mode].length,7);
 for(const [id,g] of sets[mode].entries()){
  const layouts=new Set(),keys=inputs[id];
  assert.equal(new Set(keys).size,keys.length);
  assert.ok(keys.length<=30);
  for(let seed=0;seed<128;seed++){
   const {c,target}=createBoard(id,seed,g);
   const label=mode+' puzzle '+id+' seed '+seed;
   assert.ok(mode==='expert'?target>=5&&target<=16:target>=3&&target<=10,label);
   layouts.add(JSON.stringify(c));
   assert.equal(playTo(id,c,['?'],g),null);
   const solution=g.solve(c,c.start);
   const end=playTo(id,c,solution,g);
   assert.ok(g.win(c,end),label);
   assert.deepEqual(g.solve(c,end),[]);
   assert.equal(playTo(id,c,[...solution,solution[0]],g),null);
   if(seed>=8)continue;
   assert.deepEqual(createBoard(id,seed,g),{c,target});
   assert.equal(distance(g,c,keys,c.start),target,label);
   const move=keys.find(k=>k!==solution[0]&&g.next(c,c.start,k)!=null)??solution[0];
   let s=g.next(c,c.start,move);
   const hints=g.solve(c,s);
   assert.equal(hints.length,distance(g,c,keys,s),label);
   for(const k of hints){
    assert.ok(keys.includes(k),label);
    const button=g.render(c,s)[0].match(new RegExp('<button [^>]*data-k="'+k+'"[^>]*>'));
    assert.ok(button&&!button[0].includes('disabled'),label+' '+k);
    s=g.next(c,s,k)
   }
   assert.ok(g.win(c,s),label)
  }
  assert.ok(layouts.size>=36,'Too few layouts for '+id)
 }
});

test('The Unsent Letter · switching the First Bell call preserves legal moves and both mode checkpoints',()=>{
 const bell=journey('home');
 const below=journey('below').pack;
 assert.deepEqual(bell.pack.order,[0,1,2,3,4,5,6]);
 assert.deepEqual(below.order,[0,1,2,4,3,5,6]);
 assert.equal(bell.pack.episodes[bell.pack.order[3]][0],'Glassworks');
 assert.equal(below.episodes[below.order[3]][0],'Reed Choir');
 assert.deepEqual(bell.pack.episodes.map(e=>e[0]),below.episodes.map(e=>e[0]));
 for(let id=0;id<7;id++)for(let seed=0;seed<12;seed++){
  const boards={};
  for(const mode of modes){
   const a=sets[mode][id],d=boards[mode]=initial(id,seed,mode);
   const plan=a.solve(d.c,d.s);
   d.moves=plan.slice(0,Math.ceil(d.target/2));d.s=playTo(id,d.c,d.moves,a)
  }
  const reloaded=bell.restore(id,seed,checkpoint(id,seed,'expert',boards));
  assert.equal(reloaded.mode,'expert');
  for(const mode of modes){
   const d=reloaded.boards[mode],g=bell.sets[mode][id];
   assert.equal(d.s,boards[mode].s);
   const finish=g.solve(d.c,d.s);
   assert.equal(bell.used(d)+finish.length,d.target);
   assert.ok(g.win(d.c,bell.playTo(id,d.c,d.moves.concat(finish),g)))
  }
 }
});

test('Koi Lock · long detours keep their move count and only valid histories resume',()=>{
 const seed=0xffffffff,id=0,boards={};
 for(const mode of modes){
  const g=sets[mode][id],d=boards[mode]=initial(id,seed,mode);
  for(let i=0;i<1750;i++){
   const key=i%2?'unwind':'wind';
   d.moves.push(key);d.s=g.next(d.c,d.s,key);compact(id,d,g)
  }
  assert.equal(d.s,d.c.start)
 }
 const raw=checkpoint(id,seed,'expert',boards),saved=restore(id,seed,raw);
 assert.ok(raw.length<=4096);assert.equal(saved.mode,'expert');
 for(const mode of modes){
  assert.equal(saved.boards[mode].s,boards[mode].s);
  assert.equal(used(saved.boards[mode]),1750)
 }
 const data=JSON.parse(raw);data.standard.run.moves='t';
 assert.equal(used(restore(id,seed,JSON.stringify(data)).boards.standard),0);
 assert.equal(used(restore(id,0,raw).boards.expert),0)
});
