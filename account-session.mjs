export const AUTH_STORAGE_KEY = "mh-account-auth-v1";
export const RESUME_KEY = "scanborn-account-resume-v1";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const invalidSessionCodes = new Set([
  "session_not_found", "session_expired", "refresh_token_not_found",
  "refresh_token_already_used", "bad_jwt", "user_not_found", "user_banned"
]);

function userId(value) {
  return typeof value === "string" && UUID.test(value) ? value.toLowerCase() : null;
}

function stored(storage, key) {
  try {
    const value = storage.getItem(key);
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  }
}

// This preference selects a previously entered account. It grants no access:
// readAccountSession and each existing server request still verify the user.
export function rememberAccount(storage, id) {
  const normalized = userId(id);
  if (!normalized) return false;
  try {
    storage.setItem(RESUME_KEY, normalized);
    return true;
  } catch {
    return false;
  }
}

export function forgetAccount(storage) {
  try {
    storage.removeItem(RESUME_KEY);
    return true;
  } catch {
    return false;
  }
}

export function canResumeAccount(storage, id) {
  const normalized = userId(id);
  if (!normalized) return false;
  return userId(stored(storage, RESUME_KEY)) === normalized ||
    stored(storage, "mh-account:" + normalized + ":initialized") === "1";
}

export function hasStoredAccount(storage) {
  // Even an unreadable saved auth value should be checked by the Auth SDK,
  // rather than treating a returning player as a new guest immediately.
  return !!(userId(stored(storage, RESUME_KEY)) || stored(storage, AUTH_STORAGE_KEY)?.trim());
}

function isInvalidSession(error) {
  // A generic 401, rate limit, server failure or network exception is not proof
  // that the player signed out. Supabase documents these explicit error codes.
  if (error?.name === "AuthRetryableFetchError" || error?.status >= 500 || error?.status === 429) return false;
  return error?.name === "AuthSessionMissingError" || invalidSessionCodes.has(error?.code);
}

/**
 * Read a server-verified session without changing any game or resume storage.
 * getSession performs the SDK's normal refresh; getUser verifies its exact
 * token. Auth events invalidate results that belong to an earlier account.
 */
export async function readAccountSession(client) {
  let subscription;
  let changed = false;
  let recovery = false;
  let observedId;
  let expectedId = null;
  let observedToken;
  let requestedToken;
  let observedSessionUpdate = false;

  function interruption() {
    if (recovery) return {status: "recovery"};
    if (changed) return {status: "changed"};
    return null;
  }

  function failed(error) {
    const interrupted = interruption();
    if (interrupted) return interrupted;
    if (isInvalidSession(error) &&
        ((!requestedToken && observedSessionUpdate) ||
         (requestedToken && observedToken && requestedToken !== observedToken))) {
      // A foreground refresh replaced the token while getUser was in flight.
      // Recheck the new session instead of misreporting a sign-out.
      return {status: "changed"};
    }
    return {status: isInvalidSession(error) ? "signed_out" : "unavailable"};
  }

  try {
    const listener = client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") recovery = true;
      if (event === "SIGNED_OUT") changed = true;
      const id = userId(session?.user?.id);
      if (session) {
        if (!id || (observedId !== undefined && observedId !== id) || (expectedId && expectedId !== id)) changed = true;
        observedId = id;
        if (typeof session.access_token === "string") observedToken = session.access_token;
        if (event !== "INITIAL_SESSION") observedSessionUpdate = true;
      } else if (event === "INITIAL_SESSION") {
        if (expectedId || (observedId !== undefined && observedId !== null)) changed = true;
        observedId = null;
      }
    });
    subscription = listener?.data?.subscription;
    const sessionResult = await client.auth.getSession();
    const early = interruption();
    if (early) return early;
    if (sessionResult?.error) return failed(sessionResult.error);
    const session = sessionResult?.data?.session;
    if (session === null) return {status: observedId ? "changed" : "signed_out"};
    expectedId = userId(session?.user?.id);
    if (!expectedId || typeof session?.access_token !== "string" || !session.access_token) return {status: "unavailable"};
    if (observedId !== undefined && observedId !== expectedId) return {status: "changed"};
    requestedToken = session.access_token;
    const result = await client.auth.getUser(requestedToken);
    const late = interruption();
    if (late) return late;
    if (result?.error) return failed(result.error);
    const user = result?.data?.user;
    const verifiedId = userId(user?.id);
    if (!verifiedId) return {status: "unavailable"};
    if (verifiedId !== expectedId || (observedId !== undefined && observedId !== verifiedId)) return {status: "changed"};
    if (!user.email_confirmed_at || user.is_anonymous === true) return {status: "unverified", user};
    return {status: "signed_in", user};
  } catch (error) {
    return failed(error);
  } finally {
    try { subscription?.unsubscribe(); } catch { /* A cleanup failure must not alter session status. */ }
  }
}

function asUrl(value) {
  return new URL(value instanceof URL ? value.href : value);
}

export function hasAuthCallback(value) {
  const url = asUrl(value);
  const query = url.searchParams;
  if (["code", "error", "error_code", "error_description", "token_hash"].some(key => query.has(key)) ||
      query.get("type") === "recovery") return true;
  const fragment = new URLSearchParams(url.hash.slice(1));
  return ["code", "error", "error_code", "error_description", "access_token", "refresh_token", "token_hash"].some(key => fragment.has(key)) ||
    ["recovery", "signup", "invite", "magiclink", "email_change"].includes(fragment.get("type"));
}

export function accountGameUrl(value) {
  const original = asUrl(value);
  const url = new URL("./", original);
  url.search = original.search;
  url.hash = original.hash;
  url.searchParams.delete("guest");
  url.searchParams.set("account", "1");
  return url;
}

export function accountPageUrl(value) {
  const original = asUrl(value);
  const url = new URL("account.html", original);
  url.search = original.search;
  url.hash = original.hash;
  return url;
}
