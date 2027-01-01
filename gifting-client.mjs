import {sameSnapshotContent} from "./cloud-autosave.mjs?v=20270101-story9-5f";
import {connectCloud, SAVE_KEYS, snapshot, sameSnapshot, validateSnapshot} from "./cloud-save.mjs?v=20270101-story9-5f";
import {accountStorage, seedAccount, readCloudBase, saveCloudBase, replaceAccountSave} from "./account-storage.mjs?v=20270101-story9-5f";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const conflictMessage = "Your cloud save and this device have different progress. Open Play with my account and resolve the save conflict before claiming this gift.";

function conflict(message = conflictMessage) {
  return Object.assign(Error(message), {code: "40001"});
}

// The separate gifts page holds the same lock as the game. The callback promise
// deliberately remains pending until stop(), logout or an account switch.
async function reserveAccount(locks, name) {
  if (!locks?.request) return () => {};
  return new Promise((resolve, reject) => {
    let release;
    const held = new Promise(done => { release = done; });
    try {
      Promise.resolve(locks.request(name, {ifAvailable: true}, lock => {
        if (!lock) {
          reject(Error("This account is already open in another tab. Close that game or gifts tab, then try again."));
          return;
        }
        resolve(release);
        return held;
      })).catch(reject);
    } catch (error) {
      reject(error);
    }
  });
}

function validateRow(row) {
  if (!row || row.schema_version !== 45 || !Number.isSafeInteger(row.revision) || row.revision < 1) {
    throw Error("The cloud save could not be verified. Open Play with my account before claiming gifts.");
  }
  validateSnapshot(row.payload);
  return row;
}

/** Production entry point: requests always use the existing verified transport. */
export async function createGiftSession({
  createClient, storage = globalThis.localStorage, locks = globalThis.navigator?.locks,
  onEnded = () => {}
}) {
  return createGiftSessionFromConnection({connection: connectCloud(createClient), storage, locks, onEnded});
}

// A connection seam keeps isolated tests independent of real accounts and RPCs.
// This is not an authorization boundary: the database enforces every permission.
export async function createGiftSessionFromConnection({connection, storage, locks, onEnded = () => {}}) {
  const {client, transport} = connection;
  const {data, error} = await client.auth.getUser();
  if (error || !data?.user?.email_confirmed_at || !uuid.test(data.user.id)) {
    throw Object.assign(Error("Sign in with a verified account to open gifts."), {code: "42501"});
  }
  const user = Object.freeze({...data.user});
  const ownedStorage = accountStorage(storage, user.id);
  let active = true;
  let releaseLock = () => {};
  let subscription;
  let claimBusy = false;
  let sendBusy = false;
  let endReason = "This gift session has ended. Sign in again to continue.";
  const controller = new AbortController();

  function end(reason, notify = false) {
    if (!active) return;
    active = false;
    if (reason) endReason = reason;
    controller.abort();
    releaseLock();
    subscription?.unsubscribe();
    if (notify) {
      try { onEnded(endReason); } catch { /* Cleanup must still complete. */ }
    }
  }

  function assertActive() {
    if (!active) throw Object.assign(Error(endReason), {code: "SESSION_ENDED"});
  }

  function capture() {
    return {
      payload: snapshot(ownedStorage),
      base: ownedStorage.getItem("cloudBase"),
      legacyRevision: ownedStorage.getItem("cloudBaseRevision"),
      initialized: ownedStorage.getItem("initialized")
    };
  }

  function assertUnchanged(before) {
    assertActive();
    const current = capture();
    if (!sameSnapshot(before.payload, current.payload) || before.base !== current.base ||
        before.legacyRevision !== current.legacyRevision || before.initialized !== current.initialized) {
      throw conflict("Progress changed in another tab while this request was running. Your progress was kept. Close the other tab and reopen Gifts before trying again.");
    }
  }

  function adopt(row, before, claimed = false) {
    assertUnchanged(before);
    try {
      // Account storage only. Always preserve the previous progress before any
      // multi-key replacement; the helper rolls back a failed replacement.
      if (sameSnapshotContent(before.payload, row.payload)) saveCloudBase(ownedStorage, row.payload, row.revision);
      else replaceAccountSave(ownedStorage, row.payload, row.revision, true);
    } catch (cause) {
      const message = claimed
        ? "Your gift is safe in the cloud, but this device could not save it. Free some device storage, then reopen Play with my account. The gift will not be granted twice."
        : "This device could not save your cloud progress. Free some device storage, then reopen Play with my account before claiming gifts.";
      end(message, true);
      throw Error(message, {cause});
    }
  }

  async function guarded(operation) {
    assertActive();
    const result = await operation();
    assertActive();
    return result;
  }

  async function prepareClaim() {
    const before = capture();
    const remote = await guarded(() => transport.read(user.id));
    assertUnchanged(before);
    if (!remote) {
      // Creating an empty cloud save here could bypass the guest-save migration
      // offered by account.html. Gifts must never become that first save.
      throw Error("Open Play with my account and let your progress save to the cloud before claiming gifts.");
    }
    validateRow(remote);
    if (before.initialized === null && SAVE_KEYS.every(key => before.payload.data[key] === null)) {
      try {
        seedAccount(storage, user.id, remote.payload, remote.revision);
      } catch (cause) {
        end("This device could not load your account save. Reopen Play with my account before claiming gifts.", true);
        throw Error(endReason, {cause});
      }
      return {row: remote, fence: capture()};
    }
    if (before.initialized !== "1") throw conflict();
    if (sameSnapshotContent(before.payload, remote.payload)) {
      adopt(remote, before);
      return {row: remote, fence: capture()};
    }
    const base = readCloudBase(ownedStorage);
    if (base.payload) validateSnapshot(base.payload);
    if (base.payload && sameSnapshotContent(before.payload, base.payload) && remote.revision > base.revision) {
      adopt(remote, before);
      return {row: remote, fence: capture()};
    }
    if (base.payload && base.revision === remote.revision && sameSnapshotContent(base.payload, remote.payload)) {
      // Finish this device's unsynced gameplay before asking the server to merge
      // the gift. Compare-and-swap rejects intervening writes on another device.
      const revision = await guarded(() => transport.write(user.id, before.payload, remote.revision, controller.signal));
      assertUnchanged(before);
      if (revision !== remote.revision + 1) throw Error("Your cloud save could not be confirmed. Reopen Play with my account.");
      const saved = {...remote, payload: before.payload, revision};
      adopt(saved, before);
      return {row: saved, fence: capture()};
    }
    throw conflict();
  }

  try {
    const listener = client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || (session &&
          (session.user?.id !== user.id || !session.user?.email_confirmed_at))) {
        end("Your account changed or signed out. Sign in again to continue with gifts.", true);
      }
    });
    subscription = listener?.data?.subscription;
    if (!active) subscription?.unsubscribe();
    releaseLock = await reserveAccount(locks, "monster-hunter-account:" + user.id);
    // An auth event can end the session while the lock request is pending.
    if (!active) releaseLock();
    assertActive();
    const [access, catalog] = await guarded(() => Promise.all([
      transport.giftAccess(user.id), transport.giftCatalog(user.id)
    ]));
    if (typeof access !== "boolean" || !catalog || typeof catalog !== "object") {
      throw Error("Gifts are temporarily unavailable. Please try again later.");
    }

    return {
      user, access, catalog,
      pending: () => guarded(() => transport.pendingGifts(user.id)),
      history: (options = {}) => guarded(() => transport.giftHistory(user.id, options)),
      async send(request) {
        assertActive();
        if (!access) throw Object.assign(Error("Developer access required."), {code: "42501"});
        if (sendBusy) throw Error("A gift is already being sent. Wait for the result before trying again.");
        sendBusy = true;
        try {
          return await guarded(() => transport.sendGift(user.id, request));
        } finally {
          sendBusy = false;
        }
      },
      async claim(id) {
        assertActive();
        if (!uuid.test(id)) throw Error("Invalid gift. Refresh the gift inbox and try again.");
        if (claimBusy) throw Error("A gift claim is already in progress. Please wait for it to finish.");
        claimBusy = true;
        try {
          const {row: remote, fence: before} = await prepareClaim();
          assertUnchanged(before);
          const result = await guarded(() => transport.claimGift(user.id, id, remote.revision));
          assertUnchanged(before);
          validateRow(result);
          if (result.gift_id?.toLowerCase() !== id.toLowerCase() || typeof result.already_claimed !== "boolean" ||
              (result.already_claimed ? result.revision < remote.revision : result.revision !== remote.revision + 1)) {
            throw Error("The gift result could not be verified. Refresh the inbox before trying again.");
          }
          adopt(result, before, true);
          return result;
        } finally {
          claimBusy = false;
        }
      },
      stop: () => end()
    };
  } catch (error) {
    end();
    throw error;
  }
}
