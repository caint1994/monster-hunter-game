const pendingKey = "scanbornPendingClubInvite";

export function inviteCode(value) {
  const code = (value ?? "").trim().toUpperCase();
  return /^[0-9A-F]{12}$/.test(code) ? code : "";
}

export function gameClubUrl(base, code, account = false) {
  const url = new URL("./", base);
  if (account) url.searchParams.set("account", "1");
  url.searchParams.set("clubs", "1");
  if (code) url.searchParams.set("invite", code);
  return url;
}

export function accountClubUrl(base, code) {
  const url = new URL("account.html", base);
  url.searchParams.set("clubs", "1");
  url.searchParams.set("invite", code);
  return url;
}

export function resumeAccountInvite(url) {
  const code = inviteCode(url.searchParams.get("invite"));
  if (code || url.searchParams.has("invite")) return code;
  const authResponse = new URLSearchParams(url.hash.slice(1));
  if (!url.searchParams.has("code") && !authResponse.has("access_token") && !authResponse.has("error")) return "";
  try {
    return inviteCode(localStorage.getItem(pendingKey));
  } catch {
    return "";
  }
}

export function rememberAccountInvite(code) {
  try {
    if (code) localStorage.setItem(pendingKey, code);
    else localStorage.removeItem(pendingKey);
  } catch {
    // The current sign-in page can still return the invite in its game link.
  }
}
