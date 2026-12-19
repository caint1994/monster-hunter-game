import {SAVE_KEYS, snapshot, sameSnapshot, validateSnapshot} from "./cloud-save.mjs?v=20261218-random-scans";
import {readCloudBase, replaceAccountSave, saveCloudBase} from "./account-storage.mjs?v=20261218-auto-reconcile1";

// Treat JSON formatting and object key ordering as irrelevant, but preserve
// array order, value types, missing fields and absent storage keys.
function equalValue(a,b) {
  if(Object.is(a,b))return true;
  if(a===null||b===null||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equalValue(a[k],b[k]));
}
const ABSENT=Symbol("absent storage key");
function parsedSnapshot(payload) {
  validateSnapshot(payload);
  return Object.fromEntries(SAVE_KEYS.map(k=>[k,payload.data[k]===null?ABSENT:JSON.parse(payload.data[k])]));
}
export function sameSnapshotContent(a,b) {
  if(!a||!b)return false;
  if(sameSnapshot(a,b))return true;
  return equalValue(parsedSnapshot(a),parsedSnapshot(b));
}

// Keep *all* gameplay data as one transaction group. Coins, inventory, XP,
// claims, collections, favourites, battle receipts and even unknown fields
// can be coupled. Only explicitly independent Seeker presentation fields may
// be merged across otherwise different branches. One narrow exception is a
// stale device's append-only wild origins already confirmed by cloud settlement.
const presentationKeys=["name","appearance","avatarV4","welcomeDismissed"];
function isRecord(value){return value!==null&&typeof value==="object"&&!Array.isArray(value);}
function splitSnapshot(payload){
  const gameplay=parsedSnapshot(payload),presentation=Object.create(null);
  // Monster loading normalizes an absent mastery counter to zero. This is a
  // comparison-only default, never a change to a saved monster's actual data.
  if(Array.isArray(gameplay.monsterCollection))for(const m of gameplay.monsterCollection){
    if(isRecord(m)&&!Object.hasOwn(m,"masteryWins"))m.masteryWins=0;
  }
  const expansion=gameplay.monsterDiscoveryExpansion;
  if(isRecord(expansion)&&isRecord(expansion.profile)){
    for(const key of presentationKeys)if(Object.hasOwn(expansion.profile,key)){
      presentation[key]=expansion.profile[key];delete expansion.profile[key];
    }
    if(!Object.keys(expansion.profile).length)delete expansion.profile;
  }
  return {gameplay,presentation};
}
// An older browser could write a generated reward's origin locally before
// autosave was stopped by the server encounter. Only discard that local delta
// for comparison if the settled cloud already contains *every* device mapping
// unchanged, each extra mapping is a resolved v3 wild reward, and the rest of
// the device gameplay exactly matches the shared baseline.
function deviceOnlyHasConfirmedWildOrigins(base,local,cloud){
  const b=base.monsterDiscoveryExpansion,l=local.monsterDiscoveryExpansion,c=cloud.monsterDiscoveryExpansion;
  if(![b,l,c].every(isRecord)||!Array.isArray(c.resolvedWildEncounters))return false;
  const prior=b.scanOrigins??{},device=l.scanOrigins,server=c.scanOrigins;
  if(![prior,device,server].every(isRecord))return false;
  if(!Object.keys(prior).every(k=>Object.hasOwn(device,k)&&equalValue(device[k],prior[k])))return false;
  if(!Object.keys(device).every(k=>Object.hasOwn(server,k)&&equalValue(device[k],server[k])))return false;
  const additions=Object.keys(device).filter(k=>!Object.hasOwn(prior,k));
  if(!additions.length||!additions.every(k=>/^029977[0-9]{7}$/.test(k)&&typeof device[k]==="string"&&/^[0-9]{13}$/.test(device[k])&&c.resolvedWildEncounters.includes(k)))return false;
  const reverted={...l};
  if(Object.hasOwn(b,"scanOrigins"))reverted.scanOrigins=b.scanOrigins;
  else delete reverted.scanOrigins;
  return equalValue({...local,monsterDiscoveryExpansion:reverted},base);
}
export function reconcileSaveContents(base,local,cloud){
  if(!base||!local||!cloud)return null;
  if(sameSnapshotContent(local,cloud)||sameSnapshotContent(cloud,base))return local;
  if(sameSnapshotContent(local,base))return cloud;
  const b=splitSnapshot(base),l=splitSnapshot(local),c=splitSnapshot(cloud);
  let source;
  if(equalValue(l.gameplay,c.gameplay)||equalValue(c.gameplay,b.gameplay))source=local;
  else if(equalValue(l.gameplay,b.gameplay)||deviceOnlyHasConfirmedWildOrigins(b.gameplay,l.gameplay,c.gameplay))source=cloud;
  else return null;
  const selected=Object.create(null);
  for(const key of presentationKeys){
    const [before,device,remote]=[b,l,c].map(v=>Object.hasOwn(v.presentation,key)?v.presentation[key]:ABSENT);
    let value;
    if(equalValue(device,remote)||equalValue(remote,before))value=device;
    else if(equalValue(device,before))value=remote;
    else return null; // the same setting was changed differently
    if(value!==ABSENT)selected[key]=value;
  }
  const chosen=splitSnapshot(source);
  if(equalValue(chosen.presentation,selected))return source;
  const expansion=chosen.gameplay.monsterDiscoveryExpansion;
  if(!isRecord(expansion)||Object.hasOwn(expansion,"profile")&&!isRecord(expansion.profile))return null;
  const profile={...expansion.profile,...selected};
  if(Object.keys(profile).length)expansion.profile=profile;
  else delete expansion.profile;
  return validateSnapshot({...source,data:{...source.data,monsterDiscoveryExpansion:JSON.stringify(expansion)}});
}

// Do not let an older snapshot erase known encounter obligations or receipts.
function encounterHistory(payload) {
  const raw=payload?.data?.monsterDiscoveryExpansion;
  const expansion=raw?JSON.parse(raw):{};
  const resolved=new Set(Array.isArray(expansion?.resolvedWildEncounters)?expansion.resolvedWildEncounters:[]);
  const pending=expansion?.pendingWildBarcode||null;
  return {resolved,pending};
}
export function preservesEncounterHistory(candidate,known) {
  const next=encounterHistory(candidate), prior=encounterHistory(known);
  for(const barcode of prior.resolved)if(!next.resolved.has(barcode))return false;
  if(next.pending&&next.resolved.has(next.pending))return false;
  return !prior.pending||next.pending===prior.pending||next.resolved.has(prior.pending);
}

export async function openAccountSave({storage, transport, userId, initialize, isCurrent = () => true}) {
  const remote = await transport.read(userId);
  if (!isCurrent()) return;
  if (storage.getItem("initialized") !== "1") {
    initialize(remote?.payload ?? snapshot(storage), remote?.revision ?? 0);
    return;
  }
  const local = snapshot(storage);
  const base = readCloudBase(storage);
  if (!remote) return;
  if (sameSnapshotContent(local, remote.payload)) {
    saveCloudBase(storage, remote.payload, remote.revision);
  } else if (remote.revision > base.revision && base.payload) {
    const merged=reconcileSaveContents(base.payload,local,remote.payload);
    if(merged&&[local,remote.payload,base.payload].every(known=>preservesEncounterHistory(merged,known))){
      if(sameSnapshotContent(merged,local))saveCloudBase(storage,remote.payload,remote.revision);
      else replaceAccountSave(storage,merged,remote.revision,true,remote.payload);
    }
  } else if (!base.payload && base.revision === remote.revision) {
    // Older installs saved only a revision. Recover its baseline before retrying writes.
    saveCloudBase(storage, remote.payload, remote.revision);
  }
}

export function autosave({
  storage, transport, userId, online = () => navigator.onLine,
  status = () => {}, reload = () => location.reload(), canReload = () => false, now = () => Date.now()
}) {
  let active = null;
  let flushRequested = false;
  let stopped = false;
  let pending = null;
  let refreshed = false;
  let lastSyncAt = -Infinity, backgroundFailures = 0, backgroundRetryAt = 0;
  const controller = new AbortController();

  function report(message, choices = null, comparison = null) {
    if (!stopped) status(message, choices, comparison);
  }

  async function run(operation) {
    if (stopped) return;
    if (!online()) {
      report("Offline • cloud sync paused");
      return;
    }
    try {
      await operation();
      if (!stopped && online()) {
        lastSyncAt = now();
        backgroundFailures = 0;
        backgroundRetryAt = 0;
      }
    } catch (error) {
      // Only automatic background reads back off. Explicit checkpoints, scan
      // preflights, reconnects and user-initiated recovery remain immediate.
      backgroundFailures = Math.min(backgroundFailures + 1, 3);
      backgroundRetryAt = now() + Math.min(60000, 15000 * 2 ** (backgroundFailures - 1));
      const message = error?.code === "40001" ? "Cloud save changed • checking again soon" : "Cloud sync unavailable • retry when connected";
      report(message);
    }
  }

  // One active operation at a time. Calls arriving during an upload wait for
  // a trailing fresh read, instead of dropping newer progress or rushing a write.
  function start(operation) {
    active = Promise.resolve().then(async () => {
      try {
        await run(operation);
        while (flushRequested && !stopped) {
          flushRequested = false;
          await run(syncOnce);
        }
      } finally { active = null; }
    });
    return active;
  }

  async function upload(local, revision) {
    if(stopped||!online()){report("Offline • cloud sync paused");return;}
    report("Saving to cloud…");
    const savedRevision = await transport.write(userId, local, revision, controller.signal);
    if (stopped) return;
    saveCloudBase(storage, local, savedRevision);
    const unchanged = sameSnapshotContent(snapshot(storage), local);
    report(unchanged ? "Cloud saved" : "New progress waiting to sync");
    if(!unchanged) flushRequested = true;
  }

  function describe(payload){
    if(!payload)return null;
    const monsters=JSON.parse(payload.data.monsterCollection||"[]");
    const balance=JSON.parse(payload.data.monsterHunterEconomy||"0");
    const missions=JSON.parse(payload.data.monsterHunterMissions||"{}");
    return {monsters:monsters.filter(m=>m&&m.donated!==true).length,
      coins:Number.isSafeInteger(balance)&&balance>=0?balance:null,
      wins:Number.isSafeInteger(missions?.lifetimeWins)&&missions.lifetimeWins>=0?missions.lifetimeWins:null};
  }

  function showChoices(local, remote, conflict) {
    pending = {local, remote};
    const base=readCloudBase(storage).payload;
    const cloud=!!remote&&preservesEncounterHistory(remote.payload,local)&&preservesEncounterHistory(remote.payload,base);
    const device=conflict&&preservesEncounterHistory(local,remote?.payload)&&preservesEncounterHistory(local,base);
    report(!cloud&&!device?"Encounter history conflict • retain both saves and contact support":
      conflict?"Save conflict • choose which progress to keep":"Newer cloud progress available",
      {cloud,local:device},{device:describe(local),cloud:describe(remote?.payload),cloudUpdatedAt:remote?.updated_at||null});
  }

  function reconciliation(local,remote,base){
    if(!remote||!base.payload||remote.revision<=base.revision)return null;
    const merged=reconcileSaveContents(base.payload,local,remote.payload);
    return merged&&[local,remote.payload,base.payload].every(known=>preservesEncounterHistory(merged,known))?merged:null;
  }

  function applyRefresh(merged,remote){
    // Keep the actual remote snapshot as the baseline until the reconciled
    // device snapshot is uploaded by the next boot. Never claim it was saved
    // before a revision-checked write, and retain this device's prior save.
    replaceAccountSave(storage,merged,remote.revision,true,remote.payload);
    pending=null;refreshed=true;stopped=true;flushRequested=false;controller.abort();
    reload();
  }

  async function syncOnce() {
    const remote = await transport.read(userId);
    if (stopped || !online()) {report("Offline • cloud sync paused");return;}
    const local = snapshot(storage);
    const base = readCloudBase(storage);
    const revision = remote?.revision ?? 0;
    pending = null;
    if (remote && sameSnapshotContent(local, remote.payload)) {
      if(base.revision!==revision||!sameSnapshot(remote.payload,base.payload))saveCloudBase(storage, remote.payload, revision);
      report("Cloud saved");
    } else if (!remote && base.revision === 0) {
      if(preservesEncounterHistory(local,base.payload)) await upload(local,0);
      else showChoices(local,remote,true);
    } else if (remote && base.revision === revision && sameSnapshotContent(remote.payload,base.payload)) {
      if(preservesEncounterHistory(local,remote.payload)&&preservesEncounterHistory(local,base.payload)) await upload(local,revision);
      else showChoices(local,remote,true);
    } else {
      // Only a strictly newer revision with a known baseline can be reconciled
      // automatically. Unexpected same-revision changes remain protected.
      const merged=reconciliation(local,remote,base);
      if(merged){
        if(sameSnapshotContent(merged,local))await upload(local,revision);
        else if(canReload())applyRefresh(merged,remote);
        else report("Newer progress ready • syncing automatically at a safe moment");
      }else showChoices(local,remote,!remote||!sameSnapshotContent(local,base.payload));
    }
  }

  function flush() {
    if (stopped) return Promise.resolve();
    if (active) {
      flushRequested = true;
      return active;
    }
    return start(syncOnce);
  }

  // A clean visible account needs a periodic remote revision check, not a
  // full snapshot read every 30 seconds. A dirty save always takes the normal
  // revision-checked path; no write, scan, conflict or explicit save is skipped.
  function backgroundFlush() {
    if (stopped) return Promise.resolve();
    if (active) return active;
    if (!online()) return flush();
    if (now() < backgroundRetryAt) return Promise.resolve();
    try {
      const base = readCloudBase(storage);
      const clean = !!base.payload && SAVE_KEYS.every(key => storage.getItem(key) === base.payload.data[key]);
      if (clean && !pending && now() - lastSyncAt < 90000) return Promise.resolve();
    } catch { /* Fail safely: the normal sync may diagnose an unreadable baseline. */ }
    return flush();
  }

  // The scanner must see the authoritative snapshot, not merely a status label.
  // Retry a transient/read-after-write race once. Never register a scan while
  // offline, while another write is running, or with genuinely divergent saves.
  async function prepareForScan() {
    if(stopped)return {status:"stopped"};
    for (let attempt=0;attempt<2;attempt++) {
      if(stopped)return {status:refreshed?"refreshing":"stopped"};
      if(!online())return {status:"offline"};
      await flush();
      if(stopped)return {status:refreshed?"refreshing":"stopped"};
      try {
        const remote=await transport.read(userId);
        if(stopped)return {status:refreshed?"refreshing":"stopped"};
        if(!online())return {status:"offline"};
        if(active)continue;
        const local=snapshot(storage),base=readCloudBase(storage);
        if(remote&&sameSnapshotContent(local,remote.payload)){
          if(base.revision!==remote.revision||!sameSnapshot(remote.payload,base.payload))saveCloudBase(storage,remote.payload,remote.revision);
          pending=null;report("Cloud saved");
          return {status:"ready",remote};
        }
        // Exactly the same safe fast-forward rule used on account startup.
        // Preserve a device backup and reload the in-memory game before scanning.
        const merged=reconciliation(local,remote,base);
        if(merged&&!sameSnapshotContent(merged,local)){
          applyRefresh(merged,remote);
          return {status:"refreshing"};
        }
        if(pending){
          showChoices(local,remote,!remote||!sameSnapshotContent(local,base.payload));
          return {status:"conflict"};
        }
      }catch(error){
        if(stopped)return {status:refreshed?"refreshing":"stopped"};
        if(!online())return {status:"offline"};
      }
    }
    return {status:"unavailable"};
  }

  return {
    stop() {
      stopped = true;
      flushRequested = false;
      controller.abort();
    },
    flush,
    backgroundFlush,
    prepareForScan,
    resolve(choice) {
      // Never queue a destructive choice behind a read that could invalidate it.
      if (!pending || active || stopped) return Promise.resolve();
      const shown = pending;
      return start(async () => {
        const remote = await transport.read(userId);
        if (stopped || !online()) {report("Offline • cloud sync paused");return;}
        const local = snapshot(storage);
        const revision = remote?.revision ?? 0;
        if (revision !== (shown.remote?.revision ?? 0) || !sameSnapshot(local, shown.local)) {
          showChoices(local, remote, !remote || !sameSnapshot(local, readCloudBase(storage).payload));
          return;
        }
        const base=readCloudBase(storage).payload;
        if (choice === "cloud" && remote && preservesEncounterHistory(remote.payload,local)&&preservesEncounterHistory(remote.payload,base)) {
          replaceAccountSave(storage, remote.payload, revision, true);
          pending = null;
          stopped = true;
          flushRequested = false;
          controller.abort();
          reload();
        } else if (choice === "local" && preservesEncounterHistory(local,remote?.payload)&&preservesEncounterHistory(local,base)) {
          if (remote) storage.setItem("cloudConflictBackup", JSON.stringify(remote.payload));
          pending = null;
          await upload(local, revision);
        }
      });
    }
  };
}
