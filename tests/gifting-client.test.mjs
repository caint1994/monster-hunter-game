import test from "node:test";
import assert from "node:assert/strict";
import {createGiftSessionFromConnection} from "../gifting-client.mjs";
import {snapshot, sameSnapshot} from "../cloud-save.mjs";
import {accountStorage, seedAccount, readCloudBase, saveCloudBase} from "../account-storage.mjs";

const userId = "11111111-1111-4111-8111-111111111111";
const otherId = "22222222-2222-4222-8222-222222222222";
const giftId = "33333333-3333-4333-8333-333333333333";
const copy = value => structuredClone(value);
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return {promise, resolve, reject};
};

function memoryStorage() {
  const values = new Map();
  let failKey = null;
  return {
    getItem: key => values.get(key) ?? null,
    setItem(key, value) {
      if (key === failKey) { failKey = null; throw Error("Storage quota exceeded"); }
      values.set(key, String(value));
    },
    removeItem: key => values.delete(key),
    failOnce: key => { failKey = key; },
    entries: () => [...values.entries()]
  };
}

function lockManager(available = true) {
  let held = false;
  const requests = [];
  return {
    requests,
    get held() { return held; },
    async request(name, options, callback) {
      requests.push({name, options});
      if (!available || held) return callback(null);
      held = true;
      try { return await callback({name}); } finally { held = false; }
    }
  };
}

function fixture({initialized = true, noRemote = false, access = true, locks = lockManager(), verified = true} = {}) {
  const raw = memoryStorage();
  raw.setItem("monsterCollection", '[{"barcode":"guest-only","familyId":"fire"}]');
  raw.setItem("monsterHunterEconomy", "900");
  const blank = memoryStorage();
  blank.setItem("monsterCollection", '[{"barcode":"original","familyId":"fire"}]');
  blank.setItem("monsterInventory", '{"potion":1}');
  blank.setItem("monsterHunterEconomy", "10");
  let row = noRemote ? null : {payload: snapshot(blank), revision: 1, schema_version: 45, updated_at: "2026-12-10T22:00:00Z"};
  if (initialized && row) seedAccount(raw, userId, row.payload, row.revision);
  const owned = accountStorage(raw, userId);
  let listener;
  let unsubscribed = false;
  let claimed = false;
  let applied = 0;
  const events = [];
  const ended = [];
  const hooks = {};
  const auth = {
    getUser: async () => ({data: {user: {id: userId, email_confirmed_at: verified ? "yes" : null}}}),
    onAuthStateChange(callback) {
      listener = callback;
      return {data: {subscription: {unsubscribe() { unsubscribed = true; }}}};
    }
  };
  const transport = {
    async giftAccess(id) { assert.equal(id, userId); events.push("access"); await hooks.access?.(); return access; },
    async giftCatalog(id) { assert.equal(id, userId); return {families: [], items: [], rarities: [], bundleId: "epic_pair_legendary"}; },
    async pendingGifts(id) { assert.equal(id, userId); await hooks.pending?.(); return claimed ? [] : [{id: giftId}]; },
    async giftHistory(id, options) { assert.equal(id, userId); return {gifts: [{id: giftId}], has_more: false, options}; },
    async sendGift(id, input) { assert.equal(id, userId); events.push("send"); await hooks.send?.(input); return giftId; },
    async read(id) { assert.equal(id, userId); events.push("read"); const found = copy(row); await hooks.read?.(); return found; },
    async write(id, payload, revision, signal) {
      assert.equal(id, userId); events.push("write");
      await hooks.write?.();
      signal?.throwIfAborted();
      if (!row || row.revision !== revision) throw Object.assign(Error("Save conflict"), {code: "40001"});
      row = {...row, payload: copy(payload), revision: revision + 1};
      return row.revision;
    },
    async claimGift(id, gift, revision) {
      assert.equal(id, userId); assert.equal(gift, giftId); events.push("claim");
      await hooks.beforeClaim?.();
      const already = claimed;
      if (!already) {
        if (revision !== row.revision) throw Object.assign(Error("Save conflict"), {code: "40001"});
        const payload = copy(row.payload);
        const collection = JSON.parse(payload.data.monsterCollection);
        collection.push({barcode: "gift-monster", familyId: "water", rarity: "Epic"});
        payload.data.monsterCollection = JSON.stringify(collection);
        payload.data.monsterInventory = JSON.stringify({...JSON.parse(payload.data.monsterInventory), potion: 3});
        row = {...row, payload, revision: row.revision + 1};
        claimed = true;
        applied++;
      }
      const result = {gift_id: gift, already_claimed: already, ...copy(row)};
      await hooks.afterClaim?.(result);
      return result;
    }
  };
  return {
    raw, owned, locks, events, ended, hooks, transport,
    open: () => createGiftSessionFromConnection({connection: {client: {auth}, transport}, storage: raw, locks, onEnded: reason => ended.push(reason)}),
    emit: (event, user = null) => listener(event, user ? {user} : null),
    get unsubscribed() { return unsubscribed; },
    get applied() { return applied; },
    get remote() { return copy(row); },
    set remote(value) { row = copy(value); }
  };
}

async function open(t, f) {
  const session = await f.open();
  t.after(() => session.stop());
  return session;
}

test("claim adds rewards to an existing cloud save and never touches guest or other-account keys", async t => {
  const f = fixture();
  const other = accountStorage(f.raw, otherId);
  other.setItem("monsterHunterEconomy", "555");
  const session = await open(t, f);
  assert.equal(f.locks.held, true);
  assert.deepEqual(f.locks.requests, [{name: "monster-hunter-account:" + userId, options: {ifAvailable: true}}]);
  const result = await session.claim(giftId);
  assert.equal(result.already_claimed, false);
  assert.equal(result.revision, 2);
  assert.equal(readCloudBase(f.owned).revision, 2);
  assert.equal(JSON.parse(f.owned.getItem("monsterCollection")).length, 2);
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "10");
  assert.equal(f.raw.getItem("monsterHunterEconomy"), "900");
  assert.equal(other.getItem("monsterHunterEconomy"), "555");
  assert.equal(JSON.parse(f.raw.getItem("monsterCollection"))[0].barcode, "guest-only");
  assert.equal(JSON.parse(f.owned.getItem("cloudConflictBackup")).data.monsterHunterEconomy, "10");
});

test("gift page cannot create the first cloud save or bypass guest migration", async t => {
  const f = fixture({initialized: false, noRemote: true});
  const original = f.raw.entries();
  const session = await open(t, f);
  await assert.rejects(session.claim(giftId), /Play with my account/);
  assert.deepEqual(f.raw.entries(), original);
  assert.equal(f.events.includes("write"), false);
  assert.equal(f.events.includes("claim"), false);
});

test("new device initializes only from an existing account cloud save", async t => {
  const f = fixture({initialized: false});
  const session = await open(t, f);
  await session.claim(giftId);
  assert.equal(f.owned.getItem("initialized"), "1");
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "10");
  assert.equal(f.raw.getItem("monsterHunterEconomy"), "900");
});

test("unfinished account initialization never overwrites existing local account progress", async t => {
  const f = fixture({initialized: false});
  f.owned.setItem("monsterHunterEconomy", "72");
  const session = await open(t, f);
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "72");
  assert.equal(f.events.includes("claim"), false);
});

test("dirty local progress uploads with revision protection before the atomic gift claim", async t => {
  const f = fixture();
  f.owned.setItem("monsterHunterEconomy", "70");
  const session = await open(t, f);
  const result = await session.claim(giftId);
  assert.deepEqual(f.events.filter(x => x !== "access"), ["read", "write", "claim"]);
  assert.equal(result.revision, 3);
  assert.equal(f.remote.payload.data.monsterHunterEconomy, "70");
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "70");
});

test("unchanged local baseline safely adopts newer cloud progress before claiming", async t => {
  const f = fixture();
  const remote = f.remote;
  remote.revision = 4;
  remote.payload.data.monsterHunterEconomy = "45";
  f.remote = remote;
  const session = await open(t, f);
  await session.claim(giftId);
  assert.equal(f.events.includes("write"), false);
  assert.equal(f.remote.revision, 5);
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "45");
});

test("diverged local and remote saves block the claim without changing either", async t => {
  const f = fixture();
  f.owned.setItem("monsterHunterEconomy", "70");
  const remote = f.remote;
  remote.revision = 2;
  remote.payload.data.monsterHunterEconomy = "45";
  f.remote = remote;
  const session = await open(t, f);
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(f.events.includes("claim"), false);
  assert.equal(f.events.includes("write"), false);
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "70");
  assert.deepEqual(f.remote, remote);
});

test("missing cloud baseline with different progress requires save conflict resolution", async t => {
  const f = fixture();
  f.owned.removeItem("cloudBase");
  f.owned.setItem("monsterHunterEconomy", "30");
  const session = await open(t, f);
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(f.events.includes("write"), false);
});

test("retrying a claimed gift returns the current save and does not grant it again", async t => {
  const f = fixture();
  const session = await open(t, f);
  await session.claim(giftId);
  const remote = f.remote;
  remote.payload.data.monsterHunterEconomy = "123";
  remote.revision++;
  f.remote = remote;
  const result = await session.claim(giftId);
  assert.equal(result.already_claimed, true);
  assert.equal(result.revision, 3);
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "123");
  assert.equal(f.applied, 1);
});

test("lost successful claim response can retry without duplicating or losing rewards", async t => {
  const f = fixture();
  const session = await open(t, f);
  f.hooks.afterClaim = () => { delete f.hooks.afterClaim; throw Error("Network disconnected"); };
  await assert.rejects(session.claim(giftId), /Network disconnected/);
  assert.equal(readCloudBase(f.owned).revision, 1);
  assert.equal(f.remote.revision, 2);
  const retried = await session.claim(giftId);
  assert.equal(retried.already_claimed, true);
  assert.equal(f.applied, 1);
  assert.equal(JSON.parse(f.owned.getItem("monsterCollection")).length, 2);
});

test("account switch during claim discards the response and releases the account lock", async t => {
  const f = fixture();
  const session = await open(t, f);
  const oldLocal = snapshot(f.owned);
  f.hooks.afterClaim = () => f.emit("SIGNED_IN", {id: otherId, email_confirmed_at: "yes"});
  await assert.rejects(session.claim(giftId), {code: "SESSION_ENDED"});
  assert.ok(sameSnapshot(snapshot(f.owned), oldLocal));
  assert.equal(f.unsubscribed, true);
  assert.equal(f.locks.held, false);
  assert.equal(f.ended.length, 1);
  await assert.rejects(session.pending(), {code: "SESSION_ENDED"});
});

test("sign out while a pending request waits invalidates its eventual response", async t => {
  const f = fixture();
  const session = await open(t, f);
  const gate = deferred();
  f.hooks.pending = () => gate.promise;
  const pending = session.pending();
  f.emit("SIGNED_OUT");
  gate.resolve();
  await assert.rejects(pending, {code: "SESSION_ENDED"});
  await assert.rejects(session.history(), {code: "SESSION_ENDED"});
  await assert.rejects(session.send({}), {code: "SESSION_ENDED"});
});

test("stopping the page is silent and blocks later calls", async t => {
  const f = fixture();
  const session = await open(t, f);
  session.stop();
  await assert.rejects(session.claim(giftId), {code: "SESSION_ENDED"});
  assert.equal(f.ended.length, 0);
  await Promise.resolve();
  assert.equal(f.locks.held, false);
});

test("double-click claims cannot overlap", async t => {
  const f = fixture();
  const session = await open(t, f);
  const gate = deferred();
  f.hooks.read = () => gate.promise;
  const first = session.claim(giftId);
  await assert.rejects(session.claim(giftId), /already in progress/);
  gate.resolve();
  await first;
  assert.equal(f.applied, 1);
});

test("concurrent local change during cloud read is preserved even without Web Locks", async t => {
  const f = fixture({locks: null});
  const session = await open(t, f);
  f.hooks.read = () => f.owned.setItem("monsterHunterEconomy", "88");
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "88");
  assert.equal(f.events.includes("claim"), false);
});

test("concurrent local change during upload is retained and the gift remains unclaimed", async t => {
  const f = fixture();
  const session = await open(t, f);
  f.owned.setItem("monsterHunterEconomy", "20");
  f.hooks.write = () => f.owned.setItem("monsterHunterEconomy", "30");
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "30");
  assert.equal(f.remote.payload.data.monsterHunterEconomy, "20");
  assert.equal(f.events.includes("claim"), false);
});

test("concurrent local change during claim is not overwritten by its server response", async t => {
  const f = fixture();
  const session = await open(t, f);
  f.hooks.afterClaim = () => f.owned.setItem("monsterHunterEconomy", "77");
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "77");
  assert.equal(f.remote.revision, 2);
  assert.equal(f.applied, 1);
});

test("changing cloud baseline while a response is pending blocks stale adoption", async t => {
  const f = fixture();
  const session = await open(t, f);
  f.hooks.afterClaim = () => saveCloudBase(f.owned, snapshot(f.owned), 9);
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(readCloudBase(f.owned).revision, 9);
  assert.equal(JSON.parse(f.owned.getItem("monsterCollection")).length, 1);
});

test("progress changed between save preparation and the claim request cannot be overwritten", async t => {
  const f = fixture();
  const session = await open(t, f);
  const set = f.raw.setItem;
  let changeScheduled = false;
  f.raw.setItem = (key, value) => {
    set(key, value);
    if (key === "mh-account:" + userId + ":cloudBase" && !changeScheduled) {
      changeScheduled = true;
      queueMicrotask(() => f.owned.setItem("monsterHunterEconomy", "44"));
    }
  };
  await assert.rejects(session.claim(giftId), {code: "40001"});
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "44");
  assert.equal(f.events.includes("claim"), false);
});

test("lost save-upload response retries the existing upload before claiming once", async t => {
  const f = fixture();
  const session = await open(t, f);
  f.owned.setItem("monsterHunterEconomy", "64");
  const write = f.transport.write;
  f.transport.write = async (...args) => {
    await write(...args);
    f.transport.write = write;
    throw Error("Upload response lost");
  };
  await assert.rejects(session.claim(giftId), /Upload response lost/);
  assert.equal(f.remote.revision, 2);
  assert.equal(f.events.includes("claim"), false);
  const result = await session.claim(giftId);
  assert.equal(result.revision, 3);
  assert.equal(f.applied, 1);
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "64");
});

test("device write failure after claim restores prior local progress and ends the unsafe session", async t => {
  const f = fixture();
  const session = await open(t, f);
  const prior = snapshot(f.owned);
  f.hooks.afterClaim = () => f.raw.failOnce("mh-account:" + userId + ":monsterInventory");
  await assert.rejects(session.claim(giftId), /gift is safe in the cloud/);
  assert.ok(sameSnapshot(snapshot(f.owned), prior));
  assert.equal(f.remote.revision, 2);
  assert.equal(f.applied, 1);
  assert.equal(f.ended.length, 1);
  assert.deepEqual(JSON.parse(f.owned.getItem("cloudConflictBackup")), prior);
  await assert.rejects(session.claim(giftId), {code: "SESSION_ENDED"});
});

test("malformed claim response is not written into player saves", async t => {
  const f = fixture();
  const session = await open(t, f);
  const before = snapshot(f.owned);
  f.hooks.afterClaim = result => { result.schema_version = 99; };
  await assert.rejects(session.claim(giftId), /cloud save could not be verified/);
  assert.ok(sameSnapshot(snapshot(f.owned), before));
});

test("claim response for a different gift is refused", async t => {
  const f = fixture();
  const session = await open(t, f);
  f.hooks.afterClaim = result => { result.gift_id = otherId; };
  await assert.rejects(session.claim(giftId), /gift result could not be verified/);
  assert.equal(JSON.parse(f.owned.getItem("monsterCollection")).length, 1);
});

test("busy game account prevents opening a second gifts session", async () => {
  const f = fixture({locks: lockManager(false)});
  await assert.rejects(f.open(), /already open in another tab/);
  assert.equal(f.events.length, 0);
  assert.equal(f.unsubscribed, true);
});

test("unverified users cannot initialize a gift session", async () => {
  const f = fixture({verified: false});
  await assert.rejects(f.open(), {code: "42501"});
  assert.equal(f.events.length, 0);
});

test("ordinary players may read their inbox and history but cannot send", async t => {
  const f = fixture({access: false});
  const session = await open(t, f);
  assert.equal((await session.pending()).length, 1);
  const history = await session.history({limit: 25});
  assert.equal(history.has_more, false);
  assert.deepEqual(history.options, {limit: 25});
  await assert.rejects(session.send({}), {code: "42501"});
  assert.equal(f.events.includes("send"), false);
});

test("send failures retain server error codes and repeated sends cannot overlap", async t => {
  const f = fixture();
  const session = await open(t, f);
  const gate = deferred();
  const request = {requestId: giftId, rewards: [], email: "recipient@example.invalid", message: "test"};
  f.hooks.send = async input => {
    assert.deepEqual(input, request);
    await gate.promise;
    throw Object.assign(Error("Invalid reward"), {code: "22023"});
  };
  const sent = session.send(request);
  await assert.rejects(session.send(request), /already being sent/);
  gate.resolve();
  await assert.rejects(sent, {code: "22023"});
});

test("logout during initialization releases locks and refuses the initialized result", async () => {
  const f = fixture();
  f.hooks.access = () => f.emit("SIGNED_OUT");
  await assert.rejects(f.open(), {code: "SESSION_ENDED"});
  assert.equal(f.unsubscribed, true);
  assert.equal(f.locks.held, false);
});

test("a reformatted Story Mode expansion can still adopt newer cloud progress before a gift", async t => {
  const f = fixture({initialized:false});
  const remote = f.remote;
  remote.payload.data.monsterDiscoveryExpansion = '{"eggs": {}, "skins": {}, "claims": {}, "equipped": {}, "storySaveV1": {"chart": {"stage": 2}, "party": null}}';
  seedAccount(f.raw, userId, remote.payload, remote.revision);
  remote.revision++;
  remote.payload.data.monsterHunterEconomy = "45";
  f.remote = remote;
  const session = await open(t, f);
  await session.claim(giftId);
  assert.equal(f.events.includes("write"), false);
  assert.equal(f.owned.getItem("monsterHunterEconomy"), "45");
  assert.equal(JSON.parse(f.owned.getItem("scanbornLostChartV1")).stage, 2);
});
