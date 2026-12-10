import {snapshot, sameSnapshot} from "./cloud-save.mjs?v=137.8.8";
import {readCloudBase, replaceAccountSave, saveCloudBase} from "./account-storage.mjs?v=137.8.8";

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
  } else if (remote.revision > base.revision && sameSnapshot(local, base.payload)) {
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
  let busy = false;
  let stopped = false;
  let pending = null;
  const controller = new AbortController();

  function report(message, choices = null) {
    if (!stopped) status(message, choices);
  }

  async function run(operation) {
    if (busy || stopped) return;
    if (!online()) {
      report("Offline • progress saved on this device");
      return;
    }
    busy = true;
    try {
      await operation();
    } catch (error) {
      const message = error?.code === "40001" ? "Cloud save changed • checking again soon" : "Cloud unavailable";
      report(message + " • progress saved on this device");
    } finally {
      busy = false;
    }
  }

  async function upload(local, revision) {
    report("Saving to cloud…");
    const savedRevision = await transport.write(userId, local, revision, controller.signal);
    if (stopped) return;
    saveCloudBase(storage, local, savedRevision);
    report(sameSnapshot(snapshot(storage), local) ? "Cloud saved" : "New progress waiting to sync");
  }

  function showChoices(local, remote, conflict) {
    pending = {local, remote};
    report(conflict ? "Save conflict • choose which progress to keep" : "Newer cloud progress available", {
      cloud: !!remote, local: conflict
    });
  }

  return {
    stop() {
      stopped = true;
      controller.abort();
    },
    flush() {
      return run(async () => {
        const remote = await transport.read(userId);
        if (stopped) return;
        const local = snapshot(storage);
        const base = readCloudBase(storage);
        const revision = remote?.revision ?? 0;
        pending = null;
        if (remote && sameSnapshot(local, remote.payload)) {
          saveCloudBase(storage, local, revision);
          report("Cloud saved");
        } else if (base.revision === revision) {
          if (sameSnapshot(local, base.payload)) report(remote ? "Cloud saved" : "Ready to autosave");
          else await upload(local, revision);
        } else {
          showChoices(local, remote, !remote || !sameSnapshot(local, base.payload));
        }
      });
    },
    resolve(choice) {
      if (!pending) return;
      const shown = pending;
      return run(async () => {
        const remote = await transport.read(userId);
        if (stopped) return;
        const local = snapshot(storage);
        const revision = remote?.revision ?? 0;
        if (revision !== (shown.remote?.revision ?? 0) || !sameSnapshot(local, shown.local)) {
          showChoices(local, remote, !remote || !sameSnapshot(local, readCloudBase(storage).payload));
          return;
        }
        if (choice === "cloud" && remote) {
          replaceAccountSave(storage, remote.payload, revision, true);
          pending = null;
          reload();
        } else if (choice === "local") {
          if (remote) storage.setItem("cloudConflictBackup", JSON.stringify(remote.payload));
          pending = null;
          await upload(local, revision);
        }
      });
    }
  };
}
