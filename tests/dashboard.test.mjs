import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parse,csv,solo,levels,ranks,campaign,verify,sum} from "../balance/dashboard-data.mjs";
const read=file=>parse(readFileSync(new URL("../balance/"+file+".csv",import.meta.url),"utf8"));

test("dashboard requires a confirmed account and explicit developer access",async()=>{
  const check=(user,grant)=>verify({auth:{getUser:async()=>({data:{user}})}},{giftAccess:grant});
  const user={id:"a",email_confirmed_at:"confirmed"};
  assert.equal(await check(null,assert.fail),null);
  assert.equal(await check({id:"a"},assert.fail),null);
  assert.equal(await check(user,()=>false),null);
  assert.equal(await check(user,()=> "true"),null);
  assert.equal(await check(user,id=>id==="a"),"a");
  await assert.rejects(check(user,()=>{throw Error("offline")}),/offline/);
});

test("six levels reconcile across both sides of the matrix and all species",()=>{
  const roster=read("diagnostics/species");
  const [current,old]=["phase9d","baseline"].map(folder=>solo(levels.flatMap(l=>read(folder+"/level-"+l)),roster));
  const rows=ranks(current,old);
  assert.equal(rows.length,52);
  assert.equal(current.battles,1591200);
  assert.equal(current.matrix.flat().length,169);
  assert.equal(sum(current.matrix.flat(),"battles"),2*current.battles);
  assert.equal(sum(current.matrix.flat(),"wins"),sum(current.monsters,"wins"));
  assert.ok(rows.every(r=>r.rate>=45&&r.rate<=55));
  assert.equal(rows.find(r=>r.name==="Oaklord").rate.toFixed(2),"48.95");
  assert.equal(rows.find(r=>r.name==="Prismwing").prior.toFixed(2),"20.93");
});

test("campaign compares equivalent encounters regardless of file order",()=>{
  const rows=campaign(read("phase9f1/campaign"),read("phase9f/campaign").reverse());
  for(const [size,expected] of [[3,"99.5"],[1,"51.2"]]){
    const group=rows.filter(r=>r.mode==="standard"&&r.style==="tactical"&&r.size===size);
    assert.equal(group.length,400);
    assert.equal((100*sum(group,"wins")/sum(group,"trials")).toFixed(1),expected);
  }
});

test("reject incomplete reports and quote spreadsheet cells",()=>{
  assert.throws(()=>parse("a,b\n1"));
  assert.equal(csv([{name:'=x,"y"',change:-2}]),'"name","change"\r\n"\'=x,""y""","-2"');
});

test("9H retains overall viability and improves level coverage over 9D",()=>{
  const roster=read("diagnostics/species");
  const within=m=>m.wins>=.45*m.battles&&m.wins<=.55*m.battles;
  const coverage=folder=>{
    const sets=levels.map(l=>read(folder+"/level-"+l));
    assert.ok(solo(sets.flat(),roster).monsters.every(within));
    return sets.map(rows=>solo(rows,roster).monsters.filter(within).length);
  };
  const previous=coverage("phase9d"),now=coverage("phase9h");
  assert.ok(now.every((n,i)=>n>=previous[i]));
  assert.ok(now[0]>previous[0]);
  assert.equal(now[levels.indexOf(50)],52);
});

test("9H preserves easy Standard squad rewards across the ladder",()=>{
  const rows=campaign(read("phase9h/campaign"),read("phase9f1/campaign"));
  for(const style of ["beginner","tactical","competitive"]){
    const group=rows.filter(r=>r.mode==="standard"&&r.size===3&&r.style===style);
    assert.equal(group.length,400);
    assert.ok(sum(group,"wins")/sum(group,"trials")>=.95);
    assert.ok(Math.abs(sum(group,"change")/group.length)<1);
  }
});
