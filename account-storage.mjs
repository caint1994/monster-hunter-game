import {SAVE_KEYS, snapshot, validateSnapshot} from "./cloud-save.mjs?v=20261218-random-scans";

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
  function apply(data) {
    for (const key of SAVE_KEYS) {
      if (data[key] === null) storage.removeItem(key);
      else storage.setItem(key, data[key]);
    }
  }
  if (backup) storage.setItem("cloudConflictBackup", JSON.stringify(previous));
  try {
    apply(payload.data);
    saveCloudBase(storage, baseline, revision);
  } catch (error) {
    apply(previous.data);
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
