import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const source=readFileSync(fileURLToPath(new URL('../script.js',import.meta.url)),'utf8');
function portion(from,to){
 const start=source.indexOf(from),end=source.indexOf(to,start+from.length);
 assert.ok(start>=0 && end>start,'Missing expected code section: '+from);
 return source.slice(start,end);
}
const roster=portion('const families =','  const rarityXP');
const runtime=portion('function getFamily(monster)','  // V112: species base stats');
const update=portion('function updateMonsterForm(monster)','  const masteryRanks');
const ctx=vm.createContext({testMode:false});
vm.runInContext(roster+'\n'+runtime+'\n'+update+'\nglobalThis.api={families,mythicalFamilies,getStageName,updateMonsterForm};',ctx);
const api=ctx.api;
const plain=x=>JSON.parse(JSON.stringify(x));
test('72 standalone species: 67 ordinary, four Guardians and one Feather-only Mythical',()=>{
 assert.equal(api.families.length,40);
 assert.equal(api.families.filter(f=>!f.id.startsWith('myth')).reduce((n,f)=>n+f.forms.length,0),67);
 assert.deepEqual(plain(api.mythicalFamilies.map(f=>f.forms.map(x=>x.name))),[
   ['Lavathan'],['Krakenor'],['Oaklord'],['Thundoraptor']]);
 assert.equal(api.families.find(f=>f.id==="mythaureign").forms[0].name,"Aureign");
 assert.equal(new Set(api.families.flatMap(f=>f.forms.map(x=>x.name))).size,72);
});
test('existing ordinary species never evolve when leveling',()=>{
 for(const family of api.families.filter(f=>!f.id.startsWith('myth'))){
  for(const form of family.forms){
   const monster={familyId:family.id,name:form.name,barcode:'SAVE-'+form.name,attack:40,defence:33};
   for(const level of [1,9,10,24,25,50,100]){
    monster.level=level;api.updateMonsterForm(monster);
    assert.equal(monster.name,form.name,form.name+' at level '+level);
   }
  }
 }
});
test('mythical early names migrate to the final species without changing level or barcode',()=>{
 const cases=[['mythfire','Lavabud','Lavathan'],['mythfire','Lavarok','Lavathan'],
 ['mythwater','Kraklet','Krakenor'],['mythwater','Krakthul','Krakenor'],
 ['mythearth','Oakling','Oaklord'],['mythearth','Oakent','Oaklord'],
 ['mythelectric','Voltclaw','Thundoraptor'],['mythelectric','Sparkraptor','Thundoraptor']];
 for(const [familyId,oldName,expected] of cases){
  const m={familyId,name:oldName,barcode:'ORIGINAL-'+oldName,level:67,xp:71,attack:90,defence:52};
  api.updateMonsterForm(m);
  assert.equal(m.name,expected);
  assert.equal(m.level,67);assert.equal(m.xp,71);
  assert.equal(m.barcode,'ORIGINAL-'+oldName);
  assert.equal(m.attack,90);assert.equal(m.defence,52);
 }
});
test('new scans have deterministic species names independent of their level',()=>{
 const counts=new Set();
 for(let index=0;index<50;index++){
   const id='9900000'+String(index).padStart(6,'0');
   const m={familyId:'fire',barcode:id,level:1,attack:15,defence:17};
   api.updateMonsterForm(m);const name=m.name;counts.add(name);
   m.level=100;api.updateMonsterForm(m);assert.equal(m.name,name);
 }
 assert.ok(counts.size>=2,'New scans should offer different standalone species');
});
test('level progression no longer queues evolution or awards an evolution mission',()=>{
 const effects=[];
 const testCtx=vm.createContext({
   rememberBestiaryProgress:()=>effects.push('bestiary'),
   flushResearchCredit:()=>effects.push('research'),
   renderCollection:()=>effects.push('collection')
 });
 vm.runInContext(portion('function finishMonsterXP(before, monster, extra={})','  function addXP('),testCtx);
 testCtx.finishMonsterXP({name:'Emberfang',level:9},{name:'Emberfang',level:100});
 assert.deepEqual(effects,['bestiary','research','collection']);
});
test('collection has no evolution stage selector',()=>{
 const html=readFileSync(fileURLToPath(new URL('../index.html',import.meta.url)),'utf8');
 assert.doesNotMatch(html,/id="collectionStageFilter"/);
 assert.match(html,/script\.js\?v=\d+/);
});

