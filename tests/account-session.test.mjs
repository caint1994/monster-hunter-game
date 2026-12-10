import test from "node:test";
import assert from "node:assert/strict";
import {
  AUTH_STORAGE_KEY, RESUME_KEY, rememberAccount, forgetAccount,
  canResumeAccount, hasStoredAccount, readAccountSession,
  hasAuthCallback, accountGameUrl, accountPageUrl
} from "../account-session.mjs";

const id = "aaaaaaaa-1111-4111-8111-111111111111";
const otherId = "bbbbbbbb-2222-4222-8222-222222222222";
const user = {id, email: "player@example.test", email_confirmed_at: "2026-12-10T00:00:00Z"};
const session = (account = user, token = "access-one") => ({user: account, access_token: token});
const sessionResult = value => ({data: {session: value}, error: null});
const userResult = value => ({data: {user: value}, error: null});
const failed = error => ({data: {}, error});

function memoryStorage(entries = []) {
  const values = new Map(entries);
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
    entries: () => [...values.entries()]
  };
}

function authFixture({getSession, getUser, onSubscribe, onUnsubscribe} = {}) {
  let listener;
  let unsubscribed = false;
  const calls = [];
  const f = {
    calls,
    get unsubscribed() { return unsubscribed; },
    emit(event, value = null) {
      assert.equal(typeof listener, "function", "subscribe before observing auth");
      assert.equal(listener(event, value), undefined, "auth callbacks must not await SDK methods");
    },
    client: {auth: {
      onAuthStateChange(callback) {
        calls.push("subscribe");
        listener = callback;
        onSubscribe?.(f);
        return {data: {subscription: {unsubscribe() {
          calls.push("unsubscribe");
          unsubscribed = true;
          onUnsubscribe?.();
        }}}};
      },
      async getSession() {
        calls.push("getSession");
        assert.equal(typeof listener, "function");
        return getSession ? getSession(f) : sessionResult(session());
      },
      async getUser(token) {
        calls.push(["getUser", token]);
        return getUser ? getUser(f, token) : userResult(user);
      }
    }}
  };
  return f;
}

async function read(f) {
  const result = await readAccountSession(f.client);
  assert.equal(f.unsubscribed, true, "always unsubscribe the temporary listener");
  return result;
}

test("resume preference validates and normalizes UUIDs without touching saves or auth", () => {
  const storage = memoryStorage([
    [AUTH_STORAGE_KEY, '{"access_token":"cached"}'],
    ["monsterCollection", "guest collection"],
    ["mh-account:" + id + ":monsterCollection", "account collection"],
    ["mh-account:" + id + ":cloudConflictBackup", "backup"]
  ]);
  const original = storage.entries();
  assert.equal(rememberAccount(storage, id.toUpperCase()), true);
  assert.equal(storage.getItem(RESUME_KEY), id);
  for (const invalid of [null, undefined, "", " "+id, "../../account", {id}, 42]) {
    assert.equal(rememberAccount(storage, invalid), false);
    assert.equal(canResumeAccount(storage, invalid), false);
  }
  assert.equal(forgetAccount(storage), true);
  assert.deepEqual(storage.entries(), original);
});

test("preference reads and writes tolerate unavailable browser storage", () => {
  const storage = {
    getItem() { throw Error("SecurityError"); },
    setItem() { throw Error("QuotaExceededError"); },
    removeItem() { throw Error("SecurityError"); }
  };
  assert.equal(rememberAccount(storage, id), false);
  assert.equal(forgetAccount(storage), false);
  assert.equal(canResumeAccount(storage, id), false);
  assert.equal(hasStoredAccount(storage), false);
  assert.equal(rememberAccount(undefined, id), false);
  assert.equal(forgetAccount(undefined), false);
  assert.equal(canResumeAccount(undefined, id), false);
  assert.equal(hasStoredAccount(undefined), false);
});

test("resume belongs to the same account and never skips a first guest migration", () => {
  const storage = memoryStorage([["monsterCollection", "valuable guest progress"]]);
  assert.equal(canResumeAccount(storage, id), false);
  assert.equal(canResumeAccount(storage, otherId), false);
  rememberAccount(storage, id);
  assert.equal(canResumeAccount(storage, id), true);
  assert.equal(canResumeAccount(storage, otherId), false);
  forgetAccount(storage);
  storage.setItem("mh-account:" + id + ":initialized", "1");
  assert.equal(canResumeAccount(storage, id.toUpperCase()), true);
  assert.equal(canResumeAccount(storage, otherId), false);
  storage.setItem("mh-account:" + otherId + ":initialized", "0");
  assert.equal(canResumeAccount(storage, otherId), false);
  assert.equal(storage.getItem("monsterCollection"), "valuable guest progress");
});

test("stored-account hint finds auth or a valid preference without interpreting auth credentials", () => {
  const storage = memoryStorage();
  assert.equal(hasStoredAccount(storage), false);
  storage.setItem(RESUME_KEY, "malformed");
  assert.equal(hasStoredAccount(storage), false);
  storage.setItem(RESUME_KEY, id);
  assert.equal(hasStoredAccount(storage), true);
  forgetAccount(storage);
  storage.setItem(AUTH_STORAGE_KEY, '{"access_token":"cached"}');
  assert.equal(hasStoredAccount(storage), true);
  storage.setItem(AUTH_STORAGE_KEY, "malformed auth JSON for SDK to handle");
  assert.equal(hasStoredAccount(storage), true);
  storage.setItem(AUTH_STORAGE_KEY, "   ");
  assert.equal(hasStoredAccount(storage), false);
});

test("server verifies the exact stored token before accepting a returning account", async () => {
  const serverUser = {...user, email: "verified@example.test"};
  const f = authFixture({getUser: async (_f, token) => {
    assert.equal(token, "access-one");
    return userResult(serverUser);
  }});
  assert.deepEqual(await read(f), {status: "signed_in", user: serverUser});
  assert.deepEqual(f.calls, ["subscribe", "getSession", ["getUser", "access-one"], "unsubscribe"]);
});

test("cached verification and local preferences do not authenticate an unverified account", async () => {
  for (const serverUser of [{...user, email_confirmed_at: null}, {...user, is_anonymous: true}]) {
    const f = authFixture({getUser: async () => userResult(serverUser)});
    assert.deepEqual(await read(f), {status: "unverified", user: serverUser});
  }
});

test("a genuinely missing session is signed out without attempting a user request", async () => {
  const f = authFixture({getSession: async () => sessionResult(null)});
  assert.deepEqual(await read(f), {status: "signed_out"});
  assert.deepEqual(f.calls, ["subscribe", "getSession", "unsubscribe"]);
});

test("only definitive missing or revoked session errors report signed out", async () => {
  const errors = [
    {name: "AuthSessionMissingError"},
    ...["session_not_found", "session_expired", "refresh_token_not_found", "refresh_token_already_used", "bad_jwt", "user_not_found", "user_banned"]
      .map(code => ({name: "AuthApiError", code, status: 400}))
  ];
  for (const error of errors) {
    for (const method of ["getSession", "getUser"]) {
      const f = authFixture({[method]: async () => failed(error)});
      assert.deepEqual(await read(f), {status: "signed_out"}, error.code || error.name);
    }
  }
});

test("network errors, server errors, rate limits and arbitrary 401s stay unavailable", async () => {
  const errors = [
    new TypeError("Failed to fetch"), {message: "temporary offline"},
    {status: 401}, {status: 403}, {status: 400, code: "unexpected_failure"},
    {status: 503, code: "bad_jwt"}, {status: 429, code: "session_expired"},
    {name: "AuthRetryableFetchError", status: 401, code: "session_not_found"}
  ];
  const storage = memoryStorage([[RESUME_KEY, id], [AUTH_STORAGE_KEY, "cached auth"], ["monsterCollection", "guest save"]]);
  const original = storage.entries();
  for (const error of errors) {
    for (const method of ["getSession", "getUser"]) {
      const f = authFixture({[method]: async () => failed(error)});
      assert.deepEqual(await read(f), {status: "unavailable"});
    }
  }
  assert.deepEqual(storage.entries(), original, "session inspection must never erase auth, preference or saves");
});

test("thrown SDK errors follow the same definitive-versus-unavailable distinction", async () => {
  for (const method of ["getSession", "getUser"]) {
    for (const [error, status] of [[new TypeError("offline"), "unavailable"], [{code: "bad_jwt"}, "signed_out"]]) {
      const f = authFixture({[method]: async () => { throw error; }});
      assert.deepEqual(await read(f), {status});
    }
  }
});

test("malformed session and malformed server identity never authorize or silently enter guest mode", async () => {
  for (const result of [{}, {data: {}}, sessionResult({}), sessionResult({user}), sessionResult({user, access_token: ""}), sessionResult({user: {id: "invalid"}, access_token: "token"})]) {
    const f = authFixture({getSession: async () => result});
    assert.deepEqual(await read(f), {status: "unavailable"});
  }
  for (const serverUser of [null, {}, {id: "invalid"}]) {
    const f = authFixture({getUser: async () => userResult(serverUser)});
    assert.deepEqual(await read(f), {status: "unavailable"});
  }
});

test("signout during either asynchronous auth step invalidates its late response", async () => {
  for (const method of ["getSession", "getUser"]) {
    const f = authFixture({[method]: async f => {
      f.emit("SIGNED_OUT");
      return method === "getSession" ? sessionResult(session()) : userResult(user);
    }});
    assert.deepEqual(await read(f), {status: "changed"});
  }
});

test("account switches during session or user reads invalidate old-account results", async () => {
  const otherUser = {...user, id: otherId};
  for (const method of ["getSession", "getUser"]) {
    const f = authFixture({[method]: async f => {
      f.emit("SIGNED_IN", session(otherUser, "other-token"));
      return method === "getSession" ? sessionResult(session()) : userResult(user);
    }});
    assert.deepEqual(await read(f), {status: "changed"});
  }
  const mismatched = authFixture({getUser: async () => userResult(otherUser)});
  assert.deepEqual(await read(mismatched), {status: "changed"});
});

test("switching away and back cannot resurrect a response from before the switch", async () => {
  const f = authFixture({getUser: async f => {
    f.emit("SIGNED_IN", session({...user, id: otherId}, "other-token"));
    f.emit("SIGNED_IN", session(user, "new-same-user-token"));
    return userResult(user);
  }});
  assert.deepEqual(await read(f), {status: "changed"});
});

test("the matching initial session is safe, while a mismatched or vanished session requires retry", async () => {
  const same = authFixture({onSubscribe: f => f.emit("INITIAL_SESSION", session())});
  assert.deepEqual(await read(same), {status: "signed_in", user});
  const other = authFixture({onSubscribe: f => f.emit("INITIAL_SESSION", session({...user, id: otherId}))});
  assert.deepEqual(await read(other), {status: "changed"});
  const vanished = authFixture({getUser: async f => {
    f.emit("INITIAL_SESSION", null);
    return userResult(user);
  }});
  assert.deepEqual(await read(vanished), {status: "changed"});
});

test("a new sign-in cannot be erased by a stale null or invalid getSession result", async () => {
  for (const result of [sessionResult(null), failed({code: "session_not_found"})]) {
    const f = authFixture({getSession: async f => {
      f.emit("SIGNED_IN", session());
      return result;
    }});
    assert.deepEqual(await read(f), {status: "changed"});
  }
});

test("same-account token refresh is accepted and the returned session token is verified", async () => {
  const f = authFixture({getSession: async f => {
    f.emit("TOKEN_REFRESHED", session(user, "refreshed-token"));
    return sessionResult(session(user, "refreshed-token"));
  }, getUser: async (f, token) => {
    assert.equal(token, "refreshed-token");
    f.emit("TOKEN_REFRESHED", session(user, "next-token"));
    return userResult(user);
  }});
  assert.deepEqual(await read(f), {status: "signed_in", user});
});

test("invalidating an old token while a same-user refresh succeeds requests a retry", async () => {
  const f = authFixture({getUser: async f => {
    f.emit("TOKEN_REFRESHED", session(user, "refreshed-token"));
    return failed({code: "bad_jwt"});
  }});
  assert.deepEqual(await read(f), {status: "changed"});
});

test("password recovery wins over other auth events and never starts account gameplay", async () => {
  for (const phase of ["onSubscribe", "getSession", "getUser"]) {
    const emitRecovery = f => {
      f.emit("PASSWORD_RECOVERY", session());
      f.emit("SIGNED_OUT");
    };
    const f = authFixture({[phase]: f => {
      emitRecovery(f);
      return phase === "getSession" ? sessionResult(session()) : userResult(user);
    }});
    assert.deepEqual(await read(f), {status: "recovery"});
  }
});

test("cleanup errors do not convert a verified session into a false signout", async () => {
  const f = authFixture({onUnsubscribe: () => { throw Error("cleanup unavailable"); }});
  assert.deepEqual(await read(f), {status: "signed_in", user});
});

test("auth callback detection recognizes PKCE, token, error and recovery links", () => {
  const base = "https://scanborn.example/game/";
  for (const suffix of [
    "?code=pkce", "?code=", "?error=access_denied", "?error_code=otp_expired", "?error_description=Expired",
    "?token_hash=hash&type=signup", "?type=recovery", "#access_token=access&refresh_token=refresh",
    "#code=pkce", "#token_hash=hash&type=recovery", "#error=access_denied", "#error_code=expired",
    "#error_description=Expired", "#type=recovery", "#type=signup", "#type=invite", "#type=magiclink", "#type=email_change"
  ]) assert.equal(hasAuthCallback(base + suffix), true, suffix);
  for (const suffix of ["", "?account=1&clubInvite=abc", "?guest=1", "#collection", "?type=monster", "#type=monster"])
    assert.equal(hasAuthCallback(base + suffix), false, suffix);
});

test("account game navigation preserves invite and gameplay state while choosing account mode", () => {
  const original = new URL("https://scanborn.example/game/account.html?guest=1&clubInvite=a%20b&debug=1&account=0#collection");
  const before = original.href;
  const target = accountGameUrl(original);
  assert.ok(target instanceof URL);
  assert.equal(target.origin, original.origin);
  assert.equal(target.pathname, "/game/");
  assert.equal(target.searchParams.get("account"), "1");
  assert.equal(target.searchParams.has("guest"), false);
  assert.equal(target.searchParams.get("clubInvite"), "a b");
  assert.equal(target.searchParams.get("debug"), "1");
  assert.equal(target.hash, "#collection");
  assert.equal(original.href, before);
});

test("account routing preserves callback parameters and hash in the same directory", () => {
  const original = new URL("https://scanborn.example/game/?clubInvite=abc&code=pkce#type=recovery");
  const target = accountPageUrl(original);
  assert.ok(target instanceof URL);
  assert.equal(target.href, "https://scanborn.example/game/account.html?clubInvite=abc&code=pkce#type=recovery");
  assert.equal(original.pathname, "/game/");
  assert.equal(accountPageUrl("https://scanborn.example/game/index.html?account=1").href,
    "https://scanborn.example/game/account.html?account=1");
});
