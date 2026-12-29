import {equalValue} from "./story-save.mjs?v=20261229-save1";
import {SAVE_KEYS, snapshot, sameSnapshot, validateSnapshot} from "./cloud-save.mjs?v=20261229-receipts1";
import {readCloudBase, replaceAccountSave, saveCloudBase, recoverLocalStory} from "./account-storage.mjs?v=20261229-receipts1";

// Treat JSON formatting and object key ordering as irrelevant, but preserve
// array order, value types, missing fields and absent storage keys.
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

export async function openAccountSave({storage, transport, userId, initialize, isCurrent = () => true, confirmRecovery = message => globalThis.confirm?.(message)}) {
  const remote = await transport.read(userId);
  if (!isCurrent()) return;
  if (storage.getItem("initialized") !== "1") {
    initialize(remote?.payload ?? snapshot(storage), remote?.revision ?? 0);
    return;
  }
  let local;
  try { local = snapshot(storage); }
  catch (error) {
    local = recoverLocalStory(storage, remote?.payload, isCurrent, confirmRecovery, error);
  }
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

// Summaries are for comparison only. Never display arbitrary profile text,
// barcodes, or raw inventory keys, and never use these totals to select a save.
function compareProgress(local,remote,speciesLabel) {
  const stats=["hp","attack","defence","specialAttack","specialDefence","speed"];
  const count=(value,max=9999)=>Number.isSafeInteger(value)&&value>=0&&value<=max?value:0;
  const read=(payload,key)=>JSON.parse(payload?.data[key]||"null");
  const sides=[local,remote].map(payload=>{
    const collection=read(payload,"monsterCollection");
    const roster=Array.isArray(collection)?collection.filter(m=>isRecord(m)&&m.donated!==true):[];
    const coins=read(payload,"monsterHunterEconomy"),wins=read(payload,"monsterHunterMissions")?.lifetimeWins;
    const stock=read(payload,"monsterInventory"),inventory=isRecord(stock)?stock:{};
    const story=read(payload,"monsterDiscoveryExpansion")?.storySaveV1;
    const p=story?.chart,party=story?.party;
    const order=party?.order??[],health=new Map(party?.hp);
    const route=p?.roads?.active;
    let chapter=null;
    if(isRecord(p)&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=4){
      // Match The Lost Chart's first unfinished chapter, including legacy saves.
      const done=[p.stage===4,p.rang&&p.shell,p.message,p.fire?.crown,p.wood?.read,p.storm?.reply,
        p.ice?.decoded,p.wind?.read,p.iron?.home,p.fen?.plant,p.dusk?.done,p.star?.done,
        p.deep?.done,p.kiln?.done,p.origin?.done,p.finale?.done];
      chapter=done.findIndex(flag=>!flag)+1;
    }
    const summary={
      monsters:roster.length,coins:coins===null?0:Number.isSafeInteger(coins)&&coins>=0?coins:null,
      wins:Number.isSafeInteger(wins)&&wins>=0?wins:null,
      items:Object.values(inventory).reduce((sum,n)=>sum+count(n),0),
      points:0,credits:0,medals:0,gold:0,chapter,
      route:Number.isInteger(route)&&route>=0&&route<15?route+1:null,
      fainted:party?order.filter(id=>health.get(id)===0).length:null
    };
    const records=new Map(),training=new Map();
    for(const [index,m] of roster.entries()){
      const member=typeof m.barcode==="string"?m.barcode:index;
      for(const stat of stats){
        const points=count(m.statTraining?.[stat],10),credits=count(m.statPractice?.[stat],49);
        summary.points+=points;
        summary.credits+=credits;
        if(points||credits)training.set(JSON.stringify([member,stat]),{stat,points,credits});
        for(let tier=0;tier<4;tier++){
          const record=m.trainingBests?.[stat]?.[tier],score=count(record?.score,5);
          if(!score)continue;
          if(score>=(tier<2?3:4))summary.medals++;
          if(score===5)summary.gold++;
          // Match records privately by monster even if roster order changed.
          const key=JSON.stringify([member,stat,tier]);
          const ms=score===5?count(record.ms,86400000):0;
          records.set(key,{stat,tier,score,ms});
        }
      }
    }
    return {summary,records,inventory,training,roster,order,health,chart:p};
  });
  const [a,b]=sides;
  // A checkpoint can change without completing a chapter. Use fixed labels
  // for location and objectives, never a saved string or an arbitrary field.
  if(remote && a.summary.chapter===b.summary.chapter && !equalValue(a.chart,b.chart)){
    const areas={city:"Genesis City",coast:"Tidal Coast",cove:"Brinebell Cove",reef:"Moonwake Reef",shrine:"Anchor Shrine",
      ember:"Emberfall",mine:"Lava Caves",heart:"Crater Heart",wood:"Verdant Hollow",canopy:"Highbough",root:"Rootheart",
      spire:"Stormspire",grid:"Power Station",summit:"High Array",pass:"Frostlock Pass",icefall:"Icefall Basin",
      glacier:"Crystal Caves",icevault:"Aurora Vault",reach:"Skyreach",aerie:"Windway",eye:"Eye of the Storm",
      iron:"Ironveil",tunnels:"Abandoned railway",foundry:"Old Foundry",fen:"Glassfen",ruins:"Sunken Ruins",
      sanctum:"Glass Sanctum",dusk:"Duskport",clockworks:"Lighthouse works",nightferry:"Midnight ferry",beacon:"Lantern room",
      starfall:"Starfall Isles",starGallery:"Star Gallery",orrery:"Observatory",undersea:"The Undersea",oldtown:"Old Genesis",
      archive:"Signal Archive",emberdeep:"Emberdeep",crucible:"The Crucible",wellspring:"The Wellspring",
      sourcehall:"Source Hall",awakening:"The Citadel",skyvault:"Sky Vault"};
    for(const {summary,chart} of sides){
      if(!chart)continue;
      const road=summary.route?summary.route-1:null;
      const won=Array.isArray(chart.roads?.won)?chart.roads.won:[];
      const details=[];
      if(road!==null){
        const defeated=count(chart.roads.beaten?.[road],10);
        details.push(won.includes(road)?"Route cleared":defeated+(defeated===1?" rival beaten":" rivals beaten"));
      }
      else if(typeof chart.area==="string"&&Object.hasOwn(areas,chart.area))details.push(areas[chart.area]);
      if(chart.stage<4)details.push(["Meet Dr. Lyra","Train with Riven","Restore the relays","All relays restored"][chart.stage]);
      if(chart.stage===2)details.push(count(chart.lit?.length,3)+"/3 relays");
      if(chart.roads)details.push(new Set(won.filter(n=>Number.isInteger(n)&&n>=0&&n<15)).size+"/15 routes cleared");
      if(chart.bookmark)details.push("Manual checkpoint");
      summary.checkpoint=details.join(" · ");
    }
    if(a.summary.route===b.summary.route&&a.summary.checkpoint===b.summary.checkpoint)
      for(const side of sides)side.summary.otherStoryChanges=true;
  }
  // Give each team member a stable label across both columns, including
  // duplicate species. Never expose barcodes or nicknames in the comparison.
  const ids=[...new Set([...a.order,...b.order])];
  if(remote&&(!equalValue(a.order,b.order)||ids.some(id=>a.health.get(id)!==b.health.get(id)))){
    const names=ids.map(id=>{
      const m=a.roster.find(m=>m.barcode===id)??b.roster.find(m=>m.barcode===id);
      return speciesLabel?.(m?.name)||"Scanborn";
    });
    const labels=names.map((name,i)=>names.indexOf(name)===names.lastIndexOf(name)?name:name+" "+names.slice(0,i+1).filter(n=>n===name).length);
    for(const side of sides)side.summary.team=side.order.map(id=>({label:labels[ids.indexOf(id)],hp:side.health.get(id)??null}));
  }
  // Squad changes leave HP records for benched members. Compare the first
  // differing reserve privately, even when the active team is unchanged.
  if(remote)for(const id of new Set([...a.health.keys(),...b.health.keys()])){
    if(ids.includes(id)||a.health.get(id)===b.health.get(id))continue;
    for(const side of sides)side.summary.reserveHP=side.health.get(id)??null;
    break;
  }
  // Show one changed allocation, even if the same points moved between stats.
  for(const key of new Set([...a.training.keys(),...b.training.keys()])){
    const left=a.training.get(key),right=b.training.get(key);
    if(!equalValue(left,right)){
      const {stat}=left||right;
      for(const side of sides)side.summary.allocation=side.training.get(key)||{stat,points:0,credits:0};
      break;
    }
  }
  // The fastest time across unrelated drills is meaningless. Compare the
  // same personal best and one changed stock line even if totals are equal.
  for(const key of new Set([...a.records.keys(),...b.records.keys()])){
    const left=a.records.get(key),right=b.records.get(key);
    if(!equalValue(left,right)){
      if(a.summary.best&&!(left?.score===5&&right?.score===5))continue;
      const {stat,tier}=left||right;
      for(const side of sides)side.summary.best=side.records.get(key)||{stat,tier,score:0,ms:0};
      if(left?.score===5&&right?.score===5)break;
    }
  }
  for(const key of new Set([...Object.keys(a.inventory),...Object.keys(b.inventory)])){
    if(!/^[a-zA-Z_]{1,32}$/.test(key))continue;
    if(count(a.inventory[key])!==count(b.inventory[key])){
      for(const side of sides)side.summary.stock={key,count:count(side.inventory[key])};
      break;
    }
  }
  return {device:a.summary,cloud:remote?b.summary:null};
}

export function autosave({
  storage, transport, userId, online = () => navigator.onLine,
  speciesLabel, status = () => {}, reload = () => location.reload(), canReload = () => false
}) {
  let active = null;
  let flushRequested = false;
  let stopped = false;
  let pending = null;
  let refreshed = false;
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
    } catch (error) {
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

  function showChoices(local, remote, conflict) {
    // Capture the displayed values even if the transport reuses its result object.
    pending = {local, remote:remote && {...remote,payload:{...remote.payload,data:{...remote.payload.data}}}};
    const base=readCloudBase(storage).payload;
    const cloud=!!remote&&preservesEncounterHistory(remote.payload,local)&&preservesEncounterHistory(remote.payload,base);
    const device=conflict&&preservesEncounterHistory(local,remote?.payload)&&preservesEncounterHistory(local,base);
    report(!cloud&&!device?"Encounter history conflict • retain both saves and contact support":
      conflict?"Save conflict • choose which progress to keep":"Newer cloud progress available",
      {cloud,local:device},{...compareProgress(local,remote?.payload,speciesLabel),cloudUpdatedAt:remote?.updated_at||null});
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
        if (revision !== (shown.remote?.revision ?? 0) || !sameSnapshot(local, shown.local) ||
            !!remote !== !!shown.remote || (remote && !sameSnapshotContent(remote.payload, shown.remote.payload))) {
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
