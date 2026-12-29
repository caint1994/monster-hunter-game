import test from "node:test";
import assert from "node:assert/strict";
import {snapshot,cloudTransport,connectCloud} from "./cloud-save.mjs";
import {prepareMigration} from "./cloud-migration.mjs";
import {offlineQueue} from "./cloud-queue.mjs";
import {prepareConflict} from "./cloud-conflict.mjs";
import {autosave, openAccountSave, sameSnapshotContent} from "./cloud-autosave.mjs";
import {accountStorage, seedAccount, readCloudBase, replaceAccountSave} from "./account-storage.mjs";
const userId="12345678-1234-1234-1234-123456789012";
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
test("browser accounts persist and refresh using the existing auth storage without authenticating guest clients", async () => {
 const options=[];
 const createClient=(_url,_key,config)=>{options.push(config);return {};};
 connectCloud(createClient);
 connectCloud(createClient,{anonymous:true});
 assert.deepEqual(options[0].auth,{
  storageKey:"mh-account-auth-v1",flowType:"pkce",persistSession:true,autoRefreshToken:true
 });
 assert.equal(options[1].auth,undefined);
 assert.equal(await options[1].accessToken(),null);
});

test("an account changed during a cloud read cannot initialize or replace the previous account save", async () => {
 const device=storage();
 device.setItem("monsterCollection", '[{"barcode":"GUEST"}]');
 const before=device.getItem("monsterCollection");
 let current=true,finishRead;
 const opening=openAccountSave({
  storage:accountStorage(device,userId),userId,
  transport:{read:()=>new Promise(resolve=>finishRead=resolve)},
  initialize:()=>assert.fail("A stale session initialized account storage"),
  isCurrent:()=>current
 });
 current=false;
 finishRead({payload:snapshot(storage()),revision:1});
 await opening;
 assert.equal(device.getItem("monsterCollection"),before);
 assert.equal(accountStorage(device,userId).getItem("initialized"),null);
});
const auth = user => ({
 getSession: async () => ({data: {session: {access_token: "verified-token"}}}),
 getUser: async token => {
  assert.equal(token, "verified-token");
  return {data: {user}};
 }
});
test("wrong account cannot invoke save RPC", async () => {
 const client = {auth: auth({id: "other", email_confirmed_at: "yes"})};
 await assert.rejects(cloudTransport(client, () => assert.fail("Request bound"))
  .write(userId, snapshot(storage()), 0), /Verified account/);
});
test("unverified account cannot read", async () => {
 const client = {auth: auth({id: userId})};
 await assert.rejects(cloudTransport(client, () => assert.fail("Request bound"))
  .read(userId), /Verified account/);
});
test("revision write uses the verified JWT even if the browser session changes", async () => {
 const client = {auth: auth({id: userId, email_confirmed_at: "yes"})};
 const transport = cloudTransport(client, token => {
  assert.equal(token, "verified-token");
  return {rpc: async (name, args) => {
   assert.equal(name, "write_player_save");
   assert.equal(args.p_expected_revision, 2);
   return {data: 3};
  }};
 });
 assert.equal(await transport.write(userId, snapshot(storage()), 2), 3);
});
test("community contributions use the verified account token and send only a barcode", async () => {
 const client = {auth: auth({id: userId, email_confirmed_at: "yes"})};
 const transport = cloudTransport(client, token => {
  assert.equal(token, "verified-token");
  return {rpc: async (name, args) => {
   assert.equal(name, "contribute_community_hunt");
   assert.deepEqual(args, {p_barcode: "5012340000133"});
   return {data: "counted"};
  }};
 });
 assert.equal(await transport.communityHunt(userId, "5012340000133"), "counted");
 await assert.rejects(transport.communityHunt("other", "5012340000133"), /Verified account/);
});
test("club requests keep identity in the bound token", async () => {
 const client = {auth: auth({id: userId, email_confirmed_at: "yes"})};
 const transport = cloudTransport(client, token => {
  assert.equal(token, "verified-token");
  return {rpc: async (name, args) => {
   assert.equal(name, "hunter_club");
   assert.deepEqual(args, {p_action: "join", p_value: "123456ABCDEF", p_name: "River"});
   return {data: {name: "River Scouts"}};
  }};
 });
 assert.deepEqual(await transport.hunterClub(userId, "join", "123456ABCDEF", "River"), {name: "River Scouts"});
 await assert.rejects(transport.hunterClub("other", "read"), /Verified account/);
});
test("boss moves send the selected action and attempt revision, with no client damage", async () => {
 const client = {auth: auth({id: userId, email_confirmed_at: "yes"})};
 const transport = cloudTransport(client, token => {
  assert.equal(token, "verified-token");
  return {rpc: async (name, args) => {
   assert.equal(name, "club_boss_hunt");
   assert.deepEqual(args, {
    p_action: "move", p_move: "guard", p_expected_turn: 2, p_expected_attempt: "attempt"
   });
   return {data: {bossHealth: 559}};
  }};
 });
 assert.deepEqual(await transport.clubBossHunt(userId, "move", "guard", {
  id: "attempt", turns: 2, damage: 999
 }), {bossHealth: 559});
});
test("boss badge history reads only under the verified account", async () => {
 const client = {auth: auth({id: userId, email_confirmed_at: "yes"})};
 const transport = cloudTransport(client, token => {
  assert.equal(token, "verified-token");
  return {rpc: async (...args) => {
   assert.deepEqual(args, ["get_club_boss_badge"]);
   return {data: 2};
  }};
 });
 assert.equal(await transport.readClubBossBadge(userId), 2);
 await assert.rejects(transport.readClubBossBadge("other"), /Verified account/);
});
test("daily barcode registration is scoped to a verified account and scan request", async () => {
 const client = {auth: auth({id: userId, email_confirmed_at: "yes"})};
 const transport = cloudTransport(client, token => {
  assert.equal(token, "verified-token");
  return {rpc: async (name, args) => {
   assert.equal(name, "register_daily_barcode_scan");
   assert.deepEqual(args, {p_barcode: "5012340000133", p_request_id: "scan-request"});
   return {data: false};
  }};
 });
 assert.equal(await transport.registerDailyScan(userId, "5012340000133", "scan-request"), false);
 await assert.rejects(transport.registerDailyScan("other", "5012340000133", "scan-request"), /Verified account/);
});
test("stopped upload cannot start a write after verifying a session", async () => {
 const client = {auth: auth({id: userId, email_confirmed_at: "yes"})};
 const transport = cloudTransport(client, () => ({rpc: () => assert.fail("Write started")}));
 const controller = new AbortController();
 const write = transport.write(userId, snapshot(storage()), 2, controller.signal);
 controller.abort();
 await assert.rejects(write, {name: "AbortError"});
});
test("migration never overwrites existing save", async () => {
 const transport = {read: async () => ({revision: 1}), write: () => assert.fail("Overwrite")};
 assert.equal((await prepareMigration(transport, storage(), userId)).status, "existing-cloud-save");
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

function accountFixture() {
 const raw = storage();
 const otherId = "12345678-1234-1234-1234-123456789013";
 const state = accountStorage(raw, userId);
 let row = null;
 const transport = {
  read: async id => {
   assert.equal(id, userId);
   return row;
  },
  write: async (id, payload, revision) => {
   assert.equal(id, userId);
   if (revision !== (row?.revision ?? 0)) throw Object.assign(Error("Save conflict"), {code: "40001"});
   row = {payload, revision: revision + 1};
   return row.revision;
  }
 };
 const open = device => openAccountSave({
  storage: accountStorage(device, userId), transport, userId,
  initialize: (payload, revision) => seedAccount(device, userId, payload, revision)
 });
 return {raw, state, otherId, transport, open, remote: () => row};
}

test("first account saves after reconnect and restores on a second device without copying guest progress", async () => {
 const {raw, state, otherId, transport, open, remote} = accountFixture();
 raw.setItem("monsterInventory", '{"crystal":99}');
 await open(raw);
 assert.equal(state.getItem("monsterInventory"), null);
 let online = false;
 const sync = autosave({storage: state, transport, userId, online: () => online});
 state.setItem("monsterInventory", '{"crystal":1}');
 await sync.flush();
 assert.equal(remote(), null);
 online = true;
 await sync.flush();
 assert.equal(remote().revision, 1);
 await sync.flush();
 assert.equal(remote().revision, 1);
 const otherDevice = storage();
 await open(otherDevice);
 assert.equal(accountStorage(otherDevice, userId).getItem("monsterInventory"), '{"crystal":1}');
 assert.equal(accountStorage(raw, otherId).getItem("monsterInventory"), null);
 assert.equal(raw.getItem("monsterInventory"), '{"crystal":99}');
});

test("next startup restores newer cloud progress when this device has no pending changes", async () => {
 const {raw, state, transport, open} = accountFixture();
 await open(raw);
 const sync = autosave({storage: state, transport, userId, online: () => true});
 state.setItem("monsterHunterEconomy", "15");
 await sync.flush();
 const changed = snapshot(state);
 changed.data.monsterHunterEconomy = "20";
 await transport.write(userId, changed, 1);
 await open(raw);
 assert.equal(state.getItem("monsterHunterEconomy"), "20");
 assert.equal(readCloudBase(state).revision, 2);
});

test("diverging device progress never overwrites automatically and choosing cloud keeps a backup", async () => {
 const {raw, state, transport, open, remote} = accountFixture();
 await open(raw);
 const messages = [];
 let reloaded = false;
 const sync = autosave({
  storage: state, transport, userId, online: () => true,
  status: (message, choices) => messages.push({message, choices}),
  reload: () => { reloaded = true; }
 });
 state.setItem("monsterHunterEconomy", "15");
 await sync.flush();
 const otherDevice = storage();
 await open(otherDevice);
 const otherState = accountStorage(otherDevice, userId);
 otherState.setItem("monsterHunterEconomy", "25");
 await autosave({storage: otherState, transport, userId, online: () => true}).flush();
 state.setItem("monsterHunterEconomy", "40");
 await sync.flush();
 assert.deepEqual(messages.at(-1).choices, {cloud: true, local: true});
 assert.equal(remote().payload.data.monsterHunterEconomy, "25");
 await sync.resolve("cloud");
 assert.equal(state.getItem("monsterHunterEconomy"), "25");
 assert.equal(JSON.parse(state.getItem("cloudConflictBackup")).data.monsterHunterEconomy, "40");
 assert.equal(reloaded, true);
});

test("a changed cloud revision requires a new confirmation before using device progress", async () => {
 const {raw, state, transport, open, remote} = accountFixture();
 await open(raw);
 const sync = autosave({storage: state, transport, userId, online: () => true});
 const cloud = snapshot(state);
 cloud.data.monsterHunterEconomy = "15";
 await transport.write(userId, cloud, 0);
 state.setItem("monsterHunterEconomy", "40");
 await sync.flush();
 const newer = snapshot(state);
 newer.data.monsterHunterEconomy = "25";
 await transport.write(userId, newer, 1);
 await sync.resolve("local");
 assert.equal(remote().revision, 2);
 await sync.resolve("local");
 assert.equal(remote().revision, 3);
 assert.equal(remote().payload.data.monsterHunterEconomy, "40");
 assert.equal(JSON.parse(state.getItem("cloudConflictBackup")).data.monsterHunterEconomy, "25");
});


test("pending wild encounter restores on a second device and cannot be erased by a stale device choice",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);
 const initial={claims:{},equipped:{},eggs:{},skins:{}};
 state.setItem("monsterDiscoveryExpansion",JSON.stringify(initial));
 const sync=autosave({storage:state,transport,userId,online:()=>true});
 await sync.flush();
 const second=storage();await open(second);
 const other=accountStorage(second,userId);
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({...initial,pendingWildBarcode:"9900000000004"}));
 await sync.flush();
 other.setItem("monsterHunterEconomy","15");
 let choices;
 const stale=autosave({storage:other,transport,userId,online:()=>true,status:(_,value)=>{choices=value;},reload:()=>{}});
 await stale.flush();
 assert.deepEqual(choices,{cloud:true,local:false});
 await stale.resolve("local");
 assert.equal(JSON.parse(remote().payload.data.monsterDiscoveryExpansion).pendingWildBarcode,"9900000000004");
 await stale.resolve("cloud");
 assert.equal(JSON.parse(other.getItem("monsterDiscoveryExpansion")).pendingWildBarcode,"9900000000004");
});

test("resolved wild encounter survives a conflicting stale pending snapshot",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);
 const pending={claims:{},equipped:{},eggs:{},skins:{},pendingWildBarcode:"9900000000004"};
 state.setItem("monsterDiscoveryExpansion",JSON.stringify(pending));
 const sync=autosave({storage:state,transport,userId,online:()=>true});
 await sync.flush();
 const second=storage();await open(second);
 const other=accountStorage(second,userId);
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({...pending,pendingWildBarcode:null,resolvedWildEncounters:["9900000000004"]}));
 await sync.flush();
 other.setItem("monsterHunterEconomy","20");
 let choices;
 const stale=autosave({storage:other,transport,userId,online:()=>true,status:(_,value)=>{choices=value;},reload:()=>{}});
 await stale.flush();
 assert.deepEqual(choices,{cloud:true,local:false});
 await stale.resolve("local");
 assert.deepEqual(JSON.parse(remote().payload.data.monsterDiscoveryExpansion).resolvedWildEncounters,["9900000000004"]);
 await stale.resolve("cloud");
 assert.equal(JSON.parse(other.getItem("monsterDiscoveryExpansion")).pendingWildBarcode,null);
});

test("conflicting distinct pending encounters retain both saves instead of discarding either",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);
 const initial={claims:{},equipped:{},eggs:{},skins:{}};
 state.setItem("monsterDiscoveryExpansion",JSON.stringify(initial));
 const sync=autosave({storage:state,transport,userId,online:()=>true});
 await sync.flush();
 const second=storage();await open(second);
 const other=accountStorage(second,userId);
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({...initial,pendingWildBarcode:"9900000000004"}));
 await sync.flush();
 other.setItem("monsterDiscoveryExpansion",JSON.stringify({...initial,pendingWildBarcode:"9900000000066"}));
 let choices;
 const stale=autosave({storage:other,transport,userId,online:()=>true,status:(_,value)=>{choices=value;},reload:()=>{}});
 await stale.flush();
 assert.deepEqual(choices,{cloud:false,local:false});
 await stale.resolve("cloud");await stale.resolve("local");
 assert.equal(JSON.parse(other.getItem("monsterDiscoveryExpansion")).pendingWildBarcode,"9900000000066");
 assert.equal(JSON.parse(remote().payload.data.monsterDiscoveryExpansion).pendingWildBarcode,"9900000000004");
});

test("scanner panel batch verifies once for three independent reads, with no persisted authorization", async () => {
 const calls=[],tokens=[];
 let sessions=0,users=0;
 const client={auth:{
  getSession:async()=>{sessions++;return {data:{session:{access_token:"scanner-token"}}};},
  getUser:async token=>{users++;assert.equal(token,"scanner-token");return {data:{user:{id:userId,email_confirmed_at:"yes"}}};}
 }};
 const transport=cloudTransport(client,token=>{
  tokens.push(token);
  return {rpc:async(name,args)=>{
   calls.push([name,args]);
   if(name==="get_scanner_energy")return {data:{energy:10,capacity:50}};
   if(name==="scanner_weekly_challenge")return {data:{scans:2,target:5,claimed:false}};
   if(name==="verified_battle_weekly_progress")return {data:{standard_wins:1,rival_wins:0}};
   throw Error("Unexpected RPC "+name);
  }};
 });
 const batch=transport.scannerPanelReads(userId,true);
 assert.deepEqual(await Promise.all([batch.energy,batch.weekly,batch.battle]),[
  {energy:10,capacity:50},{scans:2,target:5,claimed:false},{standard_wins:1,rival_wins:0}
 ]);
 assert.equal(sessions,1);assert.equal(users,1);assert.deepEqual(tokens,["scanner-token"]);
 assert.deepEqual(calls,[["get_scanner_energy",undefined],["scanner_weekly_challenge",{p_claim:false}],["verified_battle_weekly_progress",undefined]]);
 const next=transport.scannerPanelReads(userId);
 assert.equal(next.battle,null);
 await Promise.all([next.energy,next.weekly]);
 assert.equal(sessions,2);assert.equal(users,2);
 await transport.scannerWeeklyChallenge(userId,true);
 assert.equal(sessions,3);assert.equal(users,3);
 assert.deepEqual(calls.at(-1),["scanner_weekly_challenge",{p_claim:true}]);
});

test("scanner read batch rejects unverified accounts before any RPC and never shares authorization with a later claim", async () => {
 let user={id:"other",email_confirmed_at:"yes"},bindings=0;
 const client={auth:{getSession:async()=>({data:{session:{access_token:"scanner-token"}}}),getUser:async()=>({data:{user}})}};
 const transport=cloudTransport(client,()=>{bindings++;return {rpc:async()=>({data:{energy:9}})};});
 const denied=transport.scannerPanelReads(userId,true);
 for(const result of await Promise.allSettled([denied.energy,denied.weekly,denied.battle])){
  assert.equal(result.status,"rejected");assert.match(result.reason.message,/Verified account required/);
 }
 assert.equal(bindings,0);
 user={id:userId,email_confirmed_at:"yes"};
 const allowed=transport.scannerPanelReads(userId);
 await Promise.all([allowed.energy,allowed.weekly]);
 assert.equal(bindings,1);
 user={id:userId};
 await assert.rejects(transport.scannerWeeklyChallenge(userId,true),/Verified account required/);
 assert.equal(bindings,1);
});

test("slow or failed scanner panel does not block successful reads in its batch", async () => {
 let release;
 const slow=new Promise(resolve=>{release=resolve;});
 const client={auth:{getSession:async()=>({data:{session:{access_token:"scanner-token"}}}),getUser:async()=>({data:{user:{id:userId,email_confirmed_at:"yes"}}})}};
 const transport=cloudTransport(client,()=>({rpc:async name=>{
  if(name==="get_scanner_energy")return {data:{energy:10}};
  if(name==="verified_battle_weekly_progress")return {error:Error("Unavailable")};
  await slow;return {data:{scans:1}};
 }}));
 const batch=transport.scannerPanelReads(userId,true);
 const failed=assert.rejects(batch.battle,/Unavailable/);
 assert.equal((await batch.energy).energy,10);
 await failed;
 release();
 assert.deepEqual(await batch.weekly,{scans:1});
});

test("overlapping flush calls wait for the trailing revision-checked save of new progress",async()=>{
 const {raw,state,open,transport,remote}=accountFixture();await open(raw);
 let release,started,writeCount=0;
 const writing=new Promise(resolve=>{started=resolve;});
 const syncing=autosave({storage:state,userId,online:()=>true,transport:{
   read:transport.read,
   async write(id,payload,revision,signal){
     writeCount++;
     if(writeCount===1){started();await new Promise(resolve=>{release=resolve;});}
     return transport.write(id,payload,revision,signal);
   }
 }});
 state.setItem("monsterHunterEconomy","15");
 const first=syncing.flush();await writing;
 state.setItem("monsterHunterEconomy","40");
 const second=syncing.flush();const third=syncing.flush();
 assert.equal(first,second);assert.equal(second,third);
 release();await Promise.all([first,second,third]);
 assert.equal(writeCount,2);
 assert.equal(remote().revision,2);
 assert.equal(remote().payload.data.monsterHunterEconomy,"40");
 assert.equal(readCloudBase(state).payload.data.monsterHunterEconomy,"40");
});

test("queued sync detects a newer remote revision rather than overwriting it",async()=>{
 const {raw,state,open,transport,remote}=accountFixture();await open(raw);
 const initial=autosave({storage:state,transport,userId,online:()=>true});
 state.setItem("monsterHunterEconomy","10");await initial.flush();
 let release,started,choices,reads=0;
 const reading=new Promise(resolve=>{started=resolve;});
 const syncing=autosave({storage:state,userId,online:()=>true,status:(_,value)=>{choices=value;},transport:{
   async read(id){
     const fetched=await transport.read(id);reads++;
     if(reads===1){started();await new Promise(resolve=>{release=resolve;});}
     return fetched;
   },
   write:transport.write
 }});
 state.setItem("monsterHunterEconomy","35");
 const first=syncing.flush();await reading;
 const second=syncing.flush();
 const newer=snapshot(state);newer.data.monsterHunterEconomy="80";
 await transport.write(userId,newer,1);
 release();await Promise.all([first,second]);
 assert.equal(remote().revision,2);
 assert.equal(remote().payload.data.monsterHunterEconomy,"80");
 assert.equal(state.getItem("monsterHunterEconomy"),"35");
 assert.deepEqual(choices,{cloud:true,local:true});
});

test("offline and stopped queued saves make no additional network writes",async()=>{
 const {raw,state,open,transport,remote}=accountFixture();await open(raw);
 let online=true,release,started,writes=0,reads=0;
 const reading=new Promise(resolve=>{started=resolve;});
 const syncing=autosave({storage:state,userId,online:()=>online,transport:{
   async read(id){reads++;started();await new Promise(resolve=>{release=resolve;});return transport.read(id);},
   write(...args){writes++;return transport.write(...args);}
 }});
 state.setItem("monsterHunterEconomy","15");
 const first=syncing.flush();await reading;online=false;
 const second=syncing.flush();syncing.stop();release();await Promise.all([first,second]);
 assert.equal(writes,0);assert.equal(reads,1);assert.equal(remote(),null);
 online=true;await syncing.flush();assert.equal(reads,1);
 assert.equal(state.getItem("monsterHunterEconomy"),"15");
});

test("connection lost after read pauses without starting a write, then reconnect saves safely",async()=>{
 const {raw,state,open,transport,remote}=accountFixture();await open(raw);
 let online=true,interrupt=true,writes=0,latest;
 const syncing=autosave({storage:state,userId,online:()=>online,status:message=>{latest=message;},transport:{
   async read(id){const result=await transport.read(id);if(interrupt){interrupt=false;online=false;}return result;},
   write(...args){writes++;return transport.write(...args);}
 }});
 state.setItem("monsterHunterEconomy","25");
 await syncing.flush();
 assert.equal(writes,0);assert.equal(remote(),null);assert.match(latest,/Offline/);
 online=true;await syncing.flush();
 assert.equal(writes,1);assert.equal(remote().payload.data.monsterHunterEconomy,"25");assert.equal(latest,"Cloud saved");
});

test("scanner initializes an unchanged new account save before accepting a scan",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);
 const sync=autosave({storage:state,transport,userId,online:()=>true});
 const result=await sync.prepareForScan();
 assert.equal(result.status,"ready");
 assert.equal(remote().revision,1);
 assert.deepEqual(result.remote.payload,snapshot(state));
});

test("scanner safely refreshes a newer cloud save only when this device has no unsynced edits",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);let reloads=0;
 const sync=autosave({storage:state,transport,userId,online:()=>true,reload:()=>reloads++});
 state.setItem("monsterHunterEconomy","15");await sync.flush();
 const newer=snapshot(state);newer.data.monsterHunterEconomy="25";
 await transport.write(userId,newer,1);
 const result=await sync.prepareForScan();
 assert.equal(result.status,"refreshing");
 assert.equal(reloads,1);
 assert.equal(state.getItem("monsterHunterEconomy"),"25");
 assert.equal(JSON.parse(state.getItem("cloudConflictBackup")).data.monsterHunterEconomy,"15");
 assert.equal(remote().revision,2);
 assert.equal((await sync.prepareForScan()).status,"stopped");
});

test("scanner blocks a real save conflict without writing either save or reloading",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);let choices;
 const sync=autosave({storage:state,transport,userId,online:()=>true,reload:()=>assert.fail("Unsafe reload"),status:(_,value)=>{choices=value;}});
 state.setItem("monsterHunterEconomy","15");await sync.flush();
 const newer=snapshot(state);newer.data.monsterHunterEconomy="25";
 await transport.write(userId,newer,1);
 state.setItem("monsterHunterEconomy","40");
 assert.equal((await sync.prepareForScan()).status,"conflict");
 assert.deepEqual(choices,{cloud:true,local:true});
 assert.equal(state.getItem("monsterHunterEconomy"),"40");
 assert.equal(remote().payload.data.monsterHunterEconomy,"25");
 assert.equal(remote().revision,2);
});

test("same revision with different content never reports Cloud saved or overwrites a server snapshot",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);
 const sync=autosave({storage:state,transport,userId,online:()=>true});
 state.setItem("monsterHunterEconomy","15");await sync.flush();
 const inconsistent=snapshot(state);inconsistent.data.monsterHunterEconomy="99";
 let message;
 const check=autosave({storage:state,userId,online:()=>true,status:value=>{message=value;},transport:{
   read:async()=>({revision:remote().revision,payload:inconsistent}),
   write:async()=>assert.fail("Unexpected overwrite")
 }});
 assert.equal((await check.prepareForScan()).status,"conflict");
 assert.notEqual(message,"Cloud saved");
 assert.equal(state.getItem("monsterHunterEconomy"),"15");
});

test("scanner retries a transient save read and never proceeds offline or after stop",async()=>{
 const {raw,state,transport,open}=accountFixture();
 await open(raw);let reads=0,online=true;
 const sync=autosave({storage:state,userId,online:()=>online,transport:{
   read:async()=>{reads++;if(reads<=2)throw Error("temporary network interruption");return transport.read(userId);},
   write:transport.write
 }});
 assert.equal((await sync.prepareForScan()).status,"ready");
 assert.ok(reads>=3);
 online=false;assert.equal((await sync.prepareForScan()).status,"offline");
 sync.stop();assert.equal((await sync.prepareForScan()).status,"stopped");
});

test("scanner cannot auto-reload a newer cloud save that would remove a resolved encounter",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);
 const sync=autosave({storage:state,transport,userId,online:()=>true,reload:()=>assert.fail("Unsafe history loss")});
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({resolvedWildEncounters:["0299770000147"]}));
 await sync.flush();
 const stale=snapshot(state);stale.data.monsterDiscoveryExpansion=null;
 await transport.write(userId,stale,1);
 assert.equal((await sync.prepareForScan()).status,"conflict");
 assert.match(state.getItem("monsterDiscoveryExpansion"),/0299770000147/);
 assert.equal(remote().revision,2);
});

test("equivalent JSON formatting and object order do not create a save conflict or needless write",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();
 await open(raw);
 const sync=autosave({storage:state,transport,userId,online:()=>true});
 state.setItem("monsterInventory",'{"potion":2,"shield":1}');
 await sync.flush();
 const cloud=snapshot(state);cloud.data.monsterInventory='{ "shield": 1, "potion": 2 }';
 await transport.write(userId,cloud,1);
 const result=await sync.prepareForScan();
 assert.equal(result.status,"ready");
 assert.equal(remote().revision,2);
 assert.equal(state.getItem("monsterInventory"),'{"potion":2,"shield":1}');
 assert.equal(readCloudBase(state).payload.data.monsterInventory,cloud.data.monsterInventory);
});

test("an advanced cloud revision with the same baseline automatically uploads local progress once",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();await open(raw);
 const sync=autosave({storage:state,transport,userId,online:()=>true});
 state.setItem("monsterInventory",'{"potion":2,"shield":1}');await sync.flush();
 const cloud=snapshot(state);cloud.data.monsterInventory='{"shield":1,"potion":2}';
 await transport.write(userId,cloud,1);
 state.setItem("monsterHunterEconomy","25");
 assert.equal((await sync.prepareForScan()).status,"ready");
 assert.equal(remote().revision,3);
 assert.equal(remote().payload.data.monsterHunterEconomy,"25");
 assert.equal(remote().payload.data.monsterInventory,'{"potion":2,"shield":1}');
});

test("startup combines independent Seeker display changes with cloud gameplay and uploads from the true cloud baseline",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();await open(raw);
 const expansion={claims:{},equipped:{},eggs:{},skins:{},profile:{name:"Before",favourite:"M1"}};
 state.setItem("monsterDiscoveryExpansion",JSON.stringify(expansion));
 state.setItem("monsterHunterEconomy","10");
 await autosave({storage:state,transport,userId,online:()=>true}).flush();
 const cloud=snapshot(state);cloud.data.monsterHunterEconomy="40";
 await transport.write(userId,cloud,1);
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({...expansion,profile:{...expansion.profile,name:"After",avatarV4:{version:1,enabled:true,choices:{jacket:4}}}}));
 await open(raw);
 const restored=JSON.parse(state.getItem("monsterDiscoveryExpansion"));
 assert.equal(restored.profile.name,"After");
 assert.equal(restored.profile.favourite,"M1");
 assert.equal(restored.profile.avatarV4.choices.jacket,4);
 assert.equal(state.getItem("monsterHunterEconomy"),"40");
 assert.equal(readCloudBase(state).payload.data.monsterDiscoveryExpansion,cloud.data.monsterDiscoveryExpansion);
 assert.equal(JSON.parse(state.getItem("cloudConflictBackup")).data.monsterHunterEconomy,"10");
 assert.equal((await autosave({storage:state,transport,userId,online:()=>true}).prepareForScan()).status,"ready");
 assert.equal(remote().revision,3);
 assert.equal(JSON.parse(remote().payload.data.monsterDiscoveryExpansion).profile.name,"After");
});

test("automatic background reconciliation waits for an idle screen then backs up and reloads exactly once",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();await open(raw);
 let idle=false,reloads=0;
 const sync=autosave({storage:state,transport,userId,online:()=>true,canReload:()=>idle,reload:()=>reloads++});
 const expansion={claims:{},equipped:{},eggs:{},skins:{},profile:{name:"Before"}};
 state.setItem("monsterDiscoveryExpansion",JSON.stringify(expansion));await sync.flush();
 const cloud=snapshot(state);cloud.data.monsterHunterEconomy="70";
 await transport.write(userId,cloud,1);
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({...expansion,profile:{name:"After"}}));
 await sync.flush();
 assert.equal(reloads,0);
 assert.equal(state.getItem("monsterHunterEconomy"),null);
 assert.equal(remote().revision,2);
 idle=true;await sync.flush();await sync.flush();
 assert.equal(reloads,1);
 assert.equal(state.getItem("monsterHunterEconomy"),"70");
 assert.equal(JSON.parse(state.getItem("monsterDiscoveryExpansion")).profile.name,"After");
 assert.equal(remote().revision,2);
 assert.equal(readCloudBase(state).payload.data.monsterHunterEconomy,"70");
});

test("even disjoint gameplay keys are never blindly combined across competing saves",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();await open(raw);
 const sync=autosave({storage:state,transport,userId,online:()=>true,canReload:()=>true,reload:()=>assert.fail("Unsafe reload")});
 state.setItem("monsterHunterEconomy","100");state.setItem("monsterInventory",'{"potion":2}');await sync.flush();
 const cloud=snapshot(state);cloud.data.monsterInventory='{"potion":3}';
 await transport.write(userId,cloud,1);
 state.setItem("monsterHunterEconomy","70");
 assert.equal((await sync.prepareForScan()).status,"conflict");
 assert.equal(state.getItem("monsterHunterEconomy"),"70");
 assert.equal(remote().payload.data.monsterInventory,'{"potion":3}');
 assert.equal(remote().revision,2);
});

test("array order, type changes, absent keys and unknown profile fields cannot be treated as harmless formatting",async()=>{
 const {sameSnapshotContent,reconcileSaveContents}=await import("./cloud-autosave.mjs");
 const base=snapshot(storage());base.data.monsterCollection='[{"barcode":"A"},{"barcode":"B"}]';
 base.data.monsterHunterEconomy="20";
 const reversed=structuredClone(base);reversed.data.monsterCollection='[{"barcode":"B"},{"barcode":"A"}]';
 const other=structuredClone(base);other.data.monsterHunterEconomy='"20"';
 assert.equal(sameSnapshotContent(base,reversed),false);
 assert.equal(sameSnapshotContent(base,other),false);
 const absent=structuredClone(base);absent.data.monsterHunterMissions="null";
 assert.equal(sameSnapshotContent(base,absent),false);
 const withProfile=structuredClone(base);
 withProfile.data.monsterDiscoveryExpansion='{"claims":{},"equipped":{},"eggs":{},"skins":{},"profile":{"name":"A","favourite":"1","futureReward":0}}';
 const local=structuredClone(withProfile);local.data.monsterDiscoveryExpansion=local.data.monsterDiscoveryExpansion.replace('"futureReward":0','"futureReward":1');
 const cloud=structuredClone(withProfile);cloud.data.monsterHunterEconomy="30";
 assert.equal(reconcileSaveContents(withProfile,local,cloud),null);
});

test("an interrupted older wild encounter automatically adopts confirmed server rewards without losing progress",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();await open(raw);
 const origin="5901234123464",code="0299770000147",old="0299770000246";
 const expansion={claims:{},equipped:{},eggs:{},skins:{},scanOrigins:{[old]:"5901234123457"},resolvedWildEncounters:[old]};
 state.setItem("monsterDiscoveryExpansion",JSON.stringify(expansion));
 state.setItem("monsterCollection",JSON.stringify([{barcode:"A",xp:4},{barcode:"B",xp:10}]));
 state.setItem("monsterHunterEconomy","100");
 await autosave({storage:state,transport,userId,online:()=>true}).flush();
 const cloud=snapshot(state);
 cloud.data.monsterDiscoveryExpansion=JSON.stringify({...expansion,scanOrigins:{...expansion.scanOrigins,[code]:origin},resolvedWildEncounters:[old,code],pendingWildBarcode:null});
 cloud.data.monsterCollection=JSON.stringify([{barcode:"A",xp:16,masteryWins:1},{barcode:"B",xp:10}]);
 cloud.data.monsterHunterEconomy="120";
 await transport.write(userId,cloud,1);
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({...expansion,scanOrigins:{...expansion.scanOrigins,[code]:origin}}));
 state.setItem("monsterCollection",JSON.stringify([{barcode:"A",xp:4,masteryWins:0},{barcode:"B",xp:10,masteryWins:0}]));
 await open(raw);
 assert.equal(state.getItem("monsterHunterEconomy"),"120");
 assert.deepEqual(JSON.parse(state.getItem("monsterDiscoveryExpansion")),JSON.parse(cloud.data.monsterDiscoveryExpansion));
 assert.equal(JSON.parse(state.getItem("monsterCollection"))[0].xp,16);
 assert.equal(JSON.parse(state.getItem("cloudConflictBackup")).data.monsterHunterEconomy,"100");
 assert.equal((await autosave({storage:state,transport,userId,online:()=>true}).prepareForScan()).status,"ready");
 assert.equal(remote().revision,2);
});

test("wild-origin recovery does not erase competing progress or trust an unresolved or mismatched barcode",async()=>{
 const {reconcileSaveContents}=await import("./cloud-autosave.mjs");
 const code="0299770000147",old="0299770000246",origin="5901234123464";
 const expansion={claims:{},equipped:{},eggs:{},skins:{},scanOrigins:{[old]:"5901234123457"},resolvedWildEncounters:[old]};
 const base=snapshot(storage());base.data.monsterDiscoveryExpansion=JSON.stringify(expansion);base.data.monsterHunterEconomy="100";
 const local=structuredClone(base),cloud=structuredClone(base);
 local.data.monsterDiscoveryExpansion=JSON.stringify({...expansion,scanOrigins:{...expansion.scanOrigins,[code]:origin}});
 cloud.data.monsterDiscoveryExpansion=JSON.stringify({...expansion,scanOrigins:{...expansion.scanOrigins,[code]:origin},resolvedWildEncounters:[old,code]});
 cloud.data.monsterHunterEconomy="120";
 assert.deepEqual(reconcileSaveContents(base,local,cloud),cloud);
 const variants=[
  {...local.data,monsterHunterEconomy:"95"},
  {...local.data,monsterDiscoveryExpansion:JSON.stringify({...expansion,scanOrigins:{[code]:origin}})},
  {...local.data,monsterDiscoveryExpansion:JSON.stringify({...expansion,scanOrigins:{...expansion.scanOrigins,[code]:"5901234123457"}})},
 ];
 for(const data of variants)assert.equal(reconcileSaveContents(base,{...local,data},cloud),null);
 for(const remoteExpansion of [
  {...expansion,scanOrigins:{...expansion.scanOrigins,[code]:origin}},
  {...expansion,resolvedWildEncounters:[old,code]},
 ])assert.equal(reconcileSaveContents(base,local,{...cloud,data:{...cloud.data,monsterDiscoveryExpansion:JSON.stringify(remoteExpansion)}}),null);
});

test("conflict summaries distinguish training, records, inventory and story without sharing private identifiers",async()=>{
 const {raw,state,transport,open,remote}=accountFixture();await open(raw);
 let review,choices;
 const sync=autosave({storage:state,transport,userId,online:()=>true,
   status:(_,options,comparison)=>{choices=options;review=comparison;}});
 const code="5901234123457",partner={barcode:code,nickname:"PrivatePartner",statTraining:{attack:3},statPractice:{speed:2},
   trainingBests:{speed:{0:{score:5,ms:14400},2:{score:3}},defence:{1:{score:4}}}};
 state.setItem("monsterHunterEconomy","40");
 state.setItem("monsterCollection",JSON.stringify([partner,{...partner,donated:true}]));
 state.setItem("monsterInventory",'{"stat_attack":4,"stat_speed":1}');
 state.setItem("monsterDiscoveryExpansion",JSON.stringify({profile:{name:"PrivateSeeker"}}));
 state.setItem("scanbornLostChartV1",JSON.stringify({stage:4,roads:{active:0}}));
 state.setItem("scanbornStoryPartyV1",JSON.stringify({order:[code],hp:[[code,0]]}));
 const local=snapshot(state),cloud=structuredClone(local);
 cloud.data.monsterCollection=JSON.stringify([{...partner,statTraining:{attack:4},statPractice:{},
   trainingBests:{speed:{0:{score:5,ms:14401}}}}]);
 cloud.data.monsterInventory='{"stat_attack":3,"stat_speed":2}';
 cloud.data.monsterDiscoveryExpansion="{}";
 await transport.write(userId,cloud,0);
 await sync.flush();
 assert.deepEqual(choices,{cloud:true,local:true});
 const {device:a,cloud:b}=review;
 assert.equal(a.monsters,1);assert.equal(a.coins,b.coins);
 assert.deepEqual([a.points,a.credits,a.medals,a.gold],[3,2,2,1]);
 assert.deepEqual([b.points,b.credits,b.medals,b.gold],[4,0,1,1]);
 assert.deepEqual(a.best,{stat:"speed",tier:0,score:5,ms:14400});
 assert.equal(b.best.ms,14401);
 assert.equal(a.items,b.items);assert.deepEqual(a.stock,{key:"stat_attack",count:4});assert.equal(b.stock.count,3);
 assert.deepEqual([a.chapter,a.route,a.fainted],[2,1,1]);assert.equal(b.chapter,null);
 assert.doesNotMatch(JSON.stringify(review),/5901234123457|PrivateSeeker|PrivatePartner/);
 assert.deepEqual(snapshot(state),local);assert.deepEqual(remote().payload,cloud);assert.equal(remote().revision,1);
});

const chartSlot="scanbornLostChartV1",partySlot="scanbornStoryPartyV1",importedFlag="scanbornImportedFinaleV1";
const teamOrder=["5901234123457","5901234123464"];
const testParty=hp=>JSON.stringify({order:teamOrder,hp:[[teamOrder[0],hp],[teamOrder[1],0]]});
const storyIn=payload=>JSON.parse(payload.data.monsterDiscoveryExpansion).storySaveV1;

test("chart and HP alone sync on reconnect, survive a new device and stay separate from beta and guests",async()=>{
 const {state,transport,open,raw,remote}=accountFixture();
 raw.setItem(chartSlot,'{"stage":2}');
 await open(raw);
 const chart=JSON.stringify({stage:4,area:"coast",roads:{won:[0],active:-1}});
 state.setItem("monsterCollection",JSON.stringify(teamOrder.map(barcode=>({barcode}))));
 state.setItem("monsterDiscoveryExpansion",'{"claims":{},"profile":{"name":"Seeker"}}');
 state.setItem("scanbornLostChartBetaV1","beta");
 state.setItem(chartSlot,chart);
 state.setItem(partySlot,testParty(11));
 let online=true;
 const sync=autosave({storage:state,userId,transport,online:()=>online});
 await sync.flush();
 assert.equal(remote().revision,1);
 assert.equal(Object.keys(remote().payload.data).length,10);
 assert.equal(remote().payload.version,45);
 assert.doesNotMatch(JSON.stringify(remote().payload),/beta/);
 online=false;
 state.setItem(partySlot,testParty(9));
 await sync.flush();
 assert.equal(remote().revision,1);
 online=true;
 await sync.flush();
 assert.equal(remote().revision,2);
 assert.equal(storyIn(remote().payload).party.hp[0][1],9);
 state.setItem(chartSlot,'{"stage":4,"area":"reef"}');
 await sync.flush();
 assert.equal(remote().revision,3);
 const fresh=storage();
 await open(fresh);
 const target=accountStorage(fresh,userId);
 assert.equal(target.getItem(partySlot),testParty(9));
 assert.equal(target.getItem(chartSlot),state.getItem(chartSlot));
 assert.equal(target.getItem("monsterDiscoveryExpansion"),state.getItem("monsterDiscoveryExpansion"));
 assert.equal(target.getItem("scanbornLostChartBetaV1"),null);
 assert.equal(raw.getItem(chartSlot),'{"stage":2}');
 assert.equal(sameSnapshotContent(snapshot(target),remote().payload),true);
 await autosave({storage:target,userId,transport,online:()=>true}).flush();
 assert.equal(remote().revision,3);
});

test("a guest's completed story migrates without its ticket and needs a separate reward claim",async()=>{
 const {transport,remote,open}=accountFixture(),guest=storage(),fresh=storage();
 const complete=JSON.stringify({stage:4,finale:{won:true}});
 guest.setItem(chartSlot,complete);
 guest.setItem("scanbornKrakenorGuestTicketV1","private-ticket");
 const plan=await prepareMigration(transport,guest,userId);
 guest.setItem(partySlot,testParty(6));
 await assert.rejects(plan.confirm(true),/progress changed/);
 assert.equal(remote(),null);
 const next=await prepareMigration(transport,guest,userId);
 assert.equal((await next.confirm(true)).status,"copied");
 assert.doesNotMatch(JSON.stringify(remote().payload),/private-ticket|guest_ticket/);
 await open(fresh);
 const restored=accountStorage(fresh,userId);
 assert.equal(restored.getItem(chartSlot),complete);
 assert.equal(restored.getItem(importedFlag),"1");
 assert.equal(storyIn(snapshot(restored)).importedWin,true);
 assert.equal(guest.getItem(importedFlag),null);
 assert.equal(guest.getItem("scanbornKrakenorGuestTicketV1"),"private-ticket");
 const {unpackStory}=await import("./story-save.mjs");
 assert.equal(unpackStory(snapshot(guest).data,true)[importedFlag],"1");
 assert.equal(unpackStory(snapshot(guest).data)[importedFlag],null);
});

test("a failed squad write restores the original inventory, chart, team and cloud baseline",()=>{
 const original=storage(),incoming=storage();
 original.setItem(chartSlot,'{"stage":1}');
 original.setItem(partySlot,testParty(8));
 original.setItem("monsterInventory",'{"potion":2}');
 const state=seedAccount(storage(),userId,snapshot(original),2);
 incoming.setItem(chartSlot,'{"stage":3}');
 incoming.setItem(partySlot,testParty(1));
 incoming.setItem("monsterInventory",'{"potion":1}');
 const before=snapshot(state),base=readCloudBase(state);
 let fail=true;
 const limited={...state,setItem(k,v){
   if(k===partySlot&&fail){fail=false;throw Error("quota");}
   state.setItem(k,v);
 }};
 assert.throws(()=>replaceAccountSave(limited,snapshot(incoming),3,true),/quota/);
 assert.deepEqual(snapshot(state),before);
 assert.deepEqual(readCloudBase(state),base);
 assert.deepEqual(JSON.parse(state.getItem("cloudConflictBackup")),before);
 replaceAccountSave(state,snapshot(storage()),4);
 assert.equal(state.getItem(chartSlot),original.getItem(chartSlot));
 assert.equal(state.getItem(partySlot),original.getItem(partySlot));
 incoming.removeItem(partySlot);
 replaceAccountSave(state,snapshot(incoming),5);
 assert.equal(state.getItem(partySlot),null);
 assert.equal(state.getItem(chartSlot),incoming.getItem(chartSlot));
});

test("a malformed party or preview cannot replace a real story checkpoint",()=>{
 const state=storage(),incoming=storage();
 state.setItem(chartSlot,'{"stage":3}');
 const initial=snapshot(state);
 for(const storySaveV1 of [
   {chart:{stage:5},party:null},{chart:{stage:4,preview:true},party:null},
   {chart:{stage:4,guest_ticket:"private"},party:null},
   {chart:null,party:{order:teamOrder,hp:[[teamOrder[1],-1]]}},
   {chart:null,party:{order:teamOrder,hp:[[teamOrder[1],2],[teamOrder[1],0]]}},
   {chart:null,party:null}
 ]){
   const payload=snapshot(incoming);
   payload.data.monsterDiscoveryExpansion=JSON.stringify({storySaveV1});
   assert.throws(()=>replaceAccountSave(state,payload,1),/Story Mode/);
   assert.deepEqual(snapshot(state),initial);
 }
});

test("divergent Story Mode progress prompts again if the displayed save changes without a revision bump",async()=>{
 const {state,transport,open,raw,remote}=accountFixture();
 await open(raw);
 state.setItem(chartSlot,'{"stage":1}');
 let choices,reloads=0;
 const sync=autosave({storage:state,userId,transport,online:()=>true,status:(_,options)=>{choices=options;},reload:()=>reloads++});
 await sync.flush();
 state.setItem(chartSlot,'{"stage":2}');
 const alternative=storage();
 alternative.setItem(chartSlot,'{"stage":3}');
 await transport.write(userId,snapshot(alternative),1);
 await sync.flush();
 assert.deepEqual(choices,{cloud:true,local:true});
 const prior=snapshot(state);
 alternative.setItem(chartSlot,'{"stage":4}');
 remote().payload=snapshot(alternative);
 await sync.resolve("cloud");
 assert.equal(reloads,0);
 assert.deepEqual(snapshot(state),prior);
 assert.deepEqual(choices,{cloud:true,local:true});
 await sync.resolve("cloud");
 assert.equal(reloads,1);
 assert.equal(state.getItem(chartSlot),'{"stage":4}');
 assert.deepEqual(JSON.parse(state.getItem("cloudConflictBackup")),prior);
});

test("a shop receipt may reorder the chart without invalidating the parked Story Mode slot",()=>{
 const state=storage();
 const chart='{"roads":{"active":-1,"won":[]},"stage":2,"area":"city","lit":[]}';
 const party='{"order":["M"],"hp":[["M",7]]}';
 state.setItem(chartSlot,chart);
 state.setItem(partySlot,party);
 const payload=snapshot(state);
 const ex=JSON.parse(payload.data.monsterDiscoveryExpansion);
 ex.storySaveV1.chart={lit:[],area:"city",roads:{won:[],active:-1},stage:2};
 ex.storySaveV1.party={hp:[["M",7]],order:["M"]};
 ex.claims["ST-1"]={kind:"fragment",element:0};
 payload.data.monsterDiscoveryExpansion=JSON.stringify(ex);
 replaceAccountSave(state,payload,2,true);
 assert.equal(state.getItem(chartSlot),chart);
 assert.equal(state.getItem(partySlot),party);
 assert.equal(JSON.parse(state.getItem("monsterDiscoveryExpansion")).claims["ST-1"].kind,"fragment");
 assert.equal(sameSnapshotContent(snapshot(state),payload),true);
});

test("real quota pressure during a cloud restore rolls back the roster and story together",()=>{
 const data=new Map();
 let limit=Infinity;
 const used=()=>[...data.values()].reduce((n,s)=>n+s.length,0);
 const store={
   getItem:k=>data.get(k)??null,
   setItem(k,v){
     if(used()-(data.get(k)?.length??0)+v.length>limit)throw Error("quota "+k);
     data.set(k,v);
   },
   removeItem:k=>data.delete(k)
 };
 store.setItem("monsterCollection",JSON.stringify([{barcode:"A",name:"A".repeat(100)}]));
 store.setItem(chartSlot,'{"stage":3}');
 store.setItem("monsterDiscoveryExpansion",'{"claims":{},"equipped":{},"skins":{},"eggs":{}}');
 const original=snapshot(store);
 const incoming=storage();
 incoming.setItem("monsterCollection",'[{"barcode":"B"}]');
 incoming.setItem("monsterInventory",JSON.stringify({potion:5,kit:2,shield:2,crystal:7,xp_refined:6,xp_charged:2}));
 incoming.setItem(chartSlot,'{"stage":4}');
 // The backup fits. A smaller roster frees room for the inventory, but the
 // new cloud base cannot fit. Restore the roster only after freeing that space.
 limit=used()+JSON.stringify(original).length+20;
 assert.throws(()=>replaceAccountSave(store,snapshot(incoming),3,true),/quota cloudBase/);
 assert.deepEqual(snapshot(store),original);
 assert.equal(store.getItem("cloudBase"),null);
});

test("account entry repairs only the unreadable Story slot after consent and preserves its original bytes", async () => {
  const device=storage(), cloud=storage(), rawChart='{"stage":3}', rawParty='{"order":["a"],"hp":[["a",4]]}';
  cloud.setItem("scanbornLostChartV1",rawChart);
  cloud.setItem("scanbornStoryPartyV1",rawParty);
  const payload=snapshot(cloud);
  const local=seedAccount(device,userId,payload,4);
  const changedParty='{"order":["a"],"hp":[["a",2]]}';
  local.setItem("scanbornLostChartV1","{");
  local.setItem("scanbornStoryPartyV1",changedParty);
  local.setItem("monsterInventory",'{"potion":4}');
  const writes=[], originalSet=local.setItem;
  local.setItem=(k,v)=>{writes.push([k,v]);originalSet(k,v);};
  const open=confirmRecovery=>openAccountSave({storage:local,transport:{read:async()=>({payload,revision:4})},userId,confirmRecovery});
  await assert.rejects(open(()=>false),/cancelled/);
  assert.deepEqual(writes,[]);
  await open(message=>{assert.match(message,/Restore Story map from cloud save/);return true;});
  assert.match(writes[0][0],/^scanbornStoryRecoveryV1-/);
  assert.equal(JSON.parse(writes[0][1]).scanbornLostChartV1,"{");
  assert.equal(local.getItem("scanbornLostChartV1"),rawChart);
  assert.equal(local.getItem("scanbornStoryPartyV1"),changedParty);
  assert.equal(local.getItem("monsterInventory"),'{"potion":4}');
  assert.equal(device.getItem("scanbornLostChartV1"),null);
});

test("older clouds recover invalid squad data from the device, declining stale or failed writes",async()=>{
  const device=storage(),payload=snapshot(storage()),local=seedAccount(device,userId,payload,3);
  const chart='{"stage":1}',party='{"order":["a"],"hp":[["a",0]]}';
  local.setItem("scanbornLostChartV1",chart);
  local.setItem("scanbornStoryPartyV1",party);
  local.setItem("monsterHunterRecovery",JSON.stringify(snapshot(local)));
  const bad='{"order":[]}';
  local.setItem("scanbornStoryPartyV1",bad);
  const open=confirmRecovery=>openAccountSave({storage:local,transport:{read:async()=>({payload,revision:3})},userId,confirmRecovery});
  await assert.rejects(open(()=>{local.setItem("monsterInventory","{}");return true;}),/changed/);
  assert.equal(local.getItem("scanbornStoryPartyV1"),bad);
  const set=local.setItem;
  local.setItem=()=>{throw Error("quota");};
  await assert.rejects(open(()=>true),/quota/);
  assert.equal(local.getItem("scanbornStoryPartyV1"),bad);
  local.setItem=set;
  await open(message=>{assert.match(message,/team order and HP from device checkpoint/);return true;});
  assert.equal(local.getItem("scanbornStoryPartyV1"),party);
  assert.equal(local.getItem("scanbornLostChartV1"),chart);
});

test("a device without a usable copy requires explicit consent to reset damaged Story slots and rolls back partial repairs",async()=>{
  const local=seedAccount(storage(),userId,snapshot(storage()),0);
  local.setItem("scanbornLostChartV1","bad chart");
  local.setItem("scanbornStoryPartyV1","bad party");
  const open=()=>openAccountSave({storage:local,userId,transport:{read:async()=>null},confirmRecovery:message=>{
    assert.match(message,/Reset Story map/);assert.match(message,/Reset team order and HP/);return true;
  }});
  const remove=local.removeItem;
  local.removeItem=k=>{if(k==="scanbornStoryPartyV1")throw Error("unavailable");remove(k);};
  await assert.rejects(open(),/unavailable/);
  assert.equal(local.getItem("scanbornLostChartV1"),"bad chart");
  assert.equal(local.getItem("scanbornStoryPartyV1"),"bad party");
});

test("save choices distinguish HP, team order and checkpoints within one chapter without private labels",async()=>{
 const {raw,state,transport,open}=accountFixture();await open(raw);
 let review;
 const sync=autosave({storage:state,userId,transport,online:()=>true,status:(_,options,comparison)=>{review=comparison;}});
 const source=storage();
 for(const device of [state,source]){
   device.setItem("monsterCollection",JSON.stringify(teamOrder.map(barcode=>({barcode,name:"PrivateName",nickname:"PrivatePartner"}))));
   device.setItem(chartSlot,'{"stage":4,"area":"coast","roads":{"active":-1,"won":[0]}}');
   device.setItem(partySlot,JSON.stringify({order:teamOrder,hp:[[teamOrder[0],12],["bench",0]]}));
 }
 await sync.flush();
 let revision=1;
 const compare=async()=>{
   revision=await transport.write(userId,snapshot(source),revision);
   await sync.flush();
   assert.doesNotMatch(JSON.stringify(review),/59012341234|PrivateName|PrivatePartner|bench|PrivateArea/);
   return [review.device,review.cloud];
 };
 const party=(order,hp)=>JSON.stringify({order,hp:[[teamOrder[0],hp],["bench",0]]});
 state.setItem(partySlot,party(teamOrder,9));
 source.setItem(partySlot,party(teamOrder,4));
 const [a,b]=await compare();
 assert.deepEqual(a.team.map(m=>m.hp),[9,null]);assert.deepEqual(b.team.map(m=>m.hp),[4,null]);
 assert.equal(a.fainted,0);
 source.setItem(partySlot,party([...teamOrder].reverse(),9));
 const [c,d]=await compare();
 assert.notEqual(c.team[0].label,c.team[1].label);
 assert.deepEqual(c.team,[...d.team].reverse());
 source.setItem(partySlot,state.getItem(partySlot));
 source.setItem(chartSlot,'{"stage":4,"area":"cove","roads":{"active":-1,"won":[0]}}');
 const [e,f]=await compare();
 assert.match(e.checkpoint,/Tidal Coast/);assert.match(f.checkpoint,/Brinebell Cove/);
 state.setItem(chartSlot,'{"stage":4,"area":"PrivateArea","roads":{"active":0,"beaten":[0]}}');
 source.setItem(chartSlot,'{"stage":4,"area":"PrivateArea","roads":{"active":0,"beaten":[1]}}');
 const [g,h]=await compare();
 assert.notEqual(g.checkpoint,h.checkpoint);
 source.setItem(chartSlot,'{"stage":4,"area":"PrivateArea","roads":{"active":0,"beaten":[0]},"forged":true}');
 const [i,j]=await compare();
 assert.equal(i.otherStoryChanges,true);assert.equal(j.otherStoryChanges,true);
 source.setItem(chartSlot,state.getItem(chartSlot));
 source.setItem(partySlot,JSON.stringify({order:teamOrder,hp:[[teamOrder[0],9],["bench",7]]}));
 const [k,l]=await compare();
 assert.equal(k.reserveHP,0);assert.equal(l.reserveHP,7);assert.equal(l.fainted,0);
});
