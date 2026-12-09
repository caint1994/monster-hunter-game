import test from "node:test";
import assert from "node:assert/strict";
import {snapshot,cloudTransport} from "./cloud-save.mjs";
import {prepareMigration} from "./cloud-migration.mjs";
import {offlineQueue} from "./cloud-queue.mjs";
import {prepareConflict} from "./cloud-conflict.mjs";
const userId="12345678-1234-1234-1234-123456789012";
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
test("wrong account cannot invoke save RPC",async()=>{
 const client={auth:{getUser:async()=>({data:{user:{id:"other",email_confirmed_at:"yes"}}})},rpc:()=>assert.fail("RPC called")};
 await assert.rejects(cloudTransport(client).write(userId,snapshot(storage()),0),/Verified account/);
});
test("unverified account cannot read",async()=>{
 const client={auth:{getUser:async()=>({data:{user:{id:userId}}})},from:()=>assert.fail("Read called")};
 await assert.rejects(cloudTransport(client).read(userId),/Verified account/);
});
test("migration never overwrites existing save",async()=>{
 const client={auth:{getUser:async()=>({data:{user:{id:userId,email_confirmed_at:"yes"}}})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{revision:1}})})})}),rpc:()=>assert.fail("RPC called")};
 assert.equal((await prepareMigration(client,storage(),userId)).status,"existing-cloud-save");
});
test("offline queue retains conflicting snapshot",async()=>{
 const s=storage(),q=offlineQueue({storage:s,userId,online:()=>true,transport:{read:async()=>({revision:2}),write:()=>assert.fail("Overwrite")}});
 q.enqueue(storage(),1);
 assert.equal((await q.flush()).status,"conflict");assert.equal(q.hasPending(),true);
});
test("conflict plan requires explicit confirmation",async()=>{
 const payload=snapshot(storage());
 const p=await prepareConflict({userId,pending:{userId,payload},transport:{read:async()=>({revision:2,payload})}});
 assert.equal(p.plan("local",false),null);assert.equal(p.plan("cloud",true).expectedRevision,2);
});
