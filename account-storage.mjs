import {SAVE_KEYS, snapshot, validateSnapshot, sameSnapshot} from "./cloud-save.mjs?v=20261229-receipts1";

import {unpackStory, validateStory, chartKey, partyKey, importedWinKey, equalValue} from "./story-save.mjs?v=20261229-save1";

export function accountStorage(storage, userId) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    throw Error("Invalid account");
  }
  const prefix = "mh-account:" + userId.toLowerCase() + ":";
  return {
    getItem: key => storage.getItem(prefix + key),
    setItem: (key, value) => storage.setItem(prefix + key, String(value)),
    removeItem: key => storage.removeItem(prefix + key)
  };
}

export function saveCloudBase(storage, payload, revision) {
  storage.setItem("cloudBase", JSON.stringify({payload, revision}));
}

export function readCloudBase(storage) {
  const raw = storage.getItem("cloudBase");
  if (raw !== null) return JSON.parse(raw);
  const revision = storage.getItem("cloudBaseRevision");
  return {revision: revision === null ? null : Number(revision), payload: null};
}

export function replaceAccountSave(storage, payload, revision, backup = false, baseline = payload) {
  validateSnapshot(payload);
  validateSnapshot(baseline);
  const previous = snapshot(storage);
  const next = unpackStory(payload.data);
  const keys = Object.keys(next);
  const original = Object.fromEntries(keys.map(key => [key,storage.getItem(key)]));
  // A parked world guards its next write with the exact device slot string.
  // JSON reformatting by the shop must not invalidate those guards.
  for (const key of [chartKey, partyKey]) {
    if (next[key] && original[key] && equalValue(JSON.parse(next[key]), JSON.parse(original[key]))) {
      next[key] = original[key];
    }
  }
  function apply(data) {
    for (const key of keys) {
      if (data[key] === storage.getItem(key)) continue;
      if (data[key] === null) storage.removeItem(key);
      else storage.setItem(key, data[key]);
    }
  }
  if (backup) storage.setItem("cloudConflictBackup", JSON.stringify(previous));
  try {
    apply(next);
    saveCloudBase(storage, baseline, revision);
  } catch (error) {
    // Unwind in reverse so that a larger old roster fits even when the
    // device is full and the incoming inventory used the freed space.
    keys.reverse();
    apply(original);
    throw error;
  }
}

export function seedAccount(storage, userId, payload, revision) {
  const target = accountStorage(storage, userId);
  if (target.getItem("initialized") !== null || SAVE_KEYS.some(key => target.getItem(key) !== null)) {
    throw Error("Account storage already exists");
  }
  target.setItem("initialized", "1");
  try {
    replaceAccountSave(target, payload, revision);
  } catch (error) {
    target.removeItem("initialized");
    throw error;
  }
  return target;
}

// Old Story slots were independent of cloud sync. A single damaged slot must
// never require discarding a good collection, party or checkpoint to sign in.
export function recoverLocalStory(storage, cloud, isCurrent, confirmRecovery, error) {
  const keys = [chartKey, partyKey, importedWinKey];
  const original = Object.fromEntries(keys.map(k => [k, storage.getItem(k)]));
  const damaged = [chartKey, partyKey].filter(k => {
    if (original[k] === null) return false;
    try {
      const value = JSON.parse(original[k]);
      validateStory({storySaveV1:k === chartKey ? {chart:value, party:null} : {chart:null, party:value}});
      return false;
    } catch { return true; }
  });
  if (!damaged.length) throw error;
  const sources = [];
  if (cloud) sources.push(["cloud save", unpackStory(validateSnapshot(cloud).data)]);
  for (const key of ["monsterHunterRecovery", "monsterHunterRecoveryPrevious"]) {
    try {
      const raw = storage.getItem(key);
      if (raw) sources.push(["device checkpoint", unpackStory(validateSnapshot(JSON.parse(raw)).data, true)]);
    } catch { /* Ignore damaged checkpoints. */ }
  }
  const next = {};
  const actions = damaged.map(k => {
    const source = sources.find(([,data]) => data[k] != null);
    const label = k === chartKey ? "Story map" : "team order and HP";
    next[k] = source?.[1][k] ?? null;
    if (k === chartKey) next[importedWinKey] = source?.[1][importedWinKey] ?? null;
    return source ? "Restore " + label + " from " + source[0] : "Reset " + label + " (no intact copy found)";
  });
  // Refuse unrelated corruption before prompting or writing anything.
  const candidate = () => snapshot({getItem:k => Object.hasOwn(next,k) ? next[k] : storage.getItem(k)});
  const repaired = candidate(), base = storage.getItem("cloudBase");
  const message = "Some Story data on this device is unreadable. Keep a separate copy of the damaged data on this device and continue?\n" + actions.join("\n") + "\nCancel to leave everything unchanged.";
  if (!confirmRecovery(message)) throw Error("Story recovery cancelled. Device data unchanged.");
  if (!isCurrent() || storage.getItem("cloudBase") !== base || !sameSnapshot(repaired,candidate()) ||
      keys.some(k => storage.getItem(k) !== original[k]))
    throw Error("The account or Story data changed. Please try again.");
  const archive = "scanbornStoryRecoveryV1-" + Date.now();
  if (storage.getItem(archive) !== null) throw Error("Try Story recovery again.");
  storage.setItem(archive, JSON.stringify(original));
  const changed = [];
  try {
    for (const [key,value] of Object.entries(next)) {
      if (value === original[key]) continue;
      if (value === null) storage.removeItem(key);
      else storage.setItem(key,value);
      changed.push(key);
    }
  } catch (failure) {
    for (const key of changed.reverse()) {
      if (original[key] === null) storage.removeItem(key);
      else storage.setItem(key,original[key]);
    }
    throw failure;
  }
  return repaired;
}
