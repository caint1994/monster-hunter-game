import {snapshot, sameSnapshot} from "./cloud-save.mjs?v=20261218-random-scans";
import {readCloudBase, replaceAccountSave, saveCloudBase} from "./account-storage.mjs?v=20261218-random-scans";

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
  if (sameSnapshot(local, remote.payload)) {
    saveCloudBase(storage, local, remote.revision);
  } else if (remote.revision > base.revision && sameSnapshot(local, base.payload) && preservesEncounterHistory(remote.payload,local)) {
    replaceAccountSave(storage, remote.payload, remote.revision);
  } else if (!base.payload && base.revision === remote.revision) {
    // Older installs saved only a revision. Recover its baseline before retrying writes.
    saveCloudBase(storage, remote.payload, remote.revision);
  }
}

export function autosave({
  storage, transport, userId, online = () => navigator.onLine,
  status = () => {}, reload = () => location.reload()
}) {
  let active = null;
  let flushRequested = false;
  let stopped = false;
  let pending = null;
  const controller = new AbortController();

  function report(message, choices = null) {
    if (!stopped) status(message, choices);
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
    const unchanged = sameSnapshot(snapshot(storage), local);
    report(unchanged ? "Cloud saved" : "New progress waiting to sync");
    if(!unchanged) flushRequested = true;
  }

  function showChoices(local, remote, conflict) {
    pending = {local, remote};
    const base=readCloudBase(storage).payload;
    const cloud=!!remote&&preservesEncounterHistory(remote.payload,local)&&preservesEncounterHistory(remote.payload,base);
    const device=conflict&&preservesEncounterHistory(local,remote?.payload)&&preservesEncounterHistory(local,base);
    report(!cloud&&!device?"Encounter history conflict • retain both saves and contact support":
      conflict?"Save conflict • choose which progress to keep":"Newer cloud progress available",
      {cloud,local:device});
  }

  async function syncOnce() {
    const remote = await transport.read(userId);
    if (stopped || !online()) {report("Offline • cloud sync paused");return;}
    const local = snapshot(storage);
    const base = readCloudBase(storage);
    const revision = remote?.revision ?? 0;
    pending = null;
    if (remote && sameSnapshot(local, remote.payload)) {
      if(base.revision!==revision||!sameSnapshot(local,base.payload))saveCloudBase(storage, local, revision);
      report("Cloud saved");
    } else if (!remote && base.revision === 0) {
      // A newly initialized account needs a real server row before secure scans,
      // even if its first snapshot has not changed since initialization.
      if(preservesEncounterHistory(local,base.payload)) await upload(local,0);
      else showChoices(local,remote,true);
    } else if (remote && base.revision === revision && sameSnapshot(remote.payload,base.payload)) {
      if(preservesEncounterHistory(local,remote.payload)&&preservesEncounterHistory(local,base.payload)) await upload(local,revision);
      else showChoices(local,remote,true);
    } else if (remote && base.revision === revision) {
      // Never report "Cloud saved" for different data at the same revision or
      // overwrite an unexpected server snapshot without a deliberate choice.
      showChoices(local,remote,!sameSnapshot(local,base.payload));
    } else {
      showChoices(local, remote, !remote || !sameSnapshot(local, base.payload));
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
    for (let attempt=0;attempt<2;attempt++) {
      if(stopped)return {status:"stopped"};
      if(!online())return {status:"offline"};
      await flush();
      if(stopped)return {status:"stopped"};
      try {
        const remote=await transport.read(userId);
        if(stopped)return {status:"stopped"};
        if(!online())return {status:"offline"};
        if(active)continue;
        const local=snapshot(storage),base=readCloudBase(storage);
        if(remote&&sameSnapshot(local,remote.payload)){
          if(base.revision!==remote.revision||!sameSnapshot(local,base.payload))saveCloudBase(storage,local,remote.revision);
          pending=null;report("Cloud saved");
          return {status:"ready",remote};
        }
        // Exactly the same safe fast-forward rule used on account startup.
        // Preserve a device backup and reload the in-memory game before scanning.
        if(remote&&remote.revision>base.revision&&sameSnapshot(local,base.payload)&&
          preservesEncounterHistory(remote.payload,local)&&preservesEncounterHistory(remote.payload,base.payload)){
          replaceAccountSave(storage,remote.payload,remote.revision,true);
          pending=null;stopped=true;flushRequested=false;controller.abort();
          reload();
          return {status:"refreshing"};
        }
        if(pending){
          showChoices(local,remote,!remote||!sameSnapshot(local,base.payload));
          return {status:"conflict"};
        }
      }catch(error){
        if(stopped)return {status:"stopped"};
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
