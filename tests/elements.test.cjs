const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm");
const read=file=>fs.readFileSync(require("node:path").join(__dirname,"..",file),"utf8");
const src=read("script.js");
function section(a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i);
  assert.ok(i>=0&&j>i,a);
  return src.slice(i,j);
}
const api=vm.runInNewContext([
  section("const families = [","if (testMode)"),
  section("const familyBattleTypes","function setupTypeGuide"),
  section("function rivalStage(","function rivalVictoryCoins"),
  section("function standardStage(","function standardStatus"),
  section("function elementMultiplier(","function getMoveDamage("),
  section("const speciesMovePowers=","// V122"),
  "({families,ordinaryFamilies,standardTypes,battleTypeNames,familyBattleTypes,getBattleType,elementMultiplier,standardStage,rivalStage,standardMoveDamage,battleElements,typeFactor})"
].join("\n"),{getMoveDamage:(_a,_d,p)=>p});
const {standardTypes:types,getBattleType:type}=api;
const species=t=>{
  for(const f of api.ordinaryFamilies)for(const form of f.forms){
    const m={familyId:f.id,name:form.name};
    if(api.battleElements(m).includes(t))return m;
  }
  throw Error("No available species for "+t);
};
const mult=(a,b)=>api.typeFactor(a,[b]);
test("57 species mapped, 15 reachable types and matching collection filters",()=>{
  assert.equal(types.length,15);
  assert.equal(api.families.flatMap(f=>f.forms).length,57);
  for(const f of api.families)assert.ok(types.includes(api.familyBattleTypes[f.id]));
  const picker=read("index.html").split('id="collectionTypeFilter">')[1].split("</select>")[0];
  for(const t of types){
    assert.ok(species(t));
    assert.ok(picker.includes('value="'+t+'">'+api.battleTypeNames[t]+'</option>'));
  }
});
test("guide, search description and BornDex counts match the playable roster",()=>{
  const count=new Set(api.families.flatMap(f=>f.forms.map(form=>form.name))).size;
  const guide=read("beta.html");
  assert.ok(guide.includes(`<strong>${count}</strong><span>unique species</span>`));
  assert.ok(guide.includes(`<strong>${types.length}</strong><span>elemental types</span>`));
  const description=guide.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(description?.includes(`${count} Scanborn species across ${types.length} elemental types`));
  assert.ok(read("index.html").includes(`Discover all ${count} Scanborn across ${types.length} types`));
});
test("225 matchups have reciprocal strengths, resistances and neutral mirrors",()=>{
  for(const a of types){
    const row=types.map(b=>mult(a,b)).sort();
    assert.equal(row.join(),[.5,.5,...Array(11).fill(1),2,2].join());
    assert.equal(mult(a,a),1);
    for(const b of types)assert.equal(mult(a,b)*mult(b,a),1);
  }
  assert.equal(api.standardMoveDamage({},{}),1);
  assert.equal(api.standardMoveDamage({},{},true),1.3*1.25);
});
test("400 stages per ladder, 150 lead counters and 3 different rival types",()=>{
  let previous,counters=0;
  const leads=new Set();
  for(let i=1;i<=400;i++){
    const s=api.standardStage(i),r=api.rivalStage(i);
    assert.equal(s.type,types[(i-1)%types.length]);
    assert.equal(s.level,Math.ceil(i/4));
    assert.equal(r.level,s.level);
    assert.equal(new Set(r.types).size,3);
    r.types.forEach(species);
    if(previous&&mult(r.types[0],previous)===2)counters++;
    previous=r.types[0];leads.add(previous);
  }
  assert.equal(counters,150);
  assert.equal(leads.size,15);
});

test("offline adjustments taper independently of arena base powers",()=>{
  const {offlineMovePower, speciesMovePower}=vm.runInNewContext(
    section("const speciesMovePowers=","function standardMoveDamage(")+";({offlineMovePower,speciesMovePower})");
  for(const special of [false,true]){
    const offset=level=>{
      const m={name:"Gearmantis",familyId:"metal",level};
      assert.equal(speciesMovePower(m,special),special?55:95);
      return offlineMovePower(m,special)-speciesMovePower(m,special);
    };
    assert.deepEqual([1,4,10,25,50,100].map(offset),[30,20,0,0,-3,-9]);
  }
});

test("renamed permanent species retain the Phase 9H opening and mature move adjustments",()=>{
  const {offlineMovePower,speciesMovePower}=vm.runInNewContext(
    section("const speciesMovePowers=","function standardMoveDamage(")+";({offlineMovePower,speciesMovePower})");
  const cases=[
    ["Ferravex","metal",27,-9],["Coralith","reef",21,0],
    ["Pearlora","tide",-21,0],["Razorfinn","reef",12,0],
    ["Terravex","shadow",0,-18],["Briarhorn","nature",0,12]
  ];
  for(const [name,familyId,opening,mature] of cases)for(const special of [false,true]){
    const offset=level=>{
      const m={name,familyId,level};
      return offlineMovePower(m,special)-speciesMovePower(m,special);
    };
    assert.deepEqual([1,10,25,100].map(offset),[opening,0,0,mature],name);
  }
});

test("Insect and Warrior have the agreed counters and all retired pairs are neutral",()=>{
  for(const [type,beats,weak] of [
    ["insect",["leaf","psychic"],["frost","toxic"]],
    ["warrior",["metal","shadow"],["psychic","undead"]]
  ]){
    for(const t of beats)assert.equal(mult(type,t),2);
    for(const t of weak)assert.equal(mult(type,t),.5);
  }
  for(const [a,b] of [["frost","leaf"],["toxic","psychic"],["psychic","metal"],["undead","shadow"]])
    assert.equal(mult(a,b),1);
});

test("Story road battles resolve the same types, weather and all 225 matchups",()=>{
  const values=";JSON.stringify({battleTypeNames,battleTypeBeats,secondaryTypes,weatherRules})";
  const road=read("chart/rivals.js");
  const start=road.indexOf("const battleTypeNames =");
  const end=road.indexOf("function weatherFactor(",start);
  assert.ok(start>=0&&end>start);
  const data=s=>JSON.parse(vm.runInNewContext(s+values));
  assert.deepEqual(data(road.slice(start,end)),data(section("const battleTypeNames =","function setupTypeGuide")));
});
