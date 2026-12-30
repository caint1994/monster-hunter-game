import test from "node:test";
import assert from "node:assert/strict";
import {cloudTransport, snapshot} from "../cloud-save.mjs";

const userId = "11111111-1111-4111-8111-111111111111";
const giftId = "22222222-2222-4222-8222-222222222222";
const payload = snapshot({getItem: () => null});
const request = {email: "player@example.test", rewards: [{type: "bundle", id: "epic_legendary_trio"}], message: "Enjoy!", requestId: giftId};

function fixture(response, user = {id: userId, email_confirmed_at: "2026-12-10"}) {
  const calls = [];
  const client = {auth: {
    getSession: async () => ({data: {session: {access_token: "original-token"}}}),
    getUser: async token => {
      assert.equal(token, "original-token");
      return {data: {user}};
    }
  }};
  const transport = cloudTransport(client, token => {
    assert.equal(token, "original-token");
    return {rpc: async (name, args) => {
      calls.push({name, args});
      return typeof response === "function" ? response(name, args) : response;
    }};
  });
  return {transport, calls};
}

const operations = [
  t => t.giftAccess(userId), t => t.giftCatalog(userId), t => t.pendingGifts(userId),
  t => t.giftHistory(userId), t => t.sendGift(userId, request),
  t => t.markGiftSeen(userId, giftId), t => t.claimGift(userId, giftId, 7)
];

test("every gift operation rejects an unverified or different account before making an RPC", async () => {
  for (const user of [{id: userId}, {id: giftId, email_confirmed_at: "yes"}]) {
    const {transport, calls} = fixture({data: null}, user);
    for (const run of operations) await assert.rejects(run(transport), /Verified account/);
    assert.deepEqual(calls, []);
  }
});

test("sending binds the verified JWT and supplies the same idempotency request ID", async () => {
  const {transport, calls} = fixture({data: giftId});
  assert.equal(await transport.sendGift(userId, request), giftId);
  assert.equal(await transport.sendGift(userId, request), giftId);
  assert.deepEqual(calls, Array(2).fill({name: "scanborn_send_gift", args: {
    p_email: request.email, p_rewards: request.rewards, p_message: request.message, p_request_id: request.requestId
  }}));
});

test("claim transmits only gift identity and save revision, never a reward payload or recipient", async () => {
  const result = {gift_id: giftId, already_claimed: false, revision: 8, schema_version: 45, payload};
  const {transport, calls} = fixture({data: result});
  assert.deepEqual(await transport.claimGift(userId, giftId, 7), result);
  assert.deepEqual(calls, [{name: "scanborn_claim_gift", args: {p_gift_id: giftId, p_expected_revision: 7}}]);
});

test("claim retry can return the current higher revision after intervening gameplay", async () => {
  const result = {gift_id: giftId, already_claimed: true, revision: 19, schema_version: 45, payload};
  const {transport} = fixture({data: result});
  assert.equal((await transport.claimGift(userId, giftId, 7)).revision, 19);
});

test("unconfirmed and malformed claim responses cannot be installed as account saves", async () => {
  const valid = {gift_id: giftId, already_claimed: false, revision: 8, schema_version: 45, payload};
  for (const overrides of [
    {gift_id: userId}, {already_claimed: "false"}, {revision: 7}, {revision: 12},
    {revision: 2.5}, {schema_version: 99}, {payload: {format: "invalid"}}
  ]) {
    const {transport} = fixture({data: {...valid, ...overrides}});
    await assert.rejects(transport.claimGift(userId, giftId, 7));
  }
  const {transport, calls} = fixture({data: valid});
  for (const revision of [0, -1, NaN, 1.5, "7"]) await assert.rejects(transport.claimGift(userId, giftId, revision));
  assert.deepEqual(calls, []);
});

test("server errors retain their permission/conflict code for safe client handling", async () => {
  for (const code of ["42501", "40001", "22023"]) {
    const error = {code, message: "Server rejection"};
    const {transport} = fixture({error});
    for (const run of operations) await assert.rejects(run(transport), actual => actual === error);
  }
});

test("history pagination uses both cursor fields and never accepts a client recipient selector", async () => {
  const {transport, calls} = fixture({data: {gifts: [], has_more: false}});
  await transport.giftHistory(userId, {before: "2026-12-10T12:00:00Z", beforeId: giftId, limit: 25, recipient: "someone-else"});
  assert.deepEqual(calls, [{name: "scanborn_gift_history", args: {
    p_before: "2026-12-10T12:00:00Z", p_before_id: giftId, p_limit: 25
  }}]);
});

test("invalid read/send responses fail visibly instead of suggesting confirmed access or delivery", async () => {
  const {transport} = fixture({data: null});
  for (const run of [operations[0], operations[1], operations[2], operations[3], operations[4]]) {
    await assert.rejects(run(transport));
  }
});

test("token orders bind the verified account and cannot supply a price, credit or reward payload", async () => {
  for (const user of [{id:userId}, {id:giftId, email_confirmed_at:"yes"}]) {
    const {transport, calls} = fixture({data:null}, user);
    await assert.rejects(transport.seekerWallet(userId), /Verified account/);
    await assert.rejects(transport.spendTokens(userId, "stone", giftId, 1), /Verified account/);
    assert.deepEqual(calls, []);
  }
  const {transport, calls} = fixture({data:{balance:200,version:2,status:"spent",history:[
    {kind:"stone", amount:-1000, at:"2026-12-27T15:00:00Z"}
  ]}});
  for (const args of [["credit",giftId,1], ["stone","",1], ["stone",giftId,-1],
      ["energy",giftId,1.1], [{kind:"stone",price:1},giftId,1]]) {
    await assert.rejects(transport.spendTokens(userId,...args), /Invalid token request/);
  }
  const value = await transport.spendTokens(userId,"stone",giftId,1);
  assert.deepEqual(calls,[{name:"scanborn_spend_tokens",args:{
    p_expected_user:userId, p_item:"stone", p_request_id:giftId, p_expected_version:1
  }}]);
  assert.equal(value.balance,200);
  assert.equal(value.status,"spent");
});

test("unavailable wallets and invalid token receipts never become spendable balances or successes", async () => {
  const base = {balance:100,version:1,history:[]};
  const entry = {kind:"credit",amount:100,at:"2026-12-27T15:00:00Z"};
  for (const data of [null, {}, {...base,balance:-1}, {...base,version:1.5},
    {...base,balance:Number.MAX_SAFE_INTEGER+1}, {...base,history:Array(11).fill(entry)},
    ...[{amount:0},{kind:"ascension"},{kind:"energy",amount:-51},{kind:"energy",amount:0},{at:"invalid"}]
      .map(change=>({...base,history:[{...entry,...change}]}))]) {
    const {transport} = fixture({data});
    await assert.rejects(transport.seekerWallet(userId));
  }
  for (const status of ["forged","spent","replayed"]) {
    const {transport} = fixture({data:{...base,status}});
    await assert.rejects(transport.spendTokens(userId,"energy",giftId,1), /Unconfirmed token spend/);
  }
  const {transport} = fixture({data:base,error:Error("Wallet offline")});
  await assert.rejects(transport.seekerWallet(userId), /Wallet offline/);
});

test("scanner refills bind the reviewed ceiling and accept variable token debits",async()=>{
  const data={balance:0,version:2,status:"spent",shards:0,shardRewards:[],rewards:[],club:null,owned:[],equipped:{},
    serverTime:"2026-12-27T12:00:00Z",boostUntil:null,
    history:[{kind:"energy",amount:-1,at:"2026-12-27T12:00:00Z"}]};
  const {transport,calls}=fixture({data});
  const refill=price=>transport.shopAction(userId,"spend","energy",giftId,1,null,price);
  for(const price of [undefined,null,0,-1,1.5,"10",51])await assert.rejects(refill(price),/Invalid shop request/);
  assert.equal((await refill(1)).history[0].amount,-1);
  assert.deepEqual(calls,[{name:"scanborn_refill_scanner",args:{
    p_expected_user:userId,p_request_id:giftId,p_expected_version:1,p_max_price:1}}]);
});

test("shop verifies the active account and binds club contributions to the reviewed club", async () => {
  const data = {balance:250, version:2, history:[], shards:0, shardRewards:[], serverTime:"2026-12-27T12:00:00Z",
    boostUntil:null, equipped:{}, owned:[], club:{id:giftId,leader:false,owned:["banner_night"],banner:null},
    rewards:[{id:"weekly",title:"Weekly scans",description:"Scan 10",goal:10,progress:3,amount:25,claimed:false}]};
  const other = fixture({data}, {id:giftId,email_confirmed_at:"yes"});
  await assert.rejects(other.transport.shopWallet(userId), /Verified account/);
  await assert.rejects(other.transport.shopAction(userId,"claim","weekly",giftId,1), /Verified account/);
  assert.deepEqual(other.calls,[]);
  const {transport,calls} = fixture({data:{...data,status:"spent"}});
  assert.deepEqual(await transport.shopWallet(userId),data);
  for (const args of [["claim","credit",giftId,1],["equip","boost",giftId,1],["spend","banner_night",giftId,1],
    ["spend","boost",giftId,1,giftId],["claim","weekly","bad-id",1],["spend","__proto__",giftId,1]]) {
    await assert.rejects(transport.shopAction(userId,...args),/Invalid shop request/);
  }
  assert.equal((await transport.shopAction(userId,"spend","banner_night",giftId,1,giftId)).balance,250);
  assert.deepEqual(calls,[{name:"scanborn_ascension_wallet",args:{p_expected_user:userId}},
    {name:"scanborn_ascension_shop",args:{p_expected_user:userId,p_item:"banner_night",p_action:"spend",
      p_request_id:giftId,p_expected_version:1,p_club:giftId}}]);
  for (const [item,price,minutes] of [["boost30m",60,30],["boost",100,60],["boost3h",250,180],["boost24h",500,1440]]) {
    const boostExpiresAt = new Date(Date.parse(data.serverTime)+minutes*60000).toISOString();
    const fullHistory = [{kind:item,amount:-price,at:data.serverTime}];
    const api = fixture({data:{...data,boostExpiresAt,fullHistory,status:"spent"}}).transport;
    const receipt = await api.shopAction(userId,"spend",item,giftId,1);
    assert.equal(receipt.boostUntil,boostExpiresAt);
    assert.deepEqual(receipt.history,fullHistory);
    await assert.rejects(api.shopAction(userId,"equip",item,giftId,1),/Invalid shop request/);
    const bad = fixture({data:{...data,boostExpiresAt,fullHistory:[{...fullHistory[0],amount:-1}]}}).transport;
    await assert.rejects(bad.shopWallet(userId),/Invalid token receipt/);
  }
  for (const invalid of [{boostExpiresAt:"2026-12-28T12:00:01Z"},{equipped:{scanner:"scanner_aurora"}},{boostUntil:"2026-12-27T14:00:00Z"},
    {club:{...data.club,banner:"banner_dawn"}},{rewards:[{...data.rewards[0],amount:999}]}]) {
    await assert.rejects(fixture({data:{...data,...invalid}}).transport.shopWallet(userId),/Invalid shop data/);
  }
});

test("Upgrade Bundles bind choices, account and revision to a single verified exchange", async () => {
  const at="2026-12-29T01:00:00Z";
  const data={balance:75,version:2,history:[],fullHistory:[],bundleHistory:[{kind:"rare3",amount:-25,at}],
    shards:0,shardRewards:[],rewards:[],club:null,owned:[],equipped:{},serverTime:at,boostUntil:null,
    status:"spent",revision:8};
  const {transport,calls}=fixture({data});
  for(const [item,options,revision] of [
    ["credit",{},7],["rare3",{price:0},7],["rare3",{},null],["rare3",{},0],["shard25",{},7],
    ["relic5",{element:4},7],["relic5",{element:"0"},7],["stat3",{hp:3},7],
    ["stat3",{hp:2,attack:1,speed:1,defence:0,specialAttack:0,specialDefence:0},7]
  ])await assert.rejects(transport.shopBundle(userId,item,options,giftId,1,revision),/Invalid bundle/);
  await assert.rejects(transport.shopAction(userId,"spend","rare3",giftId,1),/Invalid shop request/);
  await assert.rejects(transport.shopBundle(giftId,"rare3",{},giftId,1,7),/Verified account/);
  assert.deepEqual(calls,[]);
  assert.deepEqual((await transport.shopBundle(userId,"rare3",{},giftId,1,7)).history,data.bundleHistory);
  assert.deepEqual(calls,[{name:"scanborn_upgrade_bundle",args:{p_expected_user:userId,p_item:"rare3",
    p_options:{},p_request_id:giftId,p_expected_version:1,p_expected_revision:7}}]);
  for(const change of [{revision:9},{version:1},{status:"credited"},{bundleHistory:null},
    {bundleHistory:[{kind:"rare3",amount:-1,at}]}]){
    const bad=fixture({data:{...data,...change}}).transport;
    await assert.rejects(bad.shopBundle(userId,"rare3",{},giftId,1,7));
  }
});

test("First Hunt sends only a request ID under the verified account", async () => {
  const draw = {starterId:"54563eef-855e-4f4e-bc77-a187fa078f9d",name:"Riptalon",familyId:"water",radiant:true};
  const {transport,calls} = fixture({data:draw});
  await assert.rejects(transport.firstHunt(giftId,giftId), /Verified account/);
  assert.deepEqual(calls, []);
  assert.deepEqual(await transport.firstHunt(userId,giftId), draw);
  assert.deepEqual(calls, [{name:"scanborn_first_hunt_v2",args:{p_request:giftId}}]);
});
