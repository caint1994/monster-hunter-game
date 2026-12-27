
document.addEventListener("DOMContentLoaded", async () => {
  const launchParams = new URLSearchParams(location.search);
  const developerTestRequested = launchParams.get("devtest") === "1";
  // Test privileges require the authenticated developer route; public ?test=1 is disabled.
  const testMode = developerTestRequested;
  let authorizedDeveloperTest = false;
  const guestMode = launchParams.get("guest") === "1";
  function reloadAccountAfterRestore(event) {
    if (event.persisted && !testMode && launchParams.get("guest") !== "1" && launchParams.get("account") === "1") location.reload();
  }
  // Browser Back can restore old in-memory monsters after a cloud gift claim.
  window.addEventListener("pageshow", reloadAccountAfterRestore);

  // A normal visit should return to the previously entered account before any
  // guest save is loaded. The stored UUID is a preference, never authorization.
  // Keep guest/test startup synchronous and independent of the account service.
  const authFragment = new URLSearchParams((location.hash || "").slice(1));
  const authCallback = ["code", "error", "error_code", "error_description", "token_hash"].some(key => launchParams.has(key)) ||
    launchParams.get("type") === "recovery" ||
    ["code", "access_token", "refresh_token", "token_hash", "error", "error_code", "error_description"].some(key => authFragment.has(key)) ||
    ["recovery", "signup", "invite", "magiclink", "email_change"].includes(authFragment.get("type"));
  if ((!testMode || developerTestRequested) && (!guestMode || authCallback)) {
    let storedAccount = false;
    if (launchParams.get("account") !== "1") {
      try {
        storedAccount = !!(localStorage.getItem("mh-account-auth-v1") || localStorage.getItem("scanborn-account-resume-v1"));
      } catch {
        // The account page can explain unavailable browser storage safely.
        storedAccount = true;
      }
    }
    if (authCallback || storedAccount) {
      const entryUrl = new URL("account.html", location.href);
      entryUrl.search = location.search;
      entryUrl.hash = location.hash || "";
      try {
        const {readAccountSession, canResumeAccount, hasAuthCallback, accountGameUrl, accountPageUrl} =
          await import("./account-session.mjs?v=137.8.37");
        if (hasAuthCallback(new URL(location.href))) {
          location.replace(accountPageUrl(new URL(location.href)).href);
          return;
        }
        const [{createClient}, {connectCloud}] = await Promise.all([
          import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm"),
          import("./cloud-save.mjs?v=20261227-hqa1")
        ]);
        const {client} = connectCloud(createClient);
        const session = await readAccountSession(client);
        const destination = session.status === "signed_in" && canResumeAccount(localStorage, session.user.id)
          ? accountGameUrl(new URL(location.href)) : accountPageUrl(new URL(location.href));
        location.replace(destination.href);
      } catch {
        // A connection failure must not silently switch the player to a guest save.
        location.replace(entryUrl.href);
      }
      return;
    }
  }
  const clubInvite = !testMode && launchParams.has("invite")
    ? await import("./club-invite.mjs?v=137.8.34")
    : null;
  let pendingClubCode = clubInvite ? clubInvite.inviteCode(launchParams.get("invite")) : "";
  const accountPage = () => {
    const params = new URLSearchParams(location.search);
    for (const key of ["account", "guest", "test"]) params.delete(key);
    if (pendingClubCode) {
      params.set("clubs", "1");
      params.set("invite", pendingClubCode);
    }
    return "account.html" + (params.size ? "?" + params.toString() : "") + (location.hash || "");
  };
  const sandbox=new Map();
  let lostChart;
  let selectedStorage=window.localStorage;
  let accountAutosave = null;
  let radiantStones = null, verifyRadiantBackup = null;
  const tokenMarket = window.ScanbornTokens?.mount();
  let ascensionAccount = null;
  // Entitlements live only in this verified session. Never import them from a save.
  let tokenBoost = null;
  function applyShopWallet(wallet) {
    const root = document.documentElement;
    for (const slot of ["scanner","border","arena","banner"]) {
      const item = slot === "banner" ? wallet?.club?.banner : wallet?.equipped?.[slot];
      if (item) root.setAttribute("data-st-" + slot,item);
      else root.removeAttribute("data-st-" + slot);
    }
    const remaining = Date.parse(wallet?.boostUntil) - Date.parse(wallet?.serverTime);
    tokenBoost = remaining > 0 ? {until:performance.now()+remaining,wall:Date.now()+remaining} : null;
  }
  function shopBattleMultiplier(battle) {
    // Apply once on victory. The wild and online reward paths stay separate.
    if (!tokenBoost || battle.wildEncounter || battle.mandatoryWildBarcode || battle.developerPractice ||
        battle.arenaEncounter?.preview || battle.online) return 1;
    return performance.now() < tokenBoost.until && Date.now() < tokenBoost.wall ? 2 : 1;
  }
  let secureWild = null, secureWildRead = null, secureWildReload = null, secureWildSync = null;
  let secureWildPanelRenderer = null, secureWildVisualFactory = null, secureWildVisuals = null, secureWildPresentation = null, secureWildMode = "unknown", secureWildError = "";
  const secureWildPending = () => !!secureWild?.view().encounter;

  let accountHuntRequest = null;
  let accountClubRequest = null, accountClubHub = null, accountClubHQ = null, closeClubHub = null;
  let accountGiftRequest = null;
  let giftRefreshBusy = false;
  let requestInviteReward = null;
  let inviteIssueChecked = false;
  let accountBossRequest = null;
  let readBossBadge = null;
  let registerAccountScan = null;
  let readScannerEnergy = null;
  let readScannerPanels = null;
  let scannerWeeklyChallenge = null;
  let verifiedBattleWeeklyProgress = null;
  let scheduleAccountSave = null;
  if ((!testMode || developerTestRequested) && !guestMode && launchParams.get("account") === "1") {
    try {
      // Independent modules can download together. Identity and save checks still run in order.
      const [
        {createClient}, {connectCloud, SAVE_KEYS},
        {readAccountSession, rememberAccount, forgetAccount},
        {accountStorage, seedAccount, replaceAccountSave}, {autosave, openAccountSave}
      ] = await Promise.all([
        import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm"),
        import("./cloud-save.mjs?v=20261227-hqa1"),
        import("./account-session.mjs?v=137.8.37"),
        import("./account-storage.mjs?v=20261227-hqa1"),
        import("./cloud-autosave.mjs?v=20261227-hqa1")
      ]);
      const {client, transport} = connectCloud(createClient);
      let userId = null;
      let accountEnded = false;
      client.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || event === "PASSWORD_RECOVERY" || (userId && session && session.user.id !== userId)) {
          accountEnded = true;
          ascensionAccount = null;
          window.ScanbornAscension?.close();
          tokenMarket?.disconnect();
          applyShopWallet(null);
          lostChart?.close();
          if (event === "SIGNED_OUT") forgetAccount(localStorage);
          accountHuntRequest = null;
          accountClubRequest = null;
          accountClubHub = null;
          accountClubHQ = null;
          closeClubHub?.();
          accountGiftRequest = null;
          requestInviteReward = null;
          accountBossRequest = null;
          readBossBadge = null;
          registerAccountScan = null;
          readScannerEnergy = null;
          readScannerPanels = null;
          scannerWeeklyChallenge = null;
          verifiedBattleWeeklyProgress = null;
          secureWild?.reset();
          accountAutosave?.stop();
          location.replace(accountPage());
        }
      });
      const session = await readAccountSession(client);
      if (accountEnded) return;
      if (session.status !== "signed_in") {
        location.replace(accountPage());
        return;
      }
      userId = session.user.id;
      // Explicit developer mode remains fail-closed before opening any account save.
      if (developerTestRequested) {
        const developerAccess = await transport.giftAccess(userId).catch(() => false);
        if (accountEnded) return;
        if (!developerAccess) {
          alert("Developer testing is not enabled for this account.");
          location.replace("index.html?account=1");
          return;
        }
        authorizedDeveloperTest = true;
      }
      function renderDeveloperControls() {
        if (accountEnded) return;
        const toggle = document.createElement("a");
        toggle.href = developerTestRequested ? "index.html?account=1" : "index.html?account=1&devtest=1";
        toggle.textContent = developerTestRequested ? "EXIT DEVELOPER TEST" : "DEVELOPER TEST";
        document.getElementById("seekerAccountLink")?.after(toggle);
        const battleTestButton = document.createElement("button");
        battleTestButton.type = "button";
        battleTestButton.textContent = "RUN BATTLE SECURITY TEST";
        battleTestButton.setAttribute("aria-label", "Run developer battle security test");
        const battleTestResult = document.createElement("span");
        battleTestResult.setAttribute("role", "status");
        battleTestResult.setAttribute("aria-live", "polite");
        battleTestResult.style.marginLeft = "0.5rem";
        battleTestButton.addEventListener("click", async () => {
          battleTestButton.disabled = true;
          battleTestResult.textContent = "Testing secure battle...";
          try {
            const result = await transport.developerBattleSmokeTest(userId);
            battleTestResult.textContent = result.passed && result.replay_rejected && result.session_cleaned
              ? "PASS: authenticated turn accepted; replay rejected; test session cleaned. No rewards issued."
              : "FAIL: unexpected test response.";
          } catch (error) {
            battleTestResult.textContent = "TEST FAILED: " + (error?.message || "Request failed");
          } finally {
            battleTestButton.disabled = false;
          }
        });
        const balanceLink = document.createElement("a");
        balanceLink.href = "balance.html";
        balanceLink.textContent = "BATTLE BALANCE";
        toggle.after(balanceLink, battleTestButton, battleTestResult);
      }
      if (navigator.locks) {
        await new Promise((resolve, reject) => {
          navigator.locks.request("monster-hunter-account:" + userId, {ifAvailable: true}, lock => {
            if (!lock) {
              reject(Error("This account is already open in another tab."));
              return;
            }
            return new Promise(() => resolve());
          }).catch(reject);
        });
      }
      if (accountEnded) return;
      selectedStorage = accountStorage(localStorage, userId);
      await openAccountSave({
        storage: selectedStorage, transport, userId,
        initialize: (payload, revision) => seedAccount(localStorage, userId, payload, revision),
        isCurrent: () => !accountEnded
      });

      if (accountEnded) return;
      rememberAccount(localStorage, userId);
      if (!testMode) {
        const [{createWildBattleClient}, {renderWildBattlePanel}, {createWildBattleVisuals}] = await Promise.all([
          import("./wild-battle-client.mjs?v=20261222-scanner1"),
          import("./wild-battle-panel.mjs?v=20261225-arena1"),
          import("./wild-battle-visuals.mjs?v=20261227-radiant1")
        ]);
        if (accountEnded) return;
        secureWildPanelRenderer = renderWildBattlePanel;
        secureWildVisualFactory = createWildBattleVisuals;
        secureWild = createWildBattleClient({
          request: body => {
            if (accountEnded) throw Error("Account changed");
            return transport.wildBattle(userId, body);
          }
        });
        secureWildRead = () => transport.read(userId);
        secureWildSync = async () => {
          if(accountEnded||!accountAutosave)return {status:"stopped"};
          const result=await accountAutosave.prepareForScan();
          return accountEnded?{status:"stopped"}:result;
        };
        secureWildReload = async receipt => {
          const remote = await secureWildRead();
          if (accountEnded || !remote || remote.revision < receipt.revision) throw Error("Settled save unavailable");
          const ex = JSON.parse(remote.payload.data.monsterDiscoveryExpansion || "{}");
          if (!(ex.resolvedWildEncounters || []).includes(secureWild.view().encounter.barcode)) throw Error("Encounter receipt missing");
          accountAutosave?.stop();
          replaceAccountSave(selectedStorage,remote.payload,remote.revision,true);
          location.reload();
        };
        verifyRadiantBackup = async monsters => {
          if(accountEnded||!await transport.checkRadiantBackup(userId,monsters)||accountEnded)
            throw Error("This backup contains a Radiant that could not be verified for this account. Reconnect or use the original account.");
        };
        ascensionAccount = window.ScanbornAscensionSession?.connect({
          transport,userId,storage:selectedStorage,isCurrent:()=>!accountEnded,
          prepare:()=>secureWildSync(),readCloud:()=>secureWildRead(),
          install:remote=>{
            replaceAccountSave(selectedStorage,remote.payload,remote.revision,true);
            scanProgressBaseline.set("monsterCollection",remote.payload.data.monsterCollection);
          }
        });
        tokenMarket?.connect({
          read: () => transport.shopWallet(userId),
          spend: (...args) => transport.shopAction(userId, "spend", ...args),
          equip: (...args) => transport.shopAction(userId, "equip", ...args),
          claim: (...args) => transport.shopAction(userId, "claim", ...args),
          apply: wallet => { if (!accountEnded) applyShopWallet(wallet); },
          energy: () => transport.scannerEnergy(userId),
          refreshEnergy: () => refreshScannerEnergy()
        });
        radiantStones = window.ScanbornStones?.connect({
          transport,userId,storage:selectedStorage,guestStorage:localStorage,isCurrent:()=>!accountEnded,
          prepare:()=>secureWildSync(),read:()=>secureWildRead(),
          install:remote=>{
            replaceAccountSave(selectedStorage,remote.payload,remote.revision,true);
            accountAutosave.stop();
            location.reload();
          }
        });
      }
      accountHuntRequest = barcode => transport.communityHunt(userId, barcode);
      accountGiftRequest = () => transport.pendingGifts(userId);
      const giftLink = document.getElementById("accountGiftLink");
      if (giftLink) giftLink.hidden = false;
      requestInviteReward = (action, value) => transport.inviteReward(userId, action, value);
      accountClubRequest = async (action, value, name) => {
        const result = await transport.hunterClub(userId, action, value, name);
        if (!accountEnded && ["create","leave","join"].includes(action)) {
          document.documentElement.removeAttribute("data-st-banner");
          void tokenMarket?.refresh();
        }
        return result;
      };
      accountClubHQ = async (club, event) => {
        if (accountEnded) throw Error("Account changed");
        const state = await transport.clubHQ(userId, club, event);
        if (accountEnded) throw Error("Account changed");
        return state;
      };
      accountClubHub = async (action, payload) => {
        if (accountEnded) throw Error("Account changed");
        const state = await transport.clubHub(userId, action, payload);
        if (accountEnded) throw Error("Account changed");
        if (action === "join" && state?.club) {
          document.documentElement.removeAttribute("data-st-banner");
          void tokenMarket?.refresh();
        }
        return state;
      };
      accountBossRequest = (action, move, attempt) => transport.clubBossHunt(userId, action, move, attempt);
      readBossBadge = () => transport.readClubBossBadge(userId);
      registerAccountScan = (barcode, requestId, locallyClaimed) => transport.registerRandomScanResult(userId, barcode, requestId, locallyClaimed);
      readScannerEnergy = () => transport.scannerEnergy(userId);
      readScannerPanels = includeBattleProgress => transport.scannerPanelReads(userId, includeBattleProgress);
      scannerWeeklyChallenge = (claim) => transport.scannerWeeklyChallenge(userId, claim);
      verifiedBattleWeeklyProgress = () => transport.verifiedBattleWeeklyProgress(userId);
      document.dispatchEvent(new Event("scanborn-scanner-account-ready"));
      const panel = document.getElementById("accountSync");
      const banner = document.getElementById("accountSyncStatus");
      const useCloud = document.getElementById("useCloudSave");
      const useDevice = document.getElementById("useDeviceSave");
      const downloadBackup = document.getElementById("downloadConflictBackup");
      panel.hidden = false;
      downloadBackup.hidden = !selectedStorage.getItem("cloudConflictBackup");
      accountAutosave = autosave({
        storage: selectedStorage, transport, userId,
        // Apply newer data in memory only on idle screens. A battle, active
        // camera, discovery reveal, hidden tab or modal must not be interrupted.
        canReload:()=>recoveryReady&&!document.hidden&&!secureWildPending()&&!currentBattle&&!scannerBusy&&!scannerStarting&&!scannerRevealActive&&
          !document.querySelector("dialog[open]")&&["homeSection","moreSection","settingsSection"].includes(currentSection),
        status(message, choices, comparison) {
          banner.textContent = message;
          const recoveryCloud=document.getElementById("recoveryCloudStatus");
          if(recoveryCloud)recoveryCloud.textContent=message;
          useCloud.hidden = !choices?.cloud;
          useDevice.hidden = !choices?.local;
          const review=document.getElementById("recoverySaveComparison");
          if(review){
            review.hidden=!comparison;
            const describe=value=>value?[value.monsters+" Scanborn",value.coins===null?null:value.coins+" HC",value.wins===null?null:value.wins+" lifetime wins"].filter(Boolean).join(" • "):"Save unavailable";
            document.getElementById("recoveryDeviceSummary").textContent=describe(comparison?.device);
            document.getElementById("recoveryRemoteSummary").textContent=describe(comparison?.cloud);
            const updated=comparison?.cloudUpdatedAt?new Date(comparison.cloudUpdatedAt):null;
            document.getElementById("recoveryRemoteUpdated").textContent=updated&&Number.isFinite(updated.getTime())?"Updated "+updated.toLocaleString():"";
            document.getElementById("recoveryUseCloud").hidden=!choices?.cloud;
            document.getElementById("recoveryUseDevice").hidden=!choices?.local;
            document.getElementById("recoveryChoiceBlocked").hidden=!comparison||!!choices?.cloud||!!choices?.local;
          }
          downloadBackup.hidden = !selectedStorage.getItem("cloudConflictBackup");
        }
      });
      useCloud.onclick = () => {
        if (confirm("Load cloud progress? A backup of this device’s progress will be available here.")) {
          void accountAutosave.resolve("cloud");
        }
      };
      useDevice.onclick = () => {
        if (confirm("Replace cloud progress with this device’s progress? You can download a backup of the previous cloud save here.")) {
          void accountAutosave.resolve("local");
        }
      };
      document.getElementById("recoveryUseCloud").onclick=()=>useCloud.click();
      document.getElementById("recoveryUseDevice").onclick=()=>useDevice.click();
      downloadBackup.onclick = () => {
        const backup = selectedStorage.getItem("cloudConflictBackup");
        if (!backup) return;
        const url = URL.createObjectURL(new Blob([backup], {type: "application/json"}));
        const link = document.createElement("a");
        link.href = url;
        link.download = "scanborn-conflict-backup.json";
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      };
      let saveTimer;
      scheduleAccountSave = (key, previous, current) => {
        if (previous === current || !SAVE_KEYS.includes(key) || secureWildPending()) return;
        if (useCloud.hidden && useDevice.hidden) {
          const message=navigator.onLine===false?"Offline • cloud sync paused":"Progress waiting to sync";
          banner.textContent=message;
          const recoveryCloud=document.getElementById("recoveryCloudStatus");
          if(recoveryCloud)recoveryCloud.textContent=message;
        }
        clearTimeout(saveTimer);
        saveTimer = setTimeout(accountCheckpoint, 1500);
      };
      // Normal players do not need to wait for an optional developer UI permission.
      // No cached permission is trusted, and the server still authorizes every action.
      if (authorizedDeveloperTest) renderDeveloperControls();
      else void transport.giftAccess(userId).then(allowed => {
        if (allowed && !accountEnded) renderDeveloperControls();
      }).catch(() => {});
    } catch (error) {
      alert("Account mode unavailable. " + error.message);
      location.replace(accountPage());
      return;
    }
  }
  async function refreshGiftNotice() {
    if (!accountGiftRequest || giftRefreshBusy || document.hidden) return;
    giftRefreshBusy = true;
    const request = accountGiftRequest;
    try {
      const gifts = await request();
      if (request !== accountGiftRequest) return;
      const count = Array.isArray(gifts) ? gifts.length : 0;
      const link = document.getElementById("accountGiftLink");
      const notice = document.getElementById("giftNotice");
      const noticeLink = document.getElementById("giftNoticeLink");
      if (link) link.textContent = count ? "Gifts (" + count + ")" : "Gifts";
      if (notice) notice.hidden = count === 0;
      globalThis.window?.ScanbornInterfaceFX?.gift(count);
      if (noticeLink) noticeLink.textContent = count === 1
        ? "A gift is waiting! Open your gift inbox."
        : count + " gifts are waiting! Open your gift inbox.";
      if(currentSection==="homeSection")renderHomeRewardCentre();
      else applyRewardNotificationBadges();
    } catch {
      // Gifting is optional; a failed notification check never blocks play or saving.
    } finally {
      giftRefreshBusy = false;
    }
  }
  let communityHunt;
  function getCommunityHunt() {
    return communityHunt ??= import("./community-hunt.mjs?v=20261216-community").then(({createCommunityHunt}) => {
      let publicClient;
      const read = accountHuntRequest
        ? () => accountHuntRequest()
        : async () => {
          if (!publicClient) {
            const {createClient} = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm");
            const {connectCloud} = await import("./cloud-save.mjs?v=20261227-hqa1");
            publicClient = connectCloud(createClient, {anonymous: true}).client;
          }
          const {data, error} = await publicClient.rpc("get_community_hunt");
          if (error) throw error;
          return data;
        };
      return createCommunityHunt({
        read, contribute: accountHuntRequest,
        find: id => document.getElementById(id),
        share: navigator,
        huntLink: new URL("./?hunt=1", location.href).href
      });
    }).catch(error => {
      communityHunt = null;
      throw error;
    });
  }

  async function refreshCommunityHunt() {
    const status = document.getElementById("communityHuntStatus");
    if (testMode) {
      status.textContent = "Community Hunts are unavailable in test mode.";
      return;
    }
    try {
      const hunt = await getCommunityHunt();
      await hunt.refresh();
    } catch {
      status.textContent = "Community progress unavailable. Use Refresh progress to retry.";
      document.getElementById("communityHuntRefresh").onclick=()=>void refreshCommunityHunt();
    }
  }

  async function contributeCommunityScan(barcode, scan) {
    const scanNumber = await scan;
    if (scanNumber === null) return;
    const hunt = await getCommunityHunt();
    await hunt.recordScan(barcode, scanNumber);
  }
  let hunterClubs;
  let bossHunt;
  let bossClubMember = false;
  async function updateBossHunt(member) {
    bossClubMember = member;
    if (!member && !bossHunt) return;
    try {
      bossHunt ??= import("./club-boss-hunt.mjs?v=20261217-worldfx").then(({createClubBossHunt}) => {
        const boss = {...getFamily({familyId: "water"}).forms[2], familyId: "water"};
        const hunter = {...getFamily({familyId: "fire"}).forms[1], familyId: "fire"};
        document.getElementById("clubBossArtwork").replaceChildren(createBattleArtwork(boss, "enemy", false));
        document.getElementById("clubBossHunterArtwork").replaceChildren(createBattleArtwork(hunter, "player", false));
        return createClubBossHunt({
          request: async (action,move,attempt)=>{
            const result=await accountBossRequest(action,move,attempt);
            if(action==="move" && result?.attempt?.turns>attempt?.turns && bossClubMember){
              // Refresh the shared mission totals after an attempt, without
              // making extra club reads between consecutive battle turns.
              if(result.bossHealth===0||result.attempt.health===0||result.attempt.turns>=6){
                if(document.getElementById("hunterClubsSection")?.style.display==="block")
                  void hunterClubs?.then(clubs=>clubs.refresh()).catch(()=>{});
              }
              const own=document.getElementById("clubBossHunterArtwork"),foe=document.getElementById("clubBossArtwork");
              window.scanbornMoves?.play(move==="guard"?own:foe,own,move,"fire");
              if(result.attempt.health<attempt.health)
                setTimeout(()=>window.scanbornMoves?.play(own,foe,result.attempt.turns%3?"Attack":"Heavy Attack","water"),790);
            }
            return result;
          },
          find: id => document.getElementById(id),
          onVisual: state=>globalThis.window?.ScanbornWorldFX?.clubBoss(state)
        });
      });
      const hunt = await bossHunt;
      if (member === bossClubMember) await hunt.showForClub(member);
    } catch {
      bossHunt = null;
      if (bossClubMember) {
        document.getElementById("clubBossArena").hidden = false;
        document.getElementById("clubBossStatus").textContent = "Boss hunt unavailable. Refresh your club to retry.";
      }
    }
  }

  function getHunterClubs() {
    return hunterClubs ??= import("./hunter-clubs.mjs?v=20261227-growth1").then(({createHunterClubs}) =>
      createHunterClubs({
        request: accountClubRequest,
        requestHub: accountClubHub,
        requestHQ: accountClubHQ,
        find: id => document.getElementById(id),
        copy: code => navigator.clipboard.writeText(code),
        share: navigator.share?.bind(navigator),
        pageUrl: location.href,
        onJoin: completeClubInvite,
        defaultName: () => expansion.profile?.name || "",
        onMembership: member => void updateBossHunt(member),
        onVisual: club=>globalThis.window?.ScanbornWorldFX?.club(club),
        confirmLeave: lastMember => confirm(lastMember
          ? "Leave this club? The club will close because you are its last member."
          : "Leave this club?")
      })
    ).catch(error => {
      hunterClubs = null;
      throw error;
    });
  }

  function completeClubInvite() {
    if (!pendingClubCode || !inviteIssueChecked) return;
    pendingClubCode = "";
    clubInvite.rememberAccountInvite("");
    launchParams.delete("invite");
    const url = new URL(location.href);
    url.searchParams.delete("invite");
    history.replaceState(history.state, "", url);
    document.getElementById("hunterClubInvite").value = "";
    document.getElementById("seekerAccountLink").href = "account.html";
  }

  async function openHunterClubs(initialTab) {
    const panel = document.getElementById("hunterClubPanel");
    if (!accountClubRequest) {
      document.getElementById("hunterClubSignIn").hidden = testMode;
      if (!testMode) {
        const scene = document.getElementById("clubScene");
        if (scene && !scene.firstChild) {
          try {
            const {banner} = await import("./club-art.mjs?v=20261227-club2");
            if (!scene.firstChild) scene.innerHTML = banner();
          } catch {} // Keep sign-in available even without decorative artwork.
        }
        return;
      }
      panel.hidden = false;
      document.getElementById("hunterClubStatus").textContent = "Seeker Clubs are unavailable in test mode.";
      document.getElementById("hunterClubRefresh").hidden = true;
      return;
    }
    panel.hidden = false;
    try {
      await refreshInviteReward();
      const clubs = await getHunterClubs();
      if (!accountClubRequest) return;
      closeClubHub = clubs.disconnect;
      await clubs.refresh(initialTab);
    } catch {
      document.getElementById("hunterClubStatus").textContent = "Seeker Clubs are unavailable. Use Refresh club to retry.";
      document.getElementById("hunterClubRefresh").onclick=()=>void openHunterClubs();
    }
  }

  async function refreshInviteReward() {
    const box = document.getElementById("inviteGift");
    const ticket = document.getElementById("inviteGiftTicket");
    const message = document.getElementById("inviteGiftMessage");
    try {
      const reward = await requestInviteReward(pendingClubCode ? "issue" : "read", pendingClubCode);
      if (pendingClubCode) inviteIssueChecked = true;
      if (!reward || reward.redeemed || barcodeClaimed(reward.barcode)) {
        box.hidden = true;
        return;
      }
      const {drawInviteBarcode} = await import("./invite-barcode.mjs?v=137.8.35");
      drawInviteBarcode(document.getElementById("inviteGiftBars"), reward.barcode);
      document.getElementById("inviteGiftNumber").textContent = reward.barcode;
      document.getElementById("scanInviteGift").onclick = () => {
        window.showSection("scannerSection");
        void processDailyScan(reward.barcode);
      };
      message.textContent = "Scan once to discover a random Epic Scanborn.";
      ticket.hidden = false;
      box.hidden = false;
    } catch {
      if (pendingClubCode) {
        message.textContent = "Could not load your reward barcode. Reopen Seeker Clubs to retry.";
        box.hidden = false;
        ticket.hidden = true;
      }
    }
  }

  function startSharedScan() {
    if(developerScannerSandbox())return {community:null,club:null};
    return {
      community: accountHuntRequest
        ? getCommunityHunt().then(hunt => hunt.newScan()).catch(() => null) : null,
      club: accountClubRequest
        ? getHunterClubs().then(clubs => clubs.newScan()).catch(() => null) : null
    };
  }

  function countSharedDiscovery(barcode, scan) {
    if (scan.community) void contributeCommunityScan(barcode, scan.community);
    if (scan.club) void scan.club.then(async number => {
      if (number !== null) {
        const clubs = await getHunterClubs();
        await clubs.recordScan(barcode, number);
      }
    });
  }
  const baseStorage = testMode
    ? {getItem: key => sandbox.get(key) ?? null, setItem: (key, value) => sandbox.set(key, String(value)), removeItem: key => sandbox.delete(key)}
    : selectedStorage;
  const recoveryProgressKeys=new Set(["monsterCollection","monsterBestiary","monsterInventory","monsterRewardBarcodes",
    "monsterRegionProgress","monsterRegionBossMedals","monsterChampionshipWins","monsterHunterEconomy","monsterHunterMissions","monsterDiscoveryExpansion"]);
  // Detect other-tab progress writes before settling a receipt. Never let a
  // stale in-memory collection overwrite a newer device save.
  const scanProgressBaseline=new Map();
  try{for(const key of recoveryProgressKeys)scanProgressBaseline.set(key,baseStorage.getItem(key));}catch{}
  function scanProgressCurrent(){
    try{return scanProgressBaseline.size===recoveryProgressKeys.size&&
      [...recoveryProgressKeys].every(key=>baseStorage.getItem(key)===scanProgressBaseline.get(key));}catch{return false;}
  }
  // The verified account preflight may confirm an independent coin-only
  // update. Never adopt collection, inventory, mission or other stale state.
  function scanCoinChange(){
    try{
      if(!economyWritable||missionState.seekerPendingRank||scanProgressBaseline.size!==recoveryProgressKeys.size)return null;
      if([...recoveryProgressKeys].some(key=>key!==economyKey&&baseStorage.getItem(key)!==scanProgressBaseline.get(key)))return null;
      const raw=baseStorage.getItem(economyKey),balance=JSON.parse(raw);
      if(raw===null||!Number.isSafeInteger(balance)||balance<0)return null;
      return {raw,balance};
    }catch{return null;}
  }
  function reconcileScanCoins(change,remote){
    try{
      const current=scanCoinChange();
      if(!change||!current||current.raw!==change.raw||JSON.parse(remote?.payload?.data?.[economyKey])!==change.balance)return false;
      hunterCoins=change.balance;
      scanProgressBaseline.set(economyKey,change.raw);
      document.querySelectorAll(".hunter-balance").forEach(el=>el.textContent=hunterCoins+" HC");
      return scanProgressCurrent();
    }catch{return false;}
  }
  let recoveryReady=false,localCheckpointTimer;
  function progressChanged(key,previous,current){
    if(previous===current||!recoveryProgressKeys.has(key))return;
    if(scheduleAccountSave)scheduleAccountSave(key,previous,current);
    else if(recoveryReady){
      clearTimeout(localCheckpointTimer);
      localCheckpointTimer=setTimeout(()=>{
        checkpointSave();
        if(currentSection==="settingsSection")renderRecoveryPanel();
      },1500);
    }
  }
  const gameStorage = !testMode ? {
    getItem: key => baseStorage.getItem(key),
    setItem(key, value) {
      const previous = baseStorage.getItem(key);
      baseStorage.setItem(key, value);
      if(recoveryProgressKeys.has(key))scanProgressBaseline.set(key,String(value));
      progressChanged(key, previous, String(value));
    },
    removeItem(key) {
      const previous = baseStorage.getItem(key);
      baseStorage.removeItem(key);
      if(recoveryProgressKeys.has(key))scanProgressBaseline.set(key,null);
      progressChanged(key, previous, null);
    }
  } : baseStorage;
  // Device-local display settings: no changes to collection or battle saves.
   const textSizeSelect=document.getElementById("accessibilityTextSize");
   const reduceMotionCheckbox=document.getElementById("accessibilityReduceMotion");
   const accessibilityStatus=document.getElementById("accessibilitySettingsStatus");
   const contrastCheckbox=document.getElementById("accessibilityHighContrast");
   const battleLayoutSelect=document.getElementById("accessibilityBattleLayout");
   const battleControlGroup=document.getElementById("battleControls");
   const compactControlParent=battleControlGroup?.parentElement;
   const comfortableControlParent=document.getElementById("comfortableBattleControls");
   function reducedMotionRequested(){
     return Boolean(document.documentElement?.classList?.contains?.("scanborn-reduced-motion")||
       window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
   }
   function applyAccessibilitySettings(){
     const root=document.documentElement || document.body;
     if(!root?.classList || !textSizeSelect || !reduceMotionCheckbox)return;
     for(const [name,enabled] of [["scanborn-large-text",textSizeSelect.value==="large"],["scanborn-reduced-motion",reduceMotionCheckbox.checked]]){
       if(enabled)root.classList.add(name);else root.classList.remove(name);
     }
     root.classList.toggle("scanborn-high-contrast",Boolean(contrastCheckbox?.checked));
     window.ScanbornMotion?.setReducedMotion?.(reducedMotionRequested());
     const comfortable=battleLayoutSelect?.value==="comfortable";
     root.classList.toggle("scanborn-comfortable-controls",comfortable);
     if(compactControlParent&&comfortableControlParent&&battleControlGroup){
       const destination=comfortable?comfortableControlParent:compactControlParent;
       if(battleControlGroup.parentElement!==destination)destination.append(battleControlGroup);
       comfortableControlParent.hidden=!comfortable;
     }
   }
   try{
     textSizeSelect.value=gameStorage.getItem("scanbornTextSize")==="large"?"large":"normal";
     reduceMotionCheckbox.checked=gameStorage.getItem("scanbornReducedMotion")==="on";
     if(contrastCheckbox)contrastCheckbox.checked=gameStorage.getItem("scanbornHighContrast")==="on";
     if(battleLayoutSelect)battleLayoutSelect.value=gameStorage.getItem("scanbornBattleButtonLayout")==="comfortable"?"comfortable":"compact";
   }catch(error){}
   applyAccessibilitySettings();
   textSizeSelect.addEventListener("change",()=>{
     applyAccessibilitySettings();
     try{gameStorage.setItem("scanbornTextSize",textSizeSelect.value);accessibilityStatus.textContent="Text size saved on this device.";}
     catch(error){accessibilityStatus.textContent="Text size changed for this session; storage unavailable.";}
   });
   battleLayoutSelect?.addEventListener("change",()=>{
     applyAccessibilitySettings();
     try{gameStorage.setItem("scanbornBattleButtonLayout",battleLayoutSelect.value);accessibilityStatus.textContent="Battle button layout saved on this device.";}
     catch(error){accessibilityStatus.textContent="Battle layout changed for this session; storage unavailable.";}
   });
   reduceMotionCheckbox.addEventListener("change",()=>{
     applyAccessibilitySettings();
     updateNativeMotionPreference();
     try{gameStorage.setItem("scanbornReducedMotion",reduceMotionCheckbox.checked?"on":"off");accessibilityStatus.textContent="Movement preference saved on this device.";}
     catch(error){accessibilityStatus.textContent="Movement setting changed for this session; storage unavailable.";}
   });
   contrastCheckbox?.addEventListener("change",()=>{
     applyAccessibilitySettings();
     try{gameStorage.setItem("scanbornHighContrast",contrastCheckbox.checked?"on":"off");accessibilityStatus.textContent="Contrast preference saved on this device.";}
     catch(error){accessibilityStatus.textContent="Contrast changed for this session; storage unavailable.";}
   });
   const vibrationButton=document.getElementById("vibrationToggle");
  let vibrationEnabled=false;
  try{vibrationEnabled=gameStorage.getItem("monsterHunterVibration")==="on";}catch(e){}
  function gameVibrate(pattern){if(vibrationEnabled&&typeof navigator.vibrate==="function"){try{navigator.vibrate(pattern);}catch(e){}}}
  function renderVibration(){vibrationButton.hidden=typeof navigator.vibrate!=="function";vibrationButton.textContent=vibrationEnabled?"VIBRATION ON":"VIBRATION OFF";vibrationButton.setAttribute("aria-pressed",String(vibrationEnabled));}
  vibrationButton.onclick=()=>{vibrationEnabled=!vibrationEnabled;try{gameStorage.setItem("monsterHunterVibration",vibrationEnabled?"on":"off");}catch(e){}renderVibration();if(vibrationEnabled)gameVibrate(25);else if(typeof navigator.vibrate==="function")navigator.vibrate(0);};
  renderVibration();
  const soundKey="monsterHunterSound",soundVolumeKey="scanbornSoundVolume";
  let soundEnabled=false,audioContext=null,soundMaster=null,soundVolume=100;
  try{
    soundEnabled=gameStorage.getItem(soundKey)==="on";
    const saved=gameStorage.getItem(soundVolumeKey);
    if(saved!==null&&Number.isFinite(Number(saved)))soundVolume=Math.max(0,Math.min(100,Math.round(Number(saved))));
  }catch(e){}
  const soundButton=document.getElementById("soundToggle"),soundSlider=document.getElementById("soundVolume"),soundValue=document.getElementById("soundVolumeValue");
  function renderSoundSetting(){
    soundButton.textContent=soundEnabled?"🔊 SOUND ON":"🔇 SOUND OFF";soundButton.setAttribute("aria-pressed",String(soundEnabled));
    if(soundSlider)soundSlider.value=String(soundVolume);
    if(soundValue)soundValue.textContent=soundVolume+"%";
  }
  function unlockAudio(){
    if(!soundEnabled||document.hidden)return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      if(!audioContext||audioContext.state==="closed"){
        const next=new Audio();let master;
        try{master=next.createGain();master.gain.value=soundVolume/100;master.connect(next.destination);}
        catch(error){next.close()?.catch(()=>{});return;}
        audioContext=next;soundMaster=master;
      }
      if(audioContext.state!=="running")audioContext.resume().catch(()=>{});
    }catch(e){}
  }
  function closeSound(){
    const old=audioContext;audioContext=null;soundMaster=null;
    try{old?.close()?.catch(()=>{});}catch(e){}
  }
  function setSoundVolume(value){
    if(!Number.isFinite(Number(value)))return;
    soundVolume=Math.max(0,Math.min(100,Math.round(Number(value))));
    try{gameStorage.setItem(soundVolumeKey,String(soundVolume));}catch(e){}
    if(soundMaster&&audioContext)try{
      const now=audioContext.currentTime;soundMaster.gain.cancelScheduledValues(now);soundMaster.gain.setTargetAtTime(soundVolume/100,now,.025);
    }catch(e){}
    renderSoundSetting();
  }
  // One effects-only output; the music player uses a separate AudioContext.
  // Native creature and signature effects use this same mixer instead of bypassing it.
  if(globalThis.window)window.ScanbornSound={
    context:()=>soundEnabled?audioContext:null,
    output:context=>soundEnabled&&context===audioContext?soundMaster:null,
    status:()=>({enabled:soundEnabled,volume:soundVolume})
  };
  // The tower, tuning posts and underwater answer share the existing effects
  // mixer. Inharmonic partials give each impact a short metallic decay.
  function playCoveSound(kind){
    if(!soundEnabled||soundVolume<=0||document.hidden)return;
    const strike={tower:[218,3.1,.095],echo:[103,2.3,.10],small:[489,1.45,.064],glass:[762,.64,.044],forge:[308,.75,.06]}[kind];
    if(!Array.isArray(strike))return;
    unlockAudio();
    if(!audioContext||!soundMaster)return;
    try{
      const [hz,duration,level]=strike,start=audioContext.currentTime;
      for(const [ratio,weight,length] of [[1,1,1],[2.006,.55,.76],[2.41,.37,.45],[3.17,.26,.25],[4.19,.11,.18]]){
        const wave=audioContext.createOscillator(),amp=audioContext.createGain();
        wave.frequency.value=hz*ratio;
        amp.gain.setValueAtTime(.0001,start);
        amp.gain.exponentialRampToValueAtTime(level*weight,start+(kind==='echo'?.084:.008));
        amp.gain.exponentialRampToValueAtTime(.0001,start+duration*length);
        wave.connect(amp);amp.connect(soundMaster);wave.start(start);wave.stop(start+duration*length+.02);
        wave.onended=()=>{wave.disconnect();amp.disconnect()};
      }
    }catch{ /* A closing audio device never blocks story progress. */ }
  }
  const soundPatterns={
    ui:[[660,.065,0],[880,.075,.045]],
    scan:[[880,.07,0],[1175,.08,.08]],
    common:[[523,.12,0]],uncommon:[[523,.1,0],[659,.13,.1]],rare:[[523,.1,0],[659,.1,.1],[784,.16,.2]],
    epic:[[440,.12,0],[659,.12,.12],[880,.22,.24]],legendary:[[523,.14,0],[659,.14,.14],[784,.14,.28],[1047,.3,.42]],
    mythical:[[262,.2,0],[392,.2,.15],[523,.2,.3],[784,.2,.45],[1047,.4,.6]],
    hit:[[150,.12,0]],fire:[[180,.16,0],[95,.12,.05]],water:[[420,.1,0],[650,.12,.08]],earth:[[90,.18,0],[130,.12,.05]],electric:[[920,.06,0],[420,.08,.06]],
    guard:[[330,.13,0],[220,.13,.08]],heal:[[440,.12,0],[660,.18,.12]],
    boss:[[110,.22,0],[147,.22,.2],[110,.35,.4]],evolution:[[392,.15,0],[523,.15,.15],[659,.15,.3],[784,.3,.45]],
    egg:[[330,.08,0],[440,.08,.15],[660,.2,.3]],reward:[[659,.1,0],[880,.2,.1]],victory:[[523,.12,0],[659,.12,.12],[784,.12,.24],[1047,.35,.36]],defeat:[[392,.2,0],[330,.2,.2],[262,.3,.4]]
  };
  function playGameSound(name){
    if(!soundEnabled||soundVolume<=0||!soundMaster||!audioContext||audioContext.state!=="running")return;
    try{const now=audioContext.currentTime;for(const [freq,duration,delay] of soundPatterns[name]||soundPatterns.common){
      const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
      oscillator.type=["hit","fire","earth","electric","boss"].includes(name)?"triangle":"sine";
      oscillator.frequency.setValueAtTime(freq,now+delay);
      gain.gain.setValueAtTime(.0001,now+delay);gain.gain.exponentialRampToValueAtTime(.045,now+delay+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+delay+duration);
      oscillator.connect(gain);gain.connect(soundMaster);oscillator.start(now+delay);oscillator.stop(now+delay+duration+.02);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
    }}catch(e){}
  }
  renderSoundSetting();
  globalThis.window?.ScanbornMusic?.init(gameStorage);
  soundButton.addEventListener("click",()=>{soundEnabled=!soundEnabled;try{gameStorage.setItem(soundKey,soundEnabled?"on":"off");}catch(e){}renderSoundSetting();if(soundEnabled){unlockAudio();audioContext?.resume().then(()=>playGameSound("reward")).catch(()=>{});}else closeSound();});
  soundSlider?.addEventListener("input",()=>setSoundVolume(soundSlider.value));
  document.addEventListener("pointerdown",unlockAudio,{passive:true});
  document.addEventListener("touchend",unlockAudio,{passive:true});
  document.addEventListener("keydown",unlockAudio);
  document.addEventListener("click",unlockAudio);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)closeSound();});
  window.addEventListener?.("pagehide",closeSound);
  document.addEventListener("click",event=>{const button=event.target?.closest?.(".main-navigation button, .home-actions button, .home-scan");if(!button||button.disabled)return;playGameSound("ui");gameVibrate(12);});
  if(testMode){
    const put=(k,v)=>gameStorage.setItem(k,JSON.stringify(v));
    const ids=["fire","water","nature","ice","mythfire","mythwater","mythearth","mythelectric"];
    put("monsterCollection",ids.map((familyId,i)=>({barcode:"TEST-"+i,familyId,rarity:i>=4?"Mythical":"Legendary",level:55,xp:0,attack:133,defence:79})));
    put("monsterInventory",{potion:20,battery:20,shield:20,training:20,crystal:20});
    put("monsterHunterEconomy",10000);
    put("monsterRegionProgress",4);put("monsterRegionBossMedals",[0,1,2,3]);
    const claims={};
    ["fang","armour","core","amulet","amplifier","orb","relic","charm"].forEach((gear,i)=>claims["TEST-GEAR-"+i]={kind:"equipment",gear,tier:4});
    claims["TEST-BOSS"]={kind:"secret",family:"fire"};
    claims["TEST-SKIN"]={kind:"skin",family:"fire",variant:0};
    put("monsterDiscoveryExpansion",{claims,equipped:{},eggs:{},skins:{}});
    document.getElementById("testBanner").hidden=false;
    if (developerTestRequested) {
      const banner=document.getElementById("testBanner");
      banner.querySelector("strong").textContent="DEVELOPER TEST MODE — YOUR ACCOUNT";
      banner.querySelector("p").textContent="Temporary test progress. Your real collection and cloud save remain unchanged.";
      banner.querySelector("a").href="index.html?account=1";
    }
    document.getElementById("backupCollectionButton").disabled=true;
    document.getElementById("restoreCollectionButton").disabled=true;
    document.getElementById("exportRecoveryButton").disabled=true;
  }

  const primarySections = ["homeSection", "collectionSection", "scannerSection", "battleSection", "moreSection"];
  let currentSection;
  const sectionNames={homeSection:"Home",collectionSection:"Monsters",scannerSection:"Rift Scanner",battleSection:"Battle",moreSection:"menu",firstHuntSection:"First Hunt",bestiarySection:"BornDex",inventorySection:"Inventory",adventureSection:"Adventure",marketplaceSection:"Market",missionsSection:"Missions",profileSection:"Seeker Profile",researchSection:"Genesis Lab",breedingSection:"Breeding Centre",trainingSection:"Training Centre",settingsSection:"Settings",helpSection:"Help & tips",communityHuntSection:"Community Hunt",hunterClubsSection:"Seeker Clubs"};
  let returnTrail=[];
  let returningToSection=false;
  function emptyGameState(message,label,action){
    const panel=document.createElement("div");panel.className="game-empty-state";
    const hint=document.createElement("p");hint.textContent=message;
    const button=document.createElement("button");button.type="button";button.textContent=label;
    button.onclick=action;panel.append(hint,button);return panel;
  }
  let firstHuntCamera = false;
  let scannerRevealActive=false, scannerRevealAcknowledged=false;
  function renderNewSeekerGuide(){
    const guide=document.getElementById("newSeekerGuide");
    if(!guide)return;
    let preference="";
    try{preference=gameStorage.getItem("scanbornBeginnerTipsHidden")||"";}catch(error){}
    const hasMonster=collection.length+donatedMonsters.length>0;
    const hasWon=Number(missionState.lifetimeWins||0)>0;
    const hasScanned=uniqueDiscoveryCount()>0;
    guide.hidden=testMode||preference==="yes"||(hasWon&&hasScanned&&preference!=="show");
    if(guide.hidden)return;
    const help=document.getElementById("newSeekerHelp");
    const next=document.getElementById("newSeekerNext");
    const steps=[
      ["newSeekerScan",hasMonster||hasWon,"Discover your first Scanborn."],
      ["newSeekerBattle",hasWon,"Win your first battle to earn EXP."],
      ["newSeekerRetail",hasScanned,"Discover a retail barcode (the starter does not count)."]
    ];
    for(const [id,done,label] of steps)document.getElementById(id).textContent=(done?"✓ Complete: ":"○ ")+label;
    document.getElementById("newSeekerProgress").textContent=steps.filter(step=>step[1]).length+" of "+steps.length+" steps complete";
    if(!hasMonster&&!hasWon){
      const starter=firstHuntAvailable();
      help.textContent=starter?"Use your free starter barcode — no camera needed.":"Scan a product to find a Scanborn.";
      next.textContent=starter?"Open First Hunt":"Open Rift Scanner";
      next.onclick=()=>window.showSection(starter?"firstHuntSection":"scannerSection");
    }else if(!hasWon){
      const ready=Boolean(firstBattleMonster());
      help.textContent=ready?"Try your first battle. Check the Scanborn’s moves and build Signal to use charged attacks.":"Move a Scanborn into your active collection to prepare for battle.";
      next.textContent=ready?"Start first battle":"View my Scanborn";
      next.onclick=()=>{
        if(secureWildPending()||pendingWildEncounter||expansion.pendingWildBarcode){window.showSection("battleSection");return;}
        if(firstBattleMonster()&&!missionState.lifetimeWins)startFirstBattle();
        else window.showSection("collectionSection");
      };
    }else if(!hasScanned){
      help.textContent="Your first win is complete. Try scanning a barcode from an everyday product.";
      next.textContent="Open Rift Scanner";
      next.onclick=()=>window.showSection("scannerSection");
    }else{
      help.textContent="You're ready to explore! Check missions and train your Scanborn as you find EXP items.";
      next.textContent="View missions";
      next.onclick=()=>window.showSection("missionsSection");
    }
  }
  const dismissBeginnerTips=document.getElementById("newSeekerDismiss");
  if(dismissBeginnerTips)dismissBeginnerTips.onclick=()=>{
    document.getElementById("newSeekerGuide").hidden=true;
    try{gameStorage.setItem("scanbornBeginnerTipsHidden","yes");}catch(error){}
  };
  document.getElementById("helpReopenGuide").onclick=()=>{
    if(testMode)return;
    try{gameStorage.setItem("scanbornBeginnerTipsHidden","show");}catch(error){}
    window.showSection("homeSection");
  };
  function filterGameHelp(){
    const query=document.getElementById("gameHelpSearch").value.trim().toLowerCase();
    const words=query.split(/\s+/).filter(Boolean);
    let visible=0;
    document.querySelectorAll("#gameHelpTopics details").forEach(topic=>{
      const content=((topic.dataset.keywords||"")+" "+topic.textContent).toLowerCase();
      const matches=words.every(word=>content.includes(word));
      topic.hidden=!matches;
      if(matches){visible++;if(words.length)topic.open=true;}
    });
    document.getElementById("gameHelpStatus").textContent=visible?visible+" help topic"+(visible===1?"":"s"):"No matching topics. Try scanner, EXP, battle or save.";
  }
  document.getElementById("gameHelpSearch").addEventListener("input",filterGameHelp);
  document.getElementById("gameHelpClear").onclick=()=>{
    const field=document.getElementById("gameHelpSearch");
    field.value="";
    filterGameHelp();
    field.focus();
  };
  for(const button of document.querySelectorAll?.("[data-settings-target]")||[]){
    button.onclick=()=>{
      const heading=document.getElementById(button.dataset.settingsTarget);
      heading?.scrollIntoView?.({block:"start"});heading?.focus?.({preventScroll:true});
    };
  }
  for(const button of document.querySelectorAll?.("[data-help-query]")||[]){
    button.onclick=()=>{
      const field=document.getElementById("gameHelpSearch");
      if(field){field.value=button.dataset.helpQuery;filterGameHelp();field.focus?.();}
    };
  }
  window.openMonsterReserve = function() {
    window.showSection("collectionSection");
    showReserveTab(true);
  };

    let onlineNativeActive=false;
  window.showSection = function(sectionId, initialTab) {
    if(onlineNativeActive)return; // Online screen owns its controls until the server match is left.
    // The confirmed discovery owns the screen until Next.
    if(scannerRevealActive)return;
    // Leaving a live story fight through the normal game menu abandons it.
    // Invalidate queued turns so a parked world cannot receive a late win.
    if(currentSection==="battleSection"&&currentBattle?.arenaEncounter){
      const leaving=currentBattle;
      currentBattle=null;
      if(pacedBattle===leaving){
        pacedBattle=null;
        battleArena.removeAttribute("aria-busy");
      }
      if(leaving.moon)clearMoonArena();
      if(leaving.crater)clearCraterArena();
      if(leaving.roots)clearRootheartArena();
      if(leaving.spire)clearSpireArena();
      if(leaving.frost)clearFrostArena();
      if(leaving.tempest)clearTempestArena();
      if(leaving.archon)clearArchonArena();
      if(leaving.fen)clearFenArena();
      if(leaving.prism)clearPrismArena();
      if(leaving.quiet)clearQuietArena();
      if(leaving.caldera)clearBellArena();
      if(leaving.solar)clearSolarArena();
      if(leaving.vault)clearVaultArena();
      if(leaving.port)clearPortArena();
      settleArenaEncounter(leaving,false);
      battleArena.style.display="none";
      battleAgainButton.hidden=false;
      globalThis.window?.ScanbornTransitions?.reset();
    }
    if(secureWildPending())sectionId="battleSection";
    if(sectionId==="scannerSection"&&expansion.pendingWildBarcode){restoreWildEncounter();sectionId="battleSection";}
    if (currentSection === "scannerSection" && scannerStarting && scanner) {
      pendingScannerSection = sectionId === "scannerSection" ? null : sectionId;
      return;
    }
    if (sectionId === "homeSection") {
      renderHunterIdentity(document.getElementById("homeSection"), "homeHunterIdentity");
      renderNewSeekerGuide();
      renderStoryHome();
      renderHomeRewardCentre();
      renderHomeDailyDashboard();
      document.getElementById("firstHuntBattle").hidden = testMode ||
        Boolean(expansion.firstHuntDismissed || missionState.lifetimeWins || !firstBattleMonster());
    }
    if (sectionId !== "scannerSection") {
      firstHuntCamera = false;
      if (currentSection === "scannerSection"){scannerPhotoGeneration++;suspendScannerCamera();}
    }
    if(currentSection==="bestiarySection"&&sectionId!==currentSection) bestiaryScroll=window.scrollY||0;
    if(currentSection==="collectionSection"&&sectionId!==currentSection){
      if(document.getElementById("bulkReleaseDialog")?.open)closeBulkRelease();
      rememberCollectionScroll();
      const profile=document.getElementById("collectionProfile");
      if(profile){profile.hidden=true;profile.replaceChildren();}
    }
    const firstHuntOpen = sectionId === "firstHuntSection";
    document.getElementById("mainGameNav").hidden = firstHuntOpen || firstHuntCamera;
    document.getElementById("firstHuntCameraGuide").hidden = !firstHuntCamera;
    const sections = [
      "firstHuntSection",
      "scannerSection",
      "collectionSection",
      "bestiarySection",
      "inventorySection",
      "battleSection"
    ];

    if (document.getElementById("homeSection")) sections.push("homeSection","moreSection");
    if (document.getElementById("adventureSection")) sections.push("adventureSection");
    if (document.getElementById("marketplaceSection")) sections.push("marketplaceSection");
    if (document.getElementById("missionsSection")) sections.push("missionsSection");
    if (document.getElementById("profileSection")) sections.push("profileSection");

    if (document.getElementById("researchSection")) sections.push("researchSection");
    if (document.getElementById("breedingSection")) sections.push("breedingSection");
    if (document.getElementById("trainingSection")) sections.push("trainingSection");
    if (document.getElementById("settingsSection")) sections.push("settingsSection");
    if (document.getElementById("helpSection")) sections.push("helpSection");
    if (document.getElementById("communityHuntSection")) sections.push("communityHuntSection");
    if (document.getElementById("hunterClubsSection")) sections.push("hunterClubsSection");
    const secondary = !primarySections.includes(sectionId);
    document.getElementById("secondaryPageNav").hidden = firstHuntOpen || !secondary;
    if(!secondary||firstHuntOpen)returnTrail=[];
    else if(currentSection!==sectionId&&!returningToSection){
      if(!currentSection||currentSection==="firstHuntSection")returnTrail=["moreSection"];
      else if(primarySections.includes(currentSection))returnTrail=[currentSection];
      else if(returnTrail.includes(sectionId))returnTrail=returnTrail.slice(0,returnTrail.indexOf(sectionId));
      else returnTrail=[...returnTrail,currentSection].slice(-12);
    }
    const secondaryBack=document.getElementById("secondaryBackButton");
    if(secondaryBack){
      const destination=returnTrail.at(-1)||"moreSection";
      secondaryBack.textContent="‹ Back to "+(sectionNames[destination]||"menu");
      secondaryBack.onclick=()=>{
        const target=returnTrail.pop()||"moreSection";
        returningToSection=true;
        try{window.showSection(target);}finally{returningToSection=false;}
      };
    }
    document.querySelectorAll(".main-navigation button[data-section]").forEach(button => {
      const active = button.dataset.section === sectionId || (button.dataset.section === "moreSection" && secondary);
      button.setAttribute("aria-current", active ? "page" : "false");
    });
    sections.forEach(id => {
      document.getElementById(id).style.display =
        id === sectionId ? "block" : "none";
    });

    document.getElementById("monsterPanel").style.display =
      sectionId === "scannerSection" && scannerHasResult && !scannerRevealAcknowledged && !firstHuntCamera ? "block" : "none";
    if (sectionId === "missionsSection") renderMissions();
    if (sectionId === "communityHuntSection") void refreshCommunityHunt();
    if (sectionId === "hunterClubsSection") {
      void tokenMarket?.refresh();
      void openHunterClubs(initialTab || "open");
    }
    if (sectionId === "profileSection") renderHunterProfile();

    if (sectionId === "researchSection") renderResearch();
    if (sectionId === "breedingSection") renderBreeding();
    if (sectionId === "trainingSection") renderTrainingCentre();
    if (sectionId === "marketplaceSection") {
      renderMarketplace();
      tokenMarket?.open(initialTab);
    } else tokenMarket?.leave();
    if (sectionId === "settingsSection") renderRecoveryPanel();
    if (sectionId === "helpSection") {document.getElementById("helpReopenGuide").hidden=testMode;filterGameHelp();}
    if (sectionId === "adventureSection") renderAdventure();
    if (sectionId === "collectionSection" && collectionViewDirty) renderCollection(true);
    if (sectionId === "bestiarySection") renderBestiary();
    if (sectionId === "inventorySection") renderInventory();
    if(typeof currentBattle!=="undefined"&&(currentBattle?.autoEnabled||currentBattle?.autoChainTimer!=null))stopEasyBattle(currentBattle,"Auto paused — left battle.");
    globalThis.window?.ScanbornBattleFX?.reset();
    globalThis.window?.ScanbornWeather?.sync(null);
    if (sectionId === "battleSection") {
      document.getElementById("firstBattleTip").hidden = true;
      renderBattleSelection(Boolean(pendingWildEncounter));
      battleSetup.style.display = "block";
      battleArena.style.display = "none";
      showBattleSetupStep(pendingWildEncounter ? "squad" : "modes");
      if(secureWildPending())renderSecureWild();
    }
    const changedSection=currentSection!==sectionId;
    // A foreground system event can take over from the story. The world stays mounted.
    if(changedSection && lostChart?.playing())lostChart.suspend();
    if(changedSection&&currentSection==="inventorySection"){document.getElementById("trainingTarget").hidden=true;closeInventoryDisclosures();}
    if (changedSection) window.scrollTo?.(0, 0);
    const previousSection=currentSection;
    currentSection = sectionId;
    if(sectionId!=="battleSection"||!secureWildPending())globalThis.window?.ScanbornMusic?.scene(sectionId==="scannerSection"?"scanner":sectionId==="battleSection"&&pendingWildEncounter?"wild":"home",changedSection);
    if(sectionId==="homeSection"){renderHomeEnergy();renderVisibleDailyPlay();}
    if(changedSection&&sectionId==="collectionSection")restoreCollectionScroll();
    if(changedSection&&sectionId==="bestiarySection")window.scrollTo?.(0,bestiaryScroll);
    if(sectionId==="scannerSection"){
      refreshVisibleScannerPanels(true);
      renderPendingScanRecovery();
      renderDiscoveryHistory();
      renderScannerCountdowns();
      // Warm the decoder only on the scanner screen, never on Home or BornDex.
      void loadScannerLibrary().catch(()=>{});
    }
    pauseCreatureAnimations();
    const section=document.getElementById(sectionId);
    if(section&&changedSection){
      section.setAttribute("tabindex","-1");
      section.setAttribute("aria-label",sectionNames[sectionId]||"Game");
      // Do not steal focus at boot or scroll away from a remembered collection position.
      if(previousSection)section.focus?.({preventScroll:true});
    }
    if(globalThis.window?.ScanbornWorldFX)globalThis.window.ScanbornWorldFX.section(section,previousSection,sectionId,Boolean(scannerStarting||firstHuntCamera));
    else if(section&&!reducedMotionRequested()&&typeof section.animate==="function"){section.getAnimations?.().forEach(a=>a.cancel());section.animate([{opacity:.65,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:180,easing:"ease-out"});}
    globalThis.window?.ScanbornInterfaceFX?.section();
    globalThis.window?.ScanbornPolishFX?.section();
  };
  const startButton = document.getElementById("startButton");
  const stopButton = document.getElementById("stopButton");
  const barcodeNumber = document.getElementById("barcodeNumber");
  const statusText = document.getElementById("status");
  const monsterPanel = document.getElementById("monsterPanel");
  const collectionCount = document.getElementById("collectionCount");
  const collectionList = document.getElementById("collectionList");
  let collectionViewDirty=true;
  const collectionCardRecords=new WeakMap();
  const bestiaryList = document.getElementById("bestiaryList");
  const bestiaryCount = document.getElementById("bestiaryCount");
  const bestiaryPercent = document.getElementById("bestiaryPercent");
  const bestiaryProgress = document.getElementById("bestiaryProgress");
  const bestiaryFilter = document.getElementById("bestiaryFilter");
  let bestiaryScroll=0;
  const inventoryList = document.getElementById("inventoryList");
  const inventoryStatus = document.getElementById("inventoryStatus");
  const battleItemsButton = document.getElementById("battleItemsButton");
  const battleItemsPanel = document.getElementById("battleItemsPanel");
  const battleMonsterSelect = document.getElementById("battleMonsterSelect");
  const startBattleButton = document.getElementById("startBattleButton");
  const battleSetup = document.getElementById("battleSetup");
  const battleArena = document.getElementById("battleArena");
  const playerBattleMonster = document.getElementById("playerBattleMonster");
  const enemyBattleMonster = document.getElementById("enemyBattleMonster");
  const playerHealthBar = document.getElementById("playerHealthBar");
  const enemyHealthBar = document.getElementById("enemyHealthBar");
  const playerHealthText = document.getElementById("playerHealthText");
  const enemyHealthText = document.getElementById("enemyHealthText");
  const battleLog = document.getElementById("battleLog");
  const battleTurnText = document.getElementById("battleTurnText");
  const battleMatchup = document.getElementById("battleMatchup");
  const playerSignalText = document.getElementById("playerSignalText");
  const enemySignalText = document.getElementById("enemySignalText");
  const playerSignalBar = document.getElementById("playerSignalBar");
  const enemySignalBar = document.getElementById("enemySignalBar");
  const elementalButton = document.getElementById("elementalButton");
  const breakerButton = document.getElementById("breakerButton");
  const moveHint = document.getElementById("moveHint");
  const specialButton = document.getElementById("specialButton");
  const specialHelp = document.getElementById("specialHelp");
  const battleControls = document.getElementById("battleControls");
  const battleResult = document.getElementById("battleResult");
  const battleResultTitle = document.getElementById("battleResultTitle");
  const battleResultArtwork = document.getElementById("battleResultArtwork");
  const battleResultMessage = document.getElementById("battleResultMessage");
  const battleAgainButton = document.getElementById("battleAgainButton");
  const surgeButton = document.getElementById("surgeButton");
  const attackButton = document.getElementById("attackButton");
  const defendButton = document.getElementById("defendButton");
  const families = [
    {
      id: "fire",
      element: "Fire",
      forms: [
        { name: "Emberfang", emoji: "🔥" },
        { name: "Blazetail", emoji: "🐉" },
        { name: "Infernodrake", emoji: "🐲" }
      ]
    },
    {
      id: "water",
      element: "Water",
      forms: [
        { name: "Tideclaw", emoji: "💧" },
        { name: "Riptalon", emoji: "🦈" },
        { name: "Abyssalord", emoji: "🐋" }
      ]
    },
    {
      id: "electric",
      element: "Electric",
      forms: [
        { name: "Voltrix", emoji: "⚡" },
        { name: "Stormvex", emoji: "🦊" },
        { name: "Thundermaw", emoji: "🦁" }
      ]
    },
    {
      id: "nature",
      element: "Nature",
      forms: [
        { name: "Mossback", emoji: "🌱" },
        { name: "Briarhorn", emoji: "🦌" },
        { name: "Elderbloom", emoji: "🌳" }
      ]
    },
    {
      id: "shadow",
      element: "Burrow",
      forms: [
        { name: "Terravex", emoji: "🌑" },
        { name: "Cragclaw", emoji: "🐈‍⬛" },
        { name: "Tremormaw", emoji: "👹" }
      ]
    },
    {
      id: "ice",
      element: "Ice",
      forms: [
        { name: "Frosthorn", emoji: "❄️" },
        { name: "Glacierfang", emoji: "🐺" },
        { name: "Frosttitan", emoji: "🐻‍❄️" }
      ]
    },
    {
      id: "stone",
      element: "Stone",
      forms: [
        { name: "Gravolith", emoji: "🪨" },
        { name: "Bouldrake", emoji: "🦔" },
        { name: "Monolithorn", emoji: "🦬" }
      ]
    },
    {
      id: "wind",
      element: "Wind",
      forms: [
        { name: "Zephyris", emoji: "🪶" },
        { name: "Gustrel", emoji: "🦅" },
        { name: "Tempestalon", emoji: "🌪️" }
      ]
    },
    {
      id: "light",
      element: "Light",
      forms: [
        { name: "Luminala", emoji: "✨" },
        { name: "Prismwing", emoji: "🦋" },
        { name: "Solmystra", emoji: "☀️" }
      ]
    },
    {
      id: "metal",
      element: "Metal",
      forms: [
        { name: "Ferravex", emoji: "⚙️" },
        { name: "Gearmantis", emoji: "🦗" },
        { name: "Steelarchon", emoji: "🤖" }
      ]
    },
    {
      id: "venom",
      element: "Venom",
      forms: [
        { name: "Virofang", emoji: "🐛" },
        { name: "Venomcoil", emoji: "🐍" },
        { name: "Scorpionyx", emoji: "🦂" }
      ]
    },
    {
      id: "cosmic",
      element: "Cosmic",
      forms: [
        { name: "Psionyx", emoji: "🫧" },
        { name: "Nebuloom", emoji: "🪼" },
        { name: "Astralume", emoji: "🌌" }
      ]
    }
  ];

  families.push(...[{"id":"magma","element":"Magma","forms":[{"name":"Cindercub","emoji":"🌋"},{"name":"Lavabastion","emoji":"🌋"},{"name":"Volcanox","emoji":"🌋"}]},{"id":"smoke","element":"Smoke","forms":[{"name":"Cindergeist","emoji":"🌫️"},{"name":"Mourveil","emoji":"🌫️"},{"name":"Smokewraith","emoji":"🌫️"}]},{"id":"reef","element":"Reef","forms":[{"name":"Razorfinn","emoji":"🐠"},{"name":"Coralith","emoji":"🐠"},{"name":"Reefrazor","emoji":"🐠"}]},{"id":"tide","element":"Tide","forms":[{"name":"Aquavelle","emoji":"🐬"},{"name":"Pearlora","emoji":"🐬"},{"name":"Tidalume","emoji":"🐬"}]}]);
  // Permanent roster identity; names are display labels, not save identifiers.
  const legacySpeciesNames=Object.freeze({"Finbit":"Razorfinn","Coralblade":"Coralith","Bubblefin":"Aquavelle","Pearlfin":"Pearlora","Voltbit":"Voltrix","Sparkstrike":"Stormvex","Thornhorn":"Briarhorn","Burrowbit":"Terravex","Pebblit":"Gravolith","Cragroller":"Bouldrake","Zephylet":"Zephyris","Glimoth":"Luminala","Luminox":"Luminala","Sunweaver":"Solmystra","Rivetick":"Ferravex","Nibblisk":"Virofang","Orblet":"Psionyx","Sootling":"Cindergeist","Ashveil":"Mourveil"});
  const speciesProfiles=Object.freeze({"Emberfang":{"type":"Pyro","role":"Fast physical attacker","description":"Emberfang is a Pyro species specialised as a fast physical attacker in Signal battles."},"Blazetail":{"type":"Pyro / Shadow","role":"Mixed offensive hunter","description":"Blazetail is a Pyro / Shadow species specialised as a mixed offensive hunter in Signal battles."},"Infernodrake":{"type":"Pyro / Earth","role":"Heavy dragon bruiser","description":"Infernodrake is a Pyro / Earth species specialised as a heavy dragon bruiser in Signal battles."},"Cindercub":{"type":"Pyro","role":"Physical attacker","description":"Cindercub is a Pyro species specialised as a physical attacker in Signal battles."},"Lavabastion":{"type":"Pyro","role":"Defensive bruiser","description":"Lavabastion is a Pyro species specialised as a defensive bruiser in Signal battles."},"Volcanox":{"type":"Pyro / Earth","role":"Volcanic tank","description":"Volcanox is a Pyro / Earth species specialised as a volcanic tank in Signal battles."},"Tideclaw":{"type":"Aqua","role":"Balanced fighter","description":"Tideclaw is a Aqua species specialised as a balanced fighter in Signal battles."},"Riptalon":{"type":"Aqua / Wind","role":"Special defender","description":"Riptalon is a Aqua / Wind species specialised as a special defender in Signal battles."},"Abyssalord":{"type":"Aqua / Shadow","role":"Deep-sea tank","description":"Abyssalord is a Aqua / Shadow species specialised as a deep-sea tank in Signal battles."},"Razorfinn":{"type":"Aqua","role":"Fast physical attacker","description":"Razorfinn is a Aqua species specialised as a fast physical attacker in Signal battles."},"Coralith":{"type":"Aqua","role":"Defensive attacker","description":"Coralith is a Aqua species specialised as a defensive attacker in Signal battles."},"Reefrazor":{"type":"Aqua / Metal","role":"Armoured bruiser","description":"Reefrazor is a Aqua / Metal species specialised as a armoured bruiser in Signal battles."},"Aquavelle":{"type":"Aqua","role":"Special support","description":"Aquavelle is a Aqua species specialised as a special support in Signal battles."},"Pearlora":{"type":"Aqua","role":"Special defender","description":"Pearlora is a Aqua species specialised as a special defender in Signal battles."},"Tidalume":{"type":"Aqua / Light","role":"Healing support","description":"Tidalume is a Aqua / Light species specialised as a healing support in Signal battles."},"Voltrix":{"type":"Thunder","role":"Extreme-speed attacker","description":"Voltrix is a Thunder species specialised as a extreme-speed attacker in Signal battles."},"Stormvex":{"type":"Thunder / Wind","role":"Fast mixed attacker","description":"Stormvex is a Thunder / Wind species specialised as a fast mixed attacker in Signal battles."},"Thundermaw":{"type":"Thunder / Light","role":"Physical bruiser","description":"Thundermaw is a Thunder / Light species specialised as a physical bruiser in Signal battles."},"Mossback":{"type":"Leaf","role":"Defensive bruiser","description":"Mossback is a Leaf species specialised as a defensive bruiser in Signal battles."},"Briarhorn":{"type":"Leaf / Earth","role":"Physical defender","description":"Briarhorn is a Leaf / Earth species specialised as a physical defender in Signal battles."},"Elderbloom":{"type":"Leaf / Light","role":"Special support","description":"Elderbloom is a Leaf / Light species specialised as a special support in Signal battles."},"Terravex":{"type":"Earth","role":"Fast physical attacker","description":"Terravex is a Earth species specialised as a fast physical attacker in Signal battles."},"Cragclaw":{"type":"Earth","role":"Physical bruiser","description":"Cragclaw is a Earth species specialised as a physical bruiser in Signal battles."},"Tremormaw":{"type":"Earth","role":"Heavy physical attacker","description":"Tremormaw is a Earth species specialised as a heavy physical attacker in Signal battles."},"Gravolith":{"type":"Earth","role":"Defensive fighter","description":"Gravolith is a Earth species specialised as a defensive fighter in Signal battles."},"Bouldrake":{"type":"Earth","role":"Armoured defender","description":"Bouldrake is a Earth species specialised as a armoured defender in Signal battles."},"Monolithorn":{"type":"Earth / Metal","role":"Heavy defensive tank","description":"Monolithorn is a Earth / Metal species specialised as a heavy defensive tank in Signal battles."},"Frosthorn":{"type":"Frost","role":"Balanced defender","description":"Frosthorn is a Frost species specialised as a balanced defender in Signal battles."},"Glacierfang":{"type":"Frost / Shadow","role":"Defensive predator","description":"Glacierfang is a Frost / Shadow species specialised as a defensive predator in Signal battles."},"Frosttitan":{"type":"Frost / Earth","role":"Heavy tank","description":"Frosttitan is a Frost / Earth species specialised as a heavy tank in Signal battles."},"Zephyris":{"type":"Wind","role":"Extreme-speed attacker","description":"Zephyris is a Wind species specialised as a extreme-speed attacker in Signal battles."},"Gustrel":{"type":"Wind","role":"Fast special attacker","description":"Gustrel is a Wind species specialised as a fast special attacker in Signal battles."},"Tempestalon":{"type":"Wind / Thunder","role":"Fast mixed attacker","description":"Tempestalon is a Wind / Thunder species specialised as a fast mixed attacker in Signal battles."},"Luminala":{"type":"Light","role":"Fast special attacker","description":"Luminala is a Light species specialised as a fast special attacker in Signal battles."},"Prismwing":{"type":"Light","role":"Special attacker","description":"Prismwing is a Light species specialised as a special attacker in Signal battles."},"Solmystra":{"type":"Light / Psychic","role":"Special support","description":"Solmystra is a Light / Psychic species specialised as a special support in Signal battles."},"Ferravex":{"type":"Metal","role":"Physical attacker","description":"Ferravex is a Metal species specialised as a physical attacker in Signal battles."},"Gearmantis":{"type":"Metal","role":"Armoured bruiser","description":"Gearmantis is a Metal species specialised as a armoured bruiser in Signal battles."},"Steelarchon":{"type":"Metal / Thunder","role":"Defensive tank","description":"Steelarchon is a Metal / Thunder species specialised as a defensive tank in Signal battles."},"Virofang":{"type":"Toxic","role":"Fast mixed attacker","description":"Virofang is a Toxic species specialised as a fast mixed attacker in Signal battles."},"Venomcoil":{"type":"Toxic","role":"Special attacker","description":"Venomcoil is a Toxic species specialised as a special attacker in Signal battles."},"Scorpionyx":{"type":"Toxic / Earth","role":"Physical bruiser","description":"Scorpionyx is a Toxic / Earth species specialised as a physical bruiser in Signal battles."},"Psionyx":{"type":"Psychic","role":"Fast special attacker","description":"Psionyx is a Psychic species specialised as a fast special attacker in Signal battles."},"Nebuloom":{"type":"Psychic","role":"Special defender","description":"Nebuloom is a Psychic species specialised as a special defender in Signal battles."},"Astralume":{"type":"Psychic / Light","role":"Special support","description":"Astralume is a Psychic / Light species specialised as a special support in Signal battles."},"Cindergeist":{"type":"Undead","role":"Fast special attacker","description":"Cindergeist is a Undead species specialised as a fast special attacker in Signal battles."},"Mourveil":{"type":"Undead","role":"Special attacker","description":"Mourveil is a Undead species specialised as a special attacker in Signal battles."},"Smokewraith":{"type":"Undead / Shadow","role":"Disruptor","description":"Smokewraith is a Undead / Shadow species specialised as a disruptor in Signal battles."},"Lavathan":{"type":"Pyro / Undead","role":"Legendary physical attacker","description":"Lavathan is a Pyro / Undead species specialised as a legendary physical attacker in Signal battles."},"Krakenor":{"type":"Aqua / Toxic","role":"Special attacker","description":"Krakenor is a Aqua / Toxic species specialised as a special attacker in Signal battles."},"Oaklord":{"type":"Earth / Leaf","role":"Defensive support","description":"Oaklord is a Earth / Leaf species specialised as a defensive support in Signal battles."},"Thundoraptor":{"type":"Thunder / Wind","role":"Extreme-speed attacker","description":"Thundoraptor is a Thunder / Wind species specialised as a extreme-speed attacker in Signal battles."}});
  function speciesProfile(monster){return speciesProfiles[legacySpeciesNames[monster.name]||monster.name]||null;}
  const ordinaryFamilies=families.slice();
  // Only the original final mythical species remain obtainable.
  const mythicalFamilies=[
    {id:"mythfire",element:"Fire",role:"attacker",forms:[{name:"Lavathan",emoji:"🐉"}]},
    {id:"mythwater",element:"Water",role:"tank",forms:[{name:"Krakenor",emoji:"🐋"}]},
    {id:"mythearth",element:"Earth",role:"support",forms:[{name:"Oaklord",emoji:"🦌"}]},
    {id:"mythelectric",element:"Electric",role:"disruptor",forms:[{name:"Thundoraptor",emoji:"⚡"}]}
  ];
  // Historical names map to the same mythical without changing save identity.
  const retiredMythicalNames=Object.freeze({
    Lavabud:"Lavathan",Lavarok:"Lavathan",
    Kraklet:"Krakenor",Krakthul:"Krakenor",
    Oakling:"Oaklord",Oakent:"Oaklord",
    Voltclaw:"Thundoraptor",Sparkraptor:"Thundoraptor",
    Ignarling:"Lavathan",Ignarion:"Lavathan",Ignaroth:"Lavathan",
    Leviapup:"Krakenor",Leviadon:"Krakenor",Leviathor:"Krakenor",
    Terraseed:"Oaklord",Terravine:"Oaklord",Terravion:"Oaklord",
    Raizlet:"Thundoraptor",Raizwing:"Thundoraptor",Raizenth:"Thundoraptor"
  });

  // Preserve the species identifier used by existing Unlimited Arena snapshots.
  function savedMonster(m){
    return m.name==="Luminala" ? {...m,name:"Luminox"} : m;
  }
  families.push(...mythicalFamilies);
  if (testMode) {
    const roster=families.flatMap(f=>f.forms.map((form,i)=>({
      barcode:"DEV-"+f.id+"-"+i, familyId:f.id, name:form.name,
      rarity:f.id.startsWith("myth")?"Mythical":"Legendary",
      level:100, xp:0, attack:180, defence:150, abilityUnlocked:true
    })));
    gameStorage.setItem("monsterCollection",JSON.stringify(roster.map(savedMonster)));
    gameStorage.setItem("monsterHunterEconomy",JSON.stringify(1000000));
    gameStorage.setItem("monsterInventory",JSON.stringify({potion:9999,battery:9999,shield:9999,training:9999,crystal:9999}));
  }
  const rarityXP = {
    Common: 100, Uncommon: 125, Rare: 150, Epic: 175, Legendary: 200, Mythical: 250
  };
  // Original, once-per-battle elemental moves unlocked at level 50.
  const specialAbilities = {
    mythfire:{name:"Solar Cataclysm",description:"Powerful elemental strike."},mythwater:{name:"Ocean Aegis",description:"Heal and guard."},mythearth:{name:"Ancient Renewal",description:"Heal surviving allies."},mythelectric:{name:"Storm Silence",description:"Strike and drain enemy Signal."},
    magma:{name:"Volcanic Guard",description:"Strike and guard against the next attack."},
    smoke:{name:"Ash Lock",description:"Strike and drain 40 enemy Signal."},
    reef:{name:"Coral Rush",description:"A powerful reef attack."},
    tide:{name:"Pearl Renewal",description:"Restore 30% HP to surviving squad members."},
    fire: { name: "Inferno Burst", description: "A powerful fire attack that deals extra damage." },
    water: { name: "Healing Wave", description: "Restore 35% of maximum HP, then face a counterattack." },
    electric: { name: "Lightning Surge", description: "Strike with an attack that ignores enemy defence." },
    nature: { name: "Nature's Guard", description: "Restore HP and halve the next incoming attack." },
    shadow: { name: "Earth Siphon", description: "Attack and recover health from the damage dealt." },
    ice: { name: "Frozen Fang", description: "Attack and freeze the opponent for one turn." },
    stone: { name: "Fortress Slam", description: "Strike and brace for the next incoming attack." },
    wind: { name: "Cyclone Feint", description: "Strike and generate an extra 20 Signal." },
    light: { name: "Solar Flare", description: "Burn the opponent and recover 15% HP." },
    metal: { name: "Magnetic Break", description: "A shield-piercing metal strike." },
    venom: { name: "Toxic Sting", description: "Attack and drain 30 enemy Signal." },
    cosmic: { name: "Starfall Shift", description: "Restore 15% HP and gain 40 Signal." }
  };

  // Four battle types, with sixteen monster families.
  // Existing family IDs, elemental advantages and abilities remain unchanged.
  // Stable family and habitat keys keep existing saves compatible.
  const familyBattleTypes = Object.freeze({
    fire:"fire", magma:"fire", mythfire:"fire",
    water:"water", reef:"water", tide:"water", mythwater:"water",
    stone:"earth", mythearth:"earth", electric:"electric", mythelectric:"electric",
    ice:"frost", nature:"leaf", shadow:"earth", light:"light", wind:"wind",
    venom:"toxic", metal:"metal", cosmic:"psychic", smoke:"undead"
  });
  const battleTypeNames = Object.freeze({
    fire:"Pyro", water:"Aqua", earth:"Earth", electric:"Thunder", frost:"Frost",
    leaf:"Leaf", shadow:"Shadow", light:"Light", wind:"Wind", toxic:"Toxic",
    metal:"Metal", psychic:"Psychic", undead:"Undead"
  });
  const battleTypeSymbols = Object.freeze({
    fire:"🔥",water:"💧",earth:"⛰️",electric:"⚡",frost:"❄️",leaf:"🌿",
    shadow:"🌑",light:"☀️",wind:"🌪️",toxic:"☠️",metal:"⚙️",psychic:"🔮",undead:"💀"
  });
  const battleTypeBeats = Object.freeze({
    fire:["leaf","frost"], water:["fire","earth"], earth:["electric","toxic"],
    electric:["water","wind"], frost:["wind","leaf"], leaf:["water","earth"],
    shadow:["psychic","metal"], light:["shadow","undead"], wind:["toxic","undead"],
    toxic:["light","psychic"], metal:["frost","light"], psychic:["electric","metal"],
    undead:["fire","shadow"]
  });
  const standardTypes=Object.keys(battleTypeNames);
  const weakTo=Object.fromEntries(standardTypes.map(t=>[t,standardTypes.filter(a=>battleTypeBeats[a].includes(t))]));
  function getBattleType(monsterOrFamily){
    const id=typeof monsterOrFamily==="string"?monsterOrFamily:monsterOrFamily.familyId;
    return familyBattleTypes[id]||"fire";
  }
  // Species are permanent. Never derive a secondary type from level or nickname.
  const secondaryTypes=Object.freeze({
    Blazetail:"shadow",Infernodrake:"earth",Riptalon:"wind",Abyssalord:"shadow",
    Stormvex:"wind",Thundermaw:"light",Briarhorn:"earth",Elderbloom:"light",
    Glacierfang:"shadow",Frosttitan:"earth",Monolithorn:"metal",
    Tempestalon:"electric",Solmystra:"psychic",Steelarchon:"electric",Scorpionyx:"earth",
    Astralume:"light",Volcanox:"earth",Smokewraith:"shadow",Reefrazor:"metal",
    Tidalume:"light",Lavathan:"undead",Krakenor:"toxic",Oaklord:"leaf",Thundoraptor:"wind"
  });
  function battleElements(m){
    const primary=getBattleType(m);
    const species=legacySpeciesNames[m?.name]||m?.name;
    const second=Object.hasOwn(secondaryTypes,species)?secondaryTypes[species]:null;
    return second&&second!==primary?[primary,second]:[primary];
  }
  function moveElement(m,energy=false){
    const types=battleElements(m);
    return energy&&types[1]||types[0];
  }
  function typeFactor(attack,targets){
    const score=targets.reduce((n,t)=>n+Number(battleTypeBeats[attack].includes(t))-Number(battleTypeBeats[t].includes(attack)),0);
    return score>0?2:score<0?.5:1;
  }
  const weatherRules={
    heat:["Intense Heat",["fire"],["water"]],
    rain:["Heavy Rain",["water"],["fire"]],
    snow:["Blizzard",["frost","wind"],["leaf"]],
    sand:["Sandstorm",["earth","metal"],["wind"]],
    storm:["Thunderstorm",["electric"],["metal"]],
    growth:["Overgrowth",["leaf","toxic"],["earth"]],
    eclipse:["Eclipse",["shadow","undead"],["light"]],
    dawn:["Radiant Dawn",["light","psychic"],["shadow"]]
  };
  const hazardRules={
    shards:["Shard Field","Lose 12% of maximum HP, leaving at least 1 HP."],
    mist:["Toxic Mist","Poison for three actions unless already afflicted."],
    gravity:["Gravity Trap","Speed falls one stage."],
    mine:["Signal Mine","Lose up to 25 Signal."]
  };
  function activeWeather(b){
    return b?.weather?.until>=b?.turn?weatherRules[b.weather.key]:null;
  }
  function weatherFactor(type,b){
    const rule=activeWeather(b);
    return !rule?1:rule[1].includes(type)?1.25:rule[2].includes(type)?.75:1;
  }
  function weatherText(rule){
    const names=types=>types.map(t=>battleTypeNames[t]).join("/");
    return rule[0]+" · "+names(rule[1])+" +25% · "+names(rule[2])+" −25%";
  }
  function fieldCost(action){
    return action==="clear"?10:action==="weather"?20:15;
  }
  function canPlayField(b,side,action,key){
    if(b[side+"Signal"]<fieldCost(action))return false;
    if(action==="clear")return !!(b.hazards?.[side]||activeWeather(b));
    const other=side==="player"?"enemy":"player";
    if(action==="weather")return Object.hasOwn(weatherRules,key)&&
      (!activeWeather(b)||b.weather.key!==key)&&battleElements(b[side]).some(t=>weatherRules[key][1].includes(t));
    const team=other==="enemy"?b.rivalSquad:b.squad;
    return action==="trap"&&Object.hasOwn(hazardRules,key)&&!b.hazards?.[other]&&
      !!team?.some(member=>member.monster!==b[other]&&member.hp>0);
  }
  function playField(b,side,action,key){
    if(!canPlayField(b,side,action,key))return "";
    if(globalThis.window?.scanbornMoves && b===currentBattle){
      const target=action==="trap"?(side==="player"?"enemy":"player"):side;
      moveVisual(target,action==="weather"?weatherRules[key][0]:action==="trap"?hazardRules[key][0]:"Clear",side);
    }
    b[side+"Signal"]-=fieldCost(action);
    const name=b[side].name;
    if(action==="weather"){
      b.weather={key,until:b.turn+4};
      if(globalThis.window?.ScanbornWeather && b===currentBattle)window.ScanbornWeather.sync(key);
      return name+" calls "+weatherRules[key][0]+"!";
    }
    if(action==="trap"){
      b.hazards??={};
      b.hazards[side==="player"?"enemy":"player"]=key;
      return name+" sets "+hazardRules[key][0]+"!";
    }
    delete b.weather;
    if(globalThis.window?.ScanbornWeather && b===currentBattle)window.ScanbornWeather.sync(null);
    if(b.hazards?.[side]&&globalThis.window?.ScanbornBattleFX&&b===currentBattle) globalThis.window?.ScanbornBattleFX.event(side,"hazard-clear",b.hazards[side]);
    if(b.hazards)delete b.hazards[side];
    return name+" clears the weather and its own side of the field.";
  }
  function triggerHazard(b,side){
    const key=b.hazards?.[side];
    if(!key)return "";
    if(globalThis.window?.scanbornMoves && b===currentBattle)moveVisual(side,hazardRules[key][0]);
    if(globalThis.window?.ScanbornBattleFX&&b===currentBattle) globalThis.window?.ScanbornBattleFX.event(side,"hazard-trigger",key);
    delete b.hazards[side];
    const m=b[side];
    let result;
    if(key==="shards"){
      const damage=Math.max(0,Math.min(b[side+"HP"]-1,Math.ceil(b[side+"MaxHP"]*.12)));
      b[side+"HP"]-=damage;
      result="loses "+damage+" HP";
    }else if(key==="mine"){
      const cost=Math.min(25,b[side+"Signal"]);
      b[side+"Signal"]-=cost;
      result="loses "+cost+" Signal";
    }else if(key==="gravity"){
      shiftStage(m,"speed",-1);
      result="loses one Speed stage";
    }else{
      b.conditions??=new Map();
      if(combatCondition(m))result="already has a condition";
      else{
        b.conditions.set(m,{kind:"poison",remaining:conditionRules.poison[1],lastTurn:-1});
        result="is poisoned";
      }
    }
    return " "+hazardRules[key][0]+"! "+m.name+" "+result+".";
  }
  function rivalFieldAction(b){
    if(!b.rivalSquad||b.tutorial||b.turn<2||b.turn-(b.lastFieldTurn??-5)<4)return "";
    const element=getBattleType(b.enemy);
    const weather=Object.keys(weatherRules).find(k=>weatherRules[k][1].includes(element));
    let note="";
    if(b.hazards?.enemy&&b.turn%2===0)note=playField(b,"enemy","clear");
    if(!note&&b.turn%3===2){
      const key=Object.keys(hazardRules)[(standardTypes.indexOf(element)+b.turn)%4];
      note=playField(b,"enemy","trap",key);
    }
    if(!note&&!activeWeather(b)&&b.turn%3===0&&weatherFactor(element,b)===1&&
       !battleElements(b.player).some(t=>weatherRules[weather][1].includes(t)))
      note=playField(b,"enemy","weather",weather);
    if(note)b.lastFieldTurn=b.turn;
    return note;
  }
  function setupTypeGuide(){
    const picker=document.getElementById("typeGuidePicker");
    const result=document.getElementById("typeGuideResult");
    if(!picker||!result)return;
    const label=t=>battleTypeSymbols[t]+" "+battleTypeNames[t];
    for(const type of standardTypes){
      const option=document.createElement("option");
      option.value=type;
      option.textContent=label(type);
      picker.append(option);
    }
    const show=()=>{
      const type=picker.value||standardTypes[0];
      result.textContent="Strong ×2 · "+battleTypeBeats[type].map(label).join(", ")+
        "\nWeak to · "+weakTo[type].map(label).join(", ");
    };
    picker.addEventListener("change",show);
    show();
  }
  setupTypeGuide();
  function createBattleTypeBadge(monsterOrFamily) {
    const type = getBattleType(monsterOrFamily);
    const badge = document.createElement("span");
    badge.className = "battle-type-badge type-" + type;
    badge.textContent=battleElements(monsterOrFamily).map(t=>battleTypeSymbols[t]+" "+battleTypeNames[t].toUpperCase()).join(" / ");
    return badge;
  }
  function createFamilyLabel(monsterOrFamily) {
    const family = typeof monsterOrFamily === "string"
      ? families.find(f => f.id === monsterOrFamily)
      : getFamily(monsterOrFamily);
    const label = document.createElement("span");
    label.className = "monster-family-label";
    label.textContent = family.element.toUpperCase() + " FAMILY";
    return label;
  }
  const familyRoles = Object.freeze({mythfire:"attacker",mythwater:"tank",mythearth:"support",mythelectric:"disruptor",fire:"attacker",water:"tank",electric:"attacker",nature:"support",shadow:"attacker",ice:"disruptor",stone:"tank",wind:"tank",light:"support",metal:"disruptor",venom:"disruptor",cosmic:"support",magma:"tank",smoke:"disruptor",reef:"attacker",tide:"support"});
  const roleInfo = {tank:["🛡️","Tank","#60a5fa"],attacker:["⚔️","Attacker","#f87171"],support:["💚","Support","#4ade80"],disruptor:["⚡","Disruptor","#c084fc"]};
  function getRole(monster) { return familyRoles[typeof monster==="string"?monster:monster.familyId] || "attacker"; }
  function createRoleBadge(monster) {
    const info=roleInfo[getRole(monster)], badge=document.createElement("span");
    badge.className="battle-type-badge";
    badge.style.color=info[2];
    badge.textContent=info[0]+" "+info[1].toUpperCase();
    return badge;
  }
  function roleFormation(monsters) {
    if(monsters.length!==3)return "";
    const roles=new Set(monsters.map(getRole));
    return roles.size===3?"versatile":roles.size===1?"mastery":"";
  }
  function monsterPersonality(monster){
    const online=monster?.onlineIdentity; 
    if(!online&&(!monster?.barcode||/^(BATTLE OPPONENT|HIDDEN BOSS|WILD ENCOUNTER)/.test(monster.barcode)))return null;
    const personalities=[
      ["Brave","attack","speed"],["Loyal","defence","specialAttack"],
      ["Curious","specialAttack","defence"],["Fierce","attack","specialDefence"],
      ["Calm","specialDefence","attack"],["Mischievous","speed","specialAttack"],
      ["Wise","specialAttack","attack"],["Wild","speed","defence"]
    ];
    const [name,up,down]=personalities[online&&Number.isInteger(online.personalityIndex)?online.personalityIndex:discoveryHash(monster.barcode+"personality")%personalities.length];
    const labels={attack:"Attack",defence:"Defence",speed:"Speed",specialAttack:"Energy attack",specialDefence:"Energy defence"};
    const penalty=monster.rarity==="Mythical"?0:monster.rarity==="Legendary"?5:10;
    return {name,up,down,penalty,description:labels[up]+" +10%"+(penalty?", "+labels[down]+" −"+penalty+"%.":", no personality penalty.")};
  }
  // Each row follows the family's permanent species order, never the level.
  const passivePool={
    fire:["blaze hunt phoenix","hunt fleet blaze","blaze shell phoenix"],
    water:["shell tide clear","fang fleet tide","tide veil clear"],
    electric:["fleet charge clear","fang fleet charge","charge hunt surge"],
    nature:["shell fang hunt","shell hunt sturdy","veil pulse clear"],
    shadow:["fleet veil surge","fang hunt sturdy","hunt shell surge"],
    ice:["shell cold clear","fang fleet cold","fortress cold chill"],
    stone:["shell steady sturdy","fang shell fortress","steady hunt sturdy"],
    wind:["fleet veil clear","fleet pulse surge","pulse hunt charge"],
    light:["veil pulse clear","fleet veil charge","pulse steady surge"],
    metal:["steady shell fortress","fang fleet sturdy","shell veil fortress"],
    venom:["fleet pulse clear","veil fang surge","fang shell hunt"],
    cosmic:["pulse veil charge","fleet pulse clear","veil steady surge"],
    magma:["blaze fang phoenix","shell steady fortress","blaze pulse sturdy"],
    smoke:["veil fleet clear","pulse veil phoenix","hunt fleet surge"],
    reef:["fleet fang tide","shell fang fortress","hunt fang tide"],
    tide:["fleet tide clear","pulse veil tide","tide steady surge"],
    mythfire:["blaze hunt phoenix"],mythwater:["tide shell sturdy"],
    mythearth:["steady veil fortress"],mythelectric:["charge fleet surge"]
  };
  const passiveRules={
    fang:["Sharp Instinct","Physical attack +10%.","attack",1.1],
    shell:["Iron Hide","Physical defence +12%.","defence",1.12],
    pulse:["Deep Resonance","Energy attack +10%.","specialAttack",1.1],
    veil:["Energy Veil","Energy defence +12%.","specialDefence",1.12],
    fleet:["Fleet Foot","Speed +12%.","speed",1.12],
    charge:["Live Wire","Speed +20% at full HP.","speed",1.2,"full"],
    steady:["Last Stand","Physical defence +25% below half HP.","defence",1.25,"half"],
    tide:["Rising Tide","Energy attack +20% below half HP.","specialAttack",1.2,"half"],
    blaze:["Burning Spirit","Pyro core moves deal 30% more damage below 30% HP."],
    hunt:["Fierce Instinct","Gain one attack stage after a knockout."],
    phoenix:["Phoenix Blood","Survive a lethal hit from full health at 1 HP once per battle."],
    sturdy:["Unbroken","Survive a lethal hit from full health at 1 HP once per battle."],
    cold:["Permafrost","Immune to freeze."],
    clear:["Clear Mind","Immune to sleep and confusion."],
    fortress:["Frozen Fortress","Take 15% less physical move damage."],
    chill:["Glacial Presence","Lower the opponent’s Speed one stage on first entry."],
    surge:["Overdrive","Energy attack +15%.","specialAttack",1.15]
  };
  function passiveOptions(m){
    const rows=passivePool[m?.familyId];
    if(!rows)return [];
    const index=getFamily(m).forms.findIndex(f=>f.name===m.name);
    return (rows[index]||rows[0]).split(" ").map((id,i)=>{
      const [name,description,stat,factor,condition]=passiveRules[id];
      return {id,name,description,stat,factor,condition,hidden:i===2};
    });
  }
  function monsterPassive(m){
    if(m?.onlineIdentity)return passiveOptions(m).find(p=>p.id===m.onlineIdentity.passive)||null;
    if(!m?.barcode)return null;
    const options=passiveOptions(m);
    if(!options.length)return null;
    // A display rename must not reroll a previously discovered passive.
    const identity=m.name==="Luminala"?"Luminox":m.name;
    const roll=discoveryHash(m.barcode+"|passive|"+m.familyId+"|"+identity)%100;
    return options[roll<45?0:roll<90?1:2];
  }
  function activePassive(m,b){
    const meter=b?.overload;
    return meter?.target===m&&meter?.until>b?.turn?null:monsterPassive(m);
  }
  function passiveLabel(m){
    const p=monsterPassive(m);
    return p?(p.hidden?"★ Hidden · ":"")+p.name:"";
  }
  function potentialSummary(m){
    const values=["hp","attack","defence","specialAttack","specialDefence","speed"].map(k=>individualPotential(m,k));
    return values.reduce((a,b)=>a+b,0)+" / 48";
  }
  // Cosmetic activation hooks are separate from read-only damage/speed projections.
  function statPassive(m,key,battle){
    const passive=activePassive(m,battle);
    if(passive?.stat!==key)return null;
    const side=battle?.player===m?"player":"enemy";
    const hp=battle?.[side+"HP"],max=battle?.[side+"MaxHP"];
    if(passive.condition==="full"&&(!max||hp!==max))return null;
    if(passive.condition==="half"&&(!max||hp*2>=max))return null;
    return passive;
  }
  function passiveVisual(b,m,id){
    if(!id||!b||b!==currentBattle||b.easySpeed>1)return;
    const side=b.player===m?"player":b.enemy===m?"enemy":null;
    if(side)globalThis.window?.ScanbornBattleFX?.event(side,"passive-"+id);
  }
  function damagePassiveVisuals(b,a,d,typed,elemental){
    const side=b.player===a?"player":"enemy";
    const offensive=statPassive(a,typed?"specialAttack":"attack",b);
    const defensive=statPassive(d,typed?"specialDefence":"defence",b);
    if(offensive)passiveVisual(b,a,offensive.id);
    if(defensive)passiveVisual(b,d,defensive.id);
    if(elemental&&activePassive(a,b)?.id==="blaze"&&b[side+"HP"]<b[side+"MaxHP"]*.3)passiveVisual(b,a,"blaze");
    if(!typed&&activePassive(d,b)?.id==="fortress")passiveVisual(b,d,"fortress");
  }
  function soloFactor(m,key,battle){
    const nature=monsterPersonality(m);
    let factor=nature?.up===key?1.1:nature?.down===key ? 1-nature.penalty/100 : 1;
    const passive=statPassive(m,key,battle);
    return passive?factor*passive.factor:factor;
  }
  function soloDamageFactor(a,d,typed,elemental,b){
    let scale=soloFactor(a,typed?"specialAttack":"attack",b)/soloFactor(d,typed?"specialDefence":"defence",b);
    const side=b.player===a?"player":"enemy";
    if(elemental&&activePassive(a,b)?.id==="blaze"&&b[side+"HP"]<b[side+"MaxHP"]*.3)scale*=1.3;
    if(!typed&&activePassive(d,b)?.id==="fortress")scale*=.85;
    return scale;
  }
  function surviveHit(b,side,damage){
    const m=b[side],p=activePassive(m,b),hp=b[side+"HP"];
    if(!["phoenix","sturdy"].includes(p?.id)||hp<=1||hp!==b[side+"MaxHP"]||damage<hp||b.savedByPassive?.has(m))
      return {damage,note:""};
    b.savedByPassive??=new Set();
    b.savedByPassive.add(m);
    passiveVisual(b,m,p.id);
    return {damage:hp-1,note:" "+p.name+" saved "+m.name+" at 1 HP!"};
  }
  function knockoutBonus(m){
    if(activePassive(m,currentBattle)?.id!=="hunt"||!shiftStage(m,"attack",1))return "";
    passiveVisual(currentBattle,m,"hunt");
    return " Fierce Instinct raised "+m.name+"’s attack!";
  }
  function entryPassive(b,side){
    const m=b[side];
    if(activePassive(m,b)?.id!=="chill"||b.entered?.has(m))return;
    b.entered??=new Set();
    b.entered.add(m);
    if(shiftStage(b[side==="player"?"enemy":"player"],"speed",-1)){
      // Entry may precede artwork rendering or the initial FX sync.
      b.passiveEntryFX??=new Set();
      b.passiveEntryFX.add(m);
    }
  }
  function individualityPanel(m){
    const box=document.createElement("section");
    box.className="individuality";
    const add=(tag,text,parent=box)=>{
      const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
    };
    const personality=monsterPersonality(m),passive=monsterPassive(m);
    add("small","SOLO BATTLE TRAITS");
    if(personality)add("p",personality.name+" · "+personality.description);
    if(passive){
      add("strong",passiveLabel(m));
      add("p",passive.description);
      const other=document.createElement("details");
      add("summary","Other possible passives",other);
      for(const p of passiveOptions(m))if(p.id!==passive.id)
        add("p",(p.hidden?"★ Hidden · ":"")+p.name+" — "+p.description,other);
      add("small","One passive per monster. Standard slots 45% each, hidden slot 10%.",other);
      box.append(other);
    }
    if(m.radiant===true)add("p","Radiant · "+potentialSummary(m)+" genetic potential. Each stat has at least +5% potential and a separate +3% bonus.");
    else if(m.rarity!=="Mythical")add("p","Genetic potential · "+potentialSummary(m)+" across six stats. Potential ranges from +3% to +8%. Every two training points raise that stat’s minimum by one. Practise for free or use crystals.");
    add("strong","Signature Surge · "+surgeFor(m).name);
    add("p",surgeDescription(m));
    return box;
  }
  function createTypeIdentity(monsterOrFamily) {
    const row = document.createElement("div");
    row.className = "type-identity-row";
    row.append(createBattleTypeBadge(monsterOrFamily),
      createFamilyLabel(monsterOrFamily), createRoleBadge(monsterOrFamily));
    const trait=geneticTrait(monsterOrFamily);if(trait){const badge=document.createElement("small");badge.textContent="🧬 "+trait;row.append(badge);}
    const personality=monsterPersonality(monsterOrFamily);if(personality){const label=document.createElement("small");label.textContent=personality.name;label.title=personality.description;row.append(label);}
    const passive=monsterPassive(monsterOrFamily);
    if(passive){
      const tag=document.createElement("small");
      tag.className=passive.hidden?"passive-tag hidden-passive":"passive-tag";
      tag.textContent=passiveLabel(monsterOrFamily);
      tag.title=passive.description;
      row.append(tag);
    }
    return row;
  }

  const elementalMoves = {
    mythfire:"SOLAR BLAZE",mythwater:"OCEAN CRUSH",mythearth:"ANCIENT ROOTS",mythelectric:"STORM ARC",
    magma:"LAVA SLAM", smoke:"ASH CLOUD", reef:"CORAL CUT", tide:"PEARL WAVE",
    fire: "CINDER LASH",
    water: "TIDAL CRASH",
    electric: "VOLT PULSE",
    nature: "ROOT STRIKE",
    shadow: "FAULTLINE CUT",
    ice: "CRYSTAL SHARD",
    stone: "CRAG PUNCH",
    wind: "GALE SLICER",
    light: "PRISM BEAM",
    metal: "GEAR STRIKE",
    venom: "VENOM BARB",
    cosmic: "NEBULA PULSE"
  };

  const speciesMoves=Object.freeze({"fire":["Ember Bite","Blazing Slash","Flame Claw","Fire Spark","Flame Burst","Inferno Blast"],"water":["Fin Snap","Riptide Bite","Abyssal Crush","Bubble Jet","Tidal Surge","Ocean Maelstrom"],"electric":["Static Nip","Spark Pounce","Thunder Fang","Volt Spark","Arc Flash","Lightning Roar"],"nature":["Moss Bash","Thorn Charge","Ancient Hammer","Seed Shot","Bramble Burst","Forest Fury"],"shadow":["Burrow Scratch","Crag Rend","Tremor Claw","Dust Spout","Fault Pulse","Seismic Wave"],"ice":["Frost Nip","Glacier Bite","Glacier Crush","Snow Puff","Ice Lance","Frozen Tempest"],"stone":["Pebble Tap","Boulder Roll","Monolith Smash","Grit Shot","Rock Volley","Mountain Quake"],"wind":["Wing Peck","Gust Talon","Tempest Dive","Breeze Dart","Cyclone Burst","Sky Vortex"],"light":["Glow Tap","Prism Wing","Solar Sweep","Light Flicker","Rainbow Ray","Sunbeam Nova"],"metal":["Rivet Pinch","Gear Slash","Steel Cleave","Metal Spark","Gear Pulse","Iron Barrage"],"venom":["Nibble Sting","Coil Strike","Scorpion Pincer","Toxin Drop","Venom Spray","Poison Nova"],"cosmic":["Orb Bump","Nebula Swipe","Astral Impact","Star Flicker","Nebula Ray","Cosmic Collapse"],"magma":["Cinder Paw","Lava Maul","Volcanic Slam","Coal Shot","Magma Burst","Eruption"],"smoke":["Soot Swipe","Ash Lash","Wraith Rend","Smoke Puff","Ash Veil","Smolder Storm"],"reef":["Fin Jab","Coral Cut","Reef Razor","Brine Shot","Coral Spray","Reef Tsunami"],"tide":["Bubble Tail","Pearl Sweep","Tidal Spin","Foam Bolt","Pearl Wave","Luminous Tide"],"mythfire":["Lava Fist","Molten Hammer","Titan Smash","Magma Spark","Lava Torrent","Solar Blaze"],"mythwater":["Tentacle Tap","Kraken Lash","Abyssal Grapple","Ink Jet","Deep Current","Ocean Crush"],"mythearth":["Twig Whip","Oak Slam","Root Colossus","Acorn Shot","Root Surge","Ancient Roots"],"mythelectric":["Raptor Nip","Spark Talon","Raptor Slash","Static Bolt","Storm Arc","Thunder Barrage"]});
  function speciesMove(monster,special=false){
    const moves=speciesMoves[monster.familyId];
    return moves?moves[(monster.familyId.startsWith("myth")?2:speciesIndex(monster))+(special?3:0)].toUpperCase():(special?"ELEMENTAL ATTACK":"PHYSICAL ATTACK");
  }
  const speciesMovePowers=Object.freeze({"fire":[85,75],"water":[80,75],"electric":[85,70],"nature":[65,80],"shadow":[90,60],"ice":[70,65],"stone":[85,55],"wind":[75,80],"light":[55,90],"metal":[95,55],"venom":[75,90],"cosmic":[55,95],"magma":[90,65],"smoke":[55,90],"reef":[90,60],"tide":[60,90],"mythfire":[95,70],"mythwater":[65,95],"mythearth":[65,80],"mythelectric":[90,70]});
  // Offset low-level damage rounding and late scaling on basic and energy attacks only.
  const openingPower=Object.freeze({Gearmantis:30,Ferravex:27,Coralith:21,Pearlora:-21,Krakenor:-21,Nebuloom:-18,Thundoraptor:15,Razorfinn:12});
  const maturePower=Object.freeze({Terravex:-18,Cindercub:18,Briarhorn:12,Tremormaw:-9,Gearmantis:-9,Ferravex:-9});
  function speciesMovePower(monster,special=false){
    return speciesMovePowers[monster.familyId]?.[special?1:0]??75;
  }
  function offlineMovePower(monster,special=false){
    const base=speciesMovePower(monster,special);
    const level=Math.min(100,Math.max(1,Number(monster.level)||1));
    const opening=openingPower[monster.name]||0;
    const mature=maturePower[monster.name]||0;
    return base+opening*Math.max(0,(10-level)/9)+mature*Math.max(0,(level-25)/75);
  }
  // Phase 9J candidate: modest species-specific offline damage corrections.
  // Preserve species base stats, arena snapshots, rarity, passives and all saved progression.
  const offlineBalancePower=Object.freeze({
    Riptalon:-8,Thundermaw:15,Tremormaw:-17,Monolithorn:-23,
    Luminala:18,Prismwing:15,Ferravex:-10,Gearmantis:-9,Scorpionyx:9,Razorfinn:-4,Coralith:-3,
    Tideclaw:-5,Cragclaw:3,Virofang:6,Astralume:8,Cindergeist:8,Mourveil:8
  });
  const offlineOpeningBalance=Object.freeze({Luminala:12,Aquavelle:-11,Oaklord:-9,Briarhorn:-6,Voltrix:9,Frosthorn:6,Astralume:-12});
  function offlineBalancedPower(monster,special=false){
    const level=Math.min(100,Math.max(1,Number(monster.level)||1));
    const name=monster.name;
    // A small late-game correction, leaving Reefrazor's early progression intact.
    const late=name==="Reefrazor"?-3*Math.min(1,Math.max(0,(level-50)/25)):0;
    const adjustment=(offlineBalancePower[name]||0)+(offlineOpeningBalance[name]||0)*Math.max(0,(10-level)/9)+late;
    return offlineMovePower(monster,special)+adjustment;
  }
  function standardMoveDamage(attacker,defender,special=false){
    return getMoveDamage(attacker,defender,(special?1.3*1.25:1)*(1+(offlineBalancedPower(attacker,special)-75)/300),special,false,true);
  }
  // V122: battle-only conditions, keyed by combatant identity.
  const moveConditions=Object.freeze({fire:"burn",magma:"burn",mythfire:"burn",venom:"poison",electric:"paralysis",mythelectric:"paralysis",ice:"freeze",stone:"armour break",metal:"armour break",reef:"armour break",shadow:"blindness",wind:"confusion",light:"disruption",cosmic:"sleep",smoke:"bleeding",water:"life drain",tide:"life drain",nature:"rooted",mythwater:"life drain",mythearth:"life drain"});
  const conditionRules=Object.freeze({burn:[.25,3,.05],poison:[.25,3,.08],paralysis:[.20,2,.50],
    rooted:[.30,2,0],blindness:[.25,2,.20],confusion:[.25,2,.25],
    sleep:[.15,1,0],bleeding:[.30,3,.06],"signal jam":[1,2,0],freeze:[.10,1,1],"armour break":[.25,3,.20],disruption:[.25,3,.20],"life drain":[.30,0,.25]});
  function combatCondition(monster){
    const c=currentBattle?.conditions?.get(monster);
    return c && (c.remaining>0 || c.expiresOn===currentBattle.turn) ? c : undefined;
  }
  function inflictMoveCondition(side,damage){
    const b=currentBattle, other=side==="player"?"enemy":"player";
    const kind=moveConditions[b[side].familyId],rule=conditionRules[kind];
    if(!rule||damage<=0||b[other+"HP"]<=0||Math.random()>=rule[0])return "";
    if(kind==="life drain"){
      const before=b[side+"HP"];
      globalThis.window?.ScanbornBattleFX?.event(side,"drain");
      b[side+"HP"]=Math.min(b[side+"MaxHP"],before+Math.floor(damage*rule[2]));
      if (b[side+"HP"] > before && typeof battleEffect === "function") battleEffect(side,b[side+"HP"]-before,"heal");
      return " Life drain restores "+(b[side+"HP"]-before)+" HP.";
    }
    const passive=activePassive(b[other],b);
    if((passive?.id==="cold"&&kind==="freeze")||(passive?.id==="clear"&&["sleep","confusion"].includes(kind))){
      passiveVisual(b,b[other],passive.id);
      return " "+passive.name+" blocked "+kind+"!";
    }
    b.conditions??=new Map();
    if(combatCondition(b[other]))return "";
    b.conditions.set(b[other],{kind,remaining:rule[1],lastTurn:-1});
    if(!b.easySpeed||b.easySpeed<=1)globalThis.window?.scanbornReactions?.notice?.(other==="player"?playerBattleMonster:enemyBattleMonster,kind.toUpperCase(),340);
    return " "+b[other].name+" suffers "+kind+"!";
  }
  function conditionTurn(side,physical=false){
    const b=currentBattle,c=combatCondition(b[side]);
    if(!c||c.lastTurn===b.turn)return {skip:false,note:""};
    if(c.remaining<=0){b.conditions.delete(b[side]);return {skip:false,note:""};}
    c.lastTurn=b.turn;
    const rule=conditionRules[c.kind];
    let note="",skip=false;
    if(c.kind==="burn"||c.kind==="poison"||(physical&&c.kind==="bleeding")){
      // Nonlethal residual damage preserves the existing knockout/reward path.
      const damage=Math.min(Math.max(0,b[side+"HP"]-1),Math.ceil(b[side+"MaxHP"]*rule[2]));
      b[side+"HP"]-=damage;
      if (damage > 0 && typeof battleEffect === "function") battleEffect(side,damage,"hurt");
      note=b[side].name+" suffers "+damage+" "+c.kind+" damage. ";
    }else if(c.kind==="confusion"&&Math.random()<rule[2]){
      const loss=Math.min(b[side+"HP"]-1,Math.ceil(b[side+"MaxHP"]*.06));
      b[side+"HP"]-=loss;
      skip=true;
      note=b[side].name+" is confused and loses "+loss+" HP instead of acting. ";
    }else if(c.kind==="freeze"||c.kind==="sleep"){
      skip=true;
      if(skip)note=b[side].name+" misses an action ("+c.kind+"). ";
    }
    c.remaining--;
    if(c.remaining===0){
      // Keep the effect through this action, including its accuracy and damage roll.
      c.expiresOn=b.turn;
    }
    updateBattleHealth();
    return {skip,note};
  }
  function playerConditionAllowsAction(physical=false){
    const c=conditionTurn("player",physical);
    if(c.skip){endPlayerTurn(c.note);return false;}
    if(c.note)currentBattle.conditionNote=c.note;
    return true;
  }
  // Only a battle owns these modifiers. Never write them to saved monsters.
  function stageFactor(n=0){return n>=0?(3+n)/3:3/(3-n);}
  function shiftStage(monster,key,delta){
    const b=currentBattle;
    b.stages??=new Map();
    const stats=b.stages.get(monster)||{};
    const before=stats[key]||0;
    stats[key]=Math.max(-3,Math.min(3,before+delta));
    b.stages.set(monster,stats);
    if(stats[key]!==before) globalThis.window?.ScanbornBattleFX?.event(monster===b.player?"player":"enemy",stats[key]>before?"up":"down");
    return stats[key]-before;
  }
  function battleSpeed(monster){
    const speed=monsterStats(monster).speed*soloFactor(monster,"speed",currentBattle);
    const factor=stageFactor(currentBattle.stages?.get(monster)?.speed);
    return Math.max(1,Math.round(speed*factor*(combatCondition(monster)?.kind==="paralysis"?.5:1)));
  }
  function effectLabel(monster){
    const c=combatCondition(monster);
    const entries=Object.entries(currentBattle.stages?.get(monster)||{}).filter(([,v])=>v);
    return [c?.remaining>0?c.kind+" ("+c.remaining+" action"+(c.remaining===1?"":"s")+")":"",
      ...entries.map(([k,v])=>({attack:"ATK",defence:"DEF",speed:"SPD"})[k]+(v>0?" +":" ")+v)]
      .filter(Boolean).map(x=>" · "+x).join("");
  }
  function jamSpecial(target){
    if(combatCondition(target))return "";
    currentBattle.conditions??=new Map();
    currentBattle.conditions.set(target,{kind:"signal jam",remaining:2,lastTurn:-1});
    return " "+target.name+" cannot use specials for two actions.";
  }
  const MAX_SIGNAL = 100;
  const ELEMENTAL_COST = 35;
  const BREAKER_COST = 55;


  const rarityHP = { Common: 0, Uncommon: 5, Rare: 10, Epic: 20, Legendary: 30, Mythical: 35 };
  function getMaxHP(monster) {
    return Math.ceil(monsterStats(monster).hp*(getRole(monster)==="tank"?1.15:getRole(monster)==="attacker"?0.95:1)*(1+gearFor(monster,"core")+geneBonus(monster,"Vital")));
  }

  let scanner = null;
  let collection = [];
  let donatedMonsters = [];
  let showingReserve = false;
  let selectedBattleMonster = null;
  let pendingWildEncounter = null;
  let selectedSquad = [];
  const MAX_SQUAD_SIZE = 3;
  const squadSummary = document.getElementById("squadSummary");
  const squadBonus = document.getElementById("squadBonus");
  const squadSwitchButton = document.getElementById("squadSwitchButton");
  const squadSwitchPanel = document.getElementById("squadSwitchPanel");
  const squadRoster = document.getElementById("squadRoster");
  const rivalModeButton = document.getElementById("rivalModeButton");
  const rivalModeStatus = document.getElementById("rivalModeStatus");
  let battleSetupStep = "modes";
  const rivalRoster = document.getElementById("rivalRoster");
  const rivalTrainerName = document.getElementById("rivalTrainerName");
  let rivalModeSelected = false;
  let developerPracticeSelected = false;
  const regionButtons = document.getElementById("regionButtons");
  const regionStatus = document.getElementById("regionStatus");
  const regionProgressKey = "monsterRegionProgress";
  const bossMedalsKey = "monsterRegionBossMedals";
  const regions = Object.freeze([
    {id:"water", name:"Tidal Coast", symbol:"💧", trainer:"Keeper Marina",
      bossFamily:"water", bossTitle:"ABYSSAL SOVEREIGN", medal:"Tidal Crest", bossMove:"ABYSSAL TIDE"},
    {id:"fire", name:"Ember Crater", symbol:"🔥", trainer:"Warden Cinder",
      bossFamily:"fire", bossTitle:"CRATER TYRANT", medal:"Ember Crown", bossMove:"MAGMA SURGE"},
    {id:"earth", name:"Verdant Hollow", symbol:"⛰️", trainer:"Guardian Terra",
      bossFamily:"stone", bossTitle:"ANCIENT SENTINEL", medal:"Verdant Relic", bossMove:"PRIMAL QUake"},
    {id:"electric", name:"Storm Spire", symbol:"⚡", trainer:"Master Volt",
      bossFamily:"electric", bossTitle:"STORM OVERLORD", medal:"Storm Emblem", bossMove:"THUNDER NOVA"}
  ]);
  let towerSelected=false;

  // Release switch: keep the existing tester build unrestricted until the
  // public beta is deliberately activated. Never persist or truncate a save.
  const PUBLIC_BETA_CONTENT_LIMITS = false;
  const campaignLadderLimit=PUBLIC_BETA_CONTENT_LIMITS?50:400;
  const campaignRegionLimit=PUBLIC_BETA_CONTENT_LIMITS?1:regions.length;
  function ladderDisplayCount(cleared){return Math.min(cleared,campaignLadderLimit);}
  function regionDisplayCount(cleared){return Math.min(cleared,campaignRegionLimit);}
  function campaignRegionAvailable(index){return Number.isInteger(index)&&index>=0&&index<campaignRegionLimit;}
  function ladderCompletionLabel(){return PUBLIC_BETA_CONTENT_LIMITS?"Beta campaign complete":"Ladder completed";}
  function savedLadderNote(cleared){return cleared>campaignLadderLimit?" · "+cleared+" total victories saved":"";}
  function allowedReplayStages(){return PUBLIC_BETA_CONTENT_LIMITS?[4,40,50]:[4,40,100,200,300,400];}
  function refreshReplayOptions(input){
    if(!input)return;
    if(!PUBLIC_BETA_CONTENT_LIMITS)return;
    const help=document.getElementById("ladderReplayHelp");
    if(help)help.textContent="All selected Scanborn share EXP on victory. Repeat training retains the existing lower-level reward scaling and never unlocks another ladder milestone.";
    const allowed=allowedReplayStages();
    if(!Array.from(input.options||[]).some(option=>Number(option.value)===50)){
      const option=document.createElement("option");
      option.value="50";option.textContent="Level 13 (beta)";input.append(option);
    }
    for(const option of Array.from(input.options||[])){
      const enabled=allowed.includes(Number(option.value));
      option.hidden=option.disabled=!enabled;
    }
    if(!allowed.includes(Number(input.value)))input.value=String(campaignLadderLimit);
  }

  function rivalCleared(){return Number.isSafeInteger(expansion.rivalCleared)&&expansion.rivalCleared>=0&&expansion.rivalCleared<=400?expansion.rivalCleared:0;}
  // Exactly 150 of 399 transitions counter the previous lead.
  function rivalStage(n){
    let lead=standardTypes[0];
    for(let k=2;k<=n;k++){
      const counter=Math.floor((k-1)*150/399)>Math.floor((k-2)*150/399);
      const pool=counter?weakTo[lead]:standardTypes.filter(t=>t!==lead&&!weakTo[lead].includes(t));
      lead=pool[(k*7+Math.floor(k/13))%pool.length];
    }
    const rest=standardTypes.filter(t=>t!==lead);
    const slot=n*5%rest.length;
    return {level:Math.ceil(n/4),types:[lead,rest[slot],rest[(slot+1+n%10)%rest.length]]};
  }
  function rivalVictoryCoins(number){
    const n=Math.max(1,Math.min(400,Math.floor(Number(number)||1)));
    return 50+10*Math.floor((n-1)/100);
  }
  function rivalStatus(){
    const cleared=rivalCleared(),complete=cleared>=campaignLadderLimit,number=complete?selectedReplayStage():cleared+1;
    return (complete?"TRAINER CHALLENGE: "+campaignLadderLimit+"/"+campaignLadderLimit+" cleared · Level "+rivalStage(number).level+" practice"+savedLadderNote(cleared):
      "TRAINER CHALLENGE: Trainer "+number+"/"+campaignLadderLimit+" · Level "+rivalStage(number).level)+
      " · Three opponents · Variable XP · "+(complete?battleCoinReward({regionIndex:null,rivalSquad:[{}],rivalLadder:true,replayStage:number}):rivalVictoryCoins(number))+" HC per win";
  }
  function standardCleared(){return Number.isSafeInteger(expansion.standardCleared)&&expansion.standardCleared>=0&&expansion.standardCleared<=400?expansion.standardCleared:0;}
  function standardStage(n){return {number:n,level:Math.ceil(n/4),type:standardTypes[(n-1)%standardTypes.length]};}
  // Replay selection is session-only; invalid or unavailable choices preserve the old level-100 encounter.
  function selectedReplayStage(){
    const stage=Number(document.getElementById("ladderReplayStage")?.value);
    return allowedReplayStages().includes(stage)?stage:campaignLadderLimit;
  }
  function standardStatus(){const cleared=standardCleared();if(cleared>=campaignLadderLimit)return "STANDARD ARENA: "+campaignLadderLimit+"/"+campaignLadderLimit+" cleared · Level "+standardStage(selectedReplayStage()).level+" practice"+savedLadderNote(cleared);const stage=standardStage(cleared+1);return "STANDARD ARENA: Battle "+stage.number+"/"+campaignLadderLimit+" · Level "+stage.level+" · "+battleTypeNames[stage.type].toUpperCase()+" · Variable XP";}
  function towerBest(){return Number.isSafeInteger(expansion.towerBest)&&expansion.towerBest>=0?expansion.towerBest:0;}
  let championshipSelected = false;
  let championshipWins = 0;
  let championshipWritable = true;
  const championshipKey = "monsterChampionshipWins";
  try {
    const raw = gameStorage.getItem(championshipKey);
    if (raw !== null) {
      const n = JSON.parse(raw);
      if (!Number.isSafeInteger(n) || n < 0) throw Error("Invalid championship wins");
      championshipWins = n;
    }
  } catch (error) { championshipWritable = false; }
  function championshipUnlocked() {
    return !PUBLIC_BETA_CONTENT_LIMITS && regionWritable && bossMedalsWritable && regionClears === 4 && bossMedals.size === 4;
  }
  function championshipLockReason(){
    if(pendingWildEncounter)return "Resolve the wild encounter first.";
    if(PUBLIC_BETA_CONTENT_LIMITS)return "Available in the full release. Your saved progress is retained.";
    if(!championshipWritable||!regionWritable||!bossMedalsWritable)return "Progress storage unavailable. Check Save & Recovery.";
    if(!championshipUnlocked())return "Locked · Clear all four regions ("+regionClears+"/4) and earn all four medals ("+bossMedals.size+"/4).";
    return "";
  }
  function towerLockReason(){
    if(pendingWildEncounter)return "Resolve the wild encounter first.";
    if(PUBLIC_BETA_CONTENT_LIMITS)return "Available in the full release. Your saved progress is retained.";
    if(!expansionWritable||(!championshipWins&&!championshipWritable))return "Progress storage unavailable. Check Save & Recovery.";
    if(!championshipWins)return "Locked · Win the Grand Championship first.";
    return "";
  }
  function renderChampionship() {
    document.querySelectorAll(".championship-status").forEach(el => {
      el.textContent = championshipLockReason() ||
        (championshipWins ? "🏆 GRAND CHAMPION • " + championshipWins + " victories" :
        "UNLOCKED • Defeat four elite opponents");
    });
    document.querySelectorAll(".championship-button").forEach(button => {
      button.disabled = !championshipUnlocked() || !!pendingWildEncounter || !championshipWritable;
      button.textContent = championshipSelected ? "CHAMPIONSHIP SELECTED" : "ENTER CHAMPIONSHIP";
    });
  }
  let selectedRegion = null;
  let regionClears = 0;
  let regionWritable = true;
  const bossMedals = new Set();
  let bossMedalsWritable = true;
  try {
    const stored = gameStorage.getItem(bossMedalsKey);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed) || parsed.length > regions.length ||
        parsed.some(id => !Number.isInteger(id) || id < 0 || id >= regions.length) ||
        new Set(parsed).size !== parsed.length) throw Error("Invalid boss medal collection");
      parsed.forEach(id => bossMedals.add(id));
    }
  } catch (error) {
    console.warn("Could not load boss medals:", error);
    bossMedalsWritable = false;
  }
  try {
    const stored = gameStorage.getItem(regionProgressKey);
    if (stored !== null) {
      const value = JSON.parse(stored);
      if (!Number.isSafeInteger(value) || value < 0 || value > regions.length)
        throw Error("Invalid region progress");
      regionClears = value;
    }
  } catch (error) {
    console.warn("Region progress could not be loaded:", error);
    regionWritable = false;
  }
  let currentBattle = null;
  let pacedBattle = null;
  let playerIsDefending = false;
  let shieldCapsuleActive = false;
  let battleFinished = false;
  // V97: never overwrite unreadable collection data during startup.
  let collectionWritable=true;
  function saveNotice(message){
    const text=testMode?"Test mode • temporary progress":message;
    for(const id of ["saveStatus","recoveryLocalStatus"]){const el=document.getElementById(id);if(el&&el.textContent!==text)el.textContent=text;}
  }
  function readableCollection(raw){const data=JSON.parse(raw);if(!Array.isArray(data)||data.some(m=>!m||typeof m!=="object"||typeof m.barcode!=="string"||typeof m.familyId!=="string"))throw Error("Invalid collection");return data;}
  try {
    const saved=gameStorage.getItem("monsterCollection");
    const monsters = saved === null ? [] : readableCollection(saved);
    collection = monsters.filter(monster => monster.donated !== true);
    donatedMonsters = monsters.filter(monster => monster.donated === true);
  } catch(error){
    collectionWritable=false;
    statusText.textContent="Could not load saved collection. Restore a backup before playing.";
    saveNotice("Save blocked • restore a backup");
  }

  function getFamily(monster) {
    return families.find(f => f.id === monster.familyId) || families[0];
  }

  function speciesIndex(monster){
    return Math.max(0,getFamily(monster).forms.findIndex(form=>form.name===(legacySpeciesNames[monster.name]||monster.name)));
  }

  function getStageName() {
    return "STANDALONE";
  }

  function getXPRequired(monster) {
    const base = rarityXP[monster.rarity] || 100;
    return base + ((monster.level - 1) * 10);
  }

  // V112: species base stats in HP, ATK, DEF, SP.ATK, SP.DEF, SPD order.
  const speciesBaseStats=Object.freeze({
    Emberfang: [96, 125, 92, 104, 84, 110],
    Blazetail: [97, 116, 95, 116, 89, 101],
    Infernodrake: [96, 112, 95, 99, 83, 91],
    Tideclaw: [100, 95, 93, 85, 95, 85],
    Riptalon: [97, 82, 92, 95, 98, 76],
    Abyssalord: [106, 88, 100, 83, 97, 66],
    Voltrix: [95, 127, 87, 103, 87, 135],
    Stormvex: [92, 114, 86, 112, 92, 126],
    Thundermaw: [93, 112, 88, 96, 85, 116],
    Mossback: [106, 98, 97, 94, 106, 88],
    Briarhorn: [103, 85, 97, 104, 110, 79],
    Elderbloom: [108, 87, 102, 91, 106, 69],
    Terravex: [100, 126, 96, 79, 81, 113],
    Cragclaw: [98, 114, 97, 91, 86, 104],
    Tremormaw: [108, 121, 105, 81, 87, 94],
    Frosthorn: [109, 113, 109, 92, 104, 88],
    Glacierfang: [107, 101, 108, 103, 107, 79],
    Frosttitan: [115, 106, 115, 92, 105, 69],
    Gravolith: [107, 101, 118, 63, 86, 78],
    Bouldrake: [107, 91, 121, 75, 91, 70],
    Monolithorn: [120, 101, 130, 67, 92, 60],
    Zephyris: [89, 112, 82, 101, 87, 138],
    Gustrel: [87, 100, 82, 110, 91, 129],
    Tempestalon: [91, 101, 86, 97, 87, 119],
    Luminala: [96, 94, 88, 120, 111, 116],
    Prismwing: [98, 86, 92, 133, 117, 107],
    Solmystra: [98, 83, 92, 116, 111, 97],
    Ferravex: [97, 123, 121, 77, 86, 97],
    Gearmantis: [98, 114, 124, 89, 91, 88],
    Steelarchon: [100, 113, 126, 74, 86, 78],
    Virofang: [99, 115, 90, 115, 88, 113],
    Venomcoil: [97, 103, 91, 126, 93, 104],
    Scorpionyx: [104, 107, 97, 114, 90, 94],
    Psionyx: [98, 92, 89, 124, 114, 101],
    Nebuloom: [95, 79, 89, 134, 117, 92],
    Astralume: [98, 79, 92, 119, 113, 82],
    Cindercub: [97, 108, 100, 75, 77, 82],
    Lavabastion: [96, 97, 102, 87, 82, 73],
    Volcanox: [98, 96, 104, 71, 77, 63],
    Cindergeist: [98, 102, 86, 123, 101, 135],
    Mourveil: [95, 89, 86, 133, 104, 126],
    Smokewraith: [100, 91, 90, 119, 103, 116],
    Razorfinn: [88, 114, 99, 68, 82, 104],
    Coralith: [90, 106, 103, 83, 90, 95],
    Reefrazor: [94, 107, 107, 68, 86, 85],
    Aquavelle: [105, 93, 92, 107, 113, 101],
    Pearlora: [101, 79, 91, 116, 116, 92],
    Tidalume: [108, 83, 97, 104, 113, 82],
    Lavathan: [101, 123, 106, 79, 85, 75],
    Krakenor: [90, 71, 83, 131, 111, 79],
    Oaklord: [120, 74, 119, 68, 112, 44],
    Thundoraptor: [98, 137, 83, 111, 81, 151]
  });
  function getSpeciesBaseStats(monster){
    const family=getFamily(monster);
    const values=speciesBaseStats[family.forms[speciesIndex(monster)].name];
    return Object.fromEntries(["hp","attack","defence","specialAttack","specialDefence","speed"].map((key,i)=>[key,values[i]]));
  }
  // The six base values belong to the permanent species at every level.
  // Individual potential: 3–8% per eligible stat, derived from collection identity.
  function individualPotential(monster,key,allocation){
    const code=String(monster.barcode||"");
    if(!code||/^(BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS|MYTHICAL-)/.test(code)||monster.rarity==="Mythical")return monster.radiant===true?5:0;
    // Preserve every existing high roll. Training raises the minimum by one
    // for each pair of allocated points, up to 8 at ten points.
    const inherited=discoveryHash(code+"|potential|"+key)%9;
    return Math.max(inherited,monster.radiant===true?5:3,3+Math.floor((allocation||trainingAllocation(monster))[key]/2));
  }
  function isMasterTrained(monster){
    return Object.values(trainingAllocation(monster)).reduce((a,b)=>a+b,0)===30;
  }
  function trainingAllocation(monster){
    const keys=["hp","attack","defence","specialAttack","specialDefence","speed"];
    let remaining=30;
    return Object.fromEntries(keys.map(key=>{
      const raw=monster.statTraining?.[key];
      const points=Math.min(10,remaining,Number.isSafeInteger(raw)&&raw>=0?raw:0);
      remaining-=points;return [key,points];
    }));
  }
  function monsterStats(monster, prestige = prestigeAchievements(monster).filter(a=>a[1]).length) {
    const level=Math.max(1,Math.min(100,Math.floor(Number(monster.level)||1)));
    const base=getSpeciesBaseStats(monster);
    const rarity=({Common:1,Uncommon:1.008,Rare:1.016,Epic:1.024,Legendary:1.032,Mythical:1.04})[monster.rarity]||1;
    const result={},training=trainingAllocation(monster);
    const prestigeMultiplier=1+Math.max(0,Math.min(6,prestige))/100;
    for(const [key,value] of Object.entries(base)){
      result[key]=Math.max(1,Math.floor((value*(0.25+level/50)+(key==="hp"?6+level+Math.min(14,level):5))*rarity*(1+(individualPotential(monster,key,training)+training[key])/100)*prestigeMultiplier*(monster.radiant===true?1.03:1)));
    }
    return result;
  }

  function updateMonsterForm(monster) {
    const family=getFamily(monster);
    // A species is permanent: leveling never changes its name or artwork.
    // Existing ordinary monsters retain their saved form as their own species.
    const previous=legacySpeciesNames[retiredMythicalNames[monster.name]||monster.name]||retiredMythicalNames[monster.name]||monster.name;
    let form=family.forms.find(item=>item.name===previous);
    if(!form){
      if(family.id.startsWith("myth"))form=family.forms[0];
      else{
        // Stable selection from barcode + family for new scans and opponents.
        const seed=String(monster.barcode||"")+":"+family.id;
        let hash=2166136261;
        for(let i=0;i<seed.length;i++)hash=Math.imul(hash^seed.charCodeAt(i),16777619);
        form=family.forms[(hash>>>0)%family.forms.length];
      }
    }
    monster.name=form.name;
    monster.emoji=form.emoji;
    monster.element=family.element;
    monster.power=monster.attack+monster.defence;
    monster.abilityUnlocked=monster.level>=50;
  }

  const masteryRanks=[{name:"Unranked",wins:0},{name:"Bronze",wins:5},{name:"Silver",wins:15},{name:"Gold",wins:35},{name:"Elite",wins:75},{name:"Master",wins:150}];
  function masteryWins(m){return Number.isSafeInteger(m.masteryWins)&&m.masteryWins>=0?m.masteryWins:0;}
  function masteryRank(m){return masteryRanks.filter(r=>masteryWins(m)>=r.wins).at(-1);}
  function masteryDisplay(m,full=false){
    const wins=masteryWins(m),rank=masteryRank(m),next=masteryRanks.find(r=>r.wins>wins);
    const box=document.createElement("div");box.className="mastery-display";
    const label=document.createElement("strong");label.textContent="Mastery: "+rank.name;box.append(label);
    if(full){const info=document.createElement("p");info.textContent=wins+" battle victories"+(next?" • Next: "+next.name+" at "+next.wins:" • Maximum rank");box.append(info);}
    if(next){const bar=document.createElement("progress");bar.max=next.wins-rank.wins;bar.value=wins-rank.wins;bar.setAttribute("aria-label","Mastery progress to "+next.name);box.append(bar);}
    globalThis.window?.ScanbornInterfaceFX?.masteryCard(box,m);
    return box;
  }
  function awardMastery(){
    const participants=currentBattle.masteryParticipants;
    if(!participants)return "";
    const updates=collection.filter(m=>participants.has(m.barcode)).map(m=>({m,before:m.masteryWins,rank:masteryRank(m).name}));
    if(!updates.length)return "";
    updates.forEach(({m})=>m.masteryWins=Math.min(Number.MAX_SAFE_INTEGER,masteryWins(m)+1));
    if (!saveCollection()) {
      updates.forEach(({m,before})=>{if(before===undefined)delete m.masteryWins;else m.masteryWins=before;});
      return " Mastery could not be saved.";
    }
    globalThis.window?.ScanbornInterfaceFX?.masterySaved(updates.map(({m})=>m));
    if(globalThis.window?.ScanbornProgressionFX)updates.forEach(({m,before})=>progressionMonster({...m,masteryWins:before},m));
    const promotions=updates.filter(({m,rank})=>masteryRank(m).name!==rank).map(({m})=>m.name+" reached "+masteryRank(m).name);
    return " +1 Mastery victory for "+updates.length+" participating Scanborn"+"."+(promotions.length?" "+promotions.join(" • ")+"!":"");
  }
  function upgradeOldMonster(monster) {
    const oldFamily = families.find(f =>
      f.forms.some(form => form.name === monster.name)
    );

    const family = families.find(f =>
      f.id === monster.familyId
    ) || oldFamily || families.find(f =>
      f.element.toLowerCase() ===
      String(monster.element || "").toLowerCase()
    ) || families[0];

    const upgraded = {
      ...monster,
      masteryWins: masteryWins(monster),
      familyId: family.id,
      level: Math.min(100, Math.max(1, Number(monster.level) || 1)),
      xp: Math.max(0, Number(monster.xp) || 0),
      attack: Number(monster.attack) || 10 + (Number(monster.power) || 10),
      defence: Number(monster.defence) || 10 + Math.floor((Number(monster.power) || 10) / 2),
      rarity: rarityXP[monster.rarity] ? monster.rarity : "Common",
      barcode: monster.barcode || "Unknown"
    };

    updateMonsterForm(upgraded);
    return upgraded;
  }

  collection = collection.map(upgradeOldMonster);

  function activeMonsters() {
    return collection.filter(monster => !monster.reserved);
  }

  function saveCollection(monsters = collection, donated = donatedMonsters) {
    if(!collectionWritable){saveNotice("Save blocked • restore a backup");return false;}
    try {
      const serialized=JSON.stringify([...monsters, ...donated].map(savedMonster));
      // A view-only refresh should never rewrite identical saved progress.
      if(gameStorage.getItem("monsterCollection")!==serialized)
        gameStorage.setItem("monsterCollection",serialized);
      return true;
    } catch (error) {
      saveNotice("Save failed • check browser storage");
      console.error("Could not save collection:", error);
      statusText.textContent = "Warning: collection could not be saved.";
      return false;
    }
  }

  // Every accepted scan has a fresh, server-issued reward code, fixed for retries.
  // The original monsterCollection and Bestiary formats are unchanged.
  const inventoryKey = "monsterInventory";
  const rewardLedgerKey = "monsterRewardBarcodes";
  const statCrystalKeys=["hp","attack","defence","specialAttack","specialDefence","speed"];
  const itemCatalog = {
    stat_hp: {name:"VITALITY CRYSTAL",emoji:"❤️",description:"Permanent +1% hp upgrade within training limits",battle:false,stat:"hp"},
    stat_attack: {name:"POWER CRYSTAL",emoji:"⚔️",description:"Permanent +1% attack upgrade within training limits",battle:false,stat:"attack"},
    stat_defence: {name:"GUARDIAN CRYSTAL",emoji:"🛡️",description:"Permanent +1% defence upgrade within training limits",battle:false,stat:"defence"},
    stat_specialAttack: {name:"ELEMENTAL CRYSTAL",emoji:"🔥",description:"Permanent +1% specialAttack upgrade within training limits",battle:false,stat:"specialAttack"},
    stat_specialDefence: {name:"SPIRIT CRYSTAL",emoji:"🔮",description:"Permanent +1% specialDefence upgrade within training limits",battle:false,stat:"specialDefence"},
    stat_speed: {name:"VELOCITY CRYSTAL",emoji:"⚡",description:"Permanent +1% speed upgrade within training limits",battle:false,stat:"speed"},
    potion: { name: "HEALING POTION", emoji: "🧪", description: "Restore 30% HP in battle or from your Story team", battle: true },
    battery: { name: "SIGNAL BATTERY", emoji: "🔋", description: "Gain 35 Signal Charge in battle", battle: true },
    shield: { name: "SHIELD CAPSULE", emoji: "🛡️", description: "Reduce the next hit by 75% in battle", battle: true },
    xp_lesser: {name:"LESSER ESSENCE",emoji:"⚪",description:"Grant 25 XP",battle:false,xp:25},
    xp_charged: {name:"CHARGED ESSENCE",emoji:"🟢",description:"Grant 100 XP",battle:false,xp:100},
    xp_refined: {name:"REFINED ESSENCE",emoji:"🔵",description:"Grant 300 XP",battle:false,xp:300},
    xp_superior: {name:"SUPERIOR ESSENCE",emoji:"🟣",description:"Grant 750 XP",battle:false,xp:750},
    xp_primal: {name:"PRIMAL ESSENCE",emoji:"🟡",description:"Grant 2000 XP",battle:false,xp:2000},
    xp_genesis: {name:"GENESIS ESSENCE",emoji:"🔴",description:"Grant 5000 XP",battle:false,xp:5000},
    training: { name: "LEGACY TRAINING ESSENCE CRYSTAL", emoji: "💎", description: "Give a Scanborn at least 60 XP", battle: false },
    crystal: { name: "RARE CRYSTAL", emoji: "🔮", description: "Upgrade scanned equipment at the crafting workshop", battle: false, material: true }
  };
  const itemIDs = Object.keys(itemCatalog);
  const inventory = Object.fromEntries(itemIDs.map(id => [id, 0]));
  let rewardLedger = new Set();
  let inventoryWritable = true;

  try {
    const rawInventory = gameStorage.getItem(inventoryKey);
    if (rawInventory !== null) {
      const parsed = JSON.parse(rawInventory);
      if (!parsed || Array.isArray(parsed) || typeof parsed !== "object" ||
          Object.keys(parsed).some(key => !itemCatalog[key]) ||
          Object.values(parsed).some(value => !Number.isSafeInteger(value) || value < 0 || value > 9999)) {
        throw new Error("Invalid inventory contents");
      }
      itemIDs.forEach(id => { inventory[id] = parsed[id] || 0; });
    }
    const rawLedger = gameStorage.getItem(rewardLedgerKey);
    if (rawLedger !== null) {
      const parsed = JSON.parse(rawLedger);
      if (!Array.isArray(parsed) ||
          parsed.some(code => typeof code !== "string" || !/^\d{13}$/.test(code)) ||
          parsed.length > 50000) {
        throw new Error("Invalid reward ledger");
      }
      rewardLedger = new Set(parsed);
    }
  } catch (error) {
    console.warn("Could not read item inventory or scan history:", error);
    inventoryWritable = false;
  }

  const economyKey = "monsterHunterEconomy";
  const shopPrices = {potion:30, battery:40, shield:50, training:60};
  let hunterCoins = 0;
  let economyWritable = true;
  try {
    const raw = gameStorage.getItem(economyKey);
    if (raw !== null) {
      const value = JSON.parse(raw);
      if (!Number.isSafeInteger(value) || value < 0) throw Error("Invalid coin balance");
      hunterCoins = value;
    }
  } catch (error) { economyWritable = false; }
  function saveCoins(value,rankClaim=false) {
    if(!rankClaim&&typeof missionState!=="undefined"&&missionState.seekerPendingRank)return false;
    if (!economyWritable || !Number.isSafeInteger(value) || value < 0) return false;
    try {
      gameStorage.setItem(economyKey, JSON.stringify(value));
      hunterCoins = value;
      document.querySelectorAll(".hunter-balance").forEach(el => el.textContent = hunterCoins + " HC");
      return true;
    } catch (error) { economyWritable = false; return false; }
  }
  function earnCoins(amount) { return saveCoins(hunterCoins + amount); }
  const missionKey = "monsterHunterMissions";
  function missionDate() {
    const d = new Date();
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  let missionState = {day:missionDate(), scans:0, wins:0, evolutions:0, claimed:[], lifetimeWins:0, achievements:[]};
  let missionsWritable = true;
  try {
    const raw = gameStorage.getItem(missionKey);
    if (raw !== null) {
      const v = JSON.parse(raw);
      if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v.day) ||
          !["scans","wins","evolutions","lifetimeWins"].every(k => Number.isSafeInteger(v[k]) && v[k]>=0) ||
          !["claimed","achievements"].every(k => Array.isArray(v[k]) && v[k].every(x=>typeof x==="string"))) throw Error("Invalid mission data");
      if(!validSeekerProgress(v))throw Error("Invalid Seeker progression");
      missionState = v;
    }
  } catch(error) { missionsWritable = false; }
  function saveMissions(next) {
    if (!missionsWritable) return false;
    try { gameStorage.setItem(missionKey,JSON.stringify(next)); missionState=next; return true; }
    catch(error) { missionsWritable=false; return false; }
  }
  function refreshMissionDay() {
    if (missionDate()>missionState.day) saveMissions({...missionState,day:missionDate(),scans:0,wins:0,evolutions:0,claimed:[]});
  }
  function seasonProgress(state,month){
    const old=state.season;
    return old&&old.month===month?old:{month,scans:0,wins:0,evolutions:0};
  }
  function missionWeek(day){
    const d=new Date(day+"T12:00:00");
    d.setDate(d.getDate()-((d.getDay()+6)%7));
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  function weeklyProgress(state,week){
    const old=state.weekly;
    return old&&old.week===week?old:{week,scans:0,wins:0,evolutions:0};
  }
  function missionEvent(key,seekerAward=0) {
    refreshMissionDay();
    const next={...missionState,[key]:missionState[key]+1};
    const month=missionDate().slice(0,7);
    const season=seasonProgress(missionState,month);
    next.season={...season,[key]:(season[key]||0)+1};
    const week=missionWeek(missionDate()),weekly=weeklyProgress(missionState,week);
    next.weekly={...weekly,[key]:(weekly[key]||0)+1};
    if(key==="wins") next.lifetimeWins++;
    if(key==="scans"&&next.scans>=3){
      const today=missionDate(),last=missionState.streakDay;
      if(!last||today>last){
        const previous=new Date(today+"T12:00:00");previous.setDate(previous.getDate()-1);
        const yesterday=previous.getFullYear()+"-"+String(previous.getMonth()+1).padStart(2,"0")+"-"+String(previous.getDate()).padStart(2,"0");
        next.scanStreak=last===yesterday?(missionState.scanStreak||0)+1:1;
        next.bestScanStreak=Math.max(missionState.bestScanStreak||0,next.scanStreak);
        next.streakDay=today;
      }
    }
    if(seekerAward>0){next.seekerXP=Math.min(Number.MAX_SAFE_INTEGER,hunterPoints()+seekerAward);if(next.seekerClaimedRank===undefined)next.seekerClaimedRank=1;}
    const fx=globalThis.window?.ScanbornDiscoveryFX;
    const oldRank=fx&&seekerAward>0?hunterRank(hunterPoints()).rank:null;
    const saved=saveMissions(next);
    if(saved&&oldRank!==null){const current=hunterRank(hunterPoints());if(current.rank>oldRank)fx.rank(oldRank,current.rank,current.title,seekerRewardLabel(current.rank));}
    if(saved&&key==="scans"&&seekerAward>0)showSeekerScanXP(seekerAward);
    return saved;
  }
  // Phase 10F.3: permanent numerical ranks with no gameplay cap.
  function seekerXPForRank(rank){
    const steps=Math.max(0,rank-1),early=Math.min(16,steps);
    return early*100+25*early*(early-1)/2+(steps-early)*500;
  }
  function hunterRank(points){
    points=Number.isSafeInteger(points)&&points>=0?points:0;
    let rank=1;
    while(rank<17&&points>=seekerXPForRank(rank+1))rank++;
    if(rank===17)rank+=Math.floor((points-seekerXPForRank(17))/500);
    const titles=[[1,"Rookie Seeker"],[5,"Scout"],[10,"Tracker"],[25,"Veteran Seeker"],[50,"Elite Seeker"],[75,"Master Seeker"],[90,"Grandmaster"],[100,"Mythical Seeker"]];
    const index=titles.reduce((best,r,i)=>rank>=r[0]?i:best,0);
    return {rank,index,title:titles[index][1],minimum:seekerXPForRank(rank),next:seekerXPForRank(rank+1)};
  }
  function legacySeekerXP(){
    const old=Math.min(Number.MAX_SAFE_INTEGER,uniqueDiscoveryCount()*2+collection.length*5+(missionState.lifetimeWins||0)*3+bossMedals.size*100+championshipWins*150+towerBest()*25);
    const index=[0,100,300,750,1500,3000,6000,12000].reduce((best,n,i)=>old>=n?i:best,0);
    return Math.max(old,seekerXPForRank([1,5,10,25,50,75,90,100][index]));
  }
  function hunterPoints(){
    return Number.isSafeInteger(missionState.seekerXP)&&missionState.seekerXP>=0?missionState.seekerXP:legacySeekerXP();
  }
  function validSeekerProgress(state){
    if(!state||typeof state!=="object")return false;
    const {seekerXP:xp,seekerClaimedRank:claimed,seekerPendingRank:pending}=state;
    if(xp===undefined)return claimed===undefined&&pending===undefined;
    if(!Number.isSafeInteger(xp)||xp<0||!Number.isSafeInteger(claimed)||claimed<1||claimed>hunterRank(xp).rank)return false;
    if(pending===undefined)return true;
    return !!pending&&typeof pending==="object"&&pending.rank===claimed+1&&pending.rank<=hunterRank(xp).rank&&
      Number.isSafeInteger(pending.coinsBefore)&&pending.coinsBefore>=0&&(pending.version===undefined||pending.version===2)&&Number.isSafeInteger(pending.coinsBefore+seekerRankReward(pending.rank,pending.version??1).coins);
  }
  function initializeSeekerProgress(){
    if(!missionsWritable)return false;
    if(missionState.seekerXP!==undefined)return validSeekerProgress(missionState);
    // Migrate exactly once and retain the previously earned achievement title.
    return saveMissions({...missionState,seekerXP:legacySeekerXP(),seekerClaimedRank:1});
  }
  function awardSeekerXP(amount){
    if(!Number.isSafeInteger(amount)||amount<=0||!initializeSeekerProgress())return false;
    const fx=globalThis.window?.ScanbornDiscoveryFX;
    const oldRank=fx?hunterRank(hunterPoints()).rank:null;
    const saved=saveMissions({...missionState,seekerXP:Math.min(Number.MAX_SAFE_INTEGER,missionState.seekerXP+amount)});
    if(saved&&oldRank!==null){const current=hunterRank(hunterPoints());if(current.rank>oldRank)fx.rank(oldRank,current.rank,current.title,seekerRewardLabel(current.rank));}
    return saved;
  }
  function showSeekerScanXP(amount){
    const node=document.getElementById("scannerSeekerXP");
    if(node){node.hidden=false;node.textContent="+"+amount+" Seeker EXP • Rank "+hunterRank(hunterPoints()).rank;}
  }
  function seekerRankReward(rank,version=2){
    if(!Number.isSafeInteger(rank)||rank<2)return null;
    const coins=version===1?50:rank>=200?150:rank>=100?125:rank>=50?100:rank>=25?75:50;
    const reward={coins,essences:[version===2&&rank>=50?"xp_charged":"xp_lesser"],monster:null,gear:null};
    if(rank%5===0){reward.coins+=100;reward.essences.push("xp_charged");}
    if(rank%10===0){reward.coins+=250;reward.essences.push("xp_refined");}
    if(rank===25)reward.monster="Rare";
    if(rank===50)reward.monster="Epic";
    if(rank===75)reward.gear=4;
    if(rank===100){reward.monster="Legendary";reward.essences.push("xp_genesis");}
    if(rank>100&&rank%25===0){if(rank%50===0)reward.monster="Legendary";else reward.gear=4;}
    return reward;
  }
  function seekerRewardLabel(rank){
    const pending=missionState.seekerPendingRank;
    const reward=seekerRankReward(rank,pending?.rank===rank?(pending.version??1):2);
    if(!reward)return "Starter rank";
    return [reward.coins+" HC",...reward.essences.map(id=>itemCatalog[id].name),
      ...(reward.monster?[reward.monster+" Scanborn"]:[]),...(reward.gear!==null?["Legendary equipment"]:[])].join(" + ");
  }
  function seekerRewardsReady(){
    return Math.max(0,hunterRank(hunterPoints()).rank-(missionState.seekerClaimedRank||1));
  }
  // Persist a claim journal before any rewards. Component IDs survive
  // consumption and dismissal; other coin writes pause until completion.
  function claimSeekerRank(rank){
    if(!initializeSeekerProgress()||!economyWritable||!collectionWritable||!missionsWritable||
      !Number.isSafeInteger(rank)||rank!==missionState.seekerClaimedRank+1||rank>hunterRank(hunterPoints()).rank)return false;
    const existing=missionState.seekerPendingRank;
    const reward=seekerRankReward(rank,existing?(existing.version??1):2);
    if(!reward||(reward.gear!==null&&!expansionWritable))return false;
    let pending=missionState.seekerPendingRank;
    if(!pending){
      if(!Number.isSafeInteger(hunterCoins+reward.coins))return false;
      pending={rank,coinsBefore:hunterCoins,version:2};
      if(!saveMissions({...missionState,seekerPendingRank:pending}))return false;
    }
    if(pending.rank!==rank)return false;
    const paidBalance=pending.coinsBefore+reward.coins;
    if(hunterCoins!==pending.coinsBefore&&hunterCoins!==paidBalance)return false;
    const prefix="SEEKER-RANK-"+rank+"-";
    const makeMonster=(code,rarity)=>{
      const family=ordinaryFamilies[rewardHash(code)%ordinaryFamilies.length];
      const monster={barcode:code,familyId:family.id,rarity,level:1,xp:0,attack:15,defence:15};
      updateMonsterForm(monster);return monster;
    };
    const additions=[],essences=[];
    for(const [index,id] of reward.essences.entries()){
      const code=prefix+"ESSENCE-"+index;
      if(!barcodeClaimed(code))essences.push({...makeMonster(code,"Common"),donated:true,capsuleXP:itemCatalog[id].xp,extractedEssence:id});
    }
    if(reward.monster&&!barcodeClaimed(prefix+"MONSTER"))additions.push(makeMonster(prefix+"MONSTER",reward.monster));
    if(additions.length||essences.length){
      const nextCollection=[...collection,...additions],nextDonated=[...donatedMonsters,...essences];
      if(!saveCollection(nextCollection,nextDonated))return false;
      collection.push(...additions);donatedMonsters=nextDonated;
      if(globalThis.window?.ScanbornProgressionFX)additions.forEach(m=>progressionMonster(null,m));
    }
    if(reward.gear!==null&&!barcodeClaimed(prefix+"GEAR")){
      const kinds=Object.keys(gearNames);
      const gear={kind:"equipment",gear:kinds[rewardHash(prefix+"GEAR")%kinds.length],tier:reward.gear};
      if(!saveExpansion({...expansion,claims:{...expansion.claims,[prefix+"GEAR"]:gear}}))return false;
    }
    if(hunterCoins===pending.coinsBefore&&!saveCoins(paidBalance,true))return false;
    const next={...missionState,seekerClaimedRank:rank};delete next.seekerPendingRank;
    if(!saveMissions(next))return false;
    rememberBestiaryProgress();
    return true;
  }
  function claimSeekerRankBatch(){
    let claimed=0;
    // Bound synchronous storage work on mobile; every package uses its own journal.
    while(claimed<20&&seekerRewardsReady()>0){
      if(!claimSeekerRank((missionState.seekerClaimedRank||1)+1))return {claimed,blocked:true};
      claimed++;
    }
    return {claimed,blocked:false};
  }
  function renderSeekerProgress(root){
    const points=hunterPoints(),rank=hunterRank(points),ready=seekerRewardsReady();
    const card=document.createElement("article");card.id="seekerRankCard";card.className="inventory-card seeker-rank-card";
    const heading=document.createElement("h2");heading.textContent="SEEKER RANK "+rank.rank+" • "+rank.title;
    const info=document.createElement("p");info.textContent=(points-rank.minimum)+" / "+(rank.next-rank.minimum)+" EXP to Rank "+(rank.rank+1)+" • "+points.toLocaleString()+" lifetime EXP";
    const bar=document.createElement("progress");bar.max=rank.next-rank.minimum;bar.value=points-rank.minimum;bar.style.width="100%";bar.setAttribute("aria-label","Seeker rank progress");
    const preview=document.createElement("p");preview.className="seeker-next-reward";preview.textContent="Next rank reward: "+seekerRewardLabel(rank.rank+1);
    const status=document.createElement("p");status.className="seeker-rank-status";status.setAttribute("role","status");
    status.textContent=missionState.seekerPendingRank?"An interrupted rank claim is waiting. Resume it before spending coins.":
      ready?ready+" rank reward"+(ready===1?"":"s")+" ready to claim.":"All earned rank rewards claimed.";
    const claim=document.createElement("button");claim.type="button";
    const next=(missionState.seekerClaimedRank||1)+1;
    claim.textContent=(missionState.seekerPendingRank?"Resume":"Claim")+" Rank "+next+" • "+seekerRewardLabel(next);
    claim.disabled=!ready||!missionsWritable||!collectionWritable||!economyWritable;
    claim.onclick=()=>{
      claim.disabled=true;
      if(claimSeekerRank(next)){renderCollection();renderHunterProfile();}
      else{status.textContent="Could not finish the rank package. Reload if storage is unavailable, then resume this claim.";claim.disabled=!missionsWritable||!economyWritable;}
    };
    const milestone=document.createElement("p");milestone.className="seeker-rank-milestone";
    const milestoneRank=(Math.floor(rank.rank/5)+1)*5;
    milestone.textContent="Next milestone: Rank "+milestoneRank+" • "+seekerRewardLabel(milestoneRank);
    card.append(heading,info,bar,preview,milestone,status);if(ready)card.append(claim);
    if(ready>1){
      const batch=document.createElement("button");batch.type="button";
      batch.textContent=ready>20?"Claim next 20 rewards":"Claim all "+ready+" rewards";
      batch.disabled=claim.disabled;
      batch.onclick=()=>{
        batch.disabled=true;claim.disabled=true;
        const result=claimSeekerRankBatch();
        renderCollection();renderHunterProfile();
        const notice=document.getElementById("seekerBatchNotice");
        if(notice)notice.textContent=result.claimed+" rewards claimed."+ (result.blocked?" Claim interrupted; resume before spending coins.":"");
      };
      card.append(batch);
    }
    const notice=document.createElement("p");notice.id="seekerBatchNotice";notice.setAttribute("role","status");card.append(notice);
    root.append(card);
  }
  const hunterAppearanceOptions = {
    skin: ["#f5c9a5", "#d99a70", "#a96848", "#75452f", "#513125"],
    hair: ["#38251e", "#171923", "#d6a64c", "#a84b36", "#e2e5ef"],
    eyes: ["#513125", "#3279a8", "#43834c", "#777080"],
    style: ["short", "spiky", "long", "side sweep", "layered bob", "side braid"],
    body: ["standard", "slim", "athletic"],
    outfitStyle: ["field jacket", "trail vest", "signal hoodie", "expedition coat"],
    outfit: ["#287eab", "#b74c48", "#43865c", "#7356a8", "#303746", "#d6a64c", "#52644c"],
    trousers: ["#34435a", "#24252d", "#82715a", "#52644c"],
    boots: ["#252d3b", "#694a36", "#e0e4e9"],
    accessory: ["none", "scarf", "headband", "scanner"],
    accessoryColour: ["original", "teal", "coral", "violet"]
  };
  function hunterCosmetics(){return [
    ["Rookie Hunter","#287eab",true,"Available immediately"],
    ["Explorer","#43865c",uniqueDiscoveryCount()>=100,"100 discoveries"],
    ["Veteran Hunter","#b74c48",missionState.lifetimeWins>=100,"100 battle wins"],
    ["Elemental Hunter","#7356a8",bossMedals.size>=4,"All four regional medals"],
    ["Champion","#d6a64c",championshipWins>=1,"Win the championship"],
    ["Expedition Master","#52644c",(expansion.expeditionHistory?.total||0)>=50,"50 expeditions"],
    ["Mythical Hunter","#303746",hunterRank(hunterPoints()).index>=7,"Mythical Seeker rank"],
    ["Arena Vanguard","#d6a64c",standardCleared()>=250,"250 standard battles"],
    ["Rival Vanguard","#7356a8",rivalCleared()>=250,"250 rival trainers"]
  ];}
  function hunterAppearance(raw){return Object.fromEntries(Object.entries(hunterAppearanceOptions).map(([k,values])=>[k,values.includes(raw?.[k])?raw[k]:values[0]]));}
  // Legacy appearance values remain save compatibility metadata only.
  // V4 is the single renderer. No classic character can be displayed or selected.
  function createSeekerAvatar(choices){
    const api=typeof window==="object"?window.ScanbornSeekerAvatar:null;
    if(api)return api.createAvatar(choices);
    const placeholder=document.createElement("div");placeholder.className="seeker-avatar seeker-raster-avatar seeker-avatar-placeholder";
    placeholder.setAttribute("role","img");placeholder.setAttribute("aria-label","Seeker character artwork unavailable");placeholder.textContent="Character artwork unavailable";return placeholder;
  }
  const seekerIdentityLooks=new WeakMap();
  function renderHunterIdentity(root,id,mood="idle"){
    if(!root)return;
    const profile=expansion.profile||{};
    let card=document.getElementById(id);
    // Recovery and account reload can replace profile metadata. Never leave stale identity visible.
    if(!profile.name){if(card){card.hidden=true;card.replaceChildren();}return;}
    if(!card){
      card=document.createElement("article");card.id=id;card.className="inventory-card";
      root.prepend(card);
    }
    card.hidden=false;
    const avatarApi=typeof window==="object"?window.ScanbornSeekerAvatar:null;
    // Rank, rewards and name refreshes keep the same backing store. A newly
    // committed look gets a fresh canvas so a hidden tile cannot retain stale pixels.
    const choices=avatarApi?.fromProfile(profile),look=JSON.stringify(choices??null);
    let avatar=card.querySelector(".seeker-raster-avatar");
    if(!avatar||seekerIdentityLooks.get(avatar)!==look||!avatarApi?.updateAvatar?.(avatar,choices)){
      avatar=createSeekerAvatar(choices);
      seekerIdentityLooks.set(avatar,look);
    }
    const name=document.createElement("strong");name.textContent=profile.name||"Seeker";
    const points=hunterPoints(),progress=hunterRank(points);
    const title=rivalCleared()>=400?"Rival Champion":standardCleared()>=400?"Arena Champion":rivalCleared()>=350?"Rival Elite":standardCleared()>=350?"Arena Elite":progress.title;
    const rank=document.createElement("p");rank.textContent=title;
    const levelText=document.createElement("p");levelText.textContent="Rank "+(progress.rank||1);
    if(id==="homeHunterIdentity"){
      card.className="inventory-card seeker-home-identity";
      const details=document.createElement("div");details.className="seeker-home-details";
      const rankLine=document.createElement("p");rankLine.className="seeker-home-rank";rankLine.textContent=levelText.textContent+" · "+title;
      const bar=document.createElement("progress");bar.max=Math.max(1,progress.next-progress.minimum);bar.value=Math.max(0,points-progress.minimum);bar.setAttribute("aria-label","Seeker EXP to Rank "+(progress.rank+1));
      const exp=document.createElement("p");exp.className="seeker-home-exp";exp.textContent=bar.value.toLocaleString()+" / "+bar.max.toLocaleString()+" EXP";
      const open=document.createElement("button");open.type="button";open.className="seeker-home-open";open.textContent="View Seeker profile";open.onclick=()=>window.showSection("profileSection");
      details.append(name,rankLine,bar,exp);
      const ready=seekerRewardsReady();
      if(ready){
        const badge=document.createElement("p");badge.className="seeker-home-rewards";badge.textContent=ready+" rank reward"+(ready===1?"":"s")+" ready";details.append(badge);
      }
      details.append(open);card.replaceChildren(avatar,details);
    }else card.replaceChildren(avatar,name,rank,levelText);
    globalThis.window?.ScanbornWorldFX?.avatar(avatar,mood);
  }
  function refreshSeekerIdentityCards(){
    renderHunterIdentity(document.getElementById("homeSection"),"homeHunterIdentity");
    for(const id of ["battleHunterIdentity","resultHunterIdentity"]){
      const existing=document.getElementById(id);
      if(existing?.parentNode)renderHunterIdentity(existing.parentNode,id);
    }
  }
  // Premium ownership is fail-closed until a verified purchase service exists.
  var hunterSelection={},monsterSelections=new Map();
  const premiumSelectionKey="monsterHunterPremiumSelections";
  function loadPremiumSelections(){
    try{
      const saved=JSON.parse(gameStorage.getItem(premiumSelectionKey)||"{}");
      hunterSelection=selectPremiumCosmetic(saved.hunter||{},"monsterSkin",null)||{};
      monsterSelections=new Map();
      for(const monster of collection){
        const element=String(monster.element).toLowerCase();
        const id=saved.monsters?.[monster.barcode]?.monsterSkin;
        const next=selectPremiumCosmetic({},"monsterSkin",id,element);
        if(next&&next.monsterSkin)monsterSelections.set(monster.barcode,next);
      }
    }catch(e){hunterSelection={};monsterSelections=new Map();}
  }
  function persistPremiumSelections(hunter,monsters){
    try{gameStorage.setItem(premiumSelectionKey,JSON.stringify({hunter,monsters:Object.fromEntries(monsters)}));return true;}catch(e){return false;}
  }
  function premiumEntitlements(){
    return Object.freeze([]);
  }
  function ownsPremiumCosmetic(id){
    return typeof id==="string"&&premiumEntitlements().includes(id);
  }
  // Appearance selections are separate from ownership and combat state.
  function premiumCosmeticSlot(id){
    if(typeof id!=="string")return null;
    if(/^(fire|water|earth|electric)-(aurora|solar|phantom)$/.test(id))return "monsterSkin";
    if(["urban-outfit","arctic-outfit","celestial-outfit"].includes(id))return "outfit";
    if(id==="silver-hair")return "hair";
    if(id==="victory-dance")return "emote";
    if(premiumSeekerAccessories().some(([key])=>key===id))return id;
    return null;
  }
  function selectPremiumCosmetic(current,slot,id,element){
    if(!current||typeof current!=="object"||Array.isArray(current))return null;
    const slots=["monsterSkin","outfit","hair","emote",...premiumSeekerAccessories().map(([key])=>key)];
    if(!slots.includes(slot))return null;
    const next={};
    for(const key of slots){
      const value=current[key];
      if(premiumCosmeticSlot(value)===key&&ownsPremiumCosmetic(value)&&(key!=="monsterSkin"||value.split("-")[0]===element))next[key]=value;
    }
    if(id===null){delete next[slot];return next;}
    if(premiumCosmeticSlot(id)!==slot||!ownsPremiumCosmetic(id))return null;
    if(slot==="monsterSkin"&&id.split("-")[0]!==element)return null;
    next[slot]=id;
    return next;
  }
  function premiumSeekerAccessories() {
    return [
      ["hunter-cap", "Seeker Cap", 99, "🧢"],
      ["explorer-pack", "Explorer Backpack", 149, "🎒"],
      ["energy-visor", "Energy Visor", 199, "🥽"],
      ["gold-scanner", "Golden Rift Scanner", 199, "📱"],
      ["elemental-gauntlets", "Elemental Gauntlets", 199, "🧤"],
      ["mythical-aura", "Mythical Aura", 299, "✨"],
      ["trail-goggles", "Trail Goggles", 149, "🥽"],
      ["comms-earpiece", "Comms Earpiece", 99, "🎧"],
      ["utility-satchel", "Utility Satchel", 149, "🎒"]
    ];
  }
  function renderHunterProfile(){
    const root=document.getElementById("hunterProfileList");if(!root)return;
    root.replaceChildren();

    const profile=expansion.profile||{},rank=hunterRank(hunterPoints());
    const card=document.createElement("article");card.id="seekerProfileEdit";card.className="inventory-card";
    const hero=document.createElement("article");hero.id="seekerProfileHero";hero.className="inventory-card seeker-profile-hero";
    const heroDetails=document.createElement("div");heroDetails.className="seeker-profile-identity";
    const title=document.createElement("h2");title.textContent=profile.name||"Unnamed Seeker";
    const rankText=document.createElement("p");rankText.className="seeker-profile-rank";rankText.textContent="Rank "+rank.rank+" • "+rank.title;
    const scienceTitle=researchTitle();
    heroDetails.append(title,rankText);
    if(scienceTitle){const p=document.createElement("p");p.textContent="🔬 "+scienceTitle;heroDetails.append(p);}
    const editDetails=document.createElement("button");editDetails.type="button";editDetails.className="secondary seeker-edit-details";editDetails.textContent="Edit name & favourite";editDetails.onclick=()=>{card.scrollIntoView?.({block:"start",behavior:"auto"});name.focus({preventScroll:true});};
    const name=document.createElement("input");name.type="text";name.maxLength=24;name.value=profile.name||"";name.placeholder="Choose your seeker name";name.id="seekerProfileName";name.setAttribute("aria-label","Seeker name");
    const nameLabel=document.createElement("label");nameLabel.htmlFor=name.id;nameLabel.textContent="Seeker name";
    const select=document.createElement("select");select.id="seekerProfileFavourite";select.setAttribute("aria-label","Favourite Scanborn");
    const favouriteLabel=document.createElement("label");favouriteLabel.htmlFor=select.id;favouriteLabel.textContent="Favourite Scanborn";
    const empty=document.createElement("option");empty.value="";empty.textContent="No favourite selected";select.append(empty);
    collection.forEach(m=>{const option=document.createElement("option");option.value=m.barcode;option.textContent=m.name+" • Lv "+m.level;select.append(option);});
    select.value=collection.some(m=>m.barcode===profile.favourite)?profile.favourite:"";
    card.className+=" seeker-profile-card";
    const creator=document.createElement("div");creator.className="seeker-profile-creator";
    const creatorHeader=document.createElement("div");creatorHeader.className="seeker-creator-header";
    const creatorTitle=document.createElement("h3");creatorTitle.textContent="CHARACTER CREATOR";
    const editor=document.createElement("div");editor.className="seeker-creator seeker-layered-active";
    const preview=document.createElement("div");preview.className="seeker-avatar-stage";
    const controls=document.createElement("div");controls.className="seeker-appearance-controls seeker-layered-controls";
    hero.append(preview,heroDetails);editor.append(controls);creatorHeader.append(creatorTitle);creator.append(creatorHeader,editor);
    const avatarApi=typeof window==="object"?window.ScanbornSeekerAvatar:null;
    const currentVersion=!profile.avatarV4||profile.avatarV4.version===1;
    let choices=avatarApi?.fromProfile(profile),previewAvatar=null;
    const refreshAvatar=()=>{
      if(previewAvatar&&avatarApi?.updateAvatar(previewAvatar,choices))return;
      previewAvatar=createSeekerAvatar(choices);preview.replaceChildren(previewAvatar);
    };
    if(avatarApi&&currentVersion){
      avatarApi.mountEditor(controls,choices,next=>{choices=next;refreshAvatar();},{grouped:true});
    }else{
      const notice=document.createElement("p");notice.textContent=avatarApi?"This saved appearance uses a newer version. Its data is protected.":"Character options could not load. Refresh to try again.";controls.append(notice);
    }
    refreshAvatar();
    const save=document.createElement("button");save.type="button";save.textContent="SAVE PROFILE";save.disabled=!expansionWritable;
    const status=document.createElement("p");status.id="seekerProfileStatus";status.setAttribute("role","status");
    const saveArea=document.createElement("div");saveArea.className="seeker-save-area";saveArea.append(status,save);
    // Move the same editor, name and save controls into a native modal. No duplicate
    // avatar state, no implicit save, and no competing game navigation behind it.
    const dialog=document.createElement("dialog");
    let closeCreator=()=>{};
    if(avatarApi&&currentVersion&&typeof dialog.showModal==="function"){
      dialog.className="seeker-focus-dialog";dialog.setAttribute("aria-label","Full-screen character creator");
      const open=document.createElement("button");open.type="button";open.className="seeker-focus-open";open.textContent="Full-screen editor";open.setAttribute("aria-haspopup","dialog");
      const header=document.createElement("div");header.className="seeker-focus-header";
      const heading=document.createElement("h2");heading.textContent="Character creator";
      const back=document.createElement("button");back.type="button";back.className="seeker-focus-back";back.textContent="Back";
      const nameSlot=document.createElement("div");nameSlot.className="seeker-focus-name";
      const body=document.createElement("div");body.className="seeker-focus-body";
      const footer=document.createElement("div");footer.className="seeker-focus-footer";
      header.append(heading,back);dialog.append(header,nameSlot,body,footer);
      heroDetails.append(open);
      const previewButton=document.createElement("button");previewButton.type="button";previewButton.className="secondary seeker-editor-preview";previewButton.textContent="Preview changes full-screen";previewButton.onclick=()=>openCreator(previewButton);
      creatorHeader.append(previewButton);creator.append(dialog);
      let movedName=false,opener=open;
      const restore=()=>{
        if(dialog.open)return;
        if(movedName){card.insertBefore(name,favouriteLabel);movedName=false;}
        if(preview.parentNode===editor)hero.insertBefore(preview,heroDetails);
        if(editor.parentNode===body)creator.insertBefore(editor,dialog);
        if(saveArea.parentNode===footer)card.insertBefore(saveArea,dialogSaveAnchor);
      };
      // Restore before the original position marker, even when other profile content exists.
      const dialogSaveAnchor=document.createElement("span");dialogSaveAnchor.hidden=true;
      closeCreator=()=>{if(dialog.open)dialog.close();restore();};
      const openCreator=source=>{
        if(dialog.open)return;
        opener=source;
        status.textContent="";
        movedName=!name.value.trim();
        if(movedName)nameSlot.append(name);
        nameSlot.hidden=!movedName;
        editor.prepend(preview);body.append(editor);footer.append(saveArea);
        try{dialog.showModal();back.focus({preventScroll:true});}
        catch{restore();}
      };
      open.onclick=()=>openCreator(open);
      back.onclick=()=>{closeCreator();opener.focus({preventScroll:true});};
      dialog.addEventListener("close",()=>{if(!dialog.open){restore();if(opener.isConnected)opener.focus({preventScroll:true});}});
      // Marker is placed immediately after the save controls on the ordinary profile.
      card.append(nameLabel,name,favouriteLabel,select,creator,saveArea,dialogSaveAnchor);
    }else card.append(nameLabel,name,favouriteLabel,select,creator,saveArea);
    heroDetails.append(editDetails);
    const editHeading=document.createElement("h3");editHeading.textContent="Edit profile";card.prepend(editHeading);
    save.onclick=()=>{
      const value=name.value.trim().slice(0,24);if(!value){status.setAttribute("data-state","error");status.textContent="Enter a seeker name.";name.focus();return;}
      const favourite=collection.some(m=>m.barcode===select.value)?select.value:"";
      // Keep original appearance/cosmetic metadata for old backups and clients; never offer it as a choice.
      let nextProfile={...profile,name:value,favourite,appearance:profile.appearance||hunterAppearance(),cosmetic:profile.cosmetic||"Rookie Hunter"};
      if(avatarApi&&currentVersion)nextProfile=avatarApi.updateProfile(nextProfile,choices);
      if(saveExpansion({...expansion,profile:nextProfile})){
        closeCreator();document.getElementById("hunterWelcome")?.remove();refreshSeekerIdentityCards();renderHunterProfile();
        const saved=document.getElementById("seekerProfileStatus");if(saved){saved.setAttribute("data-state","success");saved.textContent="Profile saved.";}
      }
      else {status.setAttribute("data-state","error");status.textContent="Profile could not be saved.";}
    };
    root.append(hero);renderSeekerProgress(root);
    const favourite=collection.find(m=>m.barcode===profile.favourite);
    const f=document.createElement("article");f.id="seekerFavouriteCard";f.className="inventory-card seeker-favourite-card";
    const favDetails=document.createElement("div");favDetails.className="seeker-favourite-details";
    const label=document.createElement("h3");label.textContent="Favourite Scanborn";favDetails.append(label);
    const favName=document.createElement("strong");favName.textContent=favourite?favourite.name:"No favourite selected";favDetails.append(favName);
    if(favourite){const level=document.createElement("p");level.textContent="Level "+favourite.level;favDetails.append(level);f.append(createArtwork(favourite,true));}
    const favAction=document.createElement("button");favAction.type="button";favAction.className="secondary";favAction.textContent=favourite?"Change favourite":"Choose favourite";favAction.onclick=()=>{card.scrollIntoView?.({block:"start",behavior:"auto"});select.focus({preventScroll:true});};favDetails.append(favAction);f.append(favDetails);root.append(f);
    const stats=document.createElement("article");stats.id="seekerLifetimeRecord";stats.className="inventory-card seeker-lifetime-card";
    const heading=document.createElement("h3");heading.textContent="Lifetime record";stats.append(heading);
    const metrics=document.createElement("div");metrics.className="seeker-stat-grid";
    for(const [label,value] of [["Unique discoveries",uniqueDiscoveryCount()],["Scanborn collected",collection.length],["Recorded battle wins",missionState.lifetimeWins||0],["Regional medals",bossMedals.size+"/4"],["Championship trophies",championshipWins],["Highest Tower floor",towerBest()],["Standard Arena cleared",standardCleared()],["Rival Trainers defeated",rivalCleared()]]){
      const tile=document.createElement("div");tile.className="seeker-stat-tile";const number=document.createElement("strong");number.textContent=typeof value==="number"?value.toLocaleString():String(value);const caption=document.createElement("span");caption.textContent=label;tile.append(number,caption);metrics.append(tile);
    }
    stats.append(metrics);root.append(stats);
    const badges=document.createElement("article");badges.id="seekerMedalsCard";badges.className="inventory-card seeker-medals-card";const badgeTitle=document.createElement("h3");badgeTitle.textContent="Medals & badges";badges.append(badgeTitle);
    const earned=[...bossMedals].map(i=>regions[i]?.medal).filter(Boolean).concat(missionState.achievements.filter(id=>/^season-\d{4}-\d{2}-badge$/.test(id)).map(id=>"Season "+id.slice(7,14)));
    if (!earned.length) {
      const emptyBadges = document.createElement("p");
      emptyBadges.id = "noHunterBadges";
      emptyBadges.textContent = "No badges earned yet.";
      badges.append(emptyBadges);
    }
    earned.forEach(label=>{const line=document.createElement("p");line.className="seeker-earned-badge";line.textContent=label;badges.append(line);});root.append(badges);
    if (accountHuntRequest) {
      const communityBadges = document.createElement("p");
      communityBadges.id = "communityHuntBadges";
      communityBadges.hidden = true;
      badges.append(communityBadges);
      void refreshCommunityHunt();
    }
    if (readBossBadge) {
      const bossBadge = document.createElement("p");
      bossBadge.id = "clubBossBadge";
      bossBadge.hidden = true;
      badges.append(bossBadge);
      void renderClubBossBadge(bossBadge, badges.querySelector("#noHunterBadges"));
    }
    const achievements=document.createElement("button");achievements.type="button";achievements.className="secondary";achievements.textContent="View missions & achievements";achievements.onclick=()=>window.showSection("missionsSection");badges.append(achievements);
    root.append(card);
  }
  async function renderClubBossBadge(badge, empty) {
    try {
      const wins = await readBossBadge();
      if (!Number.isSafeInteger(wins) || wins < 0) throw Error("Invalid boss badge count");
      if (!wins) return;
      badge.textContent = "🏅 Abyssalord Vanquisher · " + wins + (wins === 1 ? " victory" : " victories");
    } catch {
      badge.textContent = "Club boss badge unavailable. Reopen your profile to retry.";
    }
    badge.hidden = false;
    if (empty) empty.hidden = true;
  }
  let dailyPlayRenderedDay="";
  function dailyResetSummary(now=new Date()){
    const local=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    const utc=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1));
    const minutes=deadline=>{
      const total=Math.max(0,Math.ceil((deadline-now)/60000));
      return Math.floor(total/60)+"h "+String(total%60).padStart(2,"0")+"m";
    };
    return {local:"Mission reset in "+minutes(local)+" · local midnight",
      utc:"Barcode reset in "+minutes(utc)+" · 00:00 UTC ("+utc.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+" local time)"};
  }
  function renderDailyResetInfo(){
    const reset=dailyResetSummary();
    const home=document.getElementById("homeDailyResetInfo"),scanner=document.getElementById("scannerDailyResetInfo");
    const value=reset.local+" • "+reset.utc;
    if(home&&home.textContent!==value)home.textContent=value;
    if(scanner&&scanner.textContent!==reset.utc)scanner.textContent=reset.utc;
  }
  function openDailyMissionClaim(id){
    window.showSection("missionsSection");
    if(currentSection!=="missionsSection")return;
    const card=document.querySelector('#missionsList [data-mission-id="'+id+'"]');
    if(!card)return;
    if(card.hidden){missionsViewFilter=missionsCategoryFilter="all";applyMissionsViewFilter();}
    card.scrollIntoView?.({block:"center",behavior:"auto"});
    const button=card.querySelector("button");
    if(button&&!button.disabled)button.focus?.({preventScroll:true});
  }
  function renderHomeDailyDashboard(){
    const root=document.getElementById("homeDailyObjectives");
    if(!root)return;
    refreshMissionDay();
    const today=missionDate(),sameDay=missionState.day===today;
    dailyPlayRenderedDay=today;
    renderDailyResetInfo();
    const canClaim=missionsWritable&&economyWritable&&!missionState.seekerPendingRank&&sameDay;
    const tasks=[
      {label:"Discover 5 new barcodes",key:"scans",target:5,reward:40,id:"dailyScan",section:"scannerSection"},
      {label:"Win 3 battles",key:"wins",target:3,reward:50,id:"dailyWin",section:"battleSection"},
      {label:"Discover 1 new barcode",key:"scans",target:1,reward:60,id:"dailyEvolve",section:"scannerSection"}
    ];
    root.replaceChildren();
    const completed=tasks.filter(task=>sameDay&&missionState[task.key]>=task.target);
    const awaiting=tasks.filter(task=>completed.includes(task)&&!missionState.claimed.includes(task.id));
    const claimable=canClaim?awaiting:[];
    const summary=document.getElementById("homeDailySummary");
    if(summary)summary.textContent=completed.length+"/3 complete"+(claimable.length?" · "+claimable.length+" to claim":"");
    const status=document.getElementById("homeDailyStatus");
    if(status)status.textContent=!missionsWritable||!economyWritable
      ?"Mission storage unavailable. Check Save & Recovery."
      :missionState.seekerPendingRank?"Finish the pending Seeker rank reward before claiming missions."
      :!sameDay?"Daily progress unavailable for this date. Check your device clock."
      :"Complete objectives and claim rewards before the mission reset.";
    const streak=document.getElementById("homeDailyStreak");
    if(streak){
      const previous=new Date(today+"T12:00:00");previous.setDate(previous.getDate()-1);
      const yesterday=previous.getFullYear()+"-"+String(previous.getMonth()+1).padStart(2,"0")+"-"+String(previous.getDate()).padStart(2,"0");
      const active=missionState.streakDay===today||missionState.streakDay===yesterday?missionState.scanStreak||0:0;
      const scanned=sameDay?Math.min(3,missionState.scans):0;
      streak.textContent="Scan streak: "+active+" day"+(active===1?"":"s")+" · Today's discoveries: "+scanned+"/3"+(scanned===3?" · goal complete":"");
    }
    const remaining=[];
    for(const task of tasks){
      const progress=sameDay?Math.max(0,Number(missionState[task.key])||0):0;
      const done=progress>=task.target;
      const claimed=done&&missionState.claimed.includes(task.id);
      const row=document.createElement("div");
      row.className="home-daily-objective";
      const label=document.createElement("strong");
      label.textContent=task.label+" • "+Math.min(progress,task.target)+"/"+task.target;
      const bar=document.createElement("progress");
      bar.max=task.target;bar.value=Math.min(progress,task.target);
      bar.setAttribute("aria-label",task.label+" progress");
      const info=document.createElement("small");
      info.textContent=claimed?"Reward claimed":done?(canClaim?"Reward ready to claim: ":"Reward complete — claim blocked: ")+task.reward+" HC":
        "Reward: "+task.reward+" HC • "+(task.target-progress)+" remaining";
      row.append(label,bar,info);
      root.append(row);
      if(!done)remaining.push({task,progress});
    }
    remaining.sort((a,b)=>(b.progress/b.task.target)-(a.progress/a.task.target)||(a.task.target-a.progress)-(b.task.target-b.progress));
    const next=remaining[0],nextTip=document.getElementById("homeDailyNextTip"),action=document.getElementById("homeDailyAction");
    if(action){action.hidden=true;action.onclick=null;}
    if(!canClaim){
      if(nextTip)nextTip.textContent="Check the status above before claiming daily rewards.";
    }else if(claimable.length){
      if(nextTip)nextTip.textContent=claimable.length+" daily reward"+(claimable.length===1?" is":"s are")+" ready to claim.";
      if(action){action.hidden=false;action.textContent="View daily reward";action.onclick=()=>openDailyMissionClaim(claimable[0].id);}
    }else if(next){
      if(nextTip)nextTip.textContent="Closest objective: "+next.task.label+" • "+(next.task.target-next.progress)+" more to go.";
      if(action){action.hidden=false;action.textContent=next.task.section==="scannerSection"?"Continue scanning":"Continue battling";action.onclick=()=>window.showSection(next.task.section);}
    }else if(nextTip)nextTip.textContent="All three daily objectives complete and claimed. Come back after the mission reset.";
    if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();
  }
  const homeDailyMissionsButton=typeof document==="undefined"?null:document.getElementById("homeDailyMissionsButton");
  if(homeDailyMissionsButton)homeDailyMissionsButton.onclick=()=>window.showSection("missionsSection");

  let missionsViewFilter="all",missionsCategoryFilter="all";
  function applyMissionsViewFilter(){
    const controls=document.getElementById("missionsFilters");
    if(!controls || typeof controls.querySelectorAll!=="function" || typeof document.querySelectorAll!=="function")return;
    const options=["all","ready","progress","claimed"];
    const selected=options.includes(missionsViewFilter)?missionsViewFilter:"all";
    for(const button of controls.querySelectorAll("button[data-missions-filter]")){
      button.setAttribute("aria-pressed",String(button.dataset.missionsFilter===selected));
    }
    const categories=["all","daily","weekly","season","lifetime"];
    const category=categories.includes(missionsCategoryFilter)?missionsCategoryFilter:"all";
    const categoryControl=document.getElementById("missionsCategoryFilter");
    if(categoryControl)categoryControl.value=category;
    let visible=0,total=0,ready=0,claimed=0;
    const visibleGroups=new Set();
    for(const card of document.querySelectorAll("#missionsList [data-mission-status]")){
      const matchesCategory=category==="all"||card.dataset.missionCategory===category;
      card.hidden=!matchesCategory||(selected!=="all"&&card.dataset.missionStatus!==selected);
      if(matchesCategory){total++;if(card.dataset.missionStatus==="ready")ready++;if(card.dataset.missionStatus==="claimed")claimed++;}
      if(!card.hidden){visible++;visibleGroups.add(card.dataset.missionCategory);}
    }
    for(const group of document.querySelectorAll("#missionsList [data-mission-group]"))group.hidden=!visibleGroups.has(group.dataset.missionGroup);
    const count=document.getElementById("missionsFilterCount");
    if(count)count.textContent=visible+" of "+total+" objectives shown · "+ready+" earned, "+claimed+" claimed";
    const empty=document.getElementById("missionsFilterEmpty");
    if(empty)empty.hidden=visible!==0;
  }
  function renderMissions(message="") {
    refreshMissionDay();
    dailyPlayRenderedDay=missionDate();
    const root=document.getElementById("missionsList");
    if(!root) return;
    root.replaceChildren();
    const overview=document.getElementById("missionsOverview");
    const overviewRoot=overview?.id==="missionsOverview"?overview:root;
    if(overviewRoot!==root)overviewRoot.replaceChildren();
    document.getElementById("missionsStatus").textContent=message || (!missionsWritable ? "Mission storage unavailable." : "Daily and weekly rewards must be claimed before their reset.");
    const points=hunterPoints(),rank=hunterRank(points);
    const rankCard=document.createElement("article");rankCard.className="inventory-card missions-rank-summary";
    const rankTitle=document.createElement("h2");rankTitle.textContent="Rank "+(rank.rank||1)+" • "+rank.title;
    const rankInfo=document.createElement("p");rankInfo.textContent=points+" Seeker EXP • "+(rank.next===null?"":(rank.next-points)+" to next rank");
    rankCard.append(rankTitle,rankInfo);
    if(rank.next!==null){const bar=document.createElement("progress");bar.max=rank.next-rank.minimum;bar.value=points-rank.minimum;bar.style.width="100%";bar.setAttribute?.("aria-label","Seeker rank progress");rankCard.append(bar);}
    const profileLink=document.createElement("button");profileLink.type="button";profileLink.className="secondary";profileLink.textContent="Seeker profile";profileLink.onclick=()=>window.showSection("profileSection");rankCard.append(profileLink);
    overviewRoot.append(rankCard);
    const today=missionDate();
    const prev=new Date(today+"T12:00:00");prev.setDate(prev.getDate()-1);
    const yesterday=prev.getFullYear()+"-"+String(prev.getMonth()+1).padStart(2,"0")+"-"+String(prev.getDate()).padStart(2,"0");
    const streak=missionState.streakDay===today||missionState.streakDay===yesterday?missionState.scanStreak||0:0;
    const streakCard=document.createElement("article");streakCard.className="inventory-card missions-streak-summary";
    const streakTitle=document.createElement("h2");streakTitle.textContent="🔥 "+streak+"-day scan streak";
    const streakInfo=document.createElement("p");streakInfo.textContent="Discover 3 new barcodes per day • Today: "+Math.min(3,missionState.scans)+"/3 • Best: "+(missionState.bestScanStreak||0)+" days";
    const streakBar=document.createElement("progress");streakBar.max=3;streakBar.value=Math.min(3,missionState.scans);streakBar.setAttribute?.("aria-label","Daily scan streak progress");
    streakCard.append(streakTitle,streakInfo,streakBar);overviewRoot.append(streakCard);
    const discoveries=uniqueDiscoveryCount();
    const month=today.slice(0,7),season=seasonProgress(missionState,month);
    const prefix="season-"+month+"-";
    const seasonBadges=missionState.achievements.filter(id=>/^season-\d{4}-\d{2}-badge$/.test(id)).length;
    const week=missionWeek(today),weekly=weeklyProgress(missionState,week),wp="week-"+week+"-";
    const tasks=[
      [wp+"scan","Discover 20 new barcodes",weekly.scans,20,100,false],
      [wp+"win","Win 12 battles",weekly.wins,12,120,false],
      [wp+"evolve","Discover 25 barcodes",weekly.scans,25,100,false],
      [prefix+"scan","Season: Discover 50 new barcodes",season.scans,50,250,false],
      [prefix+"win","Season: Win 25 battles",season.wins,25,300,false],
      [prefix+"evolve","Season: Discover 60 barcodes",season.scans,60,200,false],
      [prefix+"badge","Season: Earn completion badge",["scan","win","evolve"].filter(k=>missionState.achievements.includes(prefix+k)).length,3,500,false],
      ["streak3","Maintain a 3-day scan streak",missionState.bestScanStreak||0,3,75,false],
      ["streak7","Maintain a 7-day scan streak",missionState.bestScanStreak||0,7,150,false],
      ["streak14","Maintain a 14-day scan streak",missionState.bestScanStreak||0,14,300,false],
      ["streak30","Maintain a 30-day scan streak",missionState.bestScanStreak||0,30,750,false],
      ...[[25,50],[100,150],[250,300],[500,600],[1000,1200]].map(([n,reward])=>["discover"+n,"Discover "+n+" unique barcodes",discoveries,n,reward,false]),
      ["dailyScan","Discover 5 new barcodes",missionState.scans,5,40,true],
      ["dailyWin","Win 3 battles",missionState.wins,3,50,true],
      ["dailyEvolve","Discover 1 new barcode",missionState.scans,1,60,true],
      ["legend","Own a legendary Scanborn",collection.filter(m=>m.rarity==="Legendary").length,1,100,false],
      ["collector","Collect 100 Scanborn",collection.length,100,300,false],
      ["veteran","Win 25 battles",missionState.lifetimeWins,25,200,false],
      ["medals","Earn all four regional medals",bossMedals.size,4,250,false],
      ["champion","Become Grand Champion",championshipWins,1,300,false]
    ];
    const quick=document.getElementById("missionsClosest");
    if(quick?.id==="missionsClosest"){
      quick.replaceChildren();
      const closest=tasks.filter(([id,,count,target,,daily])=>
        !(daily?missionState.claimed:missionState.achievements).includes(id) &&
        Number.isFinite(count)&&count>=0&&target>0
      ).sort((a,b)=>{
        const aReady=a[2]>=a[3],bReady=b[2]>=b[3];
        return Number(bReady)-Number(aReady) || b[2]/b[3]-a[2]/a[3] ||
          a[3]-a[2]-(b[3]-b[2]) || a[0].localeCompare(b[0]);
      }).slice(0,3);
      const title=document.createElement("h3");
      title.textContent="Next rewards";
      quick.append(title);
      for(const [id,label,count,target,reward] of closest){
        const row=document.createElement("div");row.className="missions-closest-row";
        const info=document.createElement("div");
        const name=document.createElement("strong");name.textContent=label;
        const detail=document.createElement("small");
        detail.textContent=Math.min(target,count)+"/"+target+" · "+reward+" HC · "+
          (count>=target?"Ready to claim":(target-count)+" remaining");
        const progress=document.createElement("progress");
        progress.max=target;progress.value=Math.min(target,count);
        progress.setAttribute("aria-label",label+" progress");
        info.append(name,detail,progress);
        const button=document.createElement("button");
        button.type="button";button.textContent=count>=target?"Go to reward":"View objective";
        button.onclick=()=>{
          const card=[...root.children].find(node=>node.dataset?.missionId===id);
          if(!card)return;
          if(card.hidden){missionsViewFilter="all";missionsCategoryFilter="all";applyMissionsViewFilter();}
          card.scrollIntoView?.({block:"center",behavior:"auto"});
          const claim=card.querySelector?.("button");
          if(claim&&!claim.disabled)claim.focus?.({preventScroll:true});
          else{card.tabIndex=-1;card.focus?.({preventScroll:true});}
        };
        row.append(info,button);quick.append(row);
      }
      if(!closest.length){
        const done=document.createElement("p");
        done.textContent="All current objectives claimed. New daily and weekly missions arrive automatically.";
        quick.append(done);
      }
    }
    const controls=document.getElementById("missionsFilters");
    if(controls && typeof controls.querySelectorAll==="function"){
      for(const button of controls.querySelectorAll("button[data-missions-filter]")){
        button.onclick=()=>{missionsViewFilter=button.dataset.missionsFilter;applyMissionsViewFilter();};
      }
    }
    const categoryControl=document.getElementById("missionsCategoryFilter");
    if(categoryControl?.id==="missionsCategoryFilter")categoryControl.onchange=()=>{missionsCategoryFilter=categoryControl.value;applyMissionsViewFilter();};
    const resetFilters=document.getElementById("missionsResetFilters");
    if(resetFilters?.id==="missionsResetFilters")resetFilters.onclick=()=>{missionsViewFilter=missionsCategoryFilter="all";applyMissionsViewFilter();};
    const renderedDay=missionState.day;
    const canClaim=([id,,count,target,,daily])=>count>=target&&
      !missionState[daily?"claimed":"achievements"].includes(id);
    const claimTasks=selected=>{
      refreshMissionDay();
      // Reject stale selections after rollover (including a previously refreshed day).
      // A fresh screen is also required for newly unlocked season completion awards.
      if(missionState.day!==renderedDay||missionDate()!==today||
        !missionsWritable||!economyWritable||missionState.seekerPendingRank){
        renderMissions("Reward availability changed. Review the current missions before claiming.");return;
      }
      const eligible=selected.filter(task=>tasks.includes(task)&&canClaim(task));
      if(!eligible.length){renderMissions();return;}
      const reward=eligible.reduce((sum,task)=>sum+task[4],0);
      const previous=missionState;
      const next={...missionState,claimed:[...missionState.claimed],achievements:[...missionState.achievements]};
      for(const [id,,,,,daily] of eligible)next[daily?"claimed":"achievements"].push(id);
      if(!saveMissions(next)){renderMissions("Unable to save claim. No coins awarded.");return;}
      if(!earnCoins(reward)){
        const restored=saveMissions(previous);
        renderMissions(restored?"Unable to save reward. Your claims remain available.":
          "Reward save and claim rollback failed. Check Save & Recovery before retrying.");
        return;
      }
      renderMissions((eligible.length===1?"Reward claimed: ":"Claimed "+eligible.length+" rewards: ")+"+"+reward+" HC!");
      if(eligible.length===1){
        const [id,label,,,,daily]=eligible[0];
        if(/^discover(?:25|100|250|500|1000)$/.test(id)){
          rewardCelebration("DISCOVERY MILESTONE!", "+"+reward+" Honour Coins",3,"🏆",label+" · Achievement unlocked");
        }else rewardCelebration("REWARD CLAIMED!", "+"+reward+" Honour Coins",daily?1:3,"🪙",label);
      }else rewardCelebration("REWARDS CLAIMED!", "+"+reward+" Honour Coins",3,"🪙",eligible.length+" mission rewards collected");
    };
    const categoryFor=([id,,,,,daily])=>daily?"daily":id.startsWith("week-")?"weekly":id.startsWith("season-")?"season":"lifetime";
    const claimedTask=([id,,,,,daily])=>missionState[daily?"claimed":"achievements"].includes(id);
    const objectiveGroups=[
      ["daily","Daily missions","Reset at local midnight"],
      ["weekly","Weekly missions","Reset every Monday"],
      ["season","Seasonal objectives",month+" · Claim before month end · "+seasonBadges+" badges earned"],
      ["lifetime","Lifetime achievements","Permanent objectives"]
    ];
    for(const [category,title,note] of objectiveGroups){
      const entries=tasks.filter(task=>categoryFor(task)===category);
      const group=document.createElement("header");group.className="missions-group-heading";
      if(group.dataset)group.dataset.missionGroup=category;
      const name=document.createElement("h3");name.textContent=title;
      const counts=document.createElement("span");counts.className="missions-group-count";counts.textContent=entries.filter(claimedTask).length+"/"+entries.length+" claimed"+(entries.some(canClaim)?" · "+entries.filter(canClaim).length+" ready":"");
      const reset=document.createElement("p");reset.textContent=note;group.append(name,counts,reset);root.appendChild(group);
      const priority=task=>canClaim(task)?0:claimedTask(task)?2:1;
      for(const task of entries.sort((a,b)=>priority(a)-priority(b))) {
      const [id,label,count,target,reward,daily]=task;
      const card=document.createElement("article");card.className="inventory-card missions-objective-card";
      if(card.dataset){card.dataset.missionId=id;card.dataset.missionCategory=category;if(/^discover(?:25|100|250|500|1000)$/.test(id))card.dataset.discoveryAchievement=id;}
      const heading=document.createElement("strong");heading.textContent=label.replace(/^Season: /,"");
      const progress=document.createElement("progress");progress.max=target;progress.value=Math.min(count,target);progress.style.width="100%";progress.setAttribute?.("aria-label",heading.textContent+" progress");
      const detail=document.createElement("p");detail.textContent=Math.min(count,target)+"/"+target+" • "+reward+" HC";
      const field=daily?"claimed":"achievements";
      const claimed=missionState[field].includes(id);
      if(card.dataset)card.dataset.missionStatus=claimed?"claimed":count>=target?"ready":"progress";
      const button=document.createElement("button");button.textContent=claimed?"CLAIMED":count>=target?"CLAIM REWARD":"IN PROGRESS";
      if(count>=target&&!claimed)button.className="mission-reward-claim";
      button.disabled=claimed||count<target||!missionsWritable||!economyWritable||Boolean(missionState.seekerPendingRank);
      if(typeof markClaimableReward==="function")markClaimableReward(button,!button.disabled);
      button.addEventListener("click",()=>claimTasks([task]));
      card.append(heading,progress,detail,button);root.appendChild(card);
      }
    }
    const readyTasks=tasks.filter(canClaim);
    const claimsBlocked=!missionsWritable||!economyWritable||Boolean(missionState.seekerPendingRank);
    const overviewText=document.getElementById("missionsClaimOverview");
    if(overviewText?.id==="missionsClaimOverview"){
      const total=readyTasks.reduce((sum,task)=>sum+task[4],0);
      overviewText.textContent=readyTasks.length?readyTasks.length+" "+(readyTasks.length===1?"reward":"rewards")+" "+(claimsBlocked?"earned · claims blocked":"ready to claim")+" · "+total+" HC":"No mission rewards ready to claim";
      if(claimsBlocked)document.getElementById("missionsStatus").textContent=message||(missionState.seekerPendingRank?"Resume your pending Seeker rank reward before claiming missions.":"Mission claims unavailable. Check Save & Recovery.");
    }
    const resume=document.getElementById("missionsResumeRank");
    if(resume?.id==="missionsResumeRank")resume.hidden=!missionState.seekerPendingRank;
    const shortcut=document.getElementById("missionsClaimShortcut");
    if(shortcut){
      shortcut.hidden=!readyTasks.length||claimsBlocked;
      shortcut.textContent=readyTasks.length+" reward"+(readyTasks.length===1?"":"s")+" ready · Jump to claim";
    }
    const claimAll=document.getElementById("missionsClaimAll");
    if(claimAll){
      claimAll.hidden=readyTasks.length<2||claimsBlocked;
      claimAll.disabled=claimAll.hidden;
      claimAll.textContent="Claim all "+readyTasks.length+" ready rewards · "+readyTasks.reduce((sum,task)=>sum+task[4],0)+" HC";
      claimAll.onclick=()=>{if(!claimAll.disabled)claimTasks(readyTasks);};
    }
    if(typeof applyMissionsViewFilter==="function")applyMissionsViewFilter();
    if(typeof renderMonsterQuestBoard==="function")renderMonsterQuestBoard();
    if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();
  }
  function renderMarketplace(message = "") {
    document.querySelectorAll(".hunter-balance").forEach(el => el.textContent = economyWritable ? hunterCoins + " HC" : "Unavailable");
    const root = document.getElementById("marketplaceList");
    if (!root) return;
    root.replaceChildren();
    document.getElementById("marketplaceStatus").textContent = message || (!economyWritable || !inventoryWritable ? "Storage unavailable. Purchases disabled." : "Spend earned Honour Coins on supplies.");
    const filter=document.getElementById("marketCategoryFilter"),count=document.getElementById("marketCategoryCount");
    const marketCards=[];
    Object.entries(shopPrices).forEach(([id, price]) => {
      const item = itemCatalog[id];
      const card = document.createElement("article");
      card.className = "inventory-card";
      const title = document.createElement("strong");
      title.textContent = item.emoji + " " + item.name;
      const desc = document.createElement("p");
      desc.textContent = item.description;
      const owned=document.createElement("span");owned.className="market-owned";owned.textContent="Owned: "+inventory[id];
      const buy = document.createElement("button");
      buy.textContent = "BUY • " + price + " HC";
      buy.disabled = !economyWritable || !inventoryWritable || hunterCoins < price || inventory[id] >= 9999;
      buy.addEventListener("click", () => {
        if (!economyWritable || !inventoryWritable || hunterCoins < price || inventory[id] >= 9999) return;
        const before = hunterCoins;
        if (!saveCoins(before - price)) { renderMarketplace("Purchase failed: balance unavailable."); return; }
        try {
          gameStorage.setItem(inventoryKey, JSON.stringify({...inventory, [id]: inventory[id] + 1}));
          inventory[id]++;
          renderMarketplace(item.name + " purchased!");
        } catch (error) {
          const refunded = saveCoins(before);
          renderMarketplace(refunded ? "Purchase failed. Coins refunded." : "Purchase failed and refund could not be saved.");
        }
      });
      const reason=document.createElement("small");reason.className="market-requirement";
      reason.textContent=!economyWritable||!inventoryWritable?"Storage unavailable":inventory[id]>=9999?"Inventory full":hunterCoins<price?(price-hunterCoins)+" more HC needed":"Available";
      card.append(title,desc,owned,buy,reason);
      root.appendChild(card);marketCards.push({card,category:item.battle?"battle":"training"});
    });
    function filterMarket(){
      const category=filter?.value||"all";let shown=0;
      for(const entry of marketCards){entry.card.hidden=category!=="all"&&category!==entry.category;if(!entry.card.hidden)shown++;}
      if(count)count.textContent=shown+" of "+marketCards.length+" supplies shown";
    }
    if(filter)filter.onchange=filterMarket;filterMarket();
  }
  document.querySelectorAll(".hunter-balance").forEach(el => el.textContent = economyWritable ? hunterCoins + " HC" : "Unavailable");
  // The authenticated developer test uses an isolated, fully stocked inventory.
  // Normal accounts (including developer accounts outside test mode) retain the cap.
  function developerScannerSandbox(){return testMode&&authorizedDeveloperTest;}
  function inventoryRewardPlan(added,allowCap=developerScannerSandbox()){
    if(!inventoryWritable||!expansionWritable)return {ok:false,reason:"storage"};
    if(!added||typeof added!=="object"||!Object.keys(added).length)return {ok:false,reason:"invalid"};
    const future={...inventory},granted={},capped=[];
    for(const [id,count] of Object.entries(added)){
      if(!Object.hasOwn(itemCatalog,id)||!Number.isSafeInteger(count)||count<=0||
         !Number.isSafeInteger(future[id])||future[id]<0||future[id]>9999)return {ok:false,reason:"invalid"};
      const actual=Math.min(count,9999-future[id]);
      if(actual<count){capped.push(id);if(!allowCap)continue;}
      if(actual>0){future[id]+=actual;granted[id]=actual;}
    }
    if(capped.length&&!allowCap)return {ok:false,reason:"full",capped};
    return {ok:true,future,granted,capped};
  }
  function saveInventoryReward(code,added,receipt={}){
    if(barcodeClaimed(code)){receipt.reason="claimed";return false;}
    const plan=inventoryRewardPlan(added);
    if(!plan.ok){Object.assign(receipt,plan);return false;}
    let inventorySaved=false;
    try{
      // Commit contents and the one-time ledger together, reverting contents
      // if the ledger fails; never grant twice after a rollback failure.
      gameStorage.setItem(inventoryKey,JSON.stringify(plan.future));
      inventorySaved=true;
      gameStorage.setItem(rewardLedgerKey,JSON.stringify([...rewardLedger,code]));
    }catch(error){
      console.error("Could not save discovery reward:",error);
      receipt.reason="storage";
      if(inventorySaved){
        try{gameStorage.setItem(inventoryKey,JSON.stringify(inventory));}
        catch(rollbackError){inventoryWritable=false;receipt.reason="recovery";console.error(rollbackError);}
      }
      return false;
    }
    Object.assign(inventory,plan.future);
    rewardLedger.add(code);Object.assign(receipt,plan);
    // Ancillary progress must never roll back inventory after the ledger commits.
    earnCoins(10);
    missionEvent("scans",25);
    return true;
  }

  function useInventoryItem(id) {
    if (!inventoryWritable || !itemCatalog[id] || inventory[id] <= 0) return false;
    const future = {...inventory, [id]: inventory[id] - 1};
    try {
      gameStorage.setItem(inventoryKey, JSON.stringify(future));
      inventory[id]--;
      return true;
    } catch (error) {
      console.error("Could not save used item:", error);
      return false;
    }
  }

  function rewardHash(barcode) {
    // FNV-1a: stable across sessions and devices, unlike Math.random().
    let hash = 2166136261;
    for (const digit of barcode) {
      hash ^= digit.charCodeAt(0);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
  }

  function discoveryHash(code){
    let h=rewardHash(code);
    h^=h>>>16;h=Math.imul(h,0x85ebca6b);
    h^=h>>>13;h=Math.imul(h,0xc2b2ae35);
    return (h^(h>>>16))>>>0;
  }
  function barcodeClaimed(code){
    return rewardLedger.has(code)||expansion.resolvedWildEncounters?.includes(code)||expansion.pendingWildBarcode===code||Object.prototype.hasOwnProperty.call(expansion.claims,code)||collection.some(m=>m.barcode===code||m.scannerReceipts?.includes(code))||donatedMonsters.some(m=>m.barcode===code||m.scannerReceipts?.includes(code));
  }
  // Discovery expansion: a single independent save holds rewards and assignments.
  const expansionKey="monsterDiscoveryExpansion";
  const gearNames={fang:"Power Fang",armour:"Guardian Armour",core:"Vitality Core",amulet:"Healing Amulet",amplifier:"Signal Amplifier",orb:"Disruption Orb",relic:"Experience Relic",charm:"Elemental Charm",lens:"Precision Lens",scope:"Critical Module"};
  const gearRarities=["Common","Uncommon","Rare","Epic","Legendary"];
  const gearBonuses={fang:[4,6,9,12,15],armour:[4,6,9,11,13],core:[5,8,10,12,15],amulet:[2,4,6,8,10],amplifier:[4,6,9,12,15],orb:[3,5,7,10,12],relic:[5,8,12,16,20],charm:[5,8,12,16,20],lens:[3,5,7,10,12],scope:[2,4,6,8,10]};
  function gearBonus(kind,tier){return gearBonuses[kind]?.[tier]??0;}
  function gearBonusUnit(kind){return ["amplifier","orb"].includes(kind)?" Signal":["amulet","scope","lens"].includes(kind)?" percentage points":"%";}
  let expansion={claims:{},equipped:{},eggs:{},skins:{}};
  let expansionWritable=true;
  try{
    const raw=gameStorage.getItem(expansionKey);
    if(raw!==null){const parsed=JSON.parse(raw);if(!parsed||!parsed.claims||!parsed.equipped||!parsed.eggs||!parsed.skins)throw Error("Invalid expansion save");expansion=parsed;}
    clearDonatedAssignments(donatedMonsters);
  }catch(e){expansionWritable=false;console.error(e);}
  function clearDonatedAssignments(monsters) {
    let changed = false;
    for (const {barcode} of monsters) {
      if(expansion.moves&&Object.hasOwn(expansion.moves,barcode)){delete expansion.moves[barcode];changed=true;}
      if(expansion.movePresets&&Object.hasOwn(expansion.movePresets,barcode)){delete expansion.movePresets[barcode];changed=true;}
      if (Object.hasOwn(expansion.equipped, barcode) || Object.hasOwn(expansion.skins, barcode)) {
        delete expansion.equipped[barcode];
        delete expansion.skins[barcode];
        changed = true;
      }
    }
    return changed;
  }

  function saveExpansion(next){
    if(!expansionWritable)return false;
    try{gameStorage.setItem(expansionKey,JSON.stringify(next));expansion=next;return true;}catch(e){console.error(e);return false;}
  }

  // Guardian essence uses the existing expansion claim format. Each completed
  // source is durable and deterministic; existing claims are never replaced.
  const guardianExpeditionFamilies=["mythwater","mythfire","mythearth","mythelectric","mythearth","mythfire","mythelectric"];
  function guardianBossFamily(code){
    return mythicalFamilies[rewardHash(String(code)+"|guardian-essence")%mythicalFamilies.length].id;
  }
  function guardianName(family){return mythicalFamilies.find(f=>f.id===family)?.forms[0].name||"Guardian";}
  function guardianEssenceCount(claims,family){
    return Object.values(claims).filter(r=>r?.kind==="essence"&&r.family===family).length;
  }
  function addGuardianEssence(claims,family,source,amount){
    if(!mythicalFamilies.some(f=>f.id===family)||typeof source!=="string"||!source||![5,10].includes(amount))return {claims,added:0};
    const prefix="GUARDIAN-ESSENCE-"+source+"-";
    if(Object.keys(claims).some(key=>key.startsWith(prefix)))return {claims,added:0};
    const added=Math.max(0,Math.min(amount,50-guardianEssenceCount(claims,family)));
    if(!added)return {claims,added:0};
    const next={...claims};
    for(let i=1;i<=added;i++)next[prefix+i]={kind:"essence",family};
    return {claims:next,added};
  }

  // V73: research is stored in the existing expansion backup and test sandbox.
  const researchBranches=[
    ["Exploration","🧭",[["Discover 10 unique barcodes",10,"scans"],["Clear all four regions",4,"regions"],["upgrade habitats 4 times",4,"habitats"]]],
    ["Growth","🧬",[["Discover 15 species",15,"forms"],["Raise a Scanborn to level 25",25,"level"],["Raise a Scanborn to level 50",50,"level"]]],
    ["Genetics","🔬",[["Collect from 5 genetic groups",5,"families"],["Collect 4 battle types",4,"types"],["Collect from 15 genetic groups",15,"families"]]],
    ["Equipment","⚙️",[["Discover 3 equipment pieces",3,"gear"],["Discover 8 equipment pieces",8,"gear"],["Obtain tier 3 equipment",3,"gearTier"]]],
    ["Mythology","✨",[["Collect a Legendary Scanborn",1,"legendary"],["Collect 3 Legendary Scanborn",3,"legendary"],["Collect a Mythical Scanborn",1,"mythical"]]],
    ["Ancient History","🏺",[["Discover 3 relic fragments or keys",3,"relics"],["Discover 8 relic fragments or keys",8,"relics"],["Win the Grand Championship",1,"champion"]]]
  ];
  const researchIDs=researchBranches.flatMap((b,i)=>b[2].map((_,j)=>i+":"+j));
  function geneticTrait(m){
    if(m?.onlineIdentity)return m.onlineIdentity.trait||null;
    if(!m||typeof m!=="object"||!m.barcode||m.rarity==="Mythical"||/^(MYTHICAL|BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS)/.test(m.barcode))return null;
    const traits=["Fierce","Resilient","Gifted","Adaptable","Energetic","Mutated"];
    if(traits.includes(m.geneticTrait))return m.geneticTrait;
    const roll=discoveryHash(String(m.barcode)+"|genetics")%100;
    return roll<2?"Mutated":traits[Math.floor((roll-2)/20)];
  }
  function geneticTraitLabel(monster) {
    const trait = geneticTrait(monster);
    const descriptions = {
      Fierce: "+5% attack", Resilient: "+5% defence", Gifted: "+5 XP from Training Essence Crystals",
      Adaptable: "+3% attack and defence", Energetic: "+10 starting Signal", Mutated: "+5% attack and defence"
    };
    return trait ? trait + " • " + descriptions[trait] : "";
  }

  function geneticDisplay(monster) {
    const label = geneticTraitLabel(monster);
    const text = document.createElement("p");
    text.textContent = label ? "🧬 Gene Signature • " + label : "";
    text.hidden = !label;
    globalThis.window?.ScanbornInterfaceFX?.gene(text,geneticTrait(monster));
    return text;
  }
  function inheritedTrait(a,b,id){
    const roll=discoveryHash(id+"|inheritance")%100;
    if(roll<3)return "Mutated";
    if(roll<43)return geneticTrait(a);
    if(roll<83)return geneticTrait(b);
    return geneticTrait({barcode:id});
  }
  function breedingEligible(m){return !m.reserved&&m.level>=25&&ordinaryFamilies.some(f=>f.id===m.familyId);}
  function renderBreeding(){
    const root=document.getElementById("breedingList");if(!root)return;root.replaceChildren();
    const card=document.createElement("article");card.className="inventory-card breeding-workspace";root.append(card);
    const egg=expansion.breeding;
    const status=document.createElement("p");status.setAttribute("role","status");
    if(egg&&!collection.some(m=>m.barcode===egg.id)){
      const progress=Math.max(0,Math.min(25,uniqueDiscoveryCount()-egg.baseline));
      const label=document.createElement("h3");label.textContent="🥚 Breeding egg • "+progress+"/25 discoveries";
      const bar=document.createElement("progress");bar.max=25;bar.value=progress;bar.setAttribute("aria-label","Incubation progress");
      const hatch=document.createElement("button");hatch.textContent="HATCH EGG";hatch.disabled=progress<25;
      hatch.onclick=()=>{
        if(expansion.breeding?.id!==egg.id||collection.some(m=>m.barcode===egg.id)||uniqueDiscoveryCount()-egg.baseline<25)return;
        const m={barcode:egg.id,familyId:egg.family,rarity:egg.rarity,level:1,xp:0,attack:egg.attack,defence:egg.defence,masteryWins:0,geneticTrait:geneticTrait({barcode:egg.id,geneticTrait:egg.geneticTrait})};
        updateMonsterForm(m);collection.push(m);if(!saveCollection()){collection.pop();status.textContent="Could not save hatch. Try again.";return;}
        if(globalThis.window?.ScanbornProgressionFX)progressionMonster(null,m);rememberBestiaryProgress();renderCollection();renderBreeding();rewardCelebration("BREEDING EGG HATCHED!",m.name,2,"🥚");
      };card.className+=" breeding-incubation";card.append(label,bar);
      const remaining=document.createElement("p");remaining.textContent=progress>=25?"Ready to hatch":(25-progress)+" new barcode discoveries remaining";card.append(remaining,hatch,status);
      if(progress<25){const scan=document.createElement("button");scan.type="button";scan.textContent="Scan to incubate";scan.onclick=()=>window.showSection("scannerSection");card.append(scan);}
      return;
    }
    const eligible=collection.filter(breedingEligible);
    const heading=document.createElement("h3");heading.textContent="Choose parents";
    const availability=document.createElement("p");availability.className="breeding-availability";availability.textContent=eligible.length+" eligible Scanborn · "+eligible.filter(a=>eligible.some(b=>a!==b&&getBattleType(a)===getBattleType(b))).length+" with a compatible partner";card.append(heading,availability);
    const first=document.createElement("select"),second=document.createElement("select");first.id="breedingFirstParent";second.id="breedingSecondParent";
    first.setAttribute("aria-label","First parent");second.setAttribute("aria-label","Second parent");
    function fill(select,list){select.replaceChildren();const blank=document.createElement("option");blank.value="";blank.textContent="Select parent";select.append(blank);list.forEach(m=>{const o=document.createElement("option");o.value=m.barcode;o.textContent=m.name+" • Lv "+m.level+" • "+m.rarity;select.append(o);});}
    fill(first,eligible);fill(second,[]);
    const start=document.createElement("button");start.textContent="CREATE BREEDING EGG";start.disabled=true;
    first.onchange=()=>{const a=eligible.find(m=>m.barcode===first.value);fill(second,a?eligible.filter(m=>m!==a&&getBattleType(m)===getBattleType(a)):[]);start.disabled=true;};
    const preview=document.createElement("div");preview.className="inventory-card breeding-gene-preview";preview.setAttribute("aria-live","polite");
    function updatePreview(){
      preview.replaceChildren();
      const a=eligible.find(m=>m.barcode===first.value),b=eligible.find(m=>m.barcode===second.value);
      const heading=document.createElement("h3");heading.textContent="Genetic preview";preview.append(heading);
      function line(value){const p=document.createElement("p");p.textContent=value;preview.append(p);}
      if(!a||!b){line("Choose two compatible adults to analyse offspring potential.");return;}
      const rarities=["Common","Uncommon","Rare","Epic","Legendary"];
      const cap=Math.min(3,Math.max(rarities.indexOf(a.rarity),rarities.indexOf(b.rarity)));
      line("Compatible • "+battleTypeNames[getBattleType(a)]);
      line("Possible offspring: "+[...new Set([getFamily(a).forms[0].name,getFamily(b).forms[0].name])].join(" / "));
      line("Parent traits: "+geneticTrait(a)+" / "+geneticTrait(b));
      line("Inheritance: 40% first parent, 40% second parent, 17% new trait, 3% direct mutation.");
      line("Maximum rarity: "+rarities[cap]);
      const odds=[0,0,0,0];[55,30,12,3].forEach((p,i)=>odds[Math.min(i,cap)]+=p);
      line("Rarity odds: "+odds.map((p,i)=>p?rarities[i]+" "+p+"%":"").filter(Boolean).join(" • "));
      line("Incubation: 25 new unique barcode discoveries. Parents are retained.");
    }
    first.addEventListener("change",updatePreview);
    second.onchange=()=>{start.disabled=!second.value;updatePreview();};
    updatePreview();
    start.onclick=()=>{
      if(expansion.breeding&&!collection.some(m=>m.barcode===expansion.breeding.id))return;
      const a=collection.find(m=>m.barcode===first.value),b=collection.find(m=>m.barcode===second.value);
      if(!a||!b||a===b||!breedingEligible(a)||!breedingEligible(b)||getBattleType(a)!==getBattleType(b))return;
      const baseline=uniqueDiscoveryCount(),id="BREED-"+Date.now()+"-"+Math.floor(Math.random()*1000000);
      const hash=discoveryHash(id),rarities=["Common","Uncommon","Rare","Epic","Legendary"],ceiling=Math.max(rarities.indexOf(a.rarity),rarities.indexOf(b.rarity));
      const roll=hash%100,rank=roll<55?0:roll<85?1:roll<97?2:roll<100?3:4;
      const next={id,baseline,family:(hash%2?a:b).familyId,rarity:rarities[Math.min(ceiling,rank)],attack:10+hash%15,defence:10+Math.floor(hash/15)%15,geneticTrait:inheritedTrait(a,b,id)};
      if(!saveExpansion({...expansion,breeding:next})){status.textContent="Could not save egg.";return;}renderBreeding();
    };
    const parents=document.createElement("div");parents.className="breeding-parents";
    const firstLabel=document.createElement("label");firstLabel.textContent="First parent";firstLabel.append(first);
    const secondLabel=document.createElement("label");secondLabel.textContent="Second parent";secondLabel.append(second);
    parents.append(firstLabel,secondLabel);card.append(parents,preview,start,status);if(eligible.length<2)status.textContent="Raise at least two non-mythical Scanborn to level 25.";
    else if(!eligible.some(a=>eligible.some(b=>a!==b&&getBattleType(a)===getBattleType(b))))status.textContent="No eligible pair shares a battle type.";
  }
  function researchMetrics(){
    const claims=Object.values(expansion.claims);
    const gear=claims.filter(r=>r.kind==="equipment");
    return {scans:uniqueDiscoveryCount(),
      regions:regionClears,habitats:standardTypes.reduce((n,t)=>n+habitatLevel(t)-1,0),
      forms:visibleBestiaryForms().size,level:collection.reduce((n,m)=>Math.max(n,m.level),0),
      families:new Set(collection.map(m=>m.familyId)).size,types:new Set(collection.map(getBattleType)).size,
      gear:gear.length,gearTier:gear.reduce((n,g)=>Math.max(n,g.tier||0),0),
      legendary:collection.filter(m=>m.rarity==="Legendary").length,
      mythical:collection.filter(m=>m.familyId.startsWith("myth")).length,
      relics:claims.filter(r=>r.kind==="fragment"||r.kind==="key").length,champion:championshipWins};
  }
  function researchPoints(){return new Set(Array.isArray(expansion.research)?expansion.research.filter(id=>researchIDs.includes(id)):[]).size*100;}
  function trainingCrystalXP(monster) {
    return 60 + (researchPoints() >= 600 ? 5 : 0) + (geneticTrait(monster) === "Gifted" ? 5 : 0);
  }
  function researchTitle(){return researchPoints()>=1800?"Master Researcher":researchPoints()>=300?"Junior Scientist":"";}
  function renderResearchRewards(){
    const root=document.getElementById("researchRewards");if(!root)return;root.replaceChildren();
    const card=document.createElement("article");card.className="inventory-card";const heading=document.createElement("h3");heading.textContent="Technology unlocks";card.append(heading);
    for(const [cost,label] of [[300,"Junior Scientist profile title"],[600,"Advanced Training: +5 XP per Training Essence Crystal"],[1200,"Rift Scanner Intelligence: discovery category readout"],[1800,"Master Researcher profile title"]]){const p=document.createElement("p");p.textContent=(researchPoints()>=cost?"✓ UNLOCKED":"🔒 "+cost+" RP")+" • "+label;card.append(p);}root.append(card);
  }
  function renderResearch(){
    const root=document.getElementById("researchList"),status=document.getElementById("researchStatus");
    if(!root||!status)return;
    const metrics=researchMetrics();
    const previous=Array.isArray(expansion.research)?expansion.research.filter(id=>researchIDs.includes(id)):[];
    const completed=new Set(previous);
    researchBranches.forEach((b,i)=>b[2].forEach((m,j)=>{if(metrics[m[2]]>=m[1])completed.add(i+":"+j);}));
    const saved=completed.size===previous.length||saveExpansion({...expansion,research:[...completed]});
    const points=completed.size*100;
    renderResearchRewards();
    const rank=points>=1800?"Master Researcher":points>=1200?"Senior Researcher":points>=600?"Field Researcher":"Research Cadet";
    status.textContent=rank+" • "+points+" RP • "+completed.size+"/18 milestones"+(saved?"":" • Progress could not be saved");
    const overall=document.getElementById("researchOverallProgress");if(overall){overall.hidden=false;overall.max=researchIDs.length;overall.value=completed.size;}
    root.replaceChildren();
    researchBranches.forEach((b,i)=>{
      const card=document.createElement("article");card.className="adventure-card";
      const title=document.createElement("h3");title.textContent=b[1]+" "+b[0];card.append(title);
      const branchSummary=document.createElement("strong");branchSummary.className="research-branch-summary";branchSummary.textContent=b[2].filter((_,j)=>completed.has(i+":"+j)).length+"/"+b[2].length+" completed";card.append(branchSummary);
      b[2].forEach((m,j)=>{
        const done=completed.has(i+":"+j),value=done?m[1]:Math.min(m[1],metrics[m[2]]);
        const label=document.createElement("p");label.textContent=(done?"✓ ":"")+m[0]+" • "+value+"/"+m[1]+" • "+(done?"100 RP earned":"100 RP");
        const progress=document.createElement("progress");progress.max=m[1];progress.value=value;progress.style.width="100%";progress.setAttribute("aria-label",m[0]);
        card.append(label,progress);
      });root.append(card);
    });
  }

  const gearUpgradeCosts=[3,6,12,24];
  function rewardCelebration(title,detail,tier=2,symbol="✦",previous="",progression=null){
    playGameSound(tier===4?"legendary":"reward");
    const dialog=document.createElement("dialog");dialog.className="reward-dialog reward-tier-"+tier;dialog.setAttribute("aria-label",title);
    const heading=document.createElement("h2");heading.textContent=title;
    const stage=document.createElement("div");stage.className="reward-stage";stage.setAttribute("aria-hidden","true");
    const core=document.createElement("span");core.className="reward-core";core.textContent=symbol;stage.append(core);
    for(let i=0;i<6+tier*2;i++){const p=document.createElement("i");p.textContent=i%2?"✧":"✦";const angle=i*2*Math.PI/(6+tier*2);p.style.setProperty("--dx",Math.cos(angle)*100+"px");p.style.setProperty("--dy",Math.sin(angle)*65+"px");stage.append(p);}
    const description=document.createElement("p");description.textContent=detail;
    const change=document.createElement("p");change.className="reward-change";change.textContent=previous;
    const button=document.createElement("button");button.textContent="CONTINUE";
    dialog.append(heading,stage,description,change,button);document.body.append(dialog);
    button.onclick=()=>dialog.remove();dialog.addEventListener("cancel",e=>{e.preventDefault();dialog.remove();});
    if(typeof dialog.showModal==="function"){try{dialog.showModal();}catch(e){dialog.setAttribute("open","");}}else dialog.setAttribute("open","");
    if(!progression||!globalThis.window?.ScanbornProgressionFX?.modal(stage,progression))globalThis.window?.ScanbornDiscoveryFX?.reward(stage,tier,symbol,detail);
    if(progression?.worldReturn){const x=progression.worldReturn;const strip=document.createElement("div");dialog.insertBefore(strip,description);globalThis.window?.ScanbornWorldFX?.expedition(strip,x.monster,x.type,x.route,true,symbol,progression.art);}
    button.focus();
  }
  function upgradeGear(code){
    if(gearLocked(code))return;
    const gear=expansion.claims[code];
    if(!inventoryWritable||!expansionWritable||!gear||gear.kind!=="equipment"||!Number.isInteger(gear.tier)||gear.tier<0||gear.tier>=4)return;
    const cost=gearUpgradeCosts[gear.tier];
    if(inventory.crystal<cost)return;
    if(!confirm("Upgrade "+gearNames[gear.gear]+" to "+gearRarities[gear.tier+1]+" for "+cost+" Rare Crystals?"))return;
    const before=inventory.crystal;
    try{gameStorage.setItem(inventoryKey,JSON.stringify({...inventory,crystal:before-cost}));}
    catch(e){alert("Upgrade failed: crystals could not be saved.");return;}
    inventory.crystal=before-cost;
    if(!saveExpansion({...expansion,claims:{...expansion.claims,[code]:{...gear,tier:gear.tier+1}}})){
      try{gameStorage.setItem(inventoryKey,JSON.stringify({...inventory,crystal:before}));inventory.crystal=before;alert("Upgrade failed. Crystals refunded.");}
      catch(e){inventoryWritable=false;alert("Upgrade interrupted. Crystal refund could not be saved. Keep your backup.");}
    }else{rewardCelebration("EQUIPMENT UPGRADED!",gearRarities[gear.tier+1]+" "+gearNames[gear.gear],gear.tier+1,"⚒️",gearBonus(gear.gear,gear.tier)+gearBonusUnit(gear.gear)+" → "+gearBonus(gear.gear,gear.tier+1)+gearBonusUnit(gear.gear)+" bonus",{kind:"gear",type:"metal",previousColor:["#94a3b8","#4ade80","#60a5fa","#c084fc","#fbbf24"][gear.tier],color:["#94a3b8","#4ade80","#60a5fa","#c084fc","#fbbf24"][gear.tier+1]});}
    renderInventory();
  }
  function geneBonus(monster,name){
    const t=geneticTrait(monster);
    if(name==="Ferocious")return t==="Fierce"||t==="Mutated"?0.05:t==="Adaptable"?0.03:0;
    if(name==="Resilient")return t==="Resilient"||t==="Mutated"?0.05:t==="Adaptable"?0.03:0;
    if(name==="Focused")return t==="Energetic"?0.10:0;
    return 0;
  }
  function gearFor(monster,kind){
    const code=expansion.equipped[monster.barcode];
    const gear=expansion.claims[code];
    return gear&&gear.kind==="equipment"&&gear.gear===kind?gearBonus(kind,gear.tier)/100:0;
  }
  const gearEffects={
    fang:"Physical & special attack",armour:"Physical & special defence",core:"Maximum HP",amulet:"Team Heal bonus",
    amplifier:"Starting Signal",orb:"Signal Jam drain",relic:"XP gain",charm:"Energy damage",
    lens:"Accuracy points",scope:"Critical chance points"
  };
  function gearText(code){
    const item=expansion.claims[code];
    if(!code||item?.kind!=="equipment")return "No held item";
    const amount=gearBonus(item.gear,item.tier),unit=gearBonusUnit(item.gear);
    return gearNames[item.gear]+" · "+gearEffects[item.gear]+" +"+amount+unit;
  }
  function gearTacticalNote(monster,code,keys){
    const item=expansion.claims[code],kind=item?.gear;
    if(!code||item?.kind!=="equipment"||!Object.hasOwn(gearBonuses,kind))return "No item selected. Compare your moves and role before equipping.";
    const bonus=gearBonus(kind,item.tier),role=getRole(monster);
    const moves=keys.filter(key=>Object.hasOwn(coreMoves,key)).map(key=>({key,...moveDefinition(monster,key)}));
    const names=list=>list.map(move=>moveTitle(monster,move.key)).join(", ");
    if(kind==="fang")return "Boosts both physical and special attack. Useful with a mixed attacking loadout.";
    if(kind==="armour")return "Reduces damage through both defence stats. Useful against mixed attackers.";
    if(kind==="core")return "Maximum HP: "+Math.ceil(monsterStats(monster).hp*(role==="tank"?1.15:role==="attacker"?.95:1)*(1+bonus/100+geneBonus(monster,"Vital")))+" before formation bonuses. Also increases the HP restored by percentage-based healing.";
    if(kind==="amulet")return role==="support"?"Team Heal restores up to "+(15+bonus)+"% of each living ally's maximum HP for 40 Signal.":"Only Support Scanborn can use Team Heal; this item has no combat effect on this role.";
    if(kind==="orb")return role==="disruptor"?"Signal Jam drains up to "+(35+bonus)+" enemy Signal for 40 Signal.":"Only Disruptor Scanborn can use Signal Jam; this item has no combat effect on this role.";
    if(kind==="amplifier"){
      const base=20+Math.round(100*geneBonus(monster,"Focused")),opening=base+bonus;
      const unlocked=moves.filter(move=>move.cost>base&&move.cost<=opening);
      return "Opening Signal: "+base+" → "+opening+" before formation bonuses."+(unlocked.length?" Newly affordable: "+names(unlocked)+".":" No additional selected move becomes affordable immediately; the extra Signal carries into later turns.");
    }
    if(kind==="relic")return "Progression item: +"+bonus+"% earned EXP. No direct combat advantage; consider swapping before a difficult battle.";
    if(kind==="charm"){
      const energy=moves.filter(move=>move.energy);
      return energy.length?"Boosts energy damage. Selected energy moves: "+names(energy)+".":"No selected energy moves. Choose an energy move to use this bonus.";
    }
    if(kind==="lens"){
      const improved=moves.filter(move=>move.accuracy<100);
      return improved.length?"Improves accuracy on "+names(improved)+"; hit chance is capped at 100%. Also offsets blindness.":"All selected moves already have 100% base accuracy. The lens can still offset blindness.";
    }
    if(kind==="scope")return "Raises critical chance by "+bonus+" percentage points (maximum 100%). Critical core moves deal 1.5× damage.";
    return "";
  }
  function roleActionLabel(monster){
    const role=getRole(monster);
    if(role==="support")return "TEAM HEAL "+(15+Math.round(100*gearFor(monster,"amulet")))+"% • 40 SIGNAL";
    if(role==="disruptor")return "SIGNAL JAM −"+(35+Math.round(100*gearFor(monster,"orb")))+" • 40 SIGNAL";
    return (role==="tank"?"FORTIFY":"POWER STRIKE")+" • 40 SIGNAL";
  }
  function roleActionPreview(battle){
    const monster=battle.player,role=getRole(monster);
    const label=roleActionLabel(monster);
    if(role==="support"){
      const rate=.15+gearFor(monster,"amulet");
      const restored=(battle.squad||[]).reduce((sum,member,i)=>{
        const hp=i===battle.activeSquadIndex?battle.playerHP:member.hp;
        const max=i===battle.activeSquadIndex?battle.playerMaxHP:member.maxHP;
        return sum+(hp>0?Math.max(0,Math.min(max-hp,Math.ceil(max*rate))):0);
      },0);
      return {label:restored?"TEAM HEAL +"+restored+" HP • 40 SIGNAL":"TEAM HEAL · FULL HP",available:restored>0,
        description:label+"; restores "+restored+" total HP across surviving allies."};
    }
    if(role==="disruptor"){
      const drained=Math.min(battle.enemySignal,35+Math.round(100*gearFor(monster,"orb")));
      return {label:"SIGNAL JAM −"+drained+" • 40 SIGNAL",available:true,
        description:label+" maximum drain; deals damage and jams the opponent even if its Signal is empty."};
    }
    return {label,available:true,description:label};
  }
  function gearLocked(code){
    return !!code&&collection.some(m=>expansion.equipped[m.barcode]===code&&monsterBusy(m));
  }
  function saveBattleKit(m,keys,code){
    if(!collection.includes(m)||monsterBusy(m)||!validMoves(m,keys))return false;
    if(code&&(!Object.hasOwn(expansion.claims,code)||expansion.claims[code]?.kind!=="equipment"||gearLocked(code)))return false;
    const moves={...expansion.moves,[m.barcode]:keys.slice()};
    const equipped={...expansion.equipped};
    for(const id of Object.keys(equipped))if(equipped[id]===code||id===m.barcode)delete equipped[id];
    if(code)equipped[m.barcode]=code;
    return saveExpansion({...expansion,moves,equipped});
  }
  // Phase 10C.1: three independent move presets per owned Scanborn.
  // Presets store move IDs only; applying one never transfers held equipment.
  function readMovePresets(m){
    const stored=expansion.movePresets;
    if(!stored||!Object.hasOwn(stored,m.barcode)||!validMovePresets(m,stored[m.barcode]))return [null,null,null];
    return stored[m.barcode].map(keys=>keys?keys.slice():null);
  }
  function changeMovePreset(m,slot,action,keys){
    if(!expansionWritable||!collection.includes(m)||m.donated===true||monsterBusy(m)||
       !Number.isInteger(slot)||slot<0||slot>2)return false;
    const presets=readMovePresets(m);
    if(action==="apply"){
      if(!presets[slot])return false;
      return saveExpansion({...expansion,moves:{...expansion.moves,[m.barcode]:presets[slot].slice()}});
    }
    if(action==="save"){
      if(!validMoves(m,keys))return false;
      presets[slot]=keys.slice();
    }else if(action==="delete"){
      if(!presets[slot])return false;
      presets[slot]=null;
    }else return false;
    const movePresets={...expansion.movePresets};
    if(presets.some(Boolean))Object.defineProperty(movePresets,m.barcode,{value:presets,enumerable:true,configurable:true,writable:true});
    else delete movePresets[m.barcode];
    return saveExpansion({...expansion,movePresets});
  }
  // Phase 10C.2: deterministic, offline-only recommendations. Scores are relative
  // neutral-target heuristics, not predictions of win rate or actual battle damage.
  function recommendMoveLoadout(m,code,style="role"){
    const role=getRole(m),{opening,metrics}=moveLoadoutEvaluation(m,code);
    if(!["role","offence","signal"].includes(style))style="role";
    const reserve=style==="signal"||style==="role"&&(role==="support"||role==="disruptor"||role==="tank");
    const weights=style==="offence"?{damage:1.35,cost:.008,gain:.008,utility:.35}:
      reserve?{damage:1,cost:.024,gain:.03,utility:1.15}:{damage:1.15,cost:.013,gain:.019,utility:1};
    const effectValue=effect=>{
      if(!effect)return 0;
      if(style==="offence")return effect==="attack"?.6:effect==="speed"?.4:.25;
      if(role==="support"&&effect==="mend"||role==="disruptor"&&effect==="drain"||
         role==="tank"&&effect==="defence"||role==="attacker"&&(effect==="attack"||effect==="speed"))return 1.05;
      return .55;
    };
    const moves=Object.keys(coreMoves).filter(key=>coreMoves[key].level&&coreMoves[key].level<=m.level).map(key=>{
      const {move,cost,hit,damage,gain}=metrics(key);
      const utility=effectValue(move.tactical)+(move.effect?.18:0)+(move.priority===1?.22:move.priority===-1?-.18:0);
      const score=damage*weights.damage-cost*weights.cost+gain*weights.gain+utility*weights.utility*hit+
        (cost>0&&cost<=opening?.18:0)+(move!==coreMoves[key]?.10:0);
      return {key,move,cost,damage,gain,score};
    });
    let best=null;
    // At most 495 four-slot combinations. Require a free generator, energy
    // coverage and a neutral piercing option, all accessible from level one.
    for(let a=0;a<moves.length-3;a++)for(let b=a+1;b<moves.length-2;b++)
    for(let c=b+1;c<moves.length-1;c++)for(let d=c+1;d<moves.length;d++){
      const kit=[moves[a],moves[b],moves[c],moves[d]];
      const free=kit.filter(x=>!x.cost&&x.gain>0),energy=kit.filter(x=>x.move.energy);
      if(!free.length||!energy.length||!kit.some(x=>x.move.pierce))continue;
      const highest=arr=>Math.max(...arr.map(x=>x.score));
      const distinct=new Set(kit.map(x=>x.move.pierce?"pierce":x.move.energy?"energy":"physical")).size;
      const score=kit.reduce((sum,x)=>sum+x.score,0)*.6+highest(free)*.55+highest(energy)*.30+
        Math.max(...kit.filter(x=>x.cost).map(x=>x.damage),0)*(style==="offence"?.5:.15)+
        (reserve?Math.max(...free.map(x=>x.gain))*.025:0)+distinct*.10+
        (style==="role"&&kit.some(x=>x.move.tactical&&effectValue(x.move.tactical)>1)?.7:0);
      if(!best||score>best.score)best={kit,score};
    }
    const chosen=best?.kit||startingMoves.map(key=>moves.find(x=>x.key===key)).filter(Boolean);
    const keys=chosen.slice().sort((a,b)=>a.cost-b.cost||b.score-a.score).map(x=>x.key);
    const free=chosen.filter(x=>!x.cost&&x.gain>0);
    const specialties=chosen.filter(x=>x.move!==coreMoves[x.key]).map(x=>moveTitle(m,x.key));
    const reason=style==="offence"?"Prioritises stronger expected attacks while retaining energy and guard coverage.":
      style==="signal"?"Prioritises reliable Signal generation and economical attacks.":
      role==="support"?"Supports Team Heal with economical moves and healing specialties where suitable.":
      role==="disruptor"?"Preserves Signal for Signal Jam and values disruption specialties where suitable.":
      role==="tank"?"Values defence and economical attacks to preserve Signal for Fortify.":
      "Balances offensive power, momentum and access to different attack categories.";
    return {keys:validMoves(m,keys)?keys:startingMoves.slice(),role,style,opening,
      generator:Math.round(Math.max(...free.map(x=>x.gain),0)),
      specialties,reason};
  }
  // Phase 10C.3: shared neutral damage estimate for recommendations and comparisons.
  // No opponent, battle state, RNG or saved assignment changes.
  function moveLoadoutEvaluation(m,code){
    const stats=monsterStats(m),peak=Math.max(1,stats.attack,stats.specialAttack);
    const item=Object.hasOwn(expansion.claims,code)?expansion.claims[code]:null;
    const bonus=kind=>item?.kind==="equipment"&&item.gear===kind?gearBonus(kind,item.tier):0;
    const opening=Math.min(100,20+bonus("amplifier")+Math.round(100*geneBonus(m,"Focused")));
    function metrics(key){
      const move=moveDefinition(m,key),cost=move.cost||0,hit=Math.min(100,move.accuracy+bonus("lens"))/100;
      const crit=Math.min(100,move.crit+bonus("scope"))/100;
      const attack=move.energy?stats.specialAttack:stats.attack;
      const power=move.pierce?1/.65:(move.energy?1.625:1)*(1+(offlineBalancedPower(m,!!move.energy)-75)/300);
      const damage=attack/peak*power*move.power*(1+bonus("fang")/100)*(move.energy?1+bonus("charm")/100:1)*hit*(1+.5*crit);
      return {key,move,cost,hit,crit,damage,gain:(move.gain||0)*hit};
    }
    return {opening,metrics};
  }
  function summarizeMoveLoadout(m,keys,code){
    if(!validMoves(m,keys))return null;
    const {opening,metrics}=moveLoadoutEvaluation(m,code);
    const moves=keys.map(metrics),free=moves.filter(x=>x.cost===0),paid=moves.filter(x=>x.cost>0);
    const ready=moves.filter(x=>x.cost<=opening);
    const best=rows=>rows.length?Math.round(100*Math.max(...rows.map(x=>x.damage))):null;
    const average=key=>Math.round(1000*moves.reduce((sum,x)=>sum+x[key],0)/moves.length)/10;
    const coverage=[...new Set(moves.map(({move})=>move.pierce?"Neutral piercing":
      battleTypeNames[moveElement(m,!!move.energy)]+(move.energy?" energy":" physical")))];
    const tactical=moves.flatMap(({move})=>{
      const list=[];
      if(move.tactical)list.push({attack:"Attack boost",defence:"Defence boost",speed:"Speed boost",
        mend:"Ally healing",drain:"Signal drain"}[move.tactical]);
      if(move.effect&&moveConditions[m.familyId])list.push("Chance of "+moveConditions[m.familyId]);
      return list.filter(Boolean);
    });
    return {names:keys.map(key=>moveTitle(m,key)),opening,ready:ready.length,free:free.length,
      accuracy:average("hit"),critical:average("crit"),bestDamage:best(moves),openingDamage:best(ready),freeDamage:best(free),
      generator:Math.round(10*Math.max(...free.map(x=>x.gain),0))/10,
      minCost:paid.length?Math.min(...paid.map(x=>x.cost)):null,
      coverage,priority:moves.filter(x=>x.move.priority===1).length,
      tactical:[...new Set(tactical)],specialties:moves.filter(x=>x.move!==coreMoves[x.key]).map(x=>moveTitle(m,x.key))};
  }
  function loadoutComparisonRows(m,equipped,proposed,equippedCode,proposedCode){
    const a=summarizeMoveLoadout(m,equipped,equippedCode),b=summarizeMoveLoadout(m,proposed,proposedCode);
    if(!a||!b)return [];
    const number=n=>n===null?"None":String(n),percent=n=>n+"%",list=v=>v.length?v.join(" · "):"None";
    return [
      ["Held item",gearText(equippedCode),gearText(proposedCode)],
      ["Moves",list(a.names),list(b.names)],
      ["Best damage index",number(a.bestDamage),number(b.bestDamage)],
      ["Best opening damage",number(a.openingDamage),number(b.openingDamage)],
      ["Best free damage",number(a.freeDamage),number(b.freeDamage)],
      ["Mean accuracy",percent(a.accuracy),percent(b.accuracy)],
      ["Mean critical chance",percent(a.critical),percent(b.critical)],
      ["Opening Signal",number(a.opening),number(b.opening)],
      ["Moves affordable at opening",a.ready+"/4",b.ready+"/4"],
      ["Free moves",a.free+"/4",b.free+"/4"],
      ["Best expected Signal gain",number(a.generator),number(b.generator)],
      ["Cheapest paid move",number(a.minCost),number(b.minCost)],
      ["Attack coverage",list(a.coverage),list(b.coverage)],
      ["Priority moves",number(a.priority),number(b.priority)],
      ["Tactical effects",list(a.tactical),list(b.tactical)],
      ["Species specialties",list(a.specialties),list(b.specialties)]
    ];
  }
  function battleKitPanel(m,tabbed=false){
    const box=document.createElement("details");
    box.className="battle-kit";
    const add=(tag,text,parent=box)=>{
      const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
    };
    const summary=add("summary","");
    function refresh(){
      summary.textContent="Moves & held item · "+(expansion.equipped[m.barcode]?gearNames[expansion.claims[expansion.equipped[m.barcode]]?.gear]||"Equipped":"Empty slot");
    }
    refresh();
    const editable=expansionWritable&&collection.includes(m)&&!monsterBusy(m);
    const intro=add("p",editable?"Choose four moves for offline battles. Online Arena has its own move rules. Selecting a move already in another slot swaps them. Changes are free.":"Finish the battle or expedition and check save access to edit.");
    const gear=add("select","");
    gear.setAttribute("aria-label","Held item");
    gear.disabled=!editable;
    add("option","No held item",gear).value="";
    const owners=new Map(Object.entries(expansion.equipped).map(([id,code])=>[code,id]));
    const gearList=Object.entries(expansion.claims).filter(([,r])=>r.kind==="equipment").sort((a,b)=>b[1].tier-a[1].tier);
    for(const [code,item] of gearList){
      const owner=owners.get(code);
      const other=owner&&owner!==m.barcode?collection.find(x=>x.barcode===owner):null;
      const option=add("option",gearRarities[item.tier]+" "+gearText(code)+(other?" · Held by "+other.name:""),gear);
      option.value=code;
      option.disabled=!!other&&monsterBusy(other);
    }
    gear.value=expansion.equipped[m.barcode]||"";
    const gearNote=add("p","");
    const tacticalNote=add("small","");
    tacticalNote.setAttribute("aria-live","polite");
    let draft=equippedMoves(m).slice();
    const slots=[];
    const book=Object.keys(coreMoves).filter(k=>coreMoves[k].level);
    for(let i=0;i<4;i++){
      const label=add("label","Move "+(i+1)),select=add("select","",label);
      select.disabled=!editable;
      for(const key of book){
        const move=moveDefinition(m,key),locked=m.level<move.level;
        const option=add("option",moveTitle(m,key)+(move!==coreMoves[key]?" ★":"")+" · "+(locked?"Lv "+move.level:moveSignal(move)),select);
        option.value=key;option.disabled=locked;
      }
      slots.push([select,add("small","")]);
      select.onchange=()=>{
        const other=draft.indexOf(select.value);
        if(other>=0)draft[other]=draft[i];
        draft[i]=select.value;
        draw();
      };
    }
    for(const specialty of speciesSpecialties(m)){
      const move=moveDefinition(m,specialty.key),base=coreMoves[specialty.key];
      const tradeoff=moveSignal(base)+" → "+moveSignal(move)+" · power ×"+base.power+" → ×"+move.power+
        (move.accuracy!==base.accuracy?" · accuracy "+base.accuracy+"% → "+move.accuracy+"%":"")+
        (move.crit!==base.crit?" · crit "+base.crit+"% → "+move.crit+"%":"");
      add("p","★ Species specialty: "+move.name+" · Lv "+move.level+" · "+tradeoff+(move.tactical?" · "+tacticalMoveDescription(move.tactical):""));
    }
    const locked=book.filter(k=>coreMoves[k].level>m.level);
    add("p",locked.length?"Next at level "+coreMoves[locked[0]].level+" · "+moveTitle(m,locked[0]):"All 12 moves learned.");
    const actions=add("div","");
    const reset=add("button","Default moves",actions),save=add("button","Save changes",actions);
    reset.type=save.type="button";reset.disabled=save.disabled=!editable;
    const feedback=add("p","");feedback.setAttribute("role","status");
    const recommendBox=add("details","");
    add("summary","Recommended move sets",recommendBox);
    add("p","Choose a suggested setup based on this Scanborn’s stats, level, role and selected held item. Recommendations are previews, not automatic changes.",recommendBox);
    const recommendStyle=add("select","",recommendBox);
    recommendStyle.setAttribute("aria-label","Recommendation strategy");
    for(const [id,label] of [["role","Role balanced"],["offence","Offensive"],["signal","Signal economy"]]){
      add("option",label,recommendStyle).value=id;
    }
    const recommendMoves=add("p","",recommendBox),recommendReason=add("small","",recommendBox);
    const recommendButton=add("button","Preview recommended moves",recommendBox);
    recommendButton.type="button";recommendButton.disabled=!editable;
    const recommendFeedback=add("p","",recommendBox);recommendFeedback.setAttribute("role","status");
    let recommendation=null;
    function refreshRecommendation(){
      recommendation=recommendMoveLoadout(m,gear.value,recommendStyle.value||"role");
      recommendMoves.textContent=recommendation.keys.map(key=>moveTitle(m,key)).join(" • ");
      recommendReason.textContent=recommendation.reason+" Opening Signal: "+recommendation.opening+
        " (before formation bonuses). Best expected generation: "+recommendation.generator+" per attempt."+
        (recommendation.specialties.length?" Specialties: "+recommendation.specialties.join(", ")+".":"");
    }
    recommendStyle.onchange=()=>{recommendFeedback.textContent="";refreshRecommendation();};
    recommendButton.onclick=()=>{
      if(!editable||monsterBusy(m)||!collection.includes(m))return;
      refreshRecommendation();
      draft=recommendation.keys.slice();draw();comparisonBox.open=true;
      recommendFeedback.textContent="Loaded into the move editor. Save changes to equip, or save to a preset. Nothing has been equipped yet.";
    };
    const comparisonBox=add("details","");
    add("summary","Compare equipped & proposed loadout",comparisonBox);
    add("p","Damage index is a relative neutral-target estimate (higher is stronger), not actual HP damage or a win-rate prediction. Includes hit and critical chance and selected offensive equipment; excludes opponent stats, type matchups, stages and battle effects. Opening Signal is before formation bonuses.",comparisonBox);
    const comparisonTable=add("table","",comparisonBox);
    comparisonTable.style.cssText="width:100%;table-layout:fixed;border-collapse:collapse;font-size:13px;line-height:1.4;overflow-wrap:anywhere";
    const comparisonHead=add("thead","",comparisonTable),headerRow=add("tr","",comparisonHead);
    for(const [label,width] of [["Metric","34%"],["Equipped","33%"],["Proposed","33%"]]){
      const th=add("th",label,headerRow);
      th.scope="col";th.style.cssText="width:"+width+";padding:7px 4px;text-align:left;border-bottom:1px solid #4f8299;color:#a5f3ed";
    }
    const comparisonBody=add("tbody","",comparisonTable);
    const comparisonStatus=add("p","",comparisonBox);comparisonStatus.setAttribute("role","status");
    function refreshComparison(){
      const active=equippedMoves(m),activeCode=expansion.equipped[m.barcode]||"";
      const rows=loadoutComparisonRows(m,active,draft,activeCode,gear.value);
      comparisonBody.replaceChildren();
      for(const [label,left,right] of rows){
        const row=add("tr","",comparisonBody);
        const th=add("th",label,row);th.scope="row";th.style.cssText="text-align:left;vertical-align:top;padding:7px 4px;border-bottom:1px solid #31546a;font-weight:600";
        for(const value of [left,right]){
          const td=add("td",value,row);td.style.cssText="vertical-align:top;padding:7px 4px;border-bottom:1px solid #31546a";
        }
      }
      const same=active.every((key,i)=>key===draft[i])&&activeCode===gear.value;
      comparisonStatus.textContent=!rows.length?"Select four valid unlocked moves to compare.":same?"No unsaved move or held item changes.":"Preview only. Save changes to equip this loadout.";
    }
    const presetBox=add("details","");
    add("summary","Saved move presets · 3 slots",presetBox);
    add("p","Save your four selected moves to a preset. Use a preset to equip its moves immediately without changing the held item. Offline battles only.",presetBox);
    const presetSelect=add("select","",presetBox);
    presetSelect.setAttribute("aria-label","Saved move preset");
    presetSelect.disabled=!editable;
    const presetInfo=add("p","",presetBox);
    const presetActions=add("div","",presetBox);
    const presetSave=add("button","Save selected moves",presetActions);
    const presetPreview=add("button","Preview preset",presetActions);
    const presetApply=add("button","Use preset",presetActions);
    const presetDelete=add("button","Delete preset",presetActions);
    for(const button of [presetSave,presetPreview,presetApply,presetDelete])button.type="button";
    const presetFeedback=add("p","",presetBox);
    presetFeedback.setAttribute("role","status");
    function refreshPresets(){
      const index=Number(presetSelect.value)||0,presets=readMovePresets(m);
      presetSelect.replaceChildren();
      presets.forEach((keys,i)=>{
        const option=add("option","Preset "+(i+1)+(keys?" · Saved":" · Empty"),presetSelect);
        option.value=String(i);
      });
      presetSelect.value=String(index);
      const selected=presets[index];
      presetInfo.textContent=selected?selected.map(key=>moveTitle(m,key)).join(" • "):"This slot is empty.";
      presetSave.disabled=!editable;
      presetPreview.disabled=presetApply.disabled=presetDelete.disabled=!editable||!selected;
    }
    presetSelect.onchange=()=>{presetFeedback.textContent="";refreshPresets();};
    presetSave.onclick=()=>{
      const slot=Number(presetSelect.value);
      if(readMovePresets(m)[slot]&&!confirm("Replace preset "+(slot+1)+" with your selected moves?"))return;
      if(!changeMovePreset(m,slot,"save",draft)){presetFeedback.textContent="Could not save preset. Check your move selections and save access.";return;}
      refreshPresets();presetFeedback.textContent="Preset "+(slot+1)+" saved. Active moves and held item are unchanged.";
    };
    presetPreview.onclick=()=>{
      if(!editable||monsterBusy(m)||!collection.includes(m))return;
      const selected=readMovePresets(m)[Number(presetSelect.value)];
      if(!selected)return;
      draft=selected.slice();draw();comparisonBox.open=true;
      presetFeedback.textContent="Preset loaded into the editor for comparison. Nothing has been equipped.";
    };
    presetApply.onclick=()=>{
      const slot=Number(presetSelect.value);
      if(!changeMovePreset(m,slot,"apply")){presetFeedback.textContent="Could not use preset. Check save access and finish any active battle or expedition.";return;}
      draft=equippedMoves(m).slice();draw();refreshPresets();
      presetFeedback.textContent="Preset "+(slot+1)+" equipped. Held item unchanged.";
    };
    presetDelete.onclick=()=>{
      const slot=Number(presetSelect.value);
      if(!confirm("Delete preset "+(slot+1)+"? Your active moves will stay equipped."))return;
      if(!changeMovePreset(m,slot,"delete")){presetFeedback.textContent="Could not delete preset.";return;}
      refreshPresets();presetFeedback.textContent="Preset deleted. Active moves are unchanged.";
    };
    refreshPresets();
    function draw(){
      feedback.textContent="";
      const item=expansion.claims[gear.value];
      const bonus=id=>item?.gear===id?gearBonus(id,item.tier):0;
      gearNote.textContent=gearList.length?gearText(gear.value):"Scan barcodes to discover equipment.";
      tacticalNote.textContent=gearTacticalNote(m,gear.value,draft);
      recommendFeedback.textContent="";refreshRecommendation();refreshComparison();
      slots.forEach(([el,info],i)=>{
        const key=draft[i],move=moveDefinition(m,key);
        el.value=key;
        const effect=move.effect?" · "+Math.round(conditionRules[moveConditions[m.familyId]][0]*100)+"% "+moveConditions[m.familyId]:"";
        info.textContent=(move.pierce?"Neutral piercing":battleTypeNames[moveElement(m,move.energy)]+(move.energy?" energy":" physical"))+" ×"+move.power+
          " · "+Math.min(100,move.accuracy+bonus("lens"))+"% hit · "+Math.min(100,move.crit+bonus("scope"))+"% crit"+
          (move.priority===1?" · First":move.priority===-1?" · Last":"")+effect+(move.tactical?" · "+tacticalMoveDescription(move.tactical):"");
      });
    }
    gear.onchange=draw;
    reset.onclick=()=>{draft=startingMoves.slice();draw();};
    save.onclick=()=>{
      const owner=collection.find(x=>x!==m&&gear.value&&expansion.equipped[x.barcode]===gear.value);
      if(owner&&!confirm("Move "+gearText(gear.value)+" from "+owner.name+" to "+m.name+"?"))return;
      if(!saveBattleKit(m,draft,gear.value)){feedback.textContent="Could not save. Reopen the profile and check your equipment.";return;}
      refresh();draw();
      feedback.textContent="Saved for "+m.name+".";
    };
    draw();
    if(tabbed)globalThis.window?.ScanbornCollectionUI?.kit(box,{gear,gearNote,tacticalNote,intro,actions,reset,save,feedback,comparisonBox});
    return box;
  }
  function expansionReward(code){
    const hash=discoveryHash(code+"expansion");
    const tierRoll=Math.floor(hash/100)%100;
    return {kind:"equipment",gear:Object.keys(gearNames)[Math.floor(hash/10000)%Object.keys(gearNames).length],tier:tierRoll<50?0:tierRoll<80?1:tierRoll<94?2:tierRoll<99?3:4};
  }
  function uniqueDiscoveryCount(extraCode=null){
    const monsterCodes = [...collection, ...donatedMonsters].flatMap(monster => [monster.barcode,...(monster.scannerReceipts||[])]);
    return new Set([...rewardLedger, ...(expansion.resolvedWildEncounters||[]), ...(expansion.pendingWildBarcode?[expansion.pendingWildBarcode]:[]), ...Object.keys(expansion.claims), ...monsterCodes, ...(extraCode?[extraCode]:[])]
      .filter(code => /^\d{13}$/.test(code)).map(code=>expansion.scanOrigins?.[code]||code)).size;
  }
  function showExpansionReward(code,reward){
    monsterPanel.replaceChildren();
    const title=document.createElement("h2");
    title.textContent=reward.kind==="skin"?"🎨 "+["Aurora","Solar","Phantom"][reward.variant]+" "+ordinaryFamilies.find(f=>f.id===reward.family).element+" skin":reward.kind==="fragment"?"🏺 "+["FIRE","WATER","EARTH","ELECTRIC"][reward.element]+" RELIC FRAGMENT":reward.kind==="key"?"🗝️ ANCIENT "+["FIRE","WATER","EARTH","ELECTRIC"][reward.element]+" KEY":reward.kind==="secret"?"🗝️ HIDDEN BOSS SIGNAL":reward.kind==="egg"?"🥚 MYSTERY EGG":reward.kind==="essence"?"✨ MYTHICAL "+mythicalFamilies.find(f=>f.id===reward.family).element.toUpperCase()+" ESSENCE":"⚔️ "+gearRarities[reward.tier].toUpperCase()+" "+gearNames[reward.gear].toUpperCase();
    const description=document.createElement("p");
    description.textContent=reward.kind==="skin"?"Unlock an alternate appearance for a matching Scanborn family. Equip in Inventory.":reward.kind==="fragment"?"Collect 20 matching fragments and an ancient key to unlock Legendary equipment.":reward.kind==="key"?"Use with 20 matching relic fragments in Inventory.":reward.kind==="secret"?"Automatically unlocks a repeatable hidden boss challenge in Inventory.":reward.kind==="egg"?"Discover 25 additional unique barcodes to hatch it.":reward.kind==="essence"?"Collect 50 matching fragments to awaken a mythical creature in Inventory.":"Equipment bonus: "+gearBonus(reward.gear,reward.tier)+gearBonusUnit(reward.gear)+". Equip from Inventory.";
    const claim=document.createElement("button");claim.textContent="DISCOVERY COLLECTED";
    {
      if(!inventoryWritable||barcodeClaimed(code))return;
      if(!saveExpansion({...expansion,claims:{...expansion.claims,[code]:reward.kind==="egg"?{...reward,baseline:uniqueDiscoveryCount(code)}:reward}})){statusText.textContent="Unable to save equipment.";return false;}
      claim.disabled=true;missionEvent("scans",25);
      recordDiscovery("item",title.textContent,description.textContent);
      const category={skin:"skin",fragment:"relic",key:"relic",secret:"secret",egg:"egg",essence:"essence",equipment:"equipment"}[reward.kind];
      scannerFeedback("success","Discovery collected",title.textContent,description.textContent,[scanInventoryAction(category)]);
    }
    if(reward.rareEvent){const notice=document.createElement("p");notice.textContent="✦ EXCEPTIONAL DISCOVERY • "+reward.rareEvent.toUpperCase();monsterPanel.append(notice);}
    monsterPanel.append(title,description,claim);
    const rarity=reward.kind==="equipment"?gearRarities[reward.tier]:reward.kind==="essence"?"mythical":reward.kind==="secret"||reward.kind==="key"?"legendary":reward.kind==="egg"||reward.kind==="skin"?"epic":"rare";
    openScannerReveal(rarity);
    discoveryReveal(rarity,reward);
    return true;
  }
  // Local UI preferences, independent of inventory contents and cloud saves.
  const inventoryViewKey="scanbornInventoryViewV1";
  const inventoryCategories=["supplies","equipment","essence","egg","relic","secret","skin"];
  const supplyFilters=["all","xp","battle","training","material"];
  const inventorySorts={supplies:[["default","Item category"],["quantity","Quantity (most first)"],["name","Name (A–Z)"]],equipment:[["default","Rarity (highest first)"],["name","Name (A–Z)"],["low","Rarity (lowest first)"]]};
  function cleanInventoryView(category,raw){
    return {search:typeof raw?.search==="string"?raw.search.slice(0,80):"",
      sort:inventorySorts[category].some(([id])=>id===raw?.sort)?raw.sort:"default",
      only:raw?.only===true};
  }
  function loadInventoryView(){
    let raw;
    try{raw=JSON.parse(gameStorage.getItem(inventoryViewKey)||"null");}catch{}
    return {category:inventoryCategories.includes(raw?.category)?raw.category:"supplies",
      supplyFilter:supplyFilters.includes(raw?.supplyFilter)?raw.supplyFilter:"all",
      supplies:cleanInventoryView("supplies",raw?.supplies),
      equipment:cleanInventoryView("equipment",raw?.equipment),
      lastRecipient:typeof raw?.lastRecipient==="string"&&raw.lastRecipient.length<=100?raw.lastRecipient:""};
  }
  const inventoryView=loadInventoryView();
  let inventoryCategory=inventoryView.category;
  let inventorySupplyFilter=inventoryView.supplyFilter;
  function saveInventoryView(){
    try{gameStorage.setItem(inventoryViewKey,JSON.stringify(inventoryView));}catch{/* Optional UI state. */}
  }
  function rememberXPRecipient(monster){
    inventoryView.lastRecipient=monster.barcode;saveInventoryView();
  }
  function inventorySearchMatches(value,query){
    return String(value).toLowerCase().includes(query.trim().toLowerCase());
  }
  // Disclosure state is transient UI only. The existing account-local filter
  // preferences and all reward, equipment and item-use transactions are unchanged.
  function setInventoryDisclosure(buttonId,panelId,open){
    const button=document.getElementById(buttonId),panel=document.getElementById(panelId);
    if(!button||!panel)return;
    panel.hidden=!open;button.setAttribute("aria-expanded",String(open));
  }
  const inventoryMoreToggle=document.getElementById("inventoryMoreToggle");
  const inventoryFilterToggle=document.getElementById("inventoryFilterToggle");
  inventoryMoreToggle?.addEventListener("click",()=>setInventoryDisclosure("inventoryMoreToggle","inventoryMoreTabs",document.getElementById("inventoryMoreTabs").hidden));
  inventoryFilterToggle?.addEventListener("click",()=>setInventoryDisclosure("inventoryFilterToggle","inventoryFilterPanel",document.getElementById("inventoryFilterPanel").hidden));
  function closeInventoryDisclosures(){
    setInventoryDisclosure("inventoryMoreToggle","inventoryMoreTabs",false);
    setInventoryDisclosure("inventoryFilterToggle","inventoryFilterPanel",false);
  }
  function syncInventoryTools(){
    const tools=document.getElementById("inventoryTools");
    if(!tools)return;
    const view=inventorySorts[inventoryCategory]&&inventoryView[inventoryCategory];
    tools.hidden=!view;
    if(!view){setInventoryDisclosure("inventoryFilterToggle","inventoryFilterPanel",false);return;}
    const active=Number(view.sort!=="default")+Number(view.only)+Number(inventoryCategory==="supplies"&&inventorySupplyFilter!=="all");
    if(inventoryFilterToggle)inventoryFilterToggle.textContent="Filters"+(active?" ("+active+")":"");
    const search=document.getElementById("inventorySearch"),sort=document.getElementById("inventorySort");
    if(search.value!==view.search)search.value=view.search;
    if(sort.dataset.category!==inventoryCategory){
      sort.replaceChildren(...inventorySorts[inventoryCategory].map(([id,label])=>{
        const option=document.createElement("option");option.value=id;option.textContent=label;return option;
      }));sort.dataset.category=inventoryCategory;
    }
    sort.value=view.sort;
    document.getElementById("inventoryOnly").checked=view.only;
    document.getElementById("inventoryOnlyLabel").textContent=inventoryCategory==="equipment"?"Unequipped only":"Owned only";
    search.placeholder=inventoryCategory==="equipment"?"Find gear or holder":"Find a supply";
  }
  function updateInventoryFilters(reset=false){
    if(!inventorySorts[inventoryCategory])return;
    inventoryView[inventoryCategory]=cleanInventoryView(inventoryCategory,reset?null:{
      search:document.getElementById("inventorySearch").value,
      sort:document.getElementById("inventorySort").value,
      only:document.getElementById("inventoryOnly").checked});
    if(reset&&inventoryCategory==="supplies")inventoryView.supplyFilter=inventorySupplyFilter="all";
    document.getElementById("trainingTarget").hidden=true;
    saveInventoryView();renderInventory();
  }
  document.getElementById("inventorySearch")?.addEventListener("input",()=>updateInventoryFilters());
  document.getElementById("inventorySort")?.addEventListener("change",()=>updateInventoryFilters());
  document.getElementById("inventoryOnly")?.addEventListener("change",()=>updateInventoryFilters());
  document.getElementById("inventoryClearFilters")?.addEventListener("click",()=>updateInventoryFilters(true));
  function setInventoryFilterStatus(shown,total,kind){
    const status=document.getElementById("inventoryFilterStatus");
    if(status)status.textContent=shown+" of "+total+" "+kind+" shown";
  }
  function ownedSupplyCount(id){return inventory[id]+(itemCatalog[id].xp?extractedTierCount(id):0);}
  function matchesSupplyFilter(id){
    const item=itemCatalog[id];
    if(inventorySupplyFilter==="xp")return Boolean(item.xp)||id==="training";
    if(inventorySupplyFilter==="battle")return Boolean(item.battle);
    if(inventorySupplyFilter==="training")return Boolean(item.stat);
    if(inventorySupplyFilter==="material")return Boolean(item.material);
    return true;
  }
  document.querySelectorAll("#inventorySupplyFilters [data-supply-filter]").forEach(button=>{
    button.addEventListener("click",()=>{
      inventoryView.supplyFilter=inventorySupplyFilter=button.dataset.supplyFilter;
      document.getElementById("trainingTarget").hidden=true;
      saveInventoryView();renderInventory();
    });
  });
  function renderExpansionInventory(){
    const root=document.getElementById("expansionInventory");if(!root)return;
    root.replaceChildren();
    const claims=Object.values(expansion.claims);
    const tabs=document.getElementById("inventoryTabs");
    const primaryTabs=document.getElementById("inventoryPrimaryTabs"),moreTabs=document.getElementById("inventoryMoreTabs");
    primaryTabs.replaceChildren();moreTabs.replaceChildren();
    const categories=[["supplies","🧪 Supplies",itemIDs.reduce((n,id)=>n+inventory[id],0)+availableXPCapsules().length],["equipment","⚔️ Equipment",claims.filter(r=>r.kind==="equipment").length],["essence","✨ Mythical Awakening",claims.filter(r=>r.kind==="essence").length],["egg","🥚 Hatchery",claims.filter(r=>r.kind==="egg").length],["relic","🏺 Relics",claims.filter(r=>["fragment","key"].includes(r.kind)&&!r.used).length],["secret","👑 Bosses",claims.filter(r=>r.kind==="secret").length],["skin","🎨 Cosmetics",claims.filter(r=>r.kind==="skin").length]];
    const shortcut=categories.find(([id])=>id===inventoryCategory);
    const insideMore=inventoryCategory!=="supplies"&&inventoryCategory!=="equipment";
    if(inventoryMoreToggle){
      inventoryMoreToggle.textContent=insideMore&&shortcut?shortcut[1].replace(/^\S+ /,""):"More";
      inventoryMoreToggle.classList.toggle("inventory-more-active",insideMore);
      inventoryMoreToggle.setAttribute("aria-label",insideMore&&shortcut?"More inventory categories. Current: "+shortcut[1]+" ("+shortcut[2]+")":"More inventory categories");
    }
    categories.forEach(([id,label,count],index)=>{
      const button=document.createElement("button");button.type="button";
      button.dataset.inventoryCategory=id;button.textContent=label+" ("+count+")";
      button.setAttribute("aria-pressed",String(inventoryCategory===id));
      button.onclick=()=>{
        inventoryView.category=inventoryCategory=id;
        document.getElementById("trainingTarget").hidden=true;
        closeInventoryDisclosures();
        saveInventoryView();renderInventory();
        (index<2?tabs.querySelector?.('[data-inventory-category="'+id+'"]'):inventoryMoreToggle)?.focus?.({preventScroll:true});
      };
      (index<2?primaryTabs:moreTabs).append(button);
    });
    inventoryList.hidden=inventoryCategory!=="supplies";root.hidden=inventoryCategory==="supplies";
    const supplyFilters=document.getElementById("inventorySupplyFilters");
    if(supplyFilters){
      supplyFilters.hidden=inventoryCategory!=="supplies";
      supplyFilters.querySelectorAll("[data-supply-filter]").forEach(button=>
        button.setAttribute("aria-pressed",String(button.dataset.supplyFilter===inventorySupplyFilter)));
    }
    syncInventoryTools();
    if(inventoryCategory==="supplies")return;
    const emptyMessage=message=>root.append(emptyGameState(message,"Open Rift Scanner",()=>window.showSection("scannerSection")));
    if(inventoryCategory==="essence"){
    const sanctuary=document.createElement("h2");sanctuary.textContent="MYTHICAL AWAKENING";root.append(sanctuary);
    const guide=document.createElement("p");guide.textContent="Earn 50 matching guardian essence to awaken each Mythical. Expeditions award up to 5 essence for their named guardian; each hidden boss awards up to 10 once. Mythicals never drop directly from scans.";root.append(guide);
    mythicalFamilies.forEach(f=>{
      const card=document.createElement("div");card.className="inventory-card";
      const count=guardianEssenceCount(expansion.claims,f.id);
      const code="MYTHICAL-"+f.id;
      const owned=barcodeClaimed(code);
      const label=document.createElement("strong");label.textContent=f.forms.at(-1).name+" • "+Math.min(50,count)+"/50 essence";
      const progress=document.createElement("progress");progress.max=50;progress.value=Math.min(50,count);
      const unlock=document.createElement("button");unlock.textContent=owned?"AWAKENED":"AWAKEN";unlock.disabled=owned||count<50||!expansionWritable;
      unlock.onclick=()=>{
        if(count<50||barcodeClaimed(code))return;
        const m={barcode:code,familyId:f.id,rarity:"Mythical",level:1,xp:0,attack:25,defence:25};
        updateMonsterForm(m);
        if(!saveCollection([...collection,m])){alert("Unable to save mythical creature.");return;}
        collection.push(m);if(globalThis.window?.ScanbornProgressionFX)progressionMonster(null,m);rememberBestiaryProgress();renderCollection();renderExpansionInventory();evolutionQueue.push({after:{...m},kind:"mythical"});showNextEvolution();
      };
      const route=document.createElement("small");route.textContent="Expeditions: "+expeditionRoutes.filter((_,i)=>guardianExpeditionFamilies[i]===f.id).map(r=>r.name).join(", ");
      card.append(label,progress,route,unlock);root.append(card);
    });
    }
    if(inventoryCategory==="skin"){
    const skinHeading=document.createElement("h2");skinHeading.textContent="RARE COSMETICS";root.append(skinHeading);
    const variants=["Aurora","Solar","Phantom"];
    const skins=Object.entries(expansion.claims).filter(([c,r])=>r.kind==="skin");
    collection.forEach(m=>{
      const available=skins.filter(([c,r])=>r.family===m.familyId);if(!available.length)return;
      const card=document.createElement("div");card.className="inventory-card";
      const label=document.createElement("strong");label.textContent=m.name;
      const select=document.createElement("select");
      const normal=document.createElement("option");normal.value="";normal.textContent="Original appearance";select.append(normal);
      available.forEach(([c,r])=>{const o=document.createElement("option");o.value=c;o.textContent=variants[r.variant];select.append(o);});
      select.value=expansion.skins[m.barcode]||"";
      select.onchange=()=>{const equipped={...expansion.skins};if(select.value)equipped[m.barcode]=select.value;else delete equipped[m.barcode];if(!saveExpansion({...expansion,skins:equipped}))alert("Unable to save appearance.");renderExpansionInventory();};
      card.append(createArtwork(m),label,select);root.append(card);
    });
    const summary=document.createElement("p");summary.textContent=skins.length+" cosmetic discoveries owned. Skins apply to matching elemental groups.";root.append(summary);
    if(!skins.length)emptyMessage("Scan new barcodes to discover cosmetic appearances.");
    else skins.forEach(([c,r])=>{const f=ordinaryFamilies.find(f=>f.id===r.family);if(!f)return;const p=document.createElement("p");p.textContent=variants[r.variant]+" • "+f.forms[0].name+" family"+(collection.some(m=>m.familyId===r.family)?"":" • matching Scanborn not owned");root.append(p);});
    }
    if(inventoryCategory==="relic"){
    const relicHeading=document.createElement("h2");relicHeading.textContent="ANCIENT RELICS";root.append(relicHeading);
    ["Fire","Water","Earth","Electric"].forEach((element,index)=>{
      const entries=Object.entries(expansion.claims);
      const fragments=entries.filter(([c,r])=>r.kind==="fragment"&&r.element===index&&!r.used);
      const keys=entries.filter(([c,r])=>r.kind==="key"&&r.element===index&&!r.used);
      const card=document.createElement("div");card.className="inventory-card";
      const label=document.createElement("strong");label.textContent=element+" relic • "+fragments.length+"/20 fragments • "+keys.length+" keys";
      const assemble=document.createElement("button");assemble.textContent="ASSEMBLE RELIC";assemble.disabled=fragments.length<20||!keys.length||!expansionWritable;
      assemble.onclick=()=>{
        const claims={...expansion.claims};
        const chosen=[...fragments.slice(0,20),keys[0]];
        if(chosen.some(([c])=>!claims[c]||claims[c].used))return;
        chosen.forEach(([c,r])=>claims[c]={...r,used:true});
        claims["RELIC-"+keys[0][0]]={kind:"equipment",gear:["fang","armour","amulet","orb"][index],tier:4};
        if(!saveExpansion({...expansion,claims})){alert("Unable to save relic.");return;}
        renderExpansionInventory();
        rewardCelebration("ANCIENT RELIC ASSEMBLED!","Legendary "+gearNames[["fang","armour","amulet","orb"][index]],4,"🏺","+"+gearBonus(["fang","armour","amulet","orb"][index],4)+gearBonusUnit(["fang","armour","amulet","orb"][index])+" equipment bonus");
      };
      card.append(label,assemble);root.append(card);
    });
    }
    if(inventoryCategory==="secret"){
    if(!claims.some(r=>r.kind==="secret"))emptyMessage("Scan new barcodes to uncover hidden boss signals.");
    const secretHeading=document.createElement("h2");secretHeading.textContent="HIDDEN BOSS SIGNALS";root.append(secretHeading);
    Object.entries(expansion.claims).filter(([code,r])=>r.kind==="secret").forEach(([code,r])=>{
      const f=ordinaryFamilies.find(f=>f.id===r.family);if(!f)return;
      const card=document.createElement("div");card.className="inventory-card";
      const label=document.createElement("strong");label.textContent="Ancient "+f.forms.at(-1).name+(r.defeated?" • DEFEATED":" • UNCHALLENGED");
      const fight=document.createElement("button");fight.textContent=r.defeated?"CHALLENGE AGAIN":"CHALLENGE BOSS";fight.disabled=!collection.length;
      fight.onclick=()=>{
        const enemy={familyId:f.id,rarity:"Legendary",level:25,attack:25,defence:25,barcode:"HIDDEN BOSS"};
        if(expansion.pendingWildBarcode){window.showSection("battleSection");return;}updateMonsterForm(enemy);pendingWildEncounter={barcode:code,enemy,secret:true};window.showSection("battleSection");
      };
      const family=guardianBossFamily(code),essence=document.createElement("small");
      const claimed=Object.keys(expansion.claims).some(key=>key.startsWith("GUARDIAN-ESSENCE-BOSS-"+code+"-"));
      essence.textContent=claimed?"Guardian essence already claimed.":"First guardian reward: up to 10 "+guardianName(family)+" essence"+(guardianEssenceCount(expansion.claims,family)>=50?" (guardian complete)":"");
      card.append(label,essence,fight);root.append(card);
    });
    }
    if(inventoryCategory==="egg"){
    if(!claims.some(r=>r.kind==="egg"))emptyMessage("Scan new barcodes to discover mystery eggs.");
    const eggHeading=document.createElement("h2");eggHeading.textContent="HATCHERY";root.append(eggHeading);
    Object.entries(expansion.claims).filter(([code,r])=>r.kind==="egg").forEach(([code,r])=>{
      const card=document.createElement("div");card.className="inventory-card";
      const id="EGG-"+code,hatched=barcodeClaimed(id);
      const progress=Math.max(0,Math.min(25,uniqueDiscoveryCount()-r.baseline));
      const label=document.createElement("strong");label.textContent="🥚 Mystery Egg • "+progress+"/25 scans";
      const bar=document.createElement("progress");bar.max=25;bar.value=progress;
      const hatch=document.createElement("button");hatch.textContent=hatched?"HATCHED":"HATCH EGG";hatch.disabled=hatched||progress<25;
      hatch.onclick=()=>{
        if(barcodeClaimed(id)||uniqueDiscoveryCount()-r.baseline<25)return;
        const hash=rewardHash(code+"hatch"),family=ordinaryFamilies[hash%ordinaryFamilies.length];
        const roll=Math.floor(hash/100)%100,rarity=roll<60?"Rare":roll<90?"Epic":"Legendary";
        const m={barcode:id,familyId:family.id,rarity,level:1,xp:0,attack:20,defence:20};updateMonsterForm(m);
        if(!saveCollection([...collection,m])){alert("Unable to save hatch.");return;}
        collection.push(m);if(globalThis.window?.ScanbornProgressionFX)progressionMonster(null,m);rememberBestiaryProgress();renderCollection();renderExpansionInventory();evolutionQueue.push({after:{...m},kind:"egg"});showNextEvolution();
      };
      card.append(label,bar,hatch);root.append(card);
    });
    }
    if(inventoryCategory==="equipment"){
    const craftingInfo=document.createElement("p");craftingInfo.className="inventory-crafting-info";craftingInfo.textContent="🔮 Rare Crystals: "+inventory.crystal+" • Upgrade scanned gear to improve its bonus.";root.append(craftingInfo);
    const allGear=Object.entries(expansion.claims).filter(([code,r])=>r.kind==="equipment");
    const view=inventoryView.equipment;
    const owners=new Map(Object.entries(expansion.equipped).map(([barcode,code])=>[code,barcode]));
    const monstersByCode=new Map(collection.map(m=>[m.barcode,m]));
    const entries=allGear.filter(([code,r])=>{
      const owner=monstersByCode.get(owners.get(code));
      return (!view.only||!owners.has(code))&&inventorySearchMatches(
        gearRarities[r.tier]+" "+gearNames[r.gear]+" "+gearText(code)+" "+(owner?(owner.nickname||owner.name)+" "+owner.name:""),view.search);
    }).sort((a,b)=>view.sort==="name"?gearNames[a[1].gear].localeCompare(gearNames[b[1].gear])||b[1].tier-a[1].tier:
      (view.sort==="low"?a[1].tier-b[1].tier:b[1].tier-a[1].tier)||a[1].gear.localeCompare(b[1].gear));
    setInventoryFilterStatus(entries.length,allGear.length,"equipment pieces");
    if(!entries.length)root.append(allGear.length
      ?emptyGameState("No equipment matches these filters.","Reset equipment filters",()=>{updateInventoryFilters(true);document.getElementById("inventorySearch").focus?.({preventScroll:true});})
      :emptyGameState("Scan new barcodes to discover equipment.","Open Rift Scanner",()=>window.showSection("scannerSection")));
    entries.forEach(([code,r])=>{
      const card=document.createElement("div");card.className="inventory-card inventory-equipment-card";
      const title=document.createElement("strong");title.textContent=gearRarities[r.tier]+" "+gearNames[r.gear];
      const detail=document.createElement("small");detail.textContent=gearText(code).split(" · ")[1];
      const select=document.createElement("select");
      select.setAttribute("aria-label","Assign "+title.textContent+" to Scanborn");
      const empty=document.createElement("option");empty.value="";empty.textContent="Unequipped";select.append(empty);
      const ownerOf=()=>Object.keys(expansion.equipped).find(k=>expansion.equipped[k]===code)||"";
      const original=ownerOf();
      const nameOf=barcode=>{const m=collection.find(x=>x.barcode===barcode);return m?(m.nickname||m.name):"Unknown Scanborn";};
      const locked=gearLocked(code);
      collection.forEach(m=>{
        const o=document.createElement("option");o.value=m.barcode;
        o.textContent=(m.nickname||m.name)+" • Lv "+m.level+(m.reserved?" • Sanctuary":"")+(monsterBusy(m)?" • Busy":"");
        o.disabled=monsterBusy(m)&&m.barcode!==original;select.append(o);
      });
      select.value=original;
      select.disabled=!expansionWritable||locked;
      const held=document.createElement("p");held.className="equipment-owner";
      held.textContent=original?"Held by: "+nameOf(original):"Unequipped";
      const preview=document.createElement("p");preview.className="equipment-preview";preview.setAttribute("role","status");
      const apply=document.createElement("button");apply.type="button";apply.textContent="Confirm assignment";
      const cancel=document.createElement("button");cancel.type="button";cancel.className="secondary";cancel.textContent="Cancel";
      const actions=document.createElement("div");actions.className="equipment-assignment-actions";actions.append(apply,cancel);
      let targetItem="";
      const draw=()=>{
        const target=collection.find(m=>m.barcode===select.value);
        targetItem=target?expansion.equipped[target.barcode]||"":"";
        const changed=select.value!==original;
        actions.hidden=!changed;
        apply.disabled=!changed||!expansionWritable||gearLocked(code)||Boolean(target&&monsterBusy(target));
        if(!changed)preview.textContent=locked?"Locked while its holder is in battle or on expedition.":!expansionWritable?"Equipment storage unavailable.":"Choose a Scanborn to preview an assignment.";
        else if(!target)preview.textContent="Unequip from "+nameOf(original)+". The item stays in Inventory.";
        else{
          const transfer=original?"Transfer from "+nameOf(original)+" to "+nameOf(target.barcode)+".":"Equip to "+nameOf(target.barcode)+".";
          const replacement=targetItem&&targetItem!==code?" Replaces "+gearText(targetItem)+"; the previous item stays in Inventory.":"";
          preview.textContent=transfer+replacement+" "+gearTacticalNote(target,code,equippedMoves(target))+" Nothing changes until confirmed.";
        }
      };
      select.onchange=draw;cancel.onclick=()=>{select.value=original;draw();select.focus?.();};
      apply.onclick=()=>{
        const target=collection.find(m=>m.barcode===select.value);
        if(select.value===original)return;
        if(!expansionWritable||expansion.claims[code]!==r||ownerOf()!==original||gearLocked(code)||
          (select.value&&(!target||monsterBusy(target)||(expansion.equipped[target.barcode]||"")!==targetItem))){
          preview.textContent="Assignment changed or a Scanborn is busy. Reopen Equipment to review current ownership.";apply.disabled=true;return;
        }
        const equipped={...expansion.equipped};
        Object.keys(equipped).forEach(k=>{if(equipped[k]===code)delete equipped[k];});
        if(target)equipped[target.barcode]=code;
        if(!saveExpansion({...expansion,equipped})){preview.textContent="Could not save equipment. No assignment was changed.";return;}
        globalThis.window?.ScanbornInterfaceFX?.equipmentSaved(code,target?(original?"transfer":"equip"):"remove");
        renderExpansionInventory();
        inventoryStatus.textContent=target?title.textContent+" assigned to "+nameOf(target.barcode)+".":title.textContent+" unequipped.";
      };
      draw();
      const upgrade=document.createElement("button");
      const cost=gearUpgradeCosts[r.tier];
      upgrade.textContent=r.tier===4?"MAXIMUM RARITY":"UPGRADE → "+gearRarities[r.tier+1]+" • "+cost+" 💎";
      upgrade.disabled=locked||r.tier>=4||!inventoryWritable||!expansionWritable||inventory.crystal<cost;
      upgrade.onclick=()=>upgradeGear(code);
      const upgradePreview=document.createElement("small");upgradePreview.className="equipment-upgrade-preview";
      upgradePreview.textContent=r.tier>=4?"Maximum equipment rarity reached.":gearBonus(r.gear,r.tier)+gearBonusUnit(r.gear)+" → "+gearBonus(r.gear,r.tier+1)+gearBonusUnit(r.gear)+
        " · "+cost+" Rare Crystals · "+(locked?"Locked while the holder is busy.":!inventoryWritable||!expansionWritable?"Storage unavailable.":inventory.crystal<cost?"Need "+(cost-inventory.crystal)+" more.":(inventory.crystal-cost)+" remaining after upgrade.");
      card.append(title,detail,held,select,preview,actions,upgradePreview,upgrade);root.append(card);
      globalThis.window?.ScanbornInterfaceFX?.equipmentCard(card,code);
    });
    }
  }
  function rareDiscoveryReward(barcode){
    const roll=discoveryHash(barcode+"|rare-event-v132")%10000;
    if(roll<2)return {kind:"key",rareEvent:"Ancient signal",element:discoveryHash(barcode+"|rare-element")%4};
    if(roll<6)return {kind:"secret",rareEvent:"Anomaly encounter",family:ordinaryFamilies[discoveryHash(barcode+"|rare-family")%ordinaryFamilies.length].id};
    if(roll<16)return {kind:"item",items:{["stat_"+statCrystalKeys[discoveryHash(barcode+"|rare-stat")%6]]:1},rareEvent:"Rare training cache"};
    if(roll<36)return {kind:"key",rareEvent:"Ancient signal",element:discoveryHash(barcode+"|rare-element")%4};
    if(roll<86)return {kind:"item",items:{potion:3,battery:2,crystal:2},rareEvent:"Treasure cache"};
    return null;
  }
  function rewardForBarcode(barcode) {
    const rare=rareDiscoveryReward(barcode);
    if(rare)return rare;
    const hash = discoveryHash(barcode);
    const roll = hash % 100;
    // 10% of new scans awaken a wild challenger instead of loot.
    // The remaining established item/material/mystery thresholds stay intact.
    if (roll < 10) return {kind: "encounter"};
    if (roll < 50) return {kind: "monster"};
    if (roll < 65) return expansionReward(barcode);
    if (roll < 80) {
      if(Math.floor(hash/100)%50===49)return {kind:"item",items:{["stat_"+statCrystalKeys[Math.floor(hash/5000)%6]]:1}};
      const supply=["potion","battery","shield","training"][Math.floor(hash/100)%4];
      if(supply==="training"){const tier=discoveryHash(barcode+"|xp-tier")%1000;const id=tier<500?"lesser":tier<800?"charged":tier<940?"refined":tier<990?"superior":tier<999?"primal":"genesis";return {kind:"item",items:{["xp_"+id]:1}};}
      return {kind:"item",items:{[supply]:1}};
    }
    if (roll < 85) return {kind: "material", items: {crystal: 1}};
    if (roll < 87) return {kind:"material",items:{crystal:1}}; // Cosmetic skins are reserved for the shop.
    if (roll < 92) return {kind:"fragment",element:Math.floor(hash/100)%4};
    if (roll < 93) return {kind:"key",element:Math.floor(hash/100)%4};
    if (roll < 95) return {kind:"fragment",element:Math.floor(hash/100)%4};
    if (roll < 98) return {kind:"egg",baseline:uniqueDiscoveryCount()};
    return {kind:"secret",family:ordinaryFamilies[Math.floor(hash/100)%ordinaryFamilies.length].id};
  }

  function restoreWildEncounter() {
    const barcode=expansion.pendingWildBarcode;
    if(typeof barcode==="string" && /^\d{13}$/.test(barcode)) pendingWildEncounter={barcode,enemy:generateWildEncounter(barcode)};
  }
  function settleWildEncounter(battle) {
    const barcode=battle?.mandatoryWildBarcode;
    if(!barcode)return true;
    if(expansion.pendingWildBarcode!==barcode)return false;
    const resolved=[...new Set([...(expansion.resolvedWildEncounters||[]),barcode])];
    if(!saveExpansion({...expansion,pendingWildBarcode:null,resolvedWildEncounters:resolved}))return false;
    pendingWildEncounter=null;
    accountCheckpoint();
    return true;
  }

  function generateWildEncounter(barcode) {
    const hash = rewardHash(barcode);
    const family = ordinaryFamilies[(hash >>> 9) % ordinaryFamilies.length];
    const rarity = ["Common", "Uncommon", "Rare", "Epic", "Legendary"][
      Math.floor(hash / 100) % 5
    ];
    const monster = {
      familyId: family.id, barcode: "WILD ENCOUNTER", level: 1, xp: 0,
      rarity, attack: 15, defence: 15
    };
    updateMonsterForm(monster);
    return monster;
  }

  function showWildEncounter(barcode, secure=false) {
    const enemy = generateWildEncounter(barcode);
    if(secure ? secureWild.view().encounter?.barcode!==barcode : expansion.pendingWildBarcode!==barcode)return false;
    monsterPanel.replaceChildren();
    const label = document.createElement("p");
    label.className = "eyebrow";
    label.textContent = "⚔️ WILD ENEMY ENCOUNTER";
    const heading = document.createElement("h2");
    heading.textContent = enemy.name + " challenges you!";
    const intro = document.createElement("p");
    intro.className="scan-reveal-secondary";
    intro.textContent = "A wild " + getFamily(enemy).element +
      " Scanborn appeared from this barcode. Its battle level scales to your squad leader. Win for the usual victory XP!";
    const fight = document.createElement("button");
    fight.textContent = "⚔️ BATTLE WILD SCANBORN";
    fight.disabled = collection.length === 0 || !inventoryWritable;
    fight.addEventListener("click", () => {
      if (!collection.length || (secure ? secureWild.view().encounter?.barcode!==barcode : expansion.pendingWildBarcode!==barcode)) return;
      window.showSection("battleSection");
      statusText.textContent = "Wild enemy detected! Select your squad to battle.";
    });
    monsterPanel.append(label, createArtwork(enemy, true), heading,
      createTypeIdentity(enemy), intro, fight);
    // Reuse the existing approved discovery artwork/FX instead of adding a
    // second encounter strip. The result panel is the full-screen stage.
    const immersive=openScannerReveal("wild","battleSection");
    if(!immersive&&globalThis.window?.ScanbornWorldFX){const art=monsterPanel.querySelector(".creature-artwork");globalThis.window.ScanbornWorldFX.encounter(monsterPanel,{name:enemy.name,type:getBattleType(enemy)},barcode,false,()=>art);}
    if (!collection.length) {
      const notice = document.createElement("p");
      notice.textContent = "Collect at least one Scanborn before challenging a wild enemy.";
      monsterPanel.appendChild(notice);
    }
    return immersive;
  }

  function renderInventory() {
    renderExpansionInventory();
    inventoryList.replaceChildren();
    const capsules = availableXPCapsules();
    globalThis.window?.ScanbornInterfaceFX?.inventorySnapshot(Object.fromEntries([...itemIDs.map(id=>[id,ownedSupplyCount(id)]),["legacy_capsule",legacyCapsules().length]]));
    const total = itemIDs.reduce((sum, id) => sum + inventory[id], 0) + capsules.length;
    inventoryStatus.textContent = total + " SUPPLIES • " + Object.values(expansion.claims).filter(r=>r.kind==="equipment").length + " EQUIPMENT";
    if(inventoryCategory!=="supplies")return;
    const view=inventoryView.supplies;
    const legacyCount=legacyCapsules().length;
    const entries=itemIDs.filter(matchesSupplyFilter).map(id=>({id,name:itemCatalog[id].name,count:ownedSupplyCount(id),description:itemCatalog[id].description}));
    if(legacyCount&&(inventorySupplyFilter==="all"||inventorySupplyFilter==="xp"))
      entries.unshift({id:"legacy_capsule",name:"Legacy / remaining Essence",count:legacyCount,description:"EXP crystals"});
    const visible=entries.filter(entry=>(!view.only||entry.count>0)&&inventorySearchMatches(entry.name+" "+entry.description,view.search));
    if(view.sort==="quantity")visible.sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
    if(view.sort==="name")visible.sort((a,b)=>a.name.localeCompare(b.name));
    setInventoryFilterStatus(visible.length,entries.length,"supply types");
    visible.forEach(({id,count:ownedCount}) => {
      if(id==="legacy_capsule"){const card=createXPCapsuleCard(ownedCount);inventoryList.appendChild(card);globalThis.window?.ScanbornInterfaceFX?.inventoryCard(card,id);return;}
      const item = itemCatalog[id];
      const card = document.createElement("div");
      card.className = "inventory-card inventory-supply-card";
      if(!ownedCount)card.classList.add("inventory-unowned");
      const symbol = document.createElement("span");
      symbol.className = "inventory-symbol";
      symbol.textContent = item.emoji;
      const name = document.createElement("strong");
      name.textContent = item.name;
      const description = document.createElement("small");
      description.textContent = item.description;
      const count = document.createElement("b");
      count.textContent = "OWNED: " + ownedCount;
      card.append(symbol, name, count, description);
      if(item.stat){const use=document.createElement("button");use.textContent="OPEN TRAINING CENTRE";use.disabled=!inventory[id];use.addEventListener("click",()=>window.showSection("trainingSection"));card.append(use);}
      if (id === "training" || item.xp) {
        const use = document.createElement("button");
        use.textContent = "USE ON SCANBORN";
        use.disabled = (inventory[id]+(item.xp?extractedTierCount(id):0)) === 0 || activeMonsters().every(m => m.level >= 100 || monsterBusy(m)) ||
          !inventoryWritable || !collectionWritable;
        use.addEventListener("click", () => {
          globalThis.window?.ScanbornInterfaceFX?.inventorySelection(card);
          const chooser = document.getElementById("trainingTarget");
          chooser.hidden = false;
          if(item.xp&&extractedTierCount(id)&&inventory[id]>0){
            const heading=document.createElement("h3");heading.textContent="Choose "+item.name+" source";
            const regular=document.createElement("button");regular.type="button";regular.textContent="Use inventory items ("+inventory[id]+")";
            regular.onclick=()=>renderTrainingTargets(id);
            const extracted=document.createElement("button");extracted.type="button";extracted.textContent="Use extracted crystals ("+extractedTierCount(id)+")";
            extracted.onclick=()=>renderXPCapsulePicker(id);
            const close=document.createElement("button");close.type="button";close.className="secondary";close.textContent="Cancel";
            close.onclick=()=>{chooser.hidden=true;};
            chooser.classList.remove("smart-essence-chooser");chooser.replaceChildren(heading,regular,extracted,close);
            heading.scrollIntoView({block:"nearest"});
          }else if(item.xp&&extractedTierCount(id))renderXPCapsulePicker(id);else renderTrainingTargets(id);
        });
        card.appendChild(use);
      }
      inventoryList.appendChild(card);
      globalThis.window?.ScanbornInterfaceFX?.inventoryCard(card,id);
    });
    if(!inventoryList.children.length){
      inventoryList.append(emptyGameState("No supplies match these filters. Reset filters to see available supply types.","Reset supply filters",()=>{updateInventoryFilters(true);document.getElementById("inventorySearch").focus?.({preventScroll:true});}));
    }
  }

  const extractionTiers=["xp_lesser","xp_charged","xp_refined","xp_superior","xp_primal","xp_genesis"];
  function extractionReward(monster){const table={Common:[0,0,1,1,2],Uncommon:[0,1,1,2,2],Rare:[1,1,2,2,3],Epic:[1,2,2,3,4],Legendary:[2,2,3,4,4],Mythical:[3,3,4,4,5]};const level=monster.level;const band=level===100?4:level>=50?3:level>=25?2:level>=10?1:0;return extractionTiers[(table[monster.rarity]||table.Common)[band]];}
  function extractedTierCount(id){return availableXPCapsules().filter(r=>r.extractedEssence===id&&r.capsuleXP===itemCatalog[id].xp).length;}
  function legacyCapsules(){return availableXPCapsules().filter(r=>!r.extractedEssence||r.capsuleXP!==itemCatalog[r.extractedEssence]?.xp);}
  function availableXPCapsules() {
    return donatedMonsters.filter(record =>
      Number.isInteger(record.capsuleXP) && record.capsuleXP > 0 && record.capsuleXP <= 5000);
  }

  function xpCapsuleRecipients() {
    return activeMonsters().filter(monster => monster.level < 100 && !monsterBusy(monster));
  }

  function createXPCapsuleCard(count) {
    const card = document.createElement("article");
    card.className = "inventory-card";
    const title = document.createElement("strong");
    title.textContent = "Legacy / remaining Essence";
    const owned = document.createElement("b");
    owned.textContent = "Owned: " + count;
    const use = document.createElement("button");
    use.type = "button";
    use.textContent = "Choose an Essence Crystal";
    use.disabled = !collectionWritable || !xpCapsuleRecipients().length;
    use.onclick = () => renderXPCapsulePicker();
    card.append(title, owned, use);
    return card;
  }

  function usefulXPQuantity(monster,perItem,stock,mode){
    if(!monster||monster.level>=100||!Number.isFinite(perItem)||perItem<=0||!Number.isSafeInteger(stock)||stock<1)return 0;
    const next=Math.max(1,getXPRequired(monster)-monster.xp);
    let wanted=1;
    if(mode==="next")wanted=Math.ceil(next/perItem);
    else if(mode==="max"){
      let remaining=next;
      for(let level=monster.level+1;level<100;level++)remaining+=getXPRequired({...monster,level});
      wanted=Math.ceil(remaining/perItem);
    }else wanted=Number(mode);
    return Number.isFinite(wanted)&&wanted>=1?Math.max(1,Math.min(stock,Math.floor(wanted))):0;
  }
  function xpQuantityButtons(quantity,selection,update){
    const row=document.createElement("div");row.className="xp-quantity-shortcuts";
    row.setAttribute("role","group");row.setAttribute("aria-label","EXP quantity shortcuts");
    const shortcuts=[["1","1"],["5","5"],["10","10"],["Next level","next"],["Max useful","max"]];
    const buttons=shortcuts.map(([label,mode])=>{
      const button=document.createElement("button");button.type="button";button.className="secondary";button.textContent=label;
      button.onclick=()=>{const {monster,perItem,stock}=selection();const count=usefulXPQuantity(monster,perItem,stock,mode);
        if(count){quantity.value=String(count);update();}};
      row.append(button);return button;
    });
    row.refresh=()=>{const {monster,perItem,stock}=selection();for(const button of buttons)button.disabled=!usefulXPQuantity(monster,perItem,stock,"1");};
    return row;
  }
  function xpProgressSummary(monster){
    return monster.level>=100?"Level 100 · Max level":monster.xp+" / "+getXPRequired(monster)+" EXP toward Level "+(monster.level+1);
  }
  function renderXPCapsulePicker(id=null, preferredBarcode=null) {
    const eligible=()=>id?availableXPCapsules().filter(r=>r.extractedEssence===id&&r.capsuleXP===itemCatalog[id].xp):legacyCapsules();
    const chooser = document.getElementById("trainingTarget");
    chooser.classList.remove("smart-essence-chooser");
    const recipients = xpCapsuleRecipients();
    const quantities = new Map();
    for (const {capsuleXP} of eligible()) {
      quantities.set(capsuleXP, (quantities.get(capsuleXP) ?? 0) + 1);
    }
    if (!quantities.size || !recipients.length) return;

    const heading = document.createElement("h3");
    heading.textContent = "Use an Essence Crystal";
    const amountLabel = document.createElement("label");
    amountLabel.textContent = "Essence Crystal ";
    const amount = document.createElement("select");
    for (const [xp, count] of [...quantities].sort(([left], [right]) => left - right)) {
      const option = document.createElement("option");
      option.value = String(xp);
      option.textContent = xp + " XP (" + count + " owned)";
      amount.append(option);
    }
    amount.value = amount.children[0].value;
    amountLabel.append(amount);

    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = "Quantity ";
    const quantity = document.createElement("input");
    quantity.type = "number";
    quantity.min = "1";
    quantity.step = "1";
    quantity.value = "1";
    quantity.style.width = "5rem";
    quantityLabel.append(quantity);

    const recipientLabel = document.createElement("label");
    recipientLabel.textContent = "Give XP to ";
    const recipient = document.createElement("select");
    for (const monster of recipients) {
      const option = document.createElement("option");
      option.value = monster.barcode;
      option.textContent = (monster.nickname || monster.name) + " • Level " + monster.level + " • " + monster.barcode;
      recipient.append(option);
    }
    recipient.value = recipients.find(monster => monster.barcode === preferredBarcode)?.barcode ??
      recipients.find(monster => monster.barcode === inventoryView.lastRecipient)?.barcode ??
      recipients.find(monster => monster.barcode === expansion.profile?.favourite)?.barcode ?? recipients[0].barcode;
    recipientLabel.append(recipient);

    const preview = document.createElement("p");
    preview.setAttribute("role", "status");
    const apply = document.createElement("button");
    apply.type = "button";
    apply.textContent = "Use selected crystals";
    const shortcuts=xpQuantityButtons(quantity,()=>({monster:xpCapsuleRecipients().find(m=>m.barcode===recipient.value),perItem:Number(amount.value),stock:eligible().filter(r=>r.capsuleXP===Number(amount.value)).length}),renderPreview);

    function plan() {
      if (!collectionWritable || chooser.hidden) return null;
      const xp = Number(amount.value);
      const available = eligible().filter(record => record.capsuleXP === xp);
      const count = Number(quantity.value);
      const target = xpCapsuleRecipients().find(monster => monster.barcode === recipient.value);
      if (!target || !Number.isSafeInteger(count) || count < 1 || count > available.length) return null;
      const after = {...target};
      let earned = 0;
      const changes = [];
      for (const capsule of available.slice(0, count)) {
        if(after.level>=100)break;
        const gained = applyMonsterXP(after, capsule.capsuleXP);
        earned += gained;
        changes.push({capsule, left: capsule.capsuleXP - gained});
      }
      return {target, after, earned, changes,count};
    }

    function renderPreview() {
      const available = eligible().filter(record => record.capsuleXP === Number(amount.value)).length;
      quantity.max = String(available);
      shortcuts.refresh();
      const choice = plan();
      apply.disabled = !choice || choice.earned <= 0;
      if (!choice) {
        preview.textContent = "Choose a valid quantity (1–" + available + ") and an eligible Scanborn.";
        return;
      }
      const name = choice.target.nickname || choice.target.name;
      const remaining = choice.changes.reduce((sum, entry) => sum + entry.left, 0);
      preview.textContent = "+" + choice.earned + " XP for " + name +
        " • Level " + choice.target.level + " → " + choice.after.level +
        " • "+xpProgressSummary(choice.after)+
        (remaining ? " • " + remaining + " unused XP retained in crystals" : "")+
        (choice.count>choice.changes.length?" • "+(choice.count-choice.changes.length)+" untouched crystal(s) kept":"");
    }

    amount.onchange = recipient.onchange = quantity.oninput = renderPreview;
    apply.onclick = () => {
      const choice = plan();
      if (!choice || choice.earned <= 0) { renderPreview(); return; }
      const updated = collection.map(monster => monster === choice.target ? choice.after : monster);
      const balances = new Map(choice.changes.map(({capsule, left}) => [capsule, left]));
      const capsules = donatedMonsters.map(record => balances.has(record)
        ? {...record, capsuleXP: balances.get(record)} : record);
      // One durable write covers both monster XP and crystal balances.
      if (!saveCollection(updated, capsules)) {
        preview.textContent = "Could not save the XP. Your crystals have not been consumed.";
        return;
      }
      const before = {...choice.target};
      Object.assign(choice.target, choice.after);
      donatedMonsters = capsules;
      rememberXPRecipient(choice.target);
      chooser.hidden = true;
      finishMonsterXP(before, choice.target,{crystal:choice.earned});
      renderInventory();
      inventoryStatus.textContent = (choice.target.nickname || choice.target.name) +
        " received " + choice.earned + " XP from " + choice.changes.length + " crystals.";
    };

    const close = document.createElement("button");
    close.type = "button";
    close.className = "secondary";
    close.textContent = "Close Essence Crystal picker";
    close.onclick = () => { chooser.hidden = true; };
    chooser.replaceChildren(heading, amountLabel, quantityLabel, recipientLabel, shortcuts, preview, apply, close);
    chooser.hidden = false;
    renderPreview();
    heading.scrollIntoView({block:"nearest"});
  }

  function renderTrainingTargets(id="training", preferredBarcode=null) {
    const chooser=document.getElementById("trainingTarget");
    chooser.classList.remove("smart-essence-chooser");
    chooser.replaceChildren();
    chooser.hidden=false;
    const item=itemCatalog[id];
    const monsters=activeMonsters().filter(m=>m.level<100&&!monsterBusy(m)&&(!preferredBarcode||m.barcode===preferredBarcode));
    const heading=document.createElement("h3");
    heading.textContent="Use "+item.name+" on a Scanborn";
    const targetLabel=document.createElement("label");
    targetLabel.textContent="Recipient";
    const targetSelect=document.createElement("select");
    for(const monster of monsters){
      const option=document.createElement("option");option.value=monster.barcode;
      option.textContent=(monster.nickname||monster.name)+" • Level "+monster.level;
      targetSelect.append(option);
    }
    targetSelect.value=monsters.find(m=>m.barcode===inventoryView.lastRecipient)?.barcode||monsters[0]?.barcode||"";
    targetLabel.append(targetSelect);
    const quantityLabel=document.createElement("label");
    quantityLabel.textContent="How many items?";
    const quantity=document.createElement("input");
    quantity.type="number";quantity.min="1";quantity.step="1";quantity.value="1";
    quantity.max=String(Math.max(1,inventory[id]||0));
    quantity.style.width="100%";
    quantityLabel.append(quantity);
    const preview=document.createElement("p");preview.setAttribute("role","status");
    const apply=document.createElement("button");apply.type="button";apply.textContent="Use selected items";
    const cancel=document.createElement("button");cancel.type="button";cancel.className="secondary";cancel.textContent="Close item picker";
    cancel.onclick=()=>{chooser.hidden=true;};
    const shortcuts=xpQuantityButtons(quantity,()=>{
      const monster=monsters.find(m=>m.barcode===targetSelect.value&&!m.reserved&&collection.includes(m)&&!monsterBusy(m));
      const perItem=monster?Math.ceil((item.xp||trainingCrystalXP(monster))*(1+gearFor(monster,"relic")+geneBonus(monster,"Adaptive"))):0;
      return {monster,perItem,stock:inventory[id]||0};
    },update);
    function plan(){
      const monster=monsters.find(m=>m.barcode===targetSelect.value);
      const count=Number(quantity.value);
      if(chooser.hidden||!monster||monster.reserved||monster.level>=100||!collection.includes(monster)||monsterBusy(monster)||!Number.isSafeInteger(count)||count<1||count>inventory[id]||!inventoryWritable||!collectionWritable)return null;
      const after={...monster};
      const perItem=item.xp||trainingCrystalXP(monster);
      const boosted=Math.ceil(perItem*(1+gearFor(monster,"relic")+geneBonus(monster,"Adaptive")));
      let applied=0,used=0;
      for(let i=0;i<count&&after.level<100;i++){
        const gained=applyMonsterXP(after,boosted);
        if(!gained)break;
        applied+=gained;used++;
      }
      return {monster,after,used,applied,count};
    }
    function update(){
      quantity.max=String(Math.max(1,inventory[id]||0));
      shortcuts.refresh();
      const chosen=plan();
      apply.disabled=!chosen||chosen.used===0;
      if(!chosen){preview.textContent="Choose an eligible Scanborn and a quantity between 1 and "+inventory[id]+".";return;}
      preview.textContent=(chosen.monster.nickname||chosen.monster.name)+": Level "+chosen.monster.level+" → "+chosen.after.level+
        " • +"+chosen.applied+" EXP • "+xpProgressSummary(chosen.after)+" • "+chosen.used+" item"+(chosen.used===1?"":"s")+" consumed"+
        (chosen.count>chosen.used?" • "+(chosen.count-chosen.used)+" unused item(s) kept":"");
    }
    targetSelect.onchange=quantity.oninput=update;
    apply.onclick=()=>{
      const chosen=plan();
      if(!chosen||!chosen.used){update();return;}
      apply.disabled=true;
      const nextInventory={...inventory,[id]:inventory[id]-chosen.used};
      // Persist the item balance first, then the updated monster. On a
      // collection save failure, restore inventory and leave the creature unchanged.
      try{gameStorage.setItem(inventoryKey,JSON.stringify(nextInventory));}
      catch(error){inventoryWritable=false;preview.textContent="Could not save items. Nothing was consumed.";return;}
      const updated=collection.map(m=>m===chosen.monster?chosen.after:m);
      if(!saveCollection(updated)){
        try{gameStorage.setItem(inventoryKey,JSON.stringify(inventory));}
        catch(error){inventoryWritable=false;preview.textContent="EXP save failed and item rollback failed. Restore your recovery checkpoint before retrying.";return;}
        preview.textContent="EXP could not be saved. Your items were returned.";apply.disabled=false;return;
      }
      const before={...chosen.monster};
      Object.assign(chosen.monster,chosen.after);
      inventory[id]=nextInventory[id];
      rememberXPRecipient(chosen.monster);
      chooser.hidden=true;
      finishMonsterXP(before,chosen.monster,{crystal:chosen.applied});
      renderInventory();
      inventoryStatus.textContent=(chosen.monster.nickname||chosen.monster.name)+" gained "+chosen.applied+" EXP using "+chosen.used+" "+item.name+".";
    };
    chooser.append(heading,targetLabel,quantityLabel,shortcuts,preview,apply,cancel);
    update();
    heading.scrollIntoView({block:"nearest"});
  }

  // Device/account-local journal. It is deliberately outside the cloud save
  // allowlist; never record a barcode, request ID, email or tracking event.
  const discoveryHistoryKey="scanbornRecentDiscoveriesV1";
  function recentDiscoveries(){
    try{
      const entries=JSON.parse(gameStorage.getItem(discoveryHistoryKey)||"[]");
      return Array.isArray(entries)?entries.filter(e=>e&&["monster","item","encounter"].includes(e.kind)&&
        typeof e.title==="string"&&e.title.length<=100&&typeof e.detail==="string"&&e.detail.length<=300&&
        Number.isFinite(e.at)&&e.at>0&&e.at<=Date.now()+60000).slice(0,30):[];
    }catch{return [];}
  }
  function recordDiscovery(kind,title,detail){
    try{
      const entry={kind,title:String(title).slice(0,100),detail:String(detail).slice(0,300),at:Date.now()};
      gameStorage.setItem(discoveryHistoryKey,JSON.stringify([entry,...recentDiscoveries()].slice(0,30)));
      renderDiscoveryHistory();
    }catch{/* The discovery is already saved; optional journal failure cannot reverse it. */}
  }
  function renderDiscoveryHistory(){
    const list=document.getElementById("discoveryHistoryList"),filter=document.getElementById("discoveryHistoryFilter");
    if(!list||!filter)return;
    const entries=recentDiscoveries(),visible=entries.filter(e=>filter.value==="all"||e.kind===filter.value);
    const summary=document.getElementById("discoveryHistoryCount");
    if(summary)summary.textContent=entries.length?entries.length+" recent":"No discoveries yet";
    list.replaceChildren();
    if(!visible.length){const empty=document.createElement("p");empty.textContent=entries.length?"No matching discoveries.":"New successful scans will appear here.";list.append(empty);return;}
    for(const entry of visible){
      const row=document.createElement("div");row.className="discovery-history-row";
      const title=document.createElement("strong");title.textContent=entry.title;
      const detail=document.createElement("span");detail.textContent=entry.detail;
      const time=document.createElement("time");time.dateTime=new Date(entry.at).toISOString();time.textContent=new Date(entry.at).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
      row.append(title,time,detail);list.append(row);
    }
  }
  document.getElementById("discoveryHistoryFilter")?.addEventListener("change",renderDiscoveryHistory);
  function scannerFeedback(kind,title,details,next,actions=[]){
    const card=document.getElementById("scannerRewardFeedback");
    if(!card)return;
    card.hidden=false;
    card.dataset.kind=kind;
    document.getElementById("scannerRewardTitle").textContent=title;
    document.getElementById("scannerRewardDetails").textContent=details;
    document.getElementById("scannerRewardNext").textContent=next;
    const controls=document.getElementById("scannerRewardActions");
    if(controls){
      controls.replaceChildren();
      for(const action of actions){
        if(!action)continue;
        const button=document.createElement("button");button.type="button";
        button.textContent=action.label;
        button.className="secondary";
        button.disabled=scannerBusy;
        button.onclick=action.go;
        controls.append(button);
      }
      controls.hidden=!controls.children.length;
    }
    globalThis.window?.ScanbornInterfaceFX?.scanner(kind);
  }
  function scanInventoryAction(category="supplies"){
    return {label:"Open Inventory",go:()=>{
      inventoryView.category=inventoryCategory=category;
      saveInventoryView();window.showSection("inventorySection");
    }};
  }
  function scanBornDexAction(){
    return {label:"Open BornDex",go:()=>window.showSection("collectionSection")};
  }
  // A retry is only for a physically decoded, same-day scan. Persisted
  // receipts resume that exact scan, never a manual code or a new reward roll.
  function scanLootRetryAction(barcode,accepted){
    const day=accepted?pendingLootScans.get(barcode)?.day:new Date().toISOString().slice(0,10);
    if(!day)return null;
    const register=registerAccountScan,sandbox=developerScannerSandbox();
    return {label:"Retry this reward",go:async()=>{
      if(scannerRevealActive||scannerBusy||scanner||document.hidden||currentSection!=="scannerSection")return;
      if(day!==new Date().toISOString().slice(0,10)||register!==registerAccountScan||sandbox!==developerScannerSandbox()||
        (accepted&&pendingLootScans.get(barcode)?.day!==day)){
        scannerFeedback("info","Retry expired","This retry is no longer available.","Scan the physical barcode again to check eligibility.");
        return;
      }
      showScannerResult(false);
      statusText.textContent="Retrying barcode reward…";
      scannerBusy=true;scannerControls();
      try{await completeDecodedScan(barcode);}
      finally{scannerBusy=false;scannerControls();}
    }};
  }
  function clearScannerFeedback(){
    const card=document.getElementById("scannerRewardFeedback");
    if(card)card.hidden=true;
    const actions=document.getElementById("scannerRewardActions");
    if(actions){actions.replaceChildren();actions.hidden=true;}
    const reset=document.getElementById("scannerResetCountdown");if(reset)reset.hidden=true;
  }
  function inventoryRewardDescription(items){
    return Object.entries(items).map(([id,count])=>count+" × "+itemCatalog[id].name).join(" + ");
  }
  function showInventoryRewardBlocked(barcode,plan,accepted=false){
    showScannerResult(true);
    barcodeNumber.textContent=barcode;
    monsterPanel.replaceChildren();
    monsterPanel.style.display="none";
    clearScannerFeedback();
    if(plan.reason==="full"){
      const capped=(plan.capped||[]).map(id=>itemCatalog[id].name).join(", ");
      statusText.textContent="Inventory limit reached — "+capped+".";
      scannerFeedback("warning","Inventory full",
        "Make room for the full reward (maximum 9,999 of each item). "+
        (accepted?"This scan was already accepted.":"No energy used for this scan."),
        "Make space in Inventory, then resume this reward before the daily reset.",
        [scanInventoryAction(),scanLootRetryAction(barcode,accepted)]);
    }else{
      statusText.textContent="Could not save this reward — check Save & Recovery.";
      scannerFeedback("warning","Reward not saved",plan.reason==="recovery"?
        "Inventory rollback failed. Do not retry until progress storage is repaired.":
        accepted?"Your scan was accepted, but the reward could not be saved.":"Progress storage is not available. No energy used for this scan.",
        plan.reason==="recovery"?"Open Save & Recovery before retrying.":accepted?"Check storage, then retry this reward in this tab today.":"Check storage before scanning again.",
        [{label:"Save & Recovery",go:()=>window.showSection("settingsSection")},
         accepted&&plan.reason==="storage"?scanLootRetryAction(barcode,true):null]);
    }
    return false;
  }
  function showLootDiscovery(barcode,reward,physicalBarcode=barcode){
    monsterPanel.replaceChildren();
    const heading=document.createElement("h2");
    heading.textContent=reward.rareEvent?"✦ "+reward.rareEvent.toUpperCase()+" FOUND":reward.kind==="mystery"?"🎁 MYSTERY CACHE FOUND":
      reward.kind==="material"?"🔮 RARE MATERIAL FOUND":"🎒 ITEM DISCOVERED";
    const receipt={};
    if(!saveInventoryReward(barcode,reward.items,receipt))return showInventoryRewardBlocked(physicalBarcode,receipt,true);
    const description=document.createElement("p"),claim=document.createElement("button");
    const awarded=inventoryRewardDescription(receipt.granted);
    const stocked=receipt.capped.map(id=>itemCatalog[id].name).join(", ");
    description.textContent=(awarded?"Added: "+awarded:"")+(stocked?(awarded?" · ":"")+"Already at test inventory cap: "+stocked:"");
    claim.textContent=stocked?"TEST DISCOVERY RECORDED":"REWARD COLLECTED!";claim.disabled=true;
    statusText.textContent=stocked?"Developer test discovery recorded — capped supplies remain at 9,999.":"Loot stored in your Inventory!";
    scannerFeedback("success",stocked?"Test discovery recorded":"Items added to Inventory",description.textContent,
      stocked?"Your real account inventory is unchanged.":"Open Inventory to use your items.",[scanInventoryAction()]);
    recordDiscovery("item",heading.textContent,description.textContent);
    monsterPanel.append(heading,description,claim);
    const rarity=reward.rareEvent||reward.kind==="material"?"rare":"common";
    openScannerReveal(rarity);
    // If a sandbox item is capped, show the discovered item visually while
    // keeping the actual receipt/description honest (no item was granted).
    const shownItems={...receipt.granted};
    for(const id of receipt.capped)shownItems[id]=reward.items[id];
    globalThis.window?.ScanbornDiscoveryFX?.loot(monsterPanel,shownItems,rarity);
    return true;
  }

  function showClaimedBarcode(barcode) {
    monsterPanel.replaceChildren();
    const heading = document.createElement("h2");
    heading.textContent = "BARCODE ALREADY CLAIMED";
    const message = document.createElement("p");
    message.textContent = "You already collected this barcode's one-time reward. No energy was used.";
    monsterPanel.append(heading, message);
    statusText.textContent = "Reward already claimed — no energy used.";
    scannerFeedback("info","Reward already claimed","This barcode has already awarded its one-time reward. No energy was used.","Try a different barcode.");
  }

  // Artwork reset (December 2026): presentation only. All existing monster
  // names, types, levels, battle stats, saves and progression remain untouched.
  // No legacy image URL or motion renderer is loaded by this component.
  function reusableArtwork(root) {
    const pool=new Map();
    for(const art of root.querySelectorAll("[data-roster-artwork]")){
      const key=art.dataset.rosterArtwork;
      if(!key)continue;
      if(!pool.has(key))pool.set(key,[]);
      pool.get(key).push(art);
    }
    return pool;
  }

  function createArtwork(monster, large = false, battle = false, pool = null) {
    const full=large||battle;
    const key=monster.name+"|"+getBattleType(monster)+"|"+(full?"full":"thumb")+(monster.radiant===true?"|radiant":"");
    const cached=!battle&&pool?.get(key)?.shift();
    if(cached)return cached;
    const art = document.createElement("div");
    art.className = "creature-artwork scanborn-art-placeholder type-" + getBattleType(monster);
    art.dataset.artworkReset = "true";
    art.style.display = "flex";
    art.style.alignItems = "center";
    art.style.justifyContent = "center";
    art.style.width = "100%";
    if (Object.prototype.hasOwnProperty.call(speciesProfiles, monster.name)) {
      const image = document.createElement("img");
      image.alt = (monster.radiant===true?"Radiant ":"")+monster.name;
      if(monster.radiant===true)image.dataset.radiant=art.dataset.radiant="true";
      image.loading = full ? "eager" : "lazy";
      image.decoding = "async";
      if(battle)image.fetchPriority="high";
      const portrait=window.ScanbornArtwork?.portrait(monster.name,full,battle,monster.radiant===true);
      if(portrait){image.width=portrait.width;image.height=portrait.height;}
      if(!battle)art.dataset.rosterArtwork=key;
      Object.assign(image.style, {
        display: "block", width: "100%", maxWidth: large ? "260px" : "140px",
        height: "auto", objectFit: "contain", animation: "none"
      });
      let thumbnailPending=Boolean(portrait&&!full);
      image.onerror = () => {
        // A missing thumbnail never hides the original artwork.
        if(thumbnailPending){
          thumbnailPending=false;
          image.width=portrait.originalWidth;image.height=portrait.originalHeight;
          image.src=portrait.original;
          return;
        }
        delete art.dataset.rosterArtwork;
        const label = document.createElement("div");
        label.className = "scanborn-placeholder-tile";
        label.textContent = monster.name;
        image.replaceWith(label);
      };
      image.src = portrait?.src ?? ("artwork/roster-v2/" + monster.name + ".webp" + ((monster.name === "Terravex" || monster.name === "Zephyris") ? "?v=upright1" : monster.name === "Solmystra" ? "?v=weaver1" : monster.name === "Tempestalon" ? "?v=swoop3" : ""));
      art.append(image);
      return art;
    }
    const tile = document.createElement("div");
    tile.className = "scanborn-placeholder-tile";
    const glyph = document.createElement("span");
    glyph.className = "scanborn-placeholder-symbol";
    glyph.textContent = "?";
    glyph.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.className = "scanborn-placeholder-name";
    name.textContent = monster.name || "Unknown Scanborn";
    tile.setAttribute("role", "img");
    tile.setAttribute("aria-label", (monster.name || "Scanborn") + " artwork awaiting redesign");
    tile.append(glyph, name);
    art.append(tile);
    return art;
  }

  function createBattleArtwork(monster, side, large = true) {
    const art = createArtwork(monster, large, true);
    art.classList.add("battle-artwork");
    art.dataset.battleSide = side;
    art.dataset.pose = "left";
    return art;
  }

  function createProgressBar(monster) {
    const required = getXPRequired(monster);
    const percentage = monster.level >= 100
      ? 100
      : Math.min(100, (monster.xp / required) * 100);

    const wrapper = document.createElement("div");
    wrapper.style.background = "#334155";
    wrapper.style.height = "9px";
    wrapper.style.borderRadius = "10px";
    wrapper.style.overflow = "hidden";
    wrapper.style.margin = "10px 0";

    const bar = document.createElement("div");
    bar.style.width = percentage + "%";
    bar.style.height = "100%";
    bar.style.background = "#22d3ee";
    bar.style.transition = "width 0.3s";

    wrapper.appendChild(bar);
    return wrapper;
  }

  function bondPoints(monster){return masteryWins(monster)*5+Math.max(0,monster.level-1)*2;}
  function bondRank(monster){const points=bondPoints(monster);return [[0,"Stranger"],[20,"Familiar"],[75,"Companion"],[200,"Trusted Partner"],[500,"Inseparable"]].filter(r=>points>=r[0]).at(-1)[1];}
  let trainingMonsterCode=null;
  function statPracticeRequired(points){return points<3?10:points<6?15:points<9?25:50;}
  function completeStatPractice(monster,key){
    if(!statCrystalKeys.includes(key)||!collection.includes(monster)||monster.reserved||monsterBusy(monster)||!collectionWritable)return false;
    const current=trainingAllocation(monster);
    if(current[key]>=10||Object.values(current).reduce((a,b)=>a+b,0)>=Math.min(30,Math.floor(monster.level/3)))return false;
    const previous=monster.statPractice;
    const required=statPracticeRequired(current[key]);
    const raw=previous?.[key],progress=Number.isInteger(raw)?Math.max(0,Math.min(required-1,raw)):0;
    monster.statPractice={...previous,[key]:(progress+1)%required};
    const ok=progress===required-1?applyStatUpgrade(monster,key):saveCollection();
    if(!ok){if(previous===undefined)delete monster.statPractice;else monster.statPractice=previous;}
    return ok;
  }
  function applyStatUpgrade(monster,key,item=null){
    if(!statCrystalKeys.includes(key)||!collection.includes(monster)||monster.reserved||monsterBusy(monster)||!collectionWritable)return false;
    const current=trainingAllocation(monster);
    if(current[key]>=10||Object.values(current).reduce((a,b)=>a+b,0)>=Math.min(30,Math.floor(monster.level/3)))return false;
    if(item&&(item!=="stat_"+key||!useInventoryItem(item)))return false;
    const previous=monster.statTraining;
    monster.statTraining={...current,[key]:current[key]+1};
    if(saveCollection()){
      if(globalThis.window?.ScanbornProgressionFX)progressionMonster({...monster,statTraining:previous},monster,{stat:key,from:current[key],to:current[key]+1});
      return true;
    }
    if(previous===undefined)delete monster.statTraining;else monster.statTraining=previous;
    if(item){try{gameStorage.setItem(inventoryKey,JSON.stringify({...inventory,[item]:inventory[item]+1}));inventory[item]++;}catch(e){inventoryWritable=false;alert("Crystal refund failed. Keep your backup.");}}
    return false;
  }
  function startStatChallenge(monster,key){
    const panel=document.getElementById("trainingCentreContent");
    if(!panel||!statCrystalKeys.includes(key)||!collection.includes(monster)||monster.reserved||monsterBusy(monster)||!collectionWritable)return;
    const allocation=trainingAllocation(monster),points=allocation[key];
    if(points>=10||Object.values(allocation).reduce((a,b)=>a+b,0)>=Math.min(30,Math.floor(monster.level/3)))return;
    panel.replaceChildren();
    const heading=document.createElement("h3");heading.textContent="TRAINING CHALLENGE";
    const prompt=document.createElement("p"),controls=document.createElement("div"),cancel=document.createElement("button");
    cancel.textContent="CANCEL";cancel.onclick=()=>{finished=true;renderTrainingCentre();};
    panel.append(heading,prompt,controls,cancel);
    let finished=false,round=0;
    const rounds=points<3?3:points<6?4:points<9?5:7;
    const symbols=["▲","●","■","◆","★","✚"];
    function finish(success){
      if(finished)return;finished=true;
      const saved=success&&completeStatPractice(monster,key);
      renderCollection();renderTrainingCentre();
      const notice=document.createElement("p");notice.textContent=saved?"Challenge completed! Training progress saved.":success?"Progress could not be saved.":"Challenge failed. Try again.";
      panel.prepend(notice);
    }
    function next(){
      if(finished)return;
      controls.replaceChildren();
      const limit=points<3?2500:points<6?2000:points<9?1500:1000;
      const prefix="Round "+(round+1)+"/"+rounds+" • ";
      let answered=false;
      function answer(ok){if(finished||answered)return;answered=true;if(!ok){finish(false);return;}round++;if(round>=rounds)finish(true);else next();}
      function choice(label,fn){const b=document.createElement("button");b.textContent=label;b.onclick=()=>{if(!finished&&!answered)fn();};controls.append(b);return b;}
      if(["hp","attack","defence"].includes(key)){
        const meter=document.createElement("progress");meter.max=100;meter.value=0;controls.append(meter);
        const target=key==="hp"?45+Math.floor(Math.random()*11):key==="attack"?85:25+Math.floor(Math.random()*51);
        const tolerance=points<3?12:points<6?9:points<9?6:4;
        const start=Date.now(),period=key==="defence"?1800:2400;
        const value=()=>{const phase=((Date.now()-start)%period)/period;return Math.round(100*(1-Math.abs(2*phase-1)));};
        prompt.textContent=prefix+(key==="hp"?"Stabilise stamina":key==="attack"?"Strike at peak power":"Block incoming strike")+" at "+target+" ± "+tolerance;
        choice(key==="hp"?"STABILISE":key==="attack"?"STRIKE":"BLOCK",()=>answer(Math.abs(value()-target)<=tolerance&&Date.now()-start<=period*2));
        function tick(){if(finished||answered)return;meter.value=value();if(Date.now()-start>period*2){answer(false);return;}window.requestAnimationFrame?.(tick);}
        tick();return;
      }
      if(key==="specialAttack"){
        const enemy=standardTypes[Math.floor(Math.random()*standardTypes.length)],start=Date.now();
        const correct=weakTo[enemy][Math.floor(Math.random()*2)];
        const choices=standardTypes.filter(t=>!weakTo[enemy].includes(t));
        for(let i=0;i<3;i++){const j=i+Math.floor(Math.random()*(choices.length-i));[choices[i],choices[j]]=[choices[j],choices[i]];}
        const answers=choices.slice(0,3);
        answers.splice(Math.floor(Math.random()*4),0,correct);
        prompt.textContent=prefix+"Which type beats "+battleTypeNames[enemy]+"?";
        for(const type of answers)choice(battleTypeNames[type],()=>answer(type===correct&&Date.now()-start<=limit+1000));
        return;
      }
      if(key==="specialDefence"){
        const length=points<3?3:points<6?4:points<9?5:6;
        const sequence=Array.from({length},()=>Math.floor(Math.random()*symbols.length));
        prompt.textContent=prefix+"Memorise "+sequence.map(i=>symbols[i]).join(" ");
        choice("READY",()=>{controls.replaceChildren();prompt.textContent=prefix+"Repeat the sequence";let index=0;const start=Date.now();for(let i=0;i<symbols.length;i++)choice(symbols[i],()=>{if(sequence[index]!==i||Date.now()-start>limit*length){answer(false);return;}index++;if(index===length)answer(true);});});
        return;
      }
      prompt.textContent=prefix+"Wait for the target";
      const b=choice("WAIT…",()=>answer(false));
      const delay=500+Math.floor(Math.random()*1500);
      setTimeout(()=>{if(finished||answered)return;const start=Date.now();b.textContent="TAP NOW!";prompt.textContent=prefix+"React!";b.onclick=()=>answer(Date.now()-start<=(points<3?900:points<6?700:points<9?500:350));},delay);
    }
    next();
  }
  function renderTrainingCentre(){
    const panel=document.getElementById("trainingCentreContent");if(!panel)return;
    panel.replaceChildren();
    const available = activeMonsters();
    const monster=available.find(m=>m.barcode===trainingMonsterCode);
    if(!monster){
      const hint=document.createElement("p");hint.textContent=available.length?"Choose a Scanborn to train.":"Add a Scanborn to your active collection first.";panel.append(hint);
      if(!available.length)return;
      const searchLabel=document.createElement("label");searchLabel.textContent="Find a Scanborn to train";
      const search=document.createElement("input");search.type="search";search.placeholder="Name, nickname or barcode";search.maxLength=80;searchLabel.append(search);panel.append(searchLabel);
      const count=document.createElement("p");count.setAttribute("role","status");panel.append(count);
      const roster=document.createElement("div");roster.className="training-roster";
      const entries=available.map(m=>{
        const b=document.createElement("button");b.type="button";
        const left=Math.max(0,Math.min(30,Math.floor(m.level/3))-Object.values(trainingAllocation(m)).reduce((sum,x)=>sum+x,0));
        b.textContent=(m.nickname?m.nickname+" ("+m.name+")":m.name)+" • LV "+m.level+" • "+m.rarity+" • "+left+" training points available • ID "+m.barcode.slice(-6);
        b.addEventListener("click",()=>{trainingMonsterCode=m.barcode;renderTrainingCentre();});
        return {button:b,text:[m.name,m.nickname,m.barcode,m.rarity].filter(Boolean).join(" ").toLowerCase()};
      });
      roster.append(...entries.map(e=>e.button));panel.append(roster);
      function filterRoster(){
        const query=search.value.trim().toLowerCase();let shown=0;
        for(const entry of entries){entry.button.hidden=!entry.text.includes(query);if(!entry.button.hidden)shown++;}
        count.textContent=shown?shown+" of "+entries.length+" Scanborn shown":"No matching Scanborn. Clear the search to see your roster.";
      }
      search.addEventListener("input",filterRoster);filterRoster();return;
    }
    const title=document.createElement("h3");title.textContent=(monster.nickname||monster.name)+" • LV "+monster.level;
    const back=document.createElement("button");back.textContent="CHANGE SCANBORN";back.addEventListener("click",()=>{trainingMonsterCode=null;renderTrainingCentre();});
    const hero=document.createElement("div");hero.className="training-selected-hero";hero.append(title,createArtwork(monster,true),back);panel.append(hero);
    const progressBox=document.createElement("div");progressBox.className="training-progress-summary";
    const xpLine=document.createElement("p");xpLine.textContent=xpProgressSummary(monster);progressBox.append(xpLine,createProgressBar(monster));
    const nextMastery=masteryRanks.find(rank=>rank.wins>masteryWins(monster));
    const mastery=document.createElement("p");mastery.textContent="Mastery: "+masteryRank(monster).name+(nextMastery?" · "+(nextMastery.wins-masteryWins(monster))+" victories to "+nextMastery.name:" · Maximum rank");
    const ability=document.createElement("p");ability.textContent=monster.level>=50?"Special ability unlocked":"Special ability unlocks at Level 50 · "+(50-monster.level)+" levels remaining";
    progressBox.append(mastery,ability);panel.append(progressBox);
    globalThis.window?.ScanbornInterfaceFX?.masteryCard(progressBox,monster);
    const busy=monsterBusy(monster);
    if(monster.level<100&&!busy){
      const plan=planNextLevelEssence(monster,availableEssenceChoices(monster));
      if(plan){
        const planButton=document.createElement("button");planButton.type="button";
        planButton.textContent="Plan next level · "+plan.count+" EXP item"+(plan.count===1?"":"s");
        planButton.disabled=!inventoryWritable||!collectionWritable;
        planButton.onclick=()=>openSmartEssencePlan(monster);
        panel.append(planButton);
      }
      const recommended=recommendEssence(monster,availableEssenceChoices(monster));
      if(recommended){
        const preview=document.createElement("button");preview.type="button";
        preview.textContent="Preview EXP — "+recommended.label;
        preview.disabled=!collectionWritable||!inventoryWritable;
        preview.onclick=()=>openMonsterXPFromProfile(monster,recommended.id,recommended.source);
        panel.append(preview);
      }
    }
    const trainingPanel=document.createElement("div");trainingPanel.className="training-stat-panel";
    const allocation=trainingAllocation(monster);
    const spent=Object.values(allocation).reduce((a,b)=>a+b,0);
    const budget=Math.min(30,Math.floor(monster.level/3));
    const trainingTitle=document.createElement("p");
    trainingTitle.textContent="SPECIALISED TRAINING • "+spent+" / "+budget+" points used";
    const allowance=document.createElement("progress");allowance.className="training-allowance";allowance.max=Math.max(1,budget);allowance.value=spent;allowance.setAttribute("aria-label","Training points used");
    trainingPanel.append(trainingTitle,allowance);
    const trainingHelp=document.createElement("p");trainingHelp.className="unlock-requirement";
    trainingHelp.textContent=busy?"Finish the battle or expedition before training this Scanborn.":!collectionWritable?"Collection storage unavailable.":spent>=30?"All 30 lifetime training points used.":spent>=budget?"Next training point unlocks at Level "+((spent+1)*3)+".":"You have "+(budget-spent)+" training point"+(budget-spent===1?"":"s")+" available. Each stat is capped at 10%.";
    trainingPanel.append(trainingHelp);
    if(spent===30){const medal=document.createElement("strong");medal.textContent="🏅 MASTER TRAINED";trainingPanel.append(medal);}
    const currentStats=monsterStats(monster);
    for(const [key,label] of Object.entries({hp:"Endurance",attack:"Strength",defence:"Resistance",specialAttack:"Elemental mastery",specialDefence:"Mental resilience",speed:"Agility"})){
      const button=document.createElement("button");
      const required=statPracticeRequired(allocation[key]);
      const progress=Number.isInteger(monster.statPractice?.[key])?Math.max(0,Math.min(required-1,monster.statPractice[key])):0;
      button.textContent=label+" +"+allocation[key]+"% / 10% • Potential +"+individualPotential(monster,key)+"% • SESSION "+progress+"/"+required;
      button.disabled=busy||spent>=budget||allocation[key]>=10||!collectionWritable;
      button.addEventListener("click",()=>startStatChallenge(monster,key));
      const id="stat_"+key;
      const crystal=document.createElement("button");
      crystal.textContent="USE "+itemCatalog[id].name+" • OWNED "+inventory[id];
      crystal.disabled=button.disabled||!inventoryWritable||inventory[id]<=0;
      if(allocation[key]>=10){button.textContent+=" · STAT MAX";crystal.textContent+=" · STAT MAX";}
      else if(!inventory[id])crystal.textContent+=" · Scan for crystals";
      const row=document.createElement("div");row.className="stat-training-card";
      const statPreview=document.createElement("p");statPreview.className="stat-training-preview";
      const statNames={hp:"HP",attack:"Attack",defence:"Defence",specialAttack:"Special Attack",specialDefence:"Special Defence",speed:"Speed"};
      const name=statNames[key];
      if(allocation[key]<10&&spent<budget){
        const upgraded={...monster,statTraining:{...allocation,[key]:allocation[key]+1}};
        const next=monsterStats(upgraded)[key];
        statPreview.textContent=name+" "+currentStats[key]+" → "+next+" · next allocation +"+(allocation[key]+1)+"%"+(next===currentStats[key]?" (rounding may hide a small increase at this level)":"");
      }else statPreview.textContent=name+" "+currentStats[key]+" · "+(allocation[key]>=10?"Stat fully trained":"No training points available");
      const practice=document.createElement("progress");practice.max=required;practice.value=progress;
      practice.setAttribute("aria-label",label+" practice progress");
      const notice=document.createElement("p");notice.className="stat-training-notice";notice.setAttribute("role","status");
      crystal.addEventListener("click",()=>{
        if(crystal.disabled||monsterBusy(monster)||!collection.includes(monster)||monster.reserved)return;
        if(!confirm("Use 1 "+itemCatalog[id].name+" on "+(monster.nickname||monster.name)+"? "+statPreview.textContent))return;
        if(applyStatUpgrade(monster,key,id)){
          renderCollection();renderTrainingCentre();
          globalThis.window?.ScanbornInterfaceFX?.trainingSaved(monster,key);
          const success=document.createElement("p");success.setAttribute("role","status");success.textContent=name+" training saved. "+inventory[id]+" matching crystals remain.";panel.prepend(success);
        }else notice.textContent="Training could not be saved. Check available points and Save & Recovery.";
      });
      row.append(statPreview,practice,button,crystal,notice);trainingPanel.append(row);

    }
    panel.append(trainingPanel);


  }
  function monsterQuestTasks(monster){
    return [["level10","Bronze: Reach level 10",monster.level,10,25],
      ["wins5","Bronze: Participate in 5 victories",masteryWins(monster),5,25],
      ["level50","Silver: Reach level 50",monster.level,50,75],
      ["wins50","Silver: Participate in 50 victories",masteryWins(monster),50,100],
      ["level100","Gold: Reach level 100",monster.level,100,150],
      ["training","Gold: Complete targeted training",Object.values(trainingAllocation(monster)).reduce((a,b)=>a+b,0),30,200]];
  }
  function readyMonsterQuests(){
    const claimed=new Set(missionState.achievements),seen=new Set(),ready=[];
    for(const monster of collection){
      for(const [id,label,count,target,reward] of monsterQuestTasks(monster)){
        const key="monsterQuest:"+monster.barcode+":"+id;
        if(count>=target&&!claimed.has(key)&&!seen.has(key)){seen.add(key);ready.push({key,monster,label,reward});}
      }
    }
    return ready;
  }
  function claimMonsterQuestRewards(keys){
    if(!missionsWritable||!economyWritable||missionState.seekerPendingRank)
      return {ok:false,message:"Rewards blocked. Finish any pending rank claim or check Save & Recovery."};
    const selected=new Set(keys);
    // Rebuild from real owned monsters and current saved achievements, not
    // the caller's reward values, counts or an earlier rendered board.
    const eligible=readyMonsterQuests().filter(quest=>selected.has(quest.key));
    if(!eligible.length)return {ok:false,message:"No selected quests are still ready to claim."};
    const reward=eligible.reduce((sum,quest)=>sum+quest.reward,0);
    const previous=missionState;
    if(!saveMissions({...previous,achievements:[...previous.achievements,...eligible.map(quest=>quest.key)]}))
      return {ok:false,message:"Unable to save quest claims. No coins awarded."};
    if(!earnCoins(reward)){
      const restored=saveMissions(previous);
      return {ok:false,message:restored?"Unable to save reward. Your quest claims remain available.":"Reward save and quest rollback failed. Check Save & Recovery before retrying."};
    }
    return {ok:true,reward,count:eligible.length};
  }
  let monsterQuestBoardPage=0; 
  function renderMonsterQuestBoard(message=""){
    const board=document.getElementById("monsterQuestBoard");
    if(!board||board.id!=="monsterQuestBoard")return;
    const ready=readyMonsterQuests(),total=ready.reduce((sum,quest)=>sum+quest.reward,0);
    const blocked=!missionsWritable||!economyWritable||Boolean(missionState.seekerPendingRank);
    const summary=document.getElementById("monsterQuestBoardSummary");
    summary.textContent=ready.length?ready.length+" unclaimed · "+total+" HC":"No unclaimed quests";
    const status=document.getElementById("monsterQuestBoardStatus");
    status.textContent=message||(blocked?"Claims blocked. "+(missionState.seekerPendingRank?"Resume your pending Seeker rank reward.":"Check Save & Recovery."):ready.length?"All earned quests in your active collection and Sanctuary.":"No quests ready. Train and battle with your Scanborn to unlock rewards.");
    const rank=document.getElementById("monsterQuestRankResume");rank.hidden=!missionState.seekerPendingRank;
    const all=document.getElementById("monsterQuestClaimAll");
    all.hidden=!ready.length;all.disabled=blocked||!ready.length;
    all.textContent="Claim all "+ready.length+" ready quest"+(ready.length===1?"":"s")+" · "+total+" HC";
    const claim=quests=>{
      const result=claimMonsterQuestRewards(quests.map(quest=>quest.key));
      if(!result.ok){renderMonsterQuestBoard(result.message);if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();return;}
      renderCollection();renderMonsterQuestBoard(result.count+" quest reward"+(result.count===1?"":"s")+" claimed · +"+result.reward+" HC.");
      rewardCelebration("QUEST REWARDS CLAIMED!","+"+result.reward+" Honour Coins",3,"🪙",result.count+" quest reward"+(result.count===1?"":"s")+" collected");
    };
    all.onclick=()=>{if(!all.disabled)claim(ready);};
    const groups=new Map();
    for(const quest of ready){let group=groups.get(quest.monster.barcode);if(!group){group={monster:quest.monster,quests:[]};groups.set(quest.monster.barcode,group);}group.quests.push(quest);}
    const entries=[...groups.values()],perPage=10,pages=Math.max(1,Math.ceil(entries.length/perPage));
    monsterQuestBoardPage=Math.max(0,Math.min(pages-1,monsterQuestBoardPage));
    const list=document.getElementById("monsterQuestBoardList");list.replaceChildren();
    for(const {monster,quests} of entries.slice(monsterQuestBoardPage*perPage,(monsterQuestBoardPage+1)*perPage)){
      const row=document.createElement("article");row.className="quest-board-row";
      const heading=document.createElement("strong");heading.textContent=(monster.nickname||monster.name)+" · Lv "+monster.level+(monster.reserved?" · Sanctuary":"")+" · ID "+monster.barcode.slice(-6);
      const goals=document.createElement("ul");
      for(const quest of quests){const li=document.createElement("li");li.textContent=quest.label+" · "+quest.reward+" HC";goals.append(li);}
      const button=document.createElement("button");button.type="button";button.textContent="Claim "+quests.length+" · "+quests.reduce((sum,quest)=>sum+quest.reward,0)+" HC";button.disabled=blocked;
      button.onclick=()=>{if(!button.disabled)claim(quests);};
      const view=document.createElement("button");view.type="button";view.className="secondary";view.textContent="View Scanborn";
      view.onclick=()=>{window.showSection("collectionSection");if(currentSection==="collectionSection"&&collection.includes(monster))showMonsterDetails(monster,true);};
      const actions=document.createElement("div");actions.className="quest-board-actions";actions.append(button,view);
      row.append(heading,goals,actions);list.append(row);
    }
    const pager=document.getElementById("monsterQuestBoardPager");pager.hidden=pages<=1;
    const prev=document.getElementById("monsterQuestBoardPrev"),next=document.getElementById("monsterQuestBoardNext");
    prev.disabled=monsterQuestBoardPage<=0;next.disabled=monsterQuestBoardPage>=pages-1;
    document.getElementById("monsterQuestBoardPage").textContent="Page "+(monsterQuestBoardPage+1)+" of "+pages;
    prev.onclick=()=>{monsterQuestBoardPage--;renderMonsterQuestBoard();};
    next.onclick=()=>{monsterQuestBoardPage++;renderMonsterQuestBoard();};
  }
  function monsterQuestSummary(monster){
    const tasks=monsterQuestTasks(monster);
    const complete=tasks.filter(t=>t[2]>=t[3]).length;
    const ready=tasks.filter(t=>t[2]>=t[3]&&!missionState.achievements.includes("monsterQuest:"+monster.barcode+":"+t[0])).length;
    const line=document.createElement("p");line.className="collection-quest-summary";
    line.textContent="Quests: "+complete+"/"+tasks.length+(ready?" • "+ready+" reward"+(ready===1?"":"s")+" ready":"");
    return line;
  }
  function monsterQuestPanel(monster){
    const panel=document.createElement("div");
    const title=document.createElement("h3");title.textContent="SCANBORN QUESTS";panel.append(title);
    const notice=document.createElement("p");notice.setAttribute?.("role","status");
    for(const [id,label,count,target,reward] of monsterQuestTasks(monster)){
      const key="monsterQuest:"+monster.barcode+":"+id;
      const line=document.createElement("p");line.textContent=label+" • "+Math.min(count,target)+"/"+target+" • "+reward+" HC";
      const button=document.createElement("button");
      const claimed=missionState.achievements.includes(key);
      button.textContent=claimed?"CLAIMED":count>=target?"CLAIM QUEST REWARD":"IN PROGRESS";
      button.className="monster-quest-claim";
      button.disabled=claimed||count<target||!missionsWritable||!economyWritable||Boolean(missionState.seekerPendingRank);
      if(typeof markClaimableReward==="function")markClaimableReward(button,!button.disabled);
      button.addEventListener("click",()=>{
        if(button.disabled||!collection.includes(monster))return;
        const result=claimMonsterQuestRewards([key]);
        if(!result.ok){notice.textContent=result.message;return;}
        button.disabled=true;button.textContent="CLAIMED";notice.textContent="";
        globalThis.window?.ScanbornCollectionUI?.questBadge(monster.barcode,monsterQuestRewardNotificationCount(monster));
        renderCollection();
        rewardCelebration("QUEST COMPLETE!","+"+result.reward+" Honour Coins",1,"🪙",label);
      });
      panel.append(line,button);
    }
    panel.append(notice);
    return panel;
  }
  function duplicateMonsterComparison(monster) {
    const all=collection.filter(other=>other.barcode!==monster.barcode&&!other.donated);
    if(!all.length)return null;
    const matches=all.filter(other=>other.familyId===monster.familyId);
    const details=document.createElement("details");
    details.className="monster-duplicate-comparison";
    const summary=document.createElement("summary");
    summary.textContent="Compare Scanborn";
    details.append(summary);

    const scopeLabel=document.createElement("label");scopeLabel.textContent="Comparison group";
    const scope=document.createElement("select");scope.setAttribute("aria-label","Comparison group");
    for(const [value,name] of [["family","Same elemental group ("+matches.length+")"],["all","All owned Scanborn ("+all.length+")"]]){
      const option=document.createElement("option");option.value=value;option.textContent=name;
      option.disabled=value==="family"&&!matches.length;scope.append(option);
    }
    scope.value=matches.length?"family":"all";
    scopeLabel.append(scope);
    scopeLabel.hidden=!matches.length||matches.length===all.length;
    details.append(scopeLabel);

    const label=document.createElement("label");label.textContent="Compare with ";
    const select=document.createElement("select");select.setAttribute("aria-label","Compare with Scanborn");
    label.append(select);details.append(label);
    const table=document.createElement("table");
    table.setAttribute("aria-label","Side-by-side comparison of owned Scanborn");
    details.append(table);
    const note=document.createElement("p");note.className="comparison-note";
    note.textContent="Current stats include level, Potential, training and prestige. Differences are relative to the profile Scanborn; battle modifiers and matchup are not included.";
    details.append(note);
    let candidates=[];
    function populate(){
      const previous=select.value;
      candidates=scope.value==="family"?matches:all;
      select.replaceChildren();
      for(const match of candidates){
        const option=document.createElement("option");
        option.value=match.barcode;
        option.textContent=(match.nickname||match.name)+" • Level "+match.level+" • "+match.rarity+" • "+(match.reserved?"Sanctuary":"Active")+" • "+match.barcode;
        select.append(option);
      }
      select.value=candidates.some(m=>m.barcode===previous)?previous:candidates[0]?.barcode||"";
      label.hidden=candidates.length===1;
      renderComparison();
    }
    scope.onchange=populate;

    function renderComparison() {
      const match = candidates.find(candidate => candidate.barcode === select.value);
      if (!match) return;
      const head = document.createElement("thead");
      const heading = document.createElement("tr");
      const metric = document.createElement("th");
      metric.scope = "col";
      metric.textContent = "Attribute";
      heading.append(metric);
      for (const candidate of [monster, match]) {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = candidate.nickname ? candidate.nickname + " (" + candidate.name + ")" : candidate.name;
        const barcode = document.createElement("small");
        barcode.textContent = candidate.barcode;
        cell.append(barcode);
        heading.append(cell);
      }
      head.append(heading);
      const body = document.createElement("tbody");
      const values=[monsterStats(monster),monsterStats(match)];
      const stats=[["HP","hp"],["Attack","attack"],["Defence","defence"],["Special Attack","specialAttack"],["Special Defence","specialDefence"],["Speed","speed"]];
      for (const [name, value] of [
        ["Level", candidate => String(candidate.level)],
        ["Rarity", candidate => candidate.rarity],
        ["Personality", candidate => monsterPersonality(candidate)?.name||"—"],
        ["Elements",candidate=>battleElements(candidate).map(type=>battleTypeNames[type]).join(" / ")],
        ["Battle role",candidate=>roleInfo[getRole(candidate)][1]],
        ...stats.map(([name,key])=>[name,candidate=>{
          const index=candidate===monster?0:1;
          const delta=values[1][key]-values[0][key];
          return String(values[index][key])+(index?" ("+(delta>0?"+":"")+delta+")":"");
        }]),
        ["Training points",candidate=>Object.values(trainingAllocation(candidate)).reduce((sum,x)=>sum+x,0)+" / "+Math.min(30,Math.floor(candidate.level/3))],
        ["EXP to next level",candidate=>candidate.level>=100?"Max level":String(Math.max(0,getXPRequired(candidate)-candidate.xp))],
        ["Passive", candidate => passiveLabel(candidate)||"—"],
        ["Potential", candidate => candidate.rarity==="Mythical"&&candidate.radiant!==true?"—":potentialSummary(candidate)],
        ["Gene Signature", candidate => geneticTraitLabel(candidate) || "None"],
        ["Status", candidate => (candidate.reserved ? "Sanctuary" : "Active") +
          (candidate.barcode === expansion.profile?.favourite ? " • Favourite" : "")]
      ]) {
        const row = document.createElement("tr");
        const key = document.createElement("th");
        key.scope = "row";
        key.textContent = name;
        row.append(key);
        for (const candidate of [monster, match]) {
          const cell = document.createElement("td");
          cell.textContent = value(candidate);
          row.append(cell);
        }
        body.append(row);
      }

      const actions = document.createElement("tr");
      const actionLabel = document.createElement("th");
      actionLabel.scope = "row";
      actionLabel.textContent = "Actions";
      actions.append(actionLabel);
      for (const candidate of [monster, match]) {
        const cell = document.createElement("td");
        const review = document.createElement("button");
        review.type = "button";
        review.textContent = "Review release options";
        review.setAttribute("aria-label", review.textContent + " for " +
          (candidate.nickname || candidate.name) + " (" + candidate.barcode + ")");
        review.disabled = !collection.includes(candidate);
        review.onclick = () => {
          if(collection.includes(candidate))showMonsterDetails(candidate);
        };
        cell.append(review);
        actions.append(cell);
      }
      body.append(actions);
      table.replaceChildren(head, body);
    }

    select.onchange = renderComparison;
    populate();
    return details;
  }

  // A read-only recommendation. The inventory picker remains the only way to spend EXP.
  function estimateEssenceUse(monster,rawXP){
    const amount=Math.max(0,Math.floor(Number(rawXP)||0));
    const next=Math.max(0,getXPRequired(monster)-monster.xp);
    let level=monster.level,xp=monster.xp,remaining=amount,applied=0;
    while(remaining>0&&level<100){
      const cost=(rarityXP[monster.rarity]||100)+(level-1)*10;
      const step=Math.min(remaining,cost-xp);
      remaining-=step;applied+=step;xp+=step;
      if(xp>=cost){level++;xp=0;}
    }
    return {level,applied,wasted:amount-applied,next,amount};
  }
  function recommendEssence(monster,candidates){
    if(monster.level>=100||!candidates.length)return null;
    const evaluated=candidates.filter(candidate=>candidate.count>0&&candidate.xp>0).map(candidate=>({
      ...candidate,...estimateEssenceUse(monster,candidate.xp)
    }));
    if(!evaluated.length)return null;
    // Use the smallest essence that reaches the next level; otherwise use the
    // largest useful smaller essence. This preserves expensive items near Lv100.
    const levellers=evaluated.filter(item=>item.level>monster.level);
    const pool=levellers.length?levellers:evaluated;
    pool.sort((a,b)=>levellers.length?
      a.wasted-b.wasted || a.xp-b.xp || a.id.localeCompare(b.id):
      b.applied-a.applied || a.xp-b.xp || a.id.localeCompare(b.id));
    return pool[0];
  }
  function availableEssenceChoices(monster){
    const bonus=1+gearFor(monster,"relic")+geneBonus(monster,"Adaptive");
    const candidates=[];
    for(const id of itemIDs){
      const item=itemCatalog[id];
      if(!item.xp)continue;
      if(inventory[id]>0)candidates.push({id,source:"inventory",count:inventory[id],xp:Math.ceil(item.xp*bonus),baseXP:item.xp,label:item.name});
      const extracted=extractedTierCount(id);
      if(extracted>0)candidates.push({id,source:"capsule",count:extracted,xp:item.xp,baseXP:item.xp,label:item.name+" (extracted)"});
    }
    for(const amount of [...new Set(legacyCapsules().map(record=>record.capsuleXP))]){
      const count=legacyCapsules().filter(record=>record.capsuleXP===amount).length;
      candidates.push({id:"legacy_capsule",source:"legacy",count,xp:amount,baseXP:amount,label:"Legacy Essence ("+amount+" EXP)"});
    }
    return candidates;
  }
  // Inventory-only planner: extracted and legacy crystals keep their own safe pickers.
  function planNextLevelEssence(monster,choices){
    if(monster.level>=100)return null;
    const needed=Math.max(1,getXPRequired(monster)-monster.xp);
    const stock=choices.filter(x=>x.source==="inventory"&&Number.isSafeInteger(x.xp)&&x.xp>0&&x.count>0);
    if(!stock.length)return null;
    const limit=needed+Math.max(...stock.map(x=>x.xp))-1;
    const best=new Map([[0,[]]]);
    for(const choice of stock){
      const cap=Math.min(choice.count,Math.ceil(needed/choice.xp));
      for(let n=0;n<cap;n++){
        const snapshot=[...best.entries()];
        for(const [sum,items] of snapshot){
          const next=sum+choice.xp;
          if(next>limit)continue;
          const proposed=[...items,choice.id];
          const old=best.get(next);
          if(!old||proposed.length<old.length)best.set(next,proposed);
        }
      }
    }
    const completed=[...best.entries()].filter(([sum])=>sum>=needed)
      .sort((a,b)=>a[0]-b[0]||a[1].length-b[1].length);
    if(!completed.length)return null;
    const [total,items]=completed[0];
    const amounts={};
    for(const id of items)amounts[id]=(amounts[id]||0)+1;
    return {needed,total,amounts,wasted:total-needed,count:items.length};
  }
  function openSmartEssencePlan(monster){
    if(!collection.includes(monster)||monster.reserved||monster.level>=100||
      monsterBusy(monster)||!inventoryWritable||!collectionWritable)return;
    const plan=planNextLevelEssence(monster,availableEssenceChoices(monster));
    if(!plan)return;
    inventoryCategory="supplies";
    window.showSection("inventorySection");
    const chooser=document.getElementById("trainingTarget");
    if(!chooser)return;
    chooser.hidden=false;
    chooser.classList.add("smart-essence-chooser");
    const heading=document.createElement("h3");
    heading.textContent="EXP Training Assistant";
    const progress=document.createElement("p");
    progress.className="smart-essence-level";
    const projected={...monster};applyMonsterXP(projected,plan.total);
    progress.textContent=(monster.nickname||monster.name)+" · Level "+monster.level+" → "+projected.level+" · "+xpProgressSummary(projected);
    const summary=document.createElement("div");
    summary.className="smart-essence-summary";
    const estimate=estimateEssenceUse(monster,plan.total);
    for(const [label,value] of [["EXP needed",plan.needed],["EXP supplied",plan.total],
      [estimate.level===100?"EXP unused at Level 100":"EXP carried forward",estimate.level===100?estimate.wasted:plan.wasted]]){
      const line=document.createElement("div");line.className="smart-essence-stat";
      const name=document.createElement("span");name.textContent=label;
      const amount=document.createElement("strong");amount.textContent=String(value);
      line.append(name,amount);summary.append(line);
    }
    const itemHeading=document.createElement("h4");itemHeading.textContent="Items to use";
    const itemList=document.createElement("ul");itemList.className="smart-essence-items";
    for(const [id,count] of Object.entries(plan.amounts)){
      const row=document.createElement("li");
      const name=document.createElement("span");name.textContent=itemCatalog[id].name;
      const quantity=document.createElement("strong");quantity.textContent=count+" ×";
      row.append(name,quantity);itemList.append(row);
    }
    const warning=document.createElement("p");
    warning.className="smart-essence-note";
    warning.textContent="Only inventory Essence is included. Extracted and legacy crystals use their own pickers. Nothing is spent before confirmation.";
    const status=document.createElement("p");status.setAttribute("role","status");
    const actions=document.createElement("div");actions.className="smart-essence-actions";
    const confirm=document.createElement("button");confirm.type="button";
    confirm.textContent="Use "+plan.count+" EXP item"+(plan.count===1?"":"s")+" · Confirm";
    const close=document.createElement("button");close.type="button";close.className="secondary";
    close.textContent="Cancel";close.onclick=()=>{chooser.hidden=true;chooser.classList.remove("smart-essence-chooser");};
    actions.append(confirm,close);
    confirm.onclick=()=>{
      if(chooser.hidden||!collection.includes(monster)||monster.reserved||monsterBusy(monster)||
        !inventoryWritable||!collectionWritable||monster.level>=100)return;
      const fresh=planNextLevelEssence(monster,availableEssenceChoices(monster));
      if(!fresh||JSON.stringify(fresh.amounts)!==JSON.stringify(plan.amounts)){
        status.textContent="Your item balances changed. Reopen the assistant to review a new plan.";confirm.disabled=true;return;
      }
      const after={...monster},before={...monster};
      const boosted=fresh.total;
      const applied=applyMonsterXP(after,boosted);
      if(after.level<=monster.level){status.textContent="Training plan is no longer sufficient. No items were used.";return;}
      const nextInventory={...inventory};
      for(const [id,count] of Object.entries(fresh.amounts))nextInventory[id]-=count;
      confirm.disabled=true;
      try{gameStorage.setItem(inventoryKey,JSON.stringify(nextInventory));}
      catch(error){inventoryWritable=false;status.textContent="Items could not be saved. Nothing was consumed.";return;}
      const nextCollection=collection.map(owned=>owned===monster?after:owned);
      if(!saveCollection(nextCollection)){
        try{gameStorage.setItem(inventoryKey,JSON.stringify(inventory));}
        catch(error){inventoryWritable=false;status.textContent="Collection save failed and item rollback failed. Restore your recovery checkpoint.";return;}
        status.textContent="Monster save failed. Your EXP items were returned.";confirm.disabled=false;return;
      }
      Object.assign(inventory,nextInventory);
      Object.assign(monster,after);
      rememberXPRecipient(monster);
      chooser.hidden=true;
      chooser.classList.remove("smart-essence-chooser");
      finishMonsterXP(before,monster);
      renderInventory();
      inventoryStatus.textContent=(monster.nickname||monster.name)+" received "+applied+" EXP from "+fresh.count+" item(s).";
    };
    chooser.replaceChildren(heading,progress,summary,itemHeading,itemList,warning,status,actions);
    chooser.scrollIntoView({block:"start",behavior:"auto"});
  }
  function openMonsterXPFromProfile(monster,id,source=null) {
    if(!collection.includes(monster)||monster.reserved||monster.level>=100||monsterBusy(monster))return;
    inventoryCategory="supplies";
    window.showSection("inventorySection");
    const chooser=document.getElementById("trainingTarget");
    if(!chooser)return;
    chooser.hidden=false;
    if(id==="legacy_capsule"||source==="capsule"||extractedTierCount(id)>0&&inventory[id]===0){
      renderXPCapsulePicker(id==="legacy_capsule"?null:id,monster.barcode);
    }else{
      renderTrainingTargets(id,monster.barcode);
      chooser.hidden=false;
    }
    chooser.scrollIntoView({block:"start",behavior:"auto"});
  }

  function ascensionOptions(monster) {
    const session=ascensionAccount;
    const panel=window.ScanbornAscension;
    const canUse=()=>collectionWritable && collection.includes(monster) && !monsterBusy(monster) &&
      !secureWildPending() && !onlineNativeActive && !(monster.rarity==="Epic" && monster.reserved);
    const options={
      training:Object.values(trainingAllocation(monster)).reduce((sum,n)=>sum+n,0),
      bond:bondRank(monster),canUse,art:()=>createArtwork(monster,true),
      shop:()=>window.showSection("marketplaceSection","shards"),
      signIn:()=>location.assign(accountPage())
    };
    if (!session) return options;
    function celebrate(from) {
      if (!session.isCurrent()) return;
      playGameSound("level");
      panel.celebrate(monster,from,()=>{
        if (!session.isCurrent()) return;
        renderCollection(true);
        showMonsterDetails(monster);
      });
    }
    async function settleTrial(ticket,proof) {
      if (!session.isCurrent()) return;
      if (!proof) { panel.open(monster,ascensionOptions(monster)); return; }
      const message=document.createElement("dialog");
      message.className="asc-save";
      message.setAttribute("aria-label","Legendary victory");
      const status=document.createElement("p");
      status.setAttribute("role","status");
      const retry=document.createElement("button"),close=document.createElement("button");
      retry.textContent="Retry save"; close.textContent="Close";
      close.onclick=()=>message.close();
      const attempt={id:crypto.randomUUID(),ticket,proof};
      async function complete(){
        retry.disabled=close.disabled=true;
        status.textContent="Saving your Legendary victory…";
        try {
          await session.request(monster,"Epic",canUse,"finish",attempt);
          message.close();
          celebrate("Epic");
        } catch(error) {
          if (!session.isCurrent()) return message.close();
          status.textContent=error.message;
          retry.disabled=close.disabled=false;
        }
      }
      message.addEventListener("cancel",e=>{if(retry.disabled)e.preventDefault();});
      message.addEventListener("close",()=>message.remove(),{once:true});
      retry.onclick=complete;
      message.append(status,retry,close);
      document.body.append(message);
      message.showModal();
      await complete();
    }
    return {...options,read:session.read,claim:session.claim,
      async promote(from) {
        await session.request(monster,from,canUse,"promote");
        celebrate(from);
        return true;
      },
      async trial() {
        if (!canStartLegendaryTrial(monster)) throw Error("Finish the current activity before starting a trial.");
        const ticket=await session.request(monster,"Epic",canUse,"begin");
        if (!startLegendaryTrial(monster,(won,proof)=>void settleTrial(ticket,won?proof:null)))
          throw Error("The trial could not start. Your shards are safe.");
        return true;
      }
    };
  }

  function showMonsterDetails(monster, focusClaimableQuest = false) {
    updateMonsterForm(monster);
    const profile = document.getElementById("collectionProfile");
    const freshProfile=profile.hidden;
    if(freshProfile)rememberCollectionScroll();
    profile.hidden = false;
    profile.className="inventory-card rarity-"+monster.rarity.toLowerCase()+" type-"+getBattleType(monster);
    profile.replaceChildren();
    const gene=geneticDisplay(monster);profile.append(gene);
    let emblem=null;
    if(isMasterTrained(monster)){profile.classList.add("master-trained");emblem=document.createElement("p");emblem.className="master-trained-emblem";emblem.textContent="🏅 MASTER TRAINED • 30/30";profile.append(emblem);}

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "SCANBORN PROFILE";

    const title = document.createElement("h2");
    title.textContent = (monster.radiant===true?"Radiant ":"")+monster.name;

    const art = createArtwork(monster, true);
    globalThis.window?.ScanbornPolishFX?.creature(art,monster,battleElements(monster),true);

    const details = document.createElement("p");
    details.textContent =
      `${monster.rarity} | ${getStageName(monster.level)}`;
    const identity = createTypeIdentity(monster);

    const stats = document.createElement("p");
    stats.textContent =
      `Level ${monster.level} / 100`;
    const statValues=monsterStats(monster);
    const statPanel=document.createElement("div");
    statPanel.className="monster-six-stats";
    for(const [label,key] of [["HP","hp"],["ATK","attack"],["DEF","defence"],["SP.ATK","specialAttack"],["SP.DEF","specialDefence"],["SPD","speed"]]){
      const line=document.createElement("p");line.textContent=label+" "+statValues[key]+" (Potential +"+individualPotential(monster,key)+"%)";statPanel.append(line);
    }
    const statNote=document.createElement("small");statNote.textContent=(monster.radiant===true?"Radiant · +3% to all stats and a +5% minimum potential per stat. ":"")+"Potential is included in these stats. Speed determines standard attack initiative. Personality, passives, roles and equipment apply during solo battles.";statPanel.append(statNote);
    const base=getSpeciesBaseStats(monster);const baseNote=document.createElement("p");baseNote.textContent="Species base stats (HP / ATK / DEF / SP.ATK / SP.DEF / SPD): "+Object.values(base).join(" / ");statPanel.append(baseNote);

    const trainingLink=document.createElement("button");
    trainingLink.textContent="OPEN TRAINING CENTRE";
    trainingLink.addEventListener("click",()=>{trainingMonsterCode=monster.barcode;window.showSection("trainingSection");});
    if (!monster.reserved) statPanel.append(trainingLink);
    const quickActions=document.createElement("nav");
    quickActions.className="monster-profile-quick-actions";
    quickActions.setAttribute("aria-label","Monster quick actions");
    const quickAction=(label,section)=>{
      const button=document.createElement("button");
      button.type="button";
      button.textContent=label;
      button.addEventListener("click",()=>window.showSection(section));
      quickActions.append(button);return button;
    };
    let battleLink=null;
    if(!monster.reserved){
      const availableXP=itemIDs.filter(id=>itemCatalog[id].xp>0&&(inventory[id]>0||extractedTierCount(id)>0));
      if(legacyCapsules().length)availableXP.push("legacy_capsule");
      const xpHeading=document.createElement("p");
      xpHeading.textContent=monster.level>=100?"MAX LEVEL — no EXP needed":availableXP.length?"Use EXP on this Scanborn:":"No EXP items available. Find more by scanning and battling.";
      quickActions.append(xpHeading);
      if(monster.level<100&&!monsterBusy(monster)){
        const multi=planNextLevelEssence(monster,availableEssenceChoices(monster));
        if(multi){
          const note=document.createElement("p");
          const projection=estimateEssenceUse(monster,multi.total);
          const surplus=projection.level===100?projection.wasted:multi.wasted;
          note.textContent="Training assistant: "+multi.count+" items to reach Level "+projection.level+
            " · "+multi.total+" EXP"+(surplus?
              " · "+surplus+(projection.level===100?" EXP unused at Level 100":" EXP beyond current level"):"");
          quickActions.append(note);
          const planButton=document.createElement("button");planButton.type="button";
          planButton.textContent="✨ Plan next level";
          planButton.disabled=!collectionWritable||!inventoryWritable;
          planButton.onclick=()=>openSmartEssencePlan(monster);
          quickActions.append(planButton);
        }
      }
      if(monster.level<100&&availableXP.length){
        const recommended=recommendEssence(monster,availableEssenceChoices(monster));
        if(recommended){
          const tip=document.createElement("p");
          tip.setAttribute("role","status");
          tip.textContent="Suggested: "+recommended.label+" · Level "+monster.level+" → "+recommended.level+
            " · +"+recommended.applied+" EXP"+
            (recommended.wasted?" · "+recommended.wasted+" EXP would be unused":"")+
            ". Preview before using.";
          quickActions.append(tip);
          const useRecommended=document.createElement("button");
          useRecommended.type="button";
          useRecommended.textContent="⭐ Preview recommended EXP item";
          useRecommended.disabled=!inventoryWritable||!collectionWritable||monsterBusy(monster);
          useRecommended.onclick=()=>openMonsterXPFromProfile(monster,recommended.id,recommended.source);
          quickActions.append(useRecommended);
        }
      }
      for(const id of availableXP){
        const amount=id==="legacy_capsule"?legacyCapsules().length:inventory[id]+extractedTierCount(id);
        const label=id==="legacy_capsule"?"Legacy Essence Crystals":itemCatalog[id].name;
        const button=document.createElement("button");
        button.type="button";
        button.textContent=label+" ("+amount+" owned)";
        button.disabled=monster.level>=100||monsterBusy(monster)||!inventoryWritable||!collectionWritable;
        button.addEventListener("click",()=>openMonsterXPFromProfile(monster,id));
        quickActions.append(button);
      }
      battleLink=quickAction("⚔️ Battle","battleSection");
    }
    const pinProfile=document.createElement("button");
    pinProfile.type="button";
    const profilePinned=pinnedMonsters().has(monster.barcode);
    pinProfile.textContent=profilePinned?"★ Unpin (remove pin protection)":"☆ Pin & protect";
    pinProfile.setAttribute("aria-pressed",String(profilePinned));
    pinProfile.onclick=()=>{togglePinnedMonster(monster);showMonsterDetails(monster);};
    quickActions.append(pinProfile);
    const gearLink=document.createElement("button");gearLink.type="button";gearLink.textContent="🛡️ Equipment & items";
    gearLink.onclick=()=>{inventoryView.category=inventoryCategory="equipment";saveInventoryView();window.showSection("inventorySection");};
    quickActions.append(gearLink);
    radiantStones?.mount(quickActions,monster,()=>collectionWritable && collection.includes(monster) && !monsterBusy(monster) && !secureWildPending());
    const barcode = document.createElement("p");
    barcode.textContent = `Barcode: ${monster.barcode}`;

    const progress = createProgressBar(monster);

    const xp = document.createElement("p");
    xp.textContent = monster.level >= 100
      ? "MAX LEVEL"
      : `${monster.xp} / ${getXPRequired(monster)} XP`;

    const ability = document.createElement("p");
    ability.textContent = monster.abilityUnlocked
      ? "⭐ SPECIAL ABILITY UNLOCKED"
      : "Special ability unlocks at Level 50 · "+(50-monster.level)+" levels remaining";

    const closeButton = document.createElement("button");
    closeButton.textContent = "CLOSE DETAILS";
    closeButton.addEventListener("click", () => {
      profile.hidden = true;
      profile.replaceChildren();
      restoreCollectionScroll();
      globalThis.window?.ScanbornCollectionUI?.restoreCardFocus(monster.barcode);
    });

    const prestige=prestigeDisplay(monster),kit=battleKitPanel(monster,true),traits=individualityPanel(monster);
    const mastery=masteryDisplay(monster,true),quests=monsterQuestPanel(monster);
    profile.append(
      eyebrow, title, prestige, art, identity, details, stats, kit, quickActions, traits, statPanel,
      barcode, progress, xp, ability, mastery, quests, closeButton
    );
    let journal=null;const entry=journalEntry(getFamily(monster),speciesIndex(monster));if(entry){journal=document.createElement("p");journal.textContent="Habitat: "+entry.habitat+" • "+entry.story;profile.insertBefore(journal,closeButton);}
    const bond=document.createElement("p");bond.textContent="Bond: "+bondRank(monster)+" • "+bondPoints(monster)+" points";profile.insertBefore(bond,closeButton);
    const nickname=document.createElement("input");nickname.type="text";nickname.maxLength=20;nickname.placeholder="Optional nickname";nickname.value=monster.nickname||"";nickname.setAttribute("aria-label","Scanborn nickname");
    const saveName=document.createElement("button");saveName.textContent="SAVE NICKNAME";
    saveName.onclick=()=>{const before=monster.nickname;monster.nickname=nickname.value.trim().slice(0,20);if(!saveCollection()){if(before===undefined)delete monster.nickname;else monster.nickname=before;alert("Nickname could not be saved.");return;}renderCollection();showMonsterDetails(monster);};
    profile.insertBefore(nickname,closeButton);profile.insertBefore(saveName,closeButton);
    const comparison = duplicateMonsterComparison(monster);
    if (comparison) profile.insertBefore(comparison, statPanel);
    const reserveControls=monsterReserveControls(monster);profile.insertBefore(reserveControls, statPanel);
    globalThis.window?.ScanbornCollectionUI?.profile(profile,{monster,freshProfile,focusClaimableQuest,questReady:monsterQuestRewardNotificationCount(monster),eyebrow,title,art,identity,details,stats,progress,xp,prestige,gene,emblem,kit,traits,statPanel,trainingLink,quickActions,battleLink,pinProfile,gearLink,ability,mastery,quests,journal,bond,barcode,nickname,saveName,comparison,reserveControls,closeButton});
    window.ScanbornAscension?.mount(profile.querySelector?.(".collection-detail-hero") || quickActions,monster,ascensionOptions(monster));
    const claimTarget=focusClaimableQuest && typeof profile.querySelector==="function"
      ?profile.querySelector(".monster-quest-claim:not(:disabled)"):null;
    if(claimTarget && typeof claimTarget.scrollIntoView==="function"){
      claimTarget.scrollIntoView({block:"center",behavior:"auto"});
      claimTarget.focus?.({preventScroll:true});
    }else{
      profile.scrollIntoView({block:"start",behavior:reducedMotionRequested()?"auto":"smooth"});
    }
  }

  function describeSquadBonus(monsters) {
    if (monsters.length < 3) return "Choose up to 3 Scanborn. Build a full squad for a bonus.";
    const types = monsters.map(getBattleType);
    const unique = new Set(types).size;
    const elemental=unique===3?"ELEMENTAL BALANCE: +5% HP.":unique===1?"TYPE UNITY: +10 starting Signal.":"MIXED ELEMENTS.";
    const formation=roleFormation(monsters);
    if(unique===3&&formation==="versatile")return "ELEMENTAL BALANCE + ROLE BALANCE: +7% HP total.";
    return elemental+(formation==="versatile"?" • ROLE BALANCE: +5% HP.":formation==="mastery"?" • ROLE MASTERY: +10 starting Signal.":"");
  }


  const expeditionRoutes=[
    {name:"Coastal Search",unlock:10,scans:5,level:1,item:"potion",amount:2},
    {name:"Crater Survey",unlock:30,scans:10,level:10,item:"battery",amount:3},
    {name:"Forest Expedition",unlock:60,scans:15,level:25,item:"training",amount:2},
    {name:"Storm Expedition",unlock:100,scans:25,level:50,item:"crystal",amount:2},
    {name:"Ancient Ruins",unlock:200,scans:35,level:65,item:"crystal",amount:3},
    {name:"Lost Territory",unlock:350,scans:50,level:80,item:"training",amount:5},
    {name:"Mythical Frontier",unlock:500,scans:75,level:100,item:"crystal",amount:5}
  ];
  function expeditionRequired(route,active){return active?.specialised===true?Math.ceil(route.scans*0.8):route.scans;}
  function expeditionActive(){return expansion.expedition||null;}
  function onExpedition(m){return expeditionActive()?.barcode===m.barcode;}
  function expeditionProgressSummary(discoveries=uniqueDiscoveryCount()){
    const active=expeditionActive(),route=active&&expeditionRoutes[active.route];
    if(!route||!Number.isFinite(active.baseline))return null;
    const required=expeditionRequired(route,active);
    const done=Math.min(required,Math.max(0,discoveries-active.baseline));
    const remaining=required-done;
    const blocked=!inventoryWritable||!expansionWritable?"Progress storage unavailable.":inventory[route.item]+route.amount>9999?"Inventory full for this reward. Make room before claiming.":"";
    return {active,route,required,done,remaining,blocked,claimable:remaining===0&&!blocked};
  }
  let expeditionNotice="";
  function renderExpeditions(){
    const panel = document.getElementById("expeditionPanel");
    panel.replaceChildren();
    const count=uniqueDiscoveryCount(),active=expeditionActive(),activeProgress=expeditionProgressSummary(count);
    const intro=document.createElement("p");intro.textContent=count+" unique discoveries · Expeditions advance through new barcode discoveries, not elapsed time.";
    if(expeditionNotice||(active&&!activeProgress)){const notice=document.createElement("span");notice.className="expedition-notice";notice.setAttribute("role","status");notice.textContent=active&&!activeProgress?"Expedition data unavailable. Check Save & Recovery.":expeditionNotice;intro.append(notice);}
    panel.append(intro);
    const activeGroup=document.createElement("div");activeGroup.className="adventure-active-group";
    const available = document.createElement("div");
    available.className = "adventure-card-grid adventure-route-grid";
    const locked = document.createElement("div");
    locked.className = "adventure-card-grid";
    const history=expansion.expeditionHistory||{};
    const record=document.createElement("p");record.textContent="Lifetime expeditions: "+(history.total||0)+" • Specialised: "+(history.specialised||0);
    expeditionRoutes.forEach((route,index)=>{
      const card=document.createElement("article");card.className="inventory-card";
      const title=document.createElement("strong");title.textContent=route.name;card.append(title);
      const info=document.createElement("p");info.textContent="Unlock: "+route.unlock+" discoveries • Level "+route.level+" • "+route.scans+" new scans • Reward: "+route.amount+" "+itemCatalog[route.item].name+" · Up to 5 "+guardianName(guardianExpeditionFamilies[index])+" essence";card.append(info);
      const preferred=["water","fire","earth","electric","earth","fire"][index];
      if(preferred){const hint=document.createElement("small");hint.textContent="Preferred type: "+({water:"Aqua",fire:"Pyro",earth:"Earth",electric:"Thunder"}[preferred])+" • 20% fewer discoveries";card.append(hint);}
      if(active&&active.route===index&&activeProgress){
        const progress=activeProgress,required=progress.required,done=progress.done;
        const bar=document.createElement("progress");bar.max=required;bar.value=done;bar.setAttribute("aria-label",route.name+" discovery progress");card.append(bar);
        const assigned=collection.find(m=>m.barcode===active.barcode);
        const status=document.createElement("p");status.textContent=(assigned?.nickname||assigned?.name||"Scanborn")+" • "+done+"/"+required+" discoveries · "+(progress.remaining?progress.remaining+" more needed":progress.claimable?"Reward ready to claim":"Complete — reward blocked")+(active.specialised?" · Specialised route":"")+(progress.blocked?" · "+progress.blocked:"");card.append(status);
        const claim=document.createElement("button");claim.type="button";claim.textContent="CLAIM EXPEDITION REWARD";claim.disabled=!progress.claimable;
        if(typeof markClaimableReward==="function")markClaimableReward(claim,!claim.disabled);
        claim.onclick=()=>{
          if(expeditionActive()!==active||uniqueDiscoveryCount()-active.baseline<required||!inventoryWritable||!expansionWritable||inventory[route.item]+route.amount>9999)return;
          const before=inventory[route.item];
          try{gameStorage.setItem(inventoryKey,JSON.stringify({...inventory,[route.item]:before+route.amount}));}catch(e){expeditionNotice="Reward could not be saved. Your expedition is still ready; check storage and retry.";renderExpeditions();return;}
          inventory[route.item]=before+route.amount;
          const history=expansion.expeditionHistory||{},routes=history.routes||{},monsters=history.monsters||{},rewards=history.rewards||{};
          const expeditionHistory={total:(history.total||0)+1,specialised:(history.specialised||0)+(active.specialised===true?1:0),routes:{...routes,[active.route]:(routes[active.route]||0)+1},monsters:{...monsters,[active.barcode]:(monsters[active.barcode]||0)+1},rewards:{...rewards,[route.item]:(rewards[route.item]||0)+route.amount}};
          const essence=addGuardianEssence(expansion.claims,guardianExpeditionFamilies[index],"EXP-"+index+"-"+expeditionHistory.routes[index],5);
          if(!saveExpansion({...expansion,claims:essence.claims,expedition:null,expeditionHistory})){
            try{gameStorage.setItem(inventoryKey,JSON.stringify({...inventory,[route.item]:before}));inventory[route.item]=before;expeditionNotice="Reward could not be saved. Your expedition progress was retained; retry after checking storage.";}catch(e){inventoryWritable=false;expeditionNotice="Reward recovery failed. Keep your backup and check Save & Recovery.";alert("Reward recovery failed. Keep your backup.");}
          }else expeditionNotice=route.name+" completed! Collected "+route.amount+" "+itemCatalog[route.item].name+(essence.added?" and "+essence.added+" "+guardianName(guardianExpeditionFamilies[index])+" essence":"")+"; "+(assigned?.nickname||assigned?.name||"your Scanborn")+" returned to your active collection.";
          renderExpeditions();
          if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();

          if(!expeditionActive())rewardCelebration("EXPEDITION COMPLETE!", "+"+route.amount+" "+itemCatalog[route.item].name,2,itemCatalog[route.item].emoji,route.name,globalThis.window?.ScanbornProgressionFX?{kind:"expedition",type:assigned?getBattleType(assigned):"water",art:assigned?()=>createArtwork(assigned,false):null,worldReturn:assigned?{monster:assigned,type:getBattleType(assigned),route:route.name}:null}:null);
        };card.append(claim);
        const cancel=document.createElement("button");cancel.type="button";cancel.textContent="RECALL WITHOUT REWARD";cancel.onclick=()=>{if(expeditionActive()===active&&confirm("Recall Scanborn and lose expedition progress?")){expeditionNotice=saveExpansion({...expansion,expedition:null})?"Scanborn recalled without reward.":"Recall could not be saved; your expedition is unchanged.";renderExpeditions();}};card.append(cancel);
        if(progress.remaining){
          const scan=document.createElement("button");scan.type="button";scan.textContent="Scan for expedition";scan.onclick=()=>window.showSection("scannerSection");card.append(scan);
        }
      }else if(!active&&count>=route.unlock){
        const select=document.createElement("select");
        select.setAttribute("aria-label", "Choose a Scanborn for " + route.name);
        const eligible=activeMonsters().filter(m=>m.level>=route.level&&!selectedSquad.some(x=>x.barcode===m.barcode));
        eligible.forEach(m=>{const o=document.createElement("option");o.value=m.barcode;o.textContent=(m.nickname||m.name)+" • Lv "+m.level+(preferred&&getBattleType(m)===preferred?" • Specialised":"");select.append(o);});
        const start=document.createElement("button");start.textContent=eligible.length?"START EXPEDITION":"NO ELIGIBLE SCANBORN";start.disabled=!eligible.length||!expansionWritable;
        if(start.disabled){
          const why=document.createElement("p");why.className="unlock-requirement";why.textContent=!expansionWritable?"Progress storage unavailable.":"Requires an active Level "+route.level+"+ Scanborn not currently selected in your battle squad.";card.append(why);
        }
        start.onclick=()=>{if(expeditionActive()||uniqueDiscoveryCount()<route.unlock||!activeMonsters().some(m=>m.barcode===select.value&&m.level>=route.level)||selectedSquad.some(m=>m.barcode===select.value))return;
          const assigned=collection.find(m=>m.barcode===select.value);
          const specialised=Boolean(preferred&&getBattleType(assigned)===preferred);
          expeditionNotice=saveExpansion({...expansion,expedition:{route:index,barcode:select.value,baseline:uniqueDiscoveryCount(),specialised}})
            ?route.name+" started. Discover "+expeditionRequired(route,{specialised})+" new barcodes to finish."
            :"Expedition could not be started. Check progress storage and retry.";
          renderExpeditions();
          if(assigned&&expeditionActive()?.barcode===assigned.barcode&&expeditionActive()?.route===index)globalThis.window?.ScanbornWorldFX?.expedition(panel,assigned,getBattleType(assigned),route.name,false,null,()=>createArtwork(assigned,false));
        };card.append(select,start);
        if(eligible.length){
          const preview=document.createElement("p");preview.className="expedition-preview";
          const updatePreview=()=>{
            const member=eligible.find(m=>m.barcode===select.value)||eligible[0];
            const specialised=Boolean(preferred&&getBattleType(member)===preferred);
            preview.textContent="Requires "+expeditionRequired(route,{specialised})+" new discoveries"+(specialised?" · Specialisation saves "+(route.scans-expeditionRequired(route,{specialised})):"")+" · Assigned Scanborn unavailable for battle until claimed or recalled.";
          };
          select.onchange=updatePreview;updatePreview();card.append(preview);
        }
      }else{const p=document.createElement("p");p.textContent=count<route.unlock?"LOCKED · "+count+"/"+route.unlock+" discoveries · "+(route.unlock-count)+" more needed.":"Another expedition is active. Claim its reward or recall the assigned Scanborn first.";card.append(p);}
      const completions=history.routes?.[index]||0;
      if(completions){const previous=document.createElement("small");previous.textContent="Previously completed: "+completions+" time"+(completions===1?"":"s");card.append(previous);}
      if (active?.route === index) {
        card.classList.add("adventure-active-route");
        activeGroup.append(card);
      } else if (count < route.unlock) locked.append(card);
      else available.append(card);
    });
    if(activeGroup.children.length){
      const heading=document.createElement("h4");heading.textContent="Active expedition";panel.append(heading,activeGroup);
    }
    if (available.children.length){
      const heading=document.createElement("h4");heading.textContent="Unlocked routes";panel.append(heading,available);
    }
    if (locked.children.length) {
      const details = document.createElement("details");
      details.className = "adventure-details";
      const summary = document.createElement("summary");
      summary.textContent = "Locked routes (" + locked.children.length + ")";
      details.open = available.children.length === 0 && activeGroup.children.length === 0;
      details.append(summary, locked);
      panel.append(details);
    }
    const achievements=[["First Explorer",history.total||0,1],["Experienced Traveller",history.total||0,10],["Elemental Explorer",history.specialised||0,25],["Master Adventurer",history.total||0,50],["Frontier Legend",history.total||0,100],["World Explorer",expeditionRoutes.filter((_,i)=>(history.routes?.[i]||0)>0).length,expeditionRoutes.length]];
    const records = document.createElement("details");
    records.className = "adventure-details";
    const recordsHeading = document.createElement("summary");
    recordsHeading.textContent = "Expedition records and achievements";
    records.append(recordsHeading, record);
    achievements.forEach(([name,value,target])=>{const line=document.createElement("p");line.textContent=(value>=target?"🏆 ":"🔒 ")+name+" • "+Math.min(value,target)+"/"+target;records.append(line);});
    const rewards=Object.entries(history.rewards||{}).filter(([id,n])=>Object.hasOwn(itemCatalog,id)&&Number.isSafeInteger(n)&&n>0);
    if(rewards.length){const earned=document.createElement("p");earned.textContent="Lifetime expedition loot: "+rewards.map(([id,n])=>n+" "+itemCatalog[id].name).join(" · ");records.append(earned);}
    panel.append(records);
    if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();
  }
  function habitatLevel(type){const n=expansion.habitats?.[type];return Number.isInteger(n)&&n>=1&&n<=5?n:1;}
  function habitatCost(level){return [5,10,20,40][level-1]||0;}
  function renderHabitats(){
    const panel = document.getElementById("habitatPanel");
    panel.replaceChildren();
    const intro=document.createElement("p");intro.textContent="Rare Crystals: "+inventory.crystal+" • Collect matching Scanborn and scan for upgrade materials.";panel.append(intro);
    const cards = document.createElement("div");
    cards.className = "adventure-card-grid";
    panel.append(cards);
    for(const type of standardTypes){
      const label=battleTypeNames[type]+" Habitat";
      const residents=collection.filter(m=>getBattleType(m)===type),level=habitatLevel(type),cost=habitatCost(level);
      const card=document.createElement("article");card.className="adventure-card type-"+type;
      const title=document.createElement("h3");title.textContent=label+" • Level "+level+"/5";
      const info=document.createElement("p");info.textContent=residents.length+" matching Scanborn • "+(level===5?"Fully upgraded":"Next level: "+cost+" Rare Crystals and "+(level*3)+" matching Scanborn");
      const roster=document.createElement("p");roster.textContent=residents.slice(0,6).map(m=>m.nickname||m.name).join(" • ")+(residents.length>6?" • +"+(residents.length-6)+" more":"");
      const button=document.createElement("button");button.textContent=level===5?"MAX LEVEL":"UPGRADE HABITAT";button.disabled=level===5||residents.length<level*3||inventory.crystal<cost||!inventoryWritable||!expansionWritable;
      card.dataset.habitatState=level===5?"max":button.disabled?"locked":"ready";
      const progress=document.createElement("progress");progress.max=5;progress.value=level;progress.setAttribute("aria-label",label+" level");
      button.onclick=()=>{
        if(habitatLevel(type)!==level||level>=5||!inventoryWritable||!expansionWritable||inventory.crystal<cost||collection.filter(m=>getBattleType(m)===type).length<level*3)return;
        if(!confirm("Upgrade "+label+" for "+cost+" Rare Crystals?"))return;
        const before=inventory.crystal;
        try{gameStorage.setItem(inventoryKey,JSON.stringify({...inventory,crystal:before-cost}));}catch(e){alert("Upgrade could not be saved.");return;}
        inventory.crystal=before-cost;
        if(!saveExpansion({...expansion,habitats:{...expansion.habitats,[type]:level+1}})){
          try{gameStorage.setItem(inventoryKey,JSON.stringify({...inventory,crystal:before}));inventory.crystal=before;}catch(e){inventoryWritable=false;alert("Crystal refund failed. Keep your backup.");}
        }else rewardCelebration("HABITAT UPGRADED!",label+" • Level "+(level+1),2,"✦");
        renderHabitats();
      };
      card.append(title,progress,info,roster,button);cards.append(card);
    }
  }
  // Story progression is derived from the existing save, not a second reward or unlock ledger.
  const storyChapters = Object.freeze([
    {title:"The First Signal",speaker:"Genesis Lab",brief:"A signal has appeared inside everyday barcodes. Behind it lies a world of living Scanborn. Your first companion is your link to that world.",goal:"Discover a companion and win your first battle.",clear:"Your companion responds to the signal. Genesis Lab registers you as a Seeker.",action:"Begin your hunt"},
    {title:"Echoes in the Static",speaker:"Genesis Lab",brief:"The Rift Scanner is detecting supplies, creatures and dangerous wild encounters. Study three different discoveries to trace the interference to Tidal Coast.",goal:"Record three unique discoveries.",clear:"The readings reveal four elemental anchors. Keeper Marina is waiting at the coast.",action:"Open Rift Scanner"},
    {title:"The Tide Awakens",speaker:"Keeper Marina",brief:"The coastal anchor is unstable. Abyssal Sovereign guards it, and the local rivals will test whether your squad is ready. Win their challenge to restore the Tidal Crest.",goal:"Clear Tidal Coast and earn its medal.",clear:"The Tidal Crest stabilises the coast. A pulse of heat points towards Ember Crater.",action:"Challenge Tidal Coast"},
    {title:"Heart of the Crater",speaker:"Warden Cinder",brief:"The second anchor is buried beneath volcanic rock. The Crater Tyrant is defending it. Use your squad's strengths and weaknesses to withstand the heat.",goal:"Clear Ember Crater and earn its medal.",clear:"The Ember Crown reveals a third signal beneath Verdant Hollow.",action:"Challenge Ember Crater"},
    {title:"The Buried Truth",speaker:"Guardian Terra",brief:"Ancient relics show that Seekers once protected the link between worlds. The Ancient Sentinel challenges anyone who approaches the third anchor. Genesis Lab can help you understand the relics.",goal:"Clear Verdant Hollow and earn its medal.",clear:"The Verdant Relic confirms the anchors were built to contain a disturbance, not control Scanborn.",action:"Challenge Verdant Hollow"},
    {title:"Beyond the Storm",speaker:"Master Volt",brief:"All remaining interference converges at Storm Spire. The Storm Overlord guards the final anchor. Recover its emblem and bring the four signals together.",goal:"Clear Storm Spire and earn its medal.",clear:"The four anchors resonate. Champion Astra calls you to the Grand Championship to test their stability.",action:"Challenge Storm Spire"},
    {title:"The United Signal",speaker:"Champion Astra",brief:"The four anchors respond to trust and teamwork. Prove that a Seeker can unite different Scanborn by defeating Astra's four elite opponents. The final trial will stabilise the connection between worlds.",goal:"Win the Grand Championship, then defeat Director Veyr.",clear:"Veyr has fallen and the anchors are in harmony. The rifts remain open, but their guardians now stand with the Seekers. You are the Grand Champion.",action:"Enter Grand Championship"}
  ]);
  const storyScenes = Object.freeze([
  {
    "intro": [
      [
        "Dr. Lyra",
        "Welcome to Genesis Lab, Seeker. Your scanner can hear a world that ours has forgotten."
      ],
      [
        "Riven",
        "Another rookie? Fine. Let's see whether your first companion can hold its own."
      ],
      [
        "Dr. Lyra",
        "You do not need to force a bond. Discover your companion, then try the training arena."
      ]
    ],
    "outro": [
      [
        "Riven",
        "Not bad. I suppose I'll have to train harder."
      ],
      [
        "Dr. Lyra",
        "Your battle produced a stable signal. Keep scanning; we need to understand what is changing."
      ]
    ]
  },
  {
    "intro": [
      [
        "Dr. Lyra",
        "Three distinct readings will let us triangulate the interference. Supplies and wild signals count, too."
      ],
      [
        "Unknown transmission",
        "The anchors are failing. You have no idea what your scanner has awakened."
      ],
      [
        "Riven",
        "That sounded like a warning. Or a threat. Either way, I'm heading to the coast."
      ]
    ],
    "outro": [
      [
        "Dr. Lyra",
        "The signals form a network of four anchors. Tidal Coast is the nearest."
      ],
      [
        "Keeper Marina",
        "Come quickly. The tide is moving against the wind."
      ]
    ]
  },
  {
    "intro": [
      [
        "Keeper Marina",
        "The sea has stopped obeying the moon. Abyssal Sovereign is protecting the anchor, not attacking it."
      ],
      [
        "Riven",
        "I thought strength was enough. Marina says I need a team that covers my weaknesses."
      ],
      [
        "Keeper Marina",
        "Show the guardian you can protect the coast. The Tidal Crest will answer your victory."
      ]
    ],
    "outro": [
      [
        "Keeper Marina",
        "The waters are calming. Take the Tidal Crest."
      ],
      [
        "Unknown transmission",
        "One anchor restored. Three still open. Your victories are only delaying the inevitable."
      ]
    ]
  },
  {
    "intro": [
      [
        "Warden Cinder",
        "Someone has been drawing energy from the crater. The Crater Tyrant has been holding back the overflow."
      ],
      [
        "Dr. Lyra",
        "The extraction signature matches the mysterious transmission. I found an old research record: Director Veyr."
      ],
      [
        "Riven",
        "If Veyr is taking their energy, we need to stop him, not blame the guardians."
      ]
    ],
    "outro": [
      [
        "Warden Cinder",
        "The Ember Crown is yours. The mountain is cooling."
      ],
      [
        "Director Veyr",
        "I will not leave the future of two worlds to chance. The anchors belong under one will."
      ]
    ]
  },
  {
    "intro": [
      [
        "Guardian Terra",
        "Long ago the Seekers built these anchors to let two worlds coexist. They never belonged to one person."
      ],
      [
        "Director Veyr",
        "I watched a rift destroy a settlement. Freedom without control is a risk neither world can afford."
      ],
      [
        "Dr. Lyra",
        "His fear is real, but forcing every Scanborn to obey would destroy what the anchors protect."
      ],
      [
        "Guardian Terra",
        "Recover the Verdant Relic. Let the Ancient Sentinel judge your intentions."
      ]
    ],
    "outro": [
      [
        "Guardian Terra",
        "The relic confirms it: trust, not domination, stabilises the connection."
      ],
      [
        "Riven",
        "I wanted to be the strongest Seeker. Now I want to be someone my squad can trust."
      ]
    ]
  },
  {
    "intro": [
      [
        "Master Volt",
        "Veyr is trying to synchronise the four anchors from Storm Spire. The final guardian is resisting."
      ],
      [
        "Director Veyr",
        "Join me. With one command we can end every dangerous rift forever."
      ],
      [
        "Riven",
        "We can protect people without taking away every Scanborn's freedom."
      ],
      [
        "Master Volt",
        "Win the Storm Emblem. Together the crests can oppose Veyr's signal."
      ]
    ],
    "outro": [
      [
        "Master Volt",
        "The four anchors are aligned. But Veyr has locked their resonance to his control signal."
      ],
      [
        "Champion Astra",
        "Bring them to the Championship. Our elite squads can generate a stronger, united signal."
      ]
    ]
  },
  {
    "intro": [
      [
        "Champion Astra",
        "The Championship is more than a tournament today. Every challenger is helping us counter Veyr's signal."
      ],
      [
        "Director Veyr",
        "You would trust the world to a handful of companions?"
      ],
      [
        "Riven",
        "Not just a handful. Every Seeker we've met is standing with us."
      ],
      [
        "Champion Astra",
        "Defeat my elite squad, then confront Veyr. Let the anchors hear the strength of a freely formed bond."
      ]
    ],
    "outro": [
      [
        "Dr. Lyra",
        "The control signal is breaking. The four anchors are stable!"
      ],
      [
        "Director Veyr",
        "I thought control was the only way to keep us safe. Perhaps I was wrong."
      ],
      [
        "Champion Astra",
        "You have earned the title Grand Champion. Protect the connection, Seeker."
      ]
    ]
  }
]);
  const storyEpilogue = Object.freeze([["Riven","So, Grand Champion. Think you can beat me to the top of the Battle Tower?"],["Dr. Lyra","New signals are arriving from beyond the mapped regions. Some are unlike anything in our records."],["Champion Astra","Your journey is yours now. Help your fellow Seekers, explore the frontier and discover the unseen."]]);
  const storyPortraits = Object.freeze({
    "Riven": {src:"assets/story/riven.webp",theme:"riven"},
    "Dr. Lyra": {src:"assets/story/lyra.webp",theme:"lyra"},
    "Director Veyr": {src:"assets/story/veyr.webp",theme:"veyr"},
    "Keeper Marina": {src:"assets/story/marina.webp",theme:"marina"},
    "Warden Cinder": {src:"assets/story/cinder.webp",theme:"cinder"},
    "Guardian Terra": {src:"assets/story/terra.webp",theme:"terra"},
    "Master Volt": {src:"assets/story/volt.webp",theme:"volt"},
    "Champion Astra": {src:"assets/story/astra.webp",theme:"astra"}
  });
  function storyDialogue(lines,label){
    const scene=document.createElement("section");scene.className="inventory-card story-dialogue";scene.setAttribute("aria-label",label);
    const title=document.createElement("h4");title.textContent=label;
    const layout=document.createElement("div");layout.className="story-dialogue-layout";
    const portrait=document.createElement("div");portrait.className="story-dialogue-portrait";portrait.hidden=true;
    const copy=document.createElement("div");copy.className="story-dialogue-copy";
    const speaker=document.createElement("strong");
    const line=document.createElement("p");line.setAttribute("aria-live","polite");line.setAttribute("aria-atomic","true");
    const count=document.createElement("p");count.className="story-dialogue-count";
    const controls=document.createElement("div");controls.className="story-dialogue-controls";
    let index=0, activePortrait=null, portraitImage=null;
    const previous=storyButton("Previous",()=>{index=Math.max(0,index-1);draw();});
    const next=storyButton("Next dialogue",()=>{if(index+1<lines.length){index++;draw();}else{index=-1;draw();}});
    function draw(){
      const complete=index<0;
      const name=complete?"Transmission complete":lines[index][0];
      speaker.textContent=name;
      line.textContent=complete?"You can continue your objective or replay the conversation.":lines[index][1];
      count.textContent=complete?lines.length+"/"+lines.length:(index+1)+"/"+lines.length;
      const artwork=!complete&&Object.hasOwn(storyPortraits,name)?storyPortraits[name]:null;
      scene.dataset.speaker=artwork?artwork.theme:"neutral";
      if(artwork!==activePortrait){
        activePortrait=artwork;portraitImage=null;portrait.replaceChildren();portrait.hidden=true;
        if(artwork){
          const img=document.createElement("img");
          img.alt="";img.loading="lazy";img.decoding="async";
          portraitImage=img;
          img.addEventListener("error",()=>{if(portraitImage===img)portrait.hidden=true;});
          img.src=artwork.src;
          portrait.append(img);portrait.hidden=false;
        }
      }
      previous.disabled=complete||index===0;
      next.hidden=complete;
      skip.textContent=complete?"Replay dialogue":"Skip dialogue";
      globalThis.window?.ScanbornTransitions?.dialogue(scene,portrait,line);
      globalThis.window?.ScanbornPolishFX?.story(scene,portrait);
    }
    const skip=storyButton("Skip dialogue",()=>{index=index<0?0:-1;draw();});
    copy.append(speaker,line);layout.append(portrait,copy);
    controls.append(previous,next,skip);scene.append(title,layout,count,controls);draw();return scene;
  }
  const storyBattleGreetings = Object.freeze({
    "Keeper Marina":["Stay calm, Seeker. The tide rewards patience and a well-prepared squad.","You have earned the Tidal Coast's respect."],
    "Warden Cinder":["Let me see the strength of your bond. Even the hottest flame needs discipline.","Well fought! Your squad has proven its resolve."],
    "Guardian Terra":["Stand firm, but know when to adapt. The earth teaches us both.","The Ancient Sentinel acknowledges your strength."],
    "Master Volt":["Think ahead. A single well-timed move can turn a whole battle.","Excellent work, Seeker. You read the rhythm of the battle."],
    "Champion Astra":["Bring your best. A champion is measured by the trust of their companions.","A worthy victory. Carry that strength into your next challenge."]
  });
  function storyBattleCharacter(regionIndex,championship){
    return championship===true?"Champion Astra":Number.isInteger(regionIndex)&&regionIndex>=0&&regionIndex<regions.length?regions[regionIndex].trainer:null;
  }
  function renderStoryBattlePortrait(host,regionIndex,championship,victory=false){
    if(!host)return;
    const speaker=storyBattleCharacter(regionIndex,championship);
    const greeting=speaker&&Object.hasOwn(storyBattleGreetings,speaker)?storyBattleGreetings[speaker]:null;
    const key=greeting?speaker+(victory?":victory":":intro"):"";
    host.hidden=!greeting;
    if(host.dataset.character===key)return;
    host.dataset.character=key;
    host.replaceChildren();
    if(greeting)host.append(storyDialogue([[speaker,greeting[victory?1:0]]],victory?"Opponent's response":"Meet your challenger"));
  }
  // Optional story trials reuse the existing battle engine and atomic equipment claim ledger.
  const storyTrials=[
    {name:"Riven",title:"Riven's first challenge",level:5,types:["fire"],gear:"fang",tier:1},
    {name:"Corrupted Signal",title:"Corrupted Signal",level:10,types:["electric"],gear:"armour",tier:1},
    {name:"Riven",title:"Riven's rematch",level:25,types:["water","fire","earth"],gear:"fang",tier:2},
    {name:"Veyr's extraction squad",title:"Extraction squad",level:35,types:["fire","earth","electric"],gear:"armour",tier:2},
    {name:"Veyr's elite squad",title:"Elite squad",level:50,types:["earth","electric","water"],gear:"fang",tier:3},
    {name:"Director Veyr",title:"The final confrontation",level:65,types:["water","fire","electric"],gear:"armour",tier:4}
  ];
  const campaignChapterLimit=PUBLIC_BETA_CONTENT_LIMITS?3:storyChapters.length;
  const campaignTrialLimit=PUBLIC_BETA_CONTENT_LIMITS?3:storyTrials.length;
  let selectedStoryTrial=null;
  function storyTrialCode(i){return "STORY-TRIAL-"+i;}
  function storyTrialUnlocked(i){
    return expansionWritable&&Number.isInteger(i)&&i>=0&&i<campaignTrialLimit&&
      (i===0?missionState.lifetimeWins>0||regionClears>0||championshipWins>0:i===1?uniqueDiscoveryCount()>=3||regionClears>0||championshipWins>0:i===5?championshipWins>0:regionClears>=i-1);
  }
  function storyTrialLockReason(i){
    if(!expansionWritable)return "Progress storage unavailable.";
    if(i>=campaignTrialLimit)return "Available in the full release.";
    if(storyTrialUnlocked(i))return "";
    if(i===0)return "Win your first battle (or clear a region).";
    if(i===1)return "Discover 3 unique barcodes ("+Math.min(3,uniqueDiscoveryCount())+"/3) or clear a region.";
    if(i===5)return "Win the Grand Championship first.";
    return "Clear "+(i-1)+" regions ("+regionClears+"/"+(i-1)+"). Next: "+regions[Math.min(regionClears,regions.length-1)].name+".";
  }
  function selectStoryTrial(i){
    if(!storyTrialUnlocked(i)||barcodeClaimed(storyTrialCode(i))||pendingWildEncounter||secureWildPending())return;
    selectBattleMode("arena");if(currentSection!=="battleSection")return;
    selectedStoryTrial=i;renderBattleSelection();showBattleSetupStep("squad",true);
  }
  function storyProgress(){
    const reliable=regionWritable&&bossMedalsWritable&&championshipWritable&&missionsWritable&&collectionWritable&&expansionWritable;
    if(!reliable)return {available:false,done:[],current:0};
    const veteran=regionClears>0||championshipWins>0;
    const trialDone=i=>barcodeClaimed(storyTrialCode(i));
    const done=[(veteran||missionState.lifetimeWins>0)&&trialDone(0),(veteran||uniqueDiscoveryCount()>=3)&&trialDone(1),
      ...regions.map((_,i)=>regionClears>i&&bossMedals.has(i)&&(i===0?trialDone(2):i===1?trialDone(3):i===3?trialDone(4):true)),championshipWins>0&&trialDone(5)].slice(0,campaignChapterLimit);
    const next=done.indexOf(false);
    return {available:true,done,current:next<0?campaignChapterLimit:next};
  }
  function storyButton(label,action){
    const button=document.createElement("button");button.type="button";button.textContent=label;
    button.addEventListener("click",()=>{
      if(secureWildPending()||pendingWildEncounter){window.showSection("battleSection");return;}
      action();
    });
    return button;
  }
  function openStory(){
    window.showSection("adventureSection");
    if(currentSection==="adventureSection")renderAdventure("story",true);
  }
  function nextStoryTrial(index){
    const i=({0:0,1:1,2:2,3:3,5:4,6:5})[index];
    return i!==undefined&&storyTrialUnlocked(i)&&!barcodeClaimed(storyTrialCode(i))?i:null;
  }
  function storyAction(index){
    if(PUBLIC_BETA_CONTENT_LIMITS&&(!Number.isInteger(index)||index<0||index>=campaignChapterLimit))return;
    const trial=nextStoryTrial(index);
    if(trial!==null){selectStoryTrial(trial);return;}
    if(index===0){
      if(!activeMonsters().length){window.showSection("scannerSection");return;}
      if(!missionState.lifetimeWins&&firstBattleMonster()){startFirstBattle();return;}
      window.showSection("battleSection");
      if(currentSection==="battleSection")selectBattleMode("standard");
    }else if(index===1)window.showSection("scannerSection");
    else if(index>=2&&index<=5){
      window.showSection("battleSection");
      if(currentSection==="battleSection")selectRegion(index-2);
    }else if(index===6)selectBattleMode("championship");
    else selectBattleMode("tower");
  }
  function ensureStoryUI(){
    const menu=document.getElementById("adventureMenu");
    if(!menu)return null;
    let section=document.getElementById("adventureStory");
    if(section)return section;
    const button=storyButton("Story mode",()=>renderAdventure("story",true));
    button.id="adventureStoryButton";button.className="adventure-menu-card";
    button.replaceChildren();
    const title=document.createElement("strong");title.textContent="Story mode";
    const note=document.createElement("span");note.id="adventureStoryNote";
    const progress=document.createElement("progress");progress.id="adventureStoryMenuProgress";progress.setAttribute("aria-label","Story chapters completed");progress.hidden=true;
    button.append(title,note,progress);menu.prepend(button);
    section=document.createElement("section");section.id="adventureStory";section.hidden=true;
    section.setAttribute("aria-labelledby","adventureStoryHeading");
    const heading=document.createElement("h3");heading.id="adventureStoryHeading";heading.tabIndex=-1;heading.textContent="Story • The United Signal";
    const body=document.createElement("div");body.id="adventureStoryBody";
    section.append(heading,body);menu.after(section);
    return section;
  }
  function renderStoryHome(){
    const anchor=document.getElementById("homeScanner");
    if(!anchor)return;
    let card=document.getElementById("homeStory");
    if(!card){
      card=document.createElement("section");card.id="homeStory";card.className="inventory-card";
      const title=document.createElement("h2");title.textContent="The United Signal";
      const text=document.createElement("p");text.id="homeStoryNote";
      const progress=document.createElement("progress");progress.id="homeStoryProgress";progress.setAttribute("aria-label","Story chapters completed");
      const count=document.createElement("small");count.id="homeStoryProgressText";
      card.append(title,text,progress,count,storyButton("Continue story",openStory));anchor.after(card);
    }
    const state=storyProgress();
    document.getElementById("homeStoryNote").textContent=!state.available?"Story progress unavailable. Check your save.":
      state.current===campaignChapterLimit?(PUBLIC_BETA_CONTENT_LIMITS?"Beta story complete • More chapters in the full release":"Main story complete • Explore the frontier"):"Chapter "+(state.current+1)+" of "+campaignChapterLimit+" • "+storyChapters[state.current].title;
    const bar=document.getElementById("homeStoryProgress"),label=document.getElementById("homeStoryProgressText");
    if(bar&&label){
      bar.hidden=label.hidden=!state.available;
      if(state.available){const complete=state.done.filter(Boolean).length;bar.max=campaignChapterLimit;bar.value=complete;label.textContent=complete+" / "+campaignChapterLimit+" chapters completed";}
    }
  }
  function renderMythicalStory(){
    const card=document.createElement("section");card.className="inventory-card";
    const title=document.createElement("h3");title.textContent="Post-game • The Mythical Awakening";card.append(title);
    const claims=Object.values(expansion.claims);
    const relics=claims.filter(r=>r.kind==="fragment"||r.kind==="key").length;
    const expeditions=expansion.expeditionHistory?.total||0;
    const awakened=mythicalFamilies.filter(f=>barcodeClaimed("MYTHICAL-"+f.id)||[...collection,...donatedMonsters].some(m=>m.familyId===f.id&&m.rarity==="Mythical")).length;
    const stages=[
      {title:"8 — The ancient message",done:relics>=3,goal:"Discover three ancient relic fragments or keys",progress:Math.min(3,relics)+"/3",action:"Investigate the signals",go:()=>window.showSection("scannerSection"),lines:[["Dr. Lyra","Veyr's control signal has revealed a much older transmission. Three relic readings should help us decode it."],["Riven","Let's find out who sent it."]]},
      {title:"9 — Beyond the mapped world",done:expeditions>=3,goal:"Complete three expeditions",progress:Math.min(3,expeditions)+"/3",action:"Open expeditions",go:()=>renderAdventure("expeditions",true),lines:[["Dr. Lyra","Four ancient guardians are mentioned in the relics. Send your companions to investigate the frontier."]]},
      {title:"10 — The four guardians",done:awakened===mythicalFamilies.length,goal:"Awaken all four Mythical Scanborn",progress:awakened+"/"+mythicalFamilies.length,action:"Open inventory",go:()=>{inventoryCategory="essence";window.showSection("inventorySection");renderInventory();},lines:[["Champion Astra","Lavathan, Krakenor, Oaklord and Thundoraptor are the original guardians. Their essence can restore their connection to our world."]]},
      {title:"11 — The eternal signal",done:towerBest()>=25,goal:"Clear Battle Tower floor 25",progress:Math.min(25,towerBest())+"/25",action:"Challenge the Battle Tower",go:()=>selectBattleMode("tower"),lines:[["Riven","The guardians have returned. Now let's prove we can protect the frontier together."]]}
    ];
    const next=stages.findIndex(s=>!s.done);
    stages.forEach((s,i)=>{const row=document.createElement("div");const h=document.createElement("h4");h.textContent=(s.done?"✓ ":i===next?"◆ ":"🔒 ")+s.title;row.append(h);if(i===next){const p=document.createElement("p");p.textContent=s.goal+" • "+s.progress;row.append(storyDialogue(s.lines,"Frontier transmission"),p,storyButton(s.action,s.go));if(i===2)mythicalFamilies.forEach(f=>{const p=document.createElement("p");const n=claims.filter(r=>r.kind==="essence"&&r.family===f.id).length;p.textContent=f.forms[0].name+" • "+Math.min(50,n)+"/50 essence";row.append(p);});}card.append(row);});
    if(next<0)card.append(storyDialogue([["Dr. Lyra","All four guardians have returned and the frontier is secure. The eternal signal is yours to protect."]],"Final transmission"));
    return card;
  }
  function renderStory(){
    const root=document.getElementById("adventureStoryBody");
    if(!root)return;
    root.replaceChildren();
    const state=storyProgress();
    const paragraph=(text)=>{const p=document.createElement("p");p.textContent=text;return p;};
    if(!state.available){root.append(paragraph("Story progress is unavailable. Your saved progress has not been changed."));return;}
    const finished=state.current===campaignChapterLimit;
    const progress=document.createElement("progress");progress.max=campaignChapterLimit;progress.value=state.done.filter(Boolean).length;progress.setAttribute("aria-label","Story chapters completed");progress.style.width="100%";
    root.append(paragraph(progress.value+"/"+progress.max+" chapters completed • Seeker Rank "+hunterRank(hunterPoints()).rank),progress);
    const card=document.createElement("article");card.className="inventory-card adventure-current-chapter";
    const h=document.createElement("h3");h.textContent=finished?(PUBLIC_BETA_CONTENT_LIMITS?"Beta story complete":"Epilogue: The Unseen Frontier"):"Chapter "+(state.current+1)+" — "+storyChapters[state.current].title;
    card.append(h);
    let recap=null;
    if(state.current>0&&state.done[state.current-1]){
      recap=document.createElement("details");recap.className="inventory-card";const title=document.createElement("summary");title.textContent="Previous chapter • conclusion";recap.append(title,storyDialogue(storyScenes[state.current-1].outro,"After the trial"));
    }
    if(finished&&PUBLIC_BETA_CONTENT_LIMITS){
      card.append(paragraph("You have completed all three beta chapters. The United Signal continues in the full release. Your progress and Scanborn are saved."),storyButton("Continue exploring",()=>renderAdventure("menu",true)));
    }else if(finished){
      card.append(storyDialogue(storyEpilogue,"Frontier transmission"),paragraph("The world is safe for now, but the rifts hold more secrets. Discover new Scanborn, master the Battle Tower and work with other Seekers."),
        paragraph("Highest tower floor: "+towerBest()),storyButton("Challenge the Battle Tower",()=>storyAction(storyChapters.length)));
    }else{
      const chapter=storyChapters[state.current];
      const objective=paragraph("Objective: "+chapter.goal);objective.className="adventure-objective";card.append(objective);
      if(state.current===1)card.append(paragraph(Math.min(3,uniqueDiscoveryCount())+"/3 unique discoveries"));
      if(state.current>=2&&state.current<=5)card.append(paragraph("Recommended: level 25+ and a squad of three. Train or play Standard Arena if needed."));
      const trial=nextStoryTrial(state.current);
      if(trial!==null)card.append(paragraph("Next story objective: "+storyTrials[trial].title+" • Level "+storyTrials[trial].level));
      card.append(storyButton(trial!==null?"Challenge "+storyTrials[trial].title:chapter.action,()=>storyAction(state.current)));
      card.append(paragraph(chapter.speaker+" — "+chapter.brief),storyDialogue(storyScenes[state.current].intro,"Incoming transmission"));
    }
    root.append(card);
    if(recap)root.append(recap);
    if(finished&&!PUBLIC_BETA_CONTENT_LIMITS)root.append(renderMythicalStory());
    const trials=document.createElement("details");trials.className="inventory-card";
    const trialHeading=document.createElement("summary");trialHeading.textContent="Story encounters • "+storyTrials.slice(0,campaignTrialLimit).filter((_,i)=>barcodeClaimed(storyTrialCode(i))).length+"/"+campaignTrialLimit;trials.append(trialHeading);
    storyTrials.slice(0,campaignTrialLimit).forEach((trial,i)=>{const done=barcodeClaimed(storyTrialCode(i));const row=document.createElement("div");row.append(paragraph(trial.title+" • Level "+trial.level+" • "+(done?"Completed":storyTrialUnlocked(i)?"Available":"Locked · "+storyTrialLockReason(i))));const button=storyButton(done?"Reward collected":"Challenge",()=>selectStoryTrial(i));button.disabled=done||!storyTrialUnlocked(i);row.append(button);trials.append(row);});root.append(trials);
    const journal=document.createElement("details");journal.className="inventory-card adventure-chapter-journal";
    const summary=document.createElement("summary");summary.textContent="Chapter journal";journal.append(summary);
    storyChapters.slice(0,campaignChapterLimit).forEach((chapter,i)=>{
      const row=document.createElement("section");row.className=state.done[i]?"chapter-complete":i===state.current?"chapter-current":"chapter-locked";const heading=document.createElement("h4");
      heading.textContent=(state.done[i]?"✓ ":i===state.current?"◆ ":"🔒 ")+(i+1)+". "+chapter.title;row.append(heading);
      if(state.done[i]&&i<=state.current){
        row.append(paragraph(chapter.clear));
        const replay=document.createElement("details");const title=document.createElement("summary");title.textContent="Replay chapter conversations";
        replay.append(title,storyDialogue(storyScenes[i].intro,"Opening transmission"),storyDialogue(storyScenes[i].outro,"Chapter conclusion"));row.append(replay);
      }else if(i===state.current)row.append(paragraph(chapter.goal));
      journal.append(row);
    });root.append(journal);
    const side=document.createElement("details");side.className="inventory-card";
    const sideTitle=document.createElement("summary");sideTitle.textContent="Seeker fieldwork • optional side activities";side.append(sideTitle);
    const activities=[
      ["Scanner and wild encounters","Investigate rift signals and secure discoveries. Resolve any mandatory wild encounter.","scannerSection"],
      ["Standard Arena","Earn squad EXP and prepare for the regional trials.","battleSection"],
      ["Rival Trainers","Practice team tactics against stronger opponents.","rival"],
      ["Training and equipment","Improve your squad with training, gear and supplies.","trainingSection"],
      ["Genesis Lab","Study species, genetics and relic fragments to understand the anchors.","researchSection"],
      ["Expeditions","Send your companions on field research.","expeditions"],
      ["Elemental habitats","Build safe homes for your collected Scanborn.","habitats"],
      ["Breeding Centre","Research inherited traits and incubate new companions.","breedingSection"],
      ["Missions and achievements","Earn existing mission rewards while exploring.","missionsSection"],
      ["Seeker ranks","Claim your personal rank rewards.","profileSection"],
      ["Market and supplies","Use earned Honour Coins to prepare for the next trial.","marketplaceSection"],
      ["Seeker Clubs","Find a club, visit the board and hunt together.","hunterClubsSection"],
      ["Community Hunt","Contribute discoveries to the wider Seeker network.","communityHuntSection"],
      ["Live Seeker Arena","Test your squad against other Seekers; online play is never required for the main story.","live"]
    ];
    for(const [label,description,target] of activities){
      const item=document.createElement("div");item.append(paragraph(description),storyButton(label,()=>{
        if(target==="rival"||target==="battleSection")selectBattleMode(target==="rival"?"rival":"standard");
        else if(target==="expeditions"||target==="habitats")renderAdventure(target,true);
        else if(target==="live"){window.showSection("battleSection");if(currentSection==="battleSection")document.getElementById("liveSeekerArenaButton")?.click();}
        else window.showSection(target);
      }));side.append(item);
    }
    root.append(side);
  }

  const adventureViewKey="scanbornAdventureViewV1";
  const adventureViews={story:"Story",regions:"Elemental Regions",expeditions:"Expeditions",habitats:"Elemental Habitats"};
  function lastAdventureView(){
    try{const view=gameStorage.getItem(adventureViewKey);return Object.hasOwn(adventureViews,view)?view:null;}catch{return null;}
  }
  function adventureMenuProgress(id,value,max,label){
    const bar=document.getElementById(id);
    if(!bar)return;
    bar.hidden=!Number.isFinite(value)||!Number.isFinite(max)||max<=0;
    if(!bar.hidden){bar.max=max;bar.value=Math.max(0,Math.min(value,max));if(label)bar.setAttribute("aria-label",label);}
  }
  function renderAdventure(view = "menu", focus = false) {
    if(view!=="menu"&&!Object.hasOwn(adventureViews,view))view="menu";
    prepareStory(view==="menu"||view==="story");
    renderAdventurePage(view,focus);
  }
  function prepareStory(visible=false) {
    // Pass only this adventure’s local slot. Legacy chapter, economy and cloud keys stay untouched.
    if(!lostChart && window.ScanbornLostChart){
      const key=PUBLIC_BETA_CONTENT_LIMITS?"scanbornLostChartBetaV1":"scanbornLostChartV1";
      lostChart=window.ScanbornLostChart({
        coveSound:kind=>playCoveSound(kind),
        moonReward:(id,mode)=>moonReward(id,mode),
        beta:PUBLIC_BETA_CONTENT_LIMITS,
        reducedMotion:reducedMotionRequested,
        read:()=>gameStorage.getItem(key),
        write(value){
          gameStorage.setItem(key,value);
          if(!PUBLIC_BETA_CONTENT_LIMITS)radiantStones?.checkStory();
        },
        stoneStatus:()=>radiantStones?.status()||"guest",
        canPlay(){
          if(onlineNativeActive||scannerRevealActive||scannerStarting||scannerBusy)return false;
          if(currentSection==="battleSection"&&currentBattle&&!battleFinished&&battleArena.style.display==="block")return false;
          if(document.getElementById("useCloudSave")?.hidden===false||document.getElementById("useDeviceSave")?.hidden===false)return false;
          if(secureWildPending()||pendingWildEncounter||expansion.pendingWildBarcode){
            window.showSection("battleSection");return false;
          }
          // Use the ordinary navigation path for camera teardown, animations and auto battle.
          if(currentSection==="scannerSection"||currentSection==="battleSection"){
            window.showSection("homeSection");
            if(currentSection!=="homeSection")return false;
          }
          return true;
        },
        battle(id,finished,preview){return startStoryBattle(id,finished,preview);},
        party:(action,input)=>storyParty(action,input),
        plan:id=>storyOpponentPlan(id),
        details:()=>({
          wins:missionState.lifetimeWins,discoveries:uniqueDiscoveryCount(),
          name:expansion.profile?.name||"Seeker",firstHunt:firstHuntAvailable(),
          starterClaimed:firstHuntClaimed(),
          starterTideclaw:collection.some(m=>m.barcode===firstHuntMonsterId&&m.name==="Tideclaw"),
          owned:collection.length,seen:visibleBestiaryForms().size,total:dexRoster.length
        }),
        visit(key){
          // The world may request only the existing First Hunt screen. It
          // cannot grant a monster or bypass the normal scan/save guards.
          if(key==="starter"){
            if(!firstHuntAvailable())return false;
            window.showSection("firstHuntSection");
            return currentSection==="firstHuntSection";
          }
          const destinations={
            dex:"bestiarySection",monsters:"collectionSection",bag:"inventorySection",
            scanner:firstHuntAvailable()?"firstHuntSection":"scannerSection",
            battles:"battleSection",seeker:"profileSection",missions:"missionsSection",
            lab:"researchSection",training:"trainingSection",market:"marketplaceSection",
            tokens:"marketplaceSection",
            breeding:"breedingSection",clubs:"hunterClubsSection",hunt:"communityHuntSection",
            adventure:"adventureSection",options:"settingsSection",help:"helpSection",
            dashboard:"homeSection",more:"moreSection"
          };
          if(key==="reserve"){window.openMonsterReserve();return true;}
          if(!Object.hasOwn(destinations,key))return false;
          if(key==="tokens"&&!tokenMarket)return false;
          window.showSection(destinations[key],key==="tokens"?"tokens":undefined);
          // The entry screen's parent is the story, even after several different menu visits.
          if(currentSection===destinations[key]){
            returnTrail=[];
            document.getElementById("secondaryPageNav").hidden=true;
            window.scrollTo?.(0,0);
          }
          return true;
        }
      });
    }
    lostChart?.show(visible);
  }
  function renderAdventurePage(view,focus){
    const resume=document.getElementById("adventureResume");
    const quickNav=document.getElementById("adventureQuickNav");
    if(view!=="menu"){
      try{if(lastAdventureView()!==view)gameStorage.setItem(adventureViewKey,view);}catch{}
    }
    const last=lastAdventureView();
    if(resume){
      resume.hidden=view!=="menu"||!last;
      resume.textContent=last?"Return to "+adventureViews[last]:"";
      resume.onclick=()=>{if(last&&currentSection==="adventureSection")renderAdventure(last,true);};
    }
    if(quickNav){
      quickNav.hidden=view==="menu";
      for(const button of quickNav.querySelectorAll?.("[data-adventure-view]")||[]){
        const active=button.dataset.adventureView===view;
        button.setAttribute("aria-current",active?"page":"false");
        button.onclick=()=>{if(currentSection==="adventureSection"&&!active)renderAdventure(button.dataset.adventureView,true);};
      }
    }
    const storySection=ensureStoryUI();
    if(storySection)storySection.hidden=view!=="story";
    document.getElementById("adventureMenu").hidden = view !== "menu";
    document.getElementById("adventureRegions").hidden = view !== "regions";
    document.getElementById("adventureExpeditions").hidden = view !== "expeditions";
    document.getElementById("adventureHabitats").hidden = view !== "habitats";
    document.getElementById("adventureBack").hidden = view === "menu";
    if (view === "story") renderStory();
    else if (view === "regions") renderAdventureRegions();
    else if (view === "expeditions") renderExpeditions();
    else if (view === "habitats") renderHabitats();
    else {
      const state=storyProgress();
      const storyNote=document.getElementById("adventureStoryNote");
      if(storyNote)storyNote.textContent=!state.available?"Progress unavailable":state.current===campaignChapterLimit?(PUBLIC_BETA_CONTENT_LIMITS?"Beta story complete":"Story complete • Epilogue"):"Chapter "+(state.current+1)+"/"+campaignChapterLimit+" · "+storyChapters[state.current].title;
      adventureMenuProgress("adventureStoryMenuProgress",state.available?state.done.filter(Boolean).length:null,campaignChapterLimit);
      document.getElementById("adventureRegionsNote").textContent = regionWritable
        ? regionDisplayCount(regionClears) + "/" + campaignRegionLimit + " regions cleared · " + (regionClears<campaignRegionLimit?regions[regionClears].name+" available":PUBLIC_BETA_CONTENT_LIMITS?"Beta region complete":"Grand Championship & Tower") : "Region progress unavailable";
      adventureMenuProgress("adventureRegionsMenuProgress",regionWritable?regionDisplayCount(regionClears):null,campaignRegionLimit);
      const active = expeditionActive();
      const route = expeditionRoutes[active?.route];
      const discoveries = uniqueDiscoveryCount();
      const available = expeditionRoutes.filter(entry => discoveries >= entry.unlock).length;
      let expeditionNote = available
        ? available + "/" + expeditionRoutes.length + " routes unlocked"
        : "First route unlocks at " + expeditionRoutes[0].unlock + " unique discoveries";
      const progress=active?expeditionProgressSummary(discoveries):null;
      if(active){
        expeditionNote=route&&progress?route.name+" · "+(progress.claimable?"Reward ready":progress.remaining?progress.remaining+" discoveries remaining":"Reward blocked"):"Expedition data unavailable";
      }
      document.getElementById("adventureExpeditionsNote").textContent = expeditionNote;
      adventureMenuProgress("adventureExpeditionsMenuProgress",active?(progress?.done??null):expansionWritable?available:null,active?(progress?.required??0):expeditionRoutes.length,active?"Active expedition discoveries":"Routes unlocked");
      const maxHabitats=standardTypes.filter(type=>habitatLevel(type)===5).length;
      const readyHabitats=inventoryWritable&&expansionWritable?standardTypes.filter(type=>{
        const level=habitatLevel(type);
        return level<5&&inventory.crystal>=habitatCost(level)&&collection.filter(m=>getBattleType(m)===type).length>=level*3;
      }).length:0;
      document.getElementById("adventureHabitatsNote").textContent = !expansionWritable?"Habitat progress unavailable":(inventoryWritable?inventory.crystal+" Rare Crystals · ":"Materials unavailable · ")+(readyHabitats?readyHabitats+" upgrades available":maxHabitats+"/"+standardTypes.length+" fully upgraded");
      adventureMenuProgress("adventureHabitatsMenuProgress",expansionWritable?maxHabitats:null,standardTypes.length);
    }
    if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();
    if (focus) {
      const heading = {menu:"adventureHeading",story:"adventureStoryHeading",regions:"adventureRegionsHeading",
        expeditions:"adventureExpeditionsHeading",habitats:"adventureHabitatsHeading"}[view];
      document.getElementById(heading).focus?.({preventScroll:true});
      document.getElementById("adventureSection").scrollIntoView?.({block:"start"});
    }
  }

  document.getElementById("adventureBack").addEventListener("click", () => renderAdventure("menu", true));
  document.getElementById("adventureRegionsButton").addEventListener("click", () => renderAdventure("regions", true));
  document.getElementById("adventureExpeditionsButton").addEventListener("click", () => renderAdventure("expeditions", true));
  document.getElementById("adventureHabitatsButton").addEventListener("click", () => renderAdventure("habitats", true));
  document.getElementById("adventureTowerButton").addEventListener("click", () => selectBattleMode("tower"));

  function renderAdventureRegions() {
    renderChampionship();
    document.getElementById("adventureTowerInfo").textContent = towerLockReason() ||
      "Highest floor " + towerBest() + " · Next floor " + (towerBest() + 1) + " · Boss every five floors";
    document.getElementById("adventureTowerButton").disabled = PUBLIC_BETA_CONTENT_LIMITS || !championshipWins || !expansionWritable || Boolean(pendingWildEncounter);
    const list = document.getElementById("adventureRegionCards");
    list.replaceChildren();
    document.getElementById("adventureProgressLabel").textContent = regionWritable
      ? regionDisplayCount(regionClears) + "/" + campaignRegionLimit + " regions cleared"
      : "Region progress unavailable";
    document.getElementById("adventureProgress").max=campaignRegionLimit;
    document.getElementById("adventureProgress").value = regionWritable ? regionDisplayCount(regionClears) : 0;
    document.getElementById("adventureMedals").textContent = bossMedalsWritable
      ? (PUBLIC_BETA_CONTENT_LIMITS?Number(bossMedals.has(0)):bossMedals.size) + "/" + campaignRegionLimit + " medals earned" : "Medal storage unavailable";
    regions.slice(0,campaignRegionLimit).forEach((region, index) => {
      const card = document.createElement("article");
      card.className = "adventure-card type-" + region.id;
      const add = (tag, value) => {
        const el = document.createElement(tag);
        el.textContent = value;
        card.appendChild(el);
      };
      const locked = index > regionClears;
      card.classList.add("region-landscape",locked?"region-locked":index<regionClears?"region-cleared":"region-current");
      const terrain=document.createElement("div");terrain.className="region-terrain";terrain.setAttribute("aria-hidden","true");
      const island=document.createElement("div");island.className="region-island";
      const icon=document.createElement("span");icon.className="region-landmark";icon.textContent=({fire:"🌋",water:"🌊",earth:"🌲",electric:"⚡"})[region.id]||region.symbol;
      const boss=document.createElement("span");boss.className="region-boss-marker";boss.textContent=locked?"🔒":index<regionClears?"🏅":"👑";
      island.append(icon,boss);terrain.append(island);card.append(terrain);
      globalThis.window?.ScanbornWorldFX?.region(terrain,region.id);
      const waypoint=document.createElement("span");waypoint.className="region-waypoint";waypoint.textContent=String(index+1).padStart(2,"0");card.append(waypoint);
      add("h3", region.symbol + " " + region.name);
      add("strong", !regionWritable ? "UNAVAILABLE" : index < regionClears ? "CLEARED ✓" : locked ? "LOCKED" : "AVAILABLE");
      add("p", region.trainer + " • " + region.bossTitle);
      add("p", "Boss move: " + region.bossMove.toUpperCase());
      add("p", "🏅 " + region.medal + " — " + (!bossMedalsWritable ? "UNKNOWN" : bossMedals.has(index) ? "EARNED" : "NOT EARNED"));
      add("p", pendingWildEncounter?"Resolve the wild encounter first.":!regionWritable?"Region progress unavailable. Check Save & Recovery.":locked ? "Clear " + regions[index - 1].name + " to unlock." : "Defeat three rivals and the boss • Level 25+ recommended");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = locked ? "LOCKED" : index < regionClears ? "REPLAY REGION" : "CHALLENGE REGION";
      button.disabled = locked || !regionWritable || !!pendingWildEncounter;
      button.addEventListener("click", () => {
        if (pendingWildEncounter || !regionWritable || index > regionClears) return;
        window.showSection("battleSection");
        selectRegion(index);
      });
      card.appendChild(button);
      list.appendChild(card);
    });
    globalThis.window?.ScanbornWorldFX?.map(list,regionDisplayCount(regionClears),regionWritable);
    globalThis.window?.ScanbornWorldFX?.wake();
  }

  function selectRegion(index) {
    if (pendingWildEncounter || !regionWritable || index > regionClears ||
        !campaignRegionAvailable(index)) return;
    selectedStoryTrial=null;
    championshipSelected = false; towerSelected=false;
    selectedRegion = index;
    developerPracticeSelected = false;
    rivalModeSelected = false;
    renderBattleSelection();
    showBattleSetupStep("squad", true);
  }

  function saveBossMedal(index) {
    if (!bossMedalsWritable || bossMedals.has(index) || !campaignRegionAvailable(index)) return false;
    try {
      const next = [...bossMedals, index].sort((a,b) => a-b);
      gameStorage.setItem(bossMedalsKey, JSON.stringify(next));
      bossMedals.add(index);
      return true;
    } catch (error) {
      console.error("Unable to save boss medal:", error);
      return false;
    }
  }

  function renderRegions() {
    regionButtons.replaceChildren();
    regions.slice(0,campaignRegionLimit).forEach((region, index) => {
      const button = document.createElement("button");
      button.className = "region-choice type-" + region.id +
        (selectedRegion === index ? " region-selected" : "");
      const locked = index > regionClears;
      button.textContent = region.symbol + " " + region.name.toUpperCase() +
        " • " + (index < regionClears ? "CLEARED ✓" :
          locked ? "LOCKED" : index === selectedRegion ? "SELECTED" : "CHALLENGE") +
        (bossMedals.has(index) ? " 🏅" : "") + (locked?" · Clear "+regions[index-1].name+" first":"");
      button.disabled = !!pendingWildEncounter || !regionWritable || locked;
      button.addEventListener("click", () => selectRegion(index));
      regionButtons.appendChild(button);
    });
    regionStatus.textContent = !regionWritable
      ? "Region progress is unavailable: check browser storage."
      : selectedRegion !== null && !pendingWildEncounter
        ? "REGION " + (selectedRegion + 1) + "/"+campaignRegionLimit+": " +
          regions[selectedRegion].name + " — defeat three rivals and the region boss to advance!"
        :  "REGION PROGRESS: " + regionDisplayCount(regionClears) + "/"+campaignRegionLimit+" CLEARED. " +
          (pendingWildEncounter ? "Finish the wild encounter first." :
          "Challenge four-enemy regional gauntlets and earn unique boss medals.");
  }

  function saveRegionVictory(regionIndex) {
    // Only clearing the next unbeaten region unlocks progress. Repeat
    // challenges are welcome, but cannot farm new region unlocks.
    if (!regionWritable || regionIndex !== regionClears || !campaignRegionAvailable(regionIndex)) return;
    try {
      gameStorage.setItem(regionProgressKey, JSON.stringify(regionClears + 1));
      regionClears++;
    } catch (error) {
      regionWritable = false;
      console.error("Could not save completed region:", error);
    }
  }

  function renderSquadComparison(){
    const list=document.getElementById("squadComparisonList");
    const hint=document.getElementById("squadComparisonHint");
    if(!list||!hint)return;
    list.replaceChildren();
    hint.textContent=selectedSquad.length
      ? "Compare levels, elemental types, battle roles and effective combat stats. Higher values are stronger within the same stat."
      : "Select a Scanborn to compare roles, types and stats.";
    if(!selectedSquad.length)return;
    const stats=selectedSquad.map(monster=>monsterStats(monster));
    const dimensions=[["HP","hp"],["ATK","attack"],["DEF","defence"],
      ["SP.ATK","specialAttack"],["SP.DEF","specialDefence"],["SPD","speed"]];
    const best=Object.fromEntries(dimensions.map(([,key])=>[key,Math.max(...stats.map(values=>values[key]))]));
    for(const [index,monster] of selectedSquad.entries()){
      const card=document.createElement("article");
      card.className="squad-comparison-card";
      const title=document.createElement("strong");
      title.textContent="Slot "+(index+1)+": "+(monster.nickname||monster.name)+" • Lv "+monster.level;
      const detail=document.createElement("p");
      const type=getBattleType(monster),role=getRole(monster);
      detail.textContent=monster.rarity+" • "+(battleTypeNames[type]||type)+" type • "+roleInfo[role][1];
      const statGrid=document.createElement("div");
      statGrid.className="squad-comparison-stats";
      for(const [label,key] of dimensions){
        const cell=document.createElement("span");
        const value=stats[index][key];
        cell.textContent=label+" "+value;
        if(selectedSquad.length>1&&value===best[key])cell.classList.add("squad-stat-best");
        statGrid.append(cell);
      }
      const kit=document.createElement("details");kit.className="squad-kit-details";
      const kitTitle=document.createElement("summary");kitTitle.textContent="Equipped moves & held item";kit.append(kitTitle);
      const keys=equippedMoves(monster),held=expansion.equipped?.[monster.barcode];
      const item=document.createElement("p");item.textContent=gearText(held);kit.append(item);
      if(held){const note=document.createElement("small");note.textContent=gearTacticalNote(monster,held,keys);kit.append(note);}
      for(const key of keys){
        const move=moveDefinition(monster,key),line=document.createElement("p");
        const accuracy=Math.min(100,move.accuracy+Math.round(100*gearFor(monster,"lens")));
        const crit=Math.min(100,move.crit+Math.round(100*gearFor(monster,"scope")));
        const type=move.pierce?"Neutral pierce":(battleTypeNames[moveElement(monster,!!move.energy)]||"Element")+(move.energy?" · Energy":" · Physical");
        line.textContent=moveTitle(monster,key)+" · "+type+" · "+moveSignal(move)+" · "+accuracy+"% hit / "+crit+"% crit"+(move.tactical?" · "+tacticalMoveDescription(move.tactical):"");
        kit.append(line);
      }
      const note=document.createElement("small");note.textContent="Before battle conditions. Held items and moves are unchanged.";kit.append(note);
      card.append(title,detail,statGrid,kit);
      list.append(card);
    }
    const types=new Set(selectedSquad.map(getBattleType));
    const roles=new Set(selectedSquad.map(getRole));
    const teamNote=document.createElement("p");
    teamNote.className="squad-comparison-note";
    teamNote.textContent="Team coverage: "+types.size+" elemental type"+(types.size===1?"":"s")+
      " • "+roles.size+" battle role"+(roles.size===1?"":"s")+
      " • "+(selectedSquad.length<3?"Add up to "+(3-selectedSquad.length)+" more Scanborn.":describeSquadBonus(selectedSquad));
    list.append(teamNote);
    const advice=document.createElement("section");
    advice.className="squad-strength-guide";
    const heading=document.createElement("h4");
    heading.textContent="Team strengths & gaps";
    advice.append(heading);
    const addTip=(label,message)=>{
      const tip=document.createElement("p");
      tip.textContent=label+" "+message;
      advice.append(tip);
    };
    const coverage=squadMoveCoverage(selectedSquad);
    const covered=coverage.rows.filter(row=>row.counters.length).map(row=>row.type);
    const missing=coverage.rows.filter(row=>!row.counters.length).map(row=>row.type);
    addTip("Elemental advantages:",covered.length
      ?covered.map(type=>battleTypeNames[type]).join(", ")+" opponents can be countered directly."
      :"No elemental advantages yet.");
    if(missing.length)addTip("Coverage gap:","No direct elemental counter for "+
      missing.map(type=>battleTypeNames[type]).join(", ")+".");
    const repeated=coverage.rows.filter(row=>row.weak.length===selectedSquad.length).map(row=>row.type);
    if(repeated.length)addTip("Shared vulnerability:","Every selected Scanborn is weak to "+
      repeated.map(type=>battleTypeNames[type]).join(", ")+". Consider adding another type.");
    const resisted=coverage.rows.filter(row=>row.resists.length).map(row=>row.type);
    addTip("Defensive coverage:",resisted.length+" / "+standardTypes.length+" elements have a resisting team member.");
    if(coverage.noFree.length)addTip("Signal warning:",coverage.noFree.join(", ")+" has no free equipped attack. Guard may be needed to build Signal.");
    if(!coverage.hasPierce)addTip("Guard warning:","No equipped neutral piercing move. Consider Rift Breaker or Guard Split.");
    const matchups=document.createElement("details");
    const matchupsTitle=document.createElement("summary");
    matchupsTitle.textContent="Equipped move coverage & switch options";
    matchups.append(matchupsTitle);
    for(const row of coverage.rows){
      const line=document.createElement("p");
      line.textContent=battleTypeNames[row.type]+": Attack counter — "+(row.counters.join(", ")||"None")+
        " • Resisting switch — "+(row.resists.join(", ")||"None")+
        (row.weak.length?" • Weak — "+row.weak.join(", "):"");
      matchups.append(line);
    }
    const explanation=document.createElement("small");
    explanation.textContent="Based on equipped offline moves and single-element matchups only; dual types, weather, hazards and combat stats may change the result.";
    matchups.append(explanation);advice.append(matchups);
    advice.append(renderSquadTactics(selectedSquad));
    const missingRoles=["tank","attacker","support","disruptor"].filter(role=>!roles.has(role));
    if(missingRoles.length)addTip("Roles to consider:",missingRoles.map(role=>roleInfo[role][1]).join(", ")+
      ". You do not need every role, but a varied squad creates more tactical options.");
    if(selectedSquad.length<MAX_SQUAD_SIZE)addTip("Squad size:","You have "+
      (MAX_SQUAD_SIZE-selectedSquad.length)+" open slot"+(MAX_SQUAD_SIZE-selectedSquad.length===1?"":"s")+
      ". A full team provides more switch options.");
    if(selectedSquad.length===3){
      if(roleFormation(selectedSquad)==="versatile")addTip("Formation bonus:","Three different roles provide Role Balance (+5% HP, or +7% total with Elemental Balance).");
      else if(roleFormation(selectedSquad)==="mastery")addTip("Formation bonus:","Matching roles provide Role Mastery (+10 starting Signal).");
      if(types.size===3)addTip("Type bonus:","Three different elements provide Elemental Balance (+5% HP, or +7% total with Role Balance).");
      else if(types.size===1)addTip("Type bonus:","Matching elements provide Type Unity (+10 starting Signal).");
    }
    if(!developerPracticeSelected&&!pendingWildEncounter&&!rivalModeSelected&&!championshipSelected&&!towerSelected&&selectedRegion===null&&standardCleared()<campaignLadderLimit){
      const next=standardStage(standardCleared()+1);
      addTip("Next Standard battle:","Battle "+next.number+" features a Level "+next.level+" "+
        battleTypeNames[next.type]+" opponent. "+
        (coverage.rows.find(row=>row.type===next.type)?.counters.length
          ?"Your equipped moves include an elemental counter.":"Your equipped moves have no direct elemental counter."));
    }
    const caution=document.createElement("small");
    caution.textContent="Guidance only. Levels, rarity, equipment, moves and rival team combinations also affect battle outcomes.";
    advice.append(caution);
    list.append(advice);
  }

  // Phase 10D.1: inspect the actual offline kit, not merely a species' type badge.
  // This is read-only guidance. It does not change damage, AI, saves or formations.
  function squadMoveCoverage(monsters){
    const members=monsters.map(m=>{
      const moves=equippedMoves(m).map(key=>moveDefinition(m,key));
      return {name:m.nickname||m.name,types:battleElements(m),
        attackTypes:[...new Set(moves.filter(move=>!move.pierce&&move.power>0).map(move=>moveElement(m,!!move.energy)))],
        free:moves.some(move=>!(move.cost||0)),pierce:moves.some(move=>!!move.pierce)};
    });
    return {
      rows:standardTypes.map(type=>({type,
        counters:members.filter(m=>m.attackTypes.some(t=>typeFactor(t,[type])>1)).map(m=>m.name),
        resists:members.filter(m=>typeFactor(type,m.types)<1).map(m=>m.name),
        weak:members.filter(m=>typeFactor(type,m.types)>1).map(m=>m.name)})),
      noFree:members.filter(m=>!m.free).map(m=>m.name),
      hasPierce:members.some(m=>m.pierce)
    };
  }

  // Phase 10D.4: explain existing team combinations without granting new combat bonuses.
  function squadTacticalCombinations(monsters){
    const unity=monsters.length===3&&new Set(monsters.map(getBattleType)).size===1;
    const mastery=roleFormation(monsters)==="mastery";
    const members=monsters.map((m,index)=>{
      const role=getRole(m),name=m.nickname||m.name;
      const opening=20+(unity?10:0)+(mastery?10:0)+Math.round(100*(gearFor(m,"amplifier")+geneBonus(m,"Focused")));
      const moves=equippedMoves(m).map(key=>{
        const move=moveDefinition(m,key);
        return {name:moveTitle(m,key),effect:move.tactical||"",cost:move.cost||0};
      });
      return {name,slot:index+1,role,opening,ability:roleActionLabel(m),
        roleReady:opening>=40,ready:moves.filter(move=>move.cost<=opening).map(move=>move.name),
        tactical:moves.filter(move=>move.effect),
        heals:role==="support"||moves.some(move=>move.effect==="mend"),
        drains:role==="disruptor"||moves.some(move=>move.effect==="drain")};
    });
    const combinations=[];
    const label=m=>m.name+" (slot "+m.slot+")";
    const pair=(title,first,second,description)=>{
      const a=members.find(first),b=a&&members.find(m=>m!==a&&second(m));
      // A monster can have both capabilities, but a team pairing requires two members.
      const alternate=!b&&members.find(m=>first(m)&&members.some(n=>n!==m&&second(n)));
      const x=b?a:alternate,y=b||(x&&members.find(m=>m!==x&&second(m)));
      if(x&&y)combinations.push({title,partners:[label(x),label(y)],description});
    };
    pair("Defensive core",m=>m.role==="tank",m=>m.heals,
      "A tank can absorb pressure while a healing teammate can restore HP to living allies.");
    pair("Sustained offence",m=>m.role==="attacker",m=>m.heals,
      "An attacker can deal damage while a healing teammate helps preserve the squad's HP.");
    pair("Disrupt and strike",m=>m.drains,m=>m.role==="attacker",
      "Signal-draining actions can limit enemy options before an attacker takes over; switching still costs a turn.");
    pair("Defend and disrupt",m=>m.role==="tank",m=>m.drains,
      "Guard and Signal denial offer different ways to reduce enemy pressure.");
    pair("Recovery and control",m=>m.heals,m=>m.drains,
      "Healing and enemy Signal drain provide complementary options during longer fights.");
    return {members,combinations};
  }
  function renderSquadTactics(monsters){
    const data=squadTacticalCombinations(monsters);
    const box=document.createElement("details");
    const add=(tag,text,parent=box)=>{
      const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
    };
    add("summary","Team combinations & tactical abilities");
    add("p","Plan how each Scanborn contributes. Only one fights at a time; these combinations use existing abilities, not extra buffs.");
    for(const member of data.members){
      add("strong","Slot "+member.slot+" · "+member.name+" · "+roleInfo[member.role][1]);
      add("p","Opening Signal: "+member.opening+" · "+member.ability+(member.roleReady?" (enough Signal at entry)":" (build Signal first)"));
      add("p","Affordable opening attacks: "+(member.ready.join(", ")||"None — guard to build Signal"));
      for(const move of member.tactical)add("p",move.name+" · "+(move.cost?move.cost+" Signal":"Free attack")+" · "+tacticalMoveDescription(move.effect));
    }
    if(data.combinations.length){
      for(const combo of data.combinations)add("p",combo.title+" — "+combo.partners.join(" + ")+". "+combo.description);
    }else add("p","No complementary role pairing detected. A same-role squad may still benefit from Role Mastery when full.");
    add("small","Opening Signal is each member's own starting amount, before battle events. Healing cannot revive; tactical effects require a landed hit and self-boosts do not transfer when switching. Role actions can have other conditions.");
    return box;
  }

  // Phase 10D.2: use equipped attacks for both quick-build and readiness estimates.
  function squadAttackTypes(m){
    return [...new Set(equippedMoves(m).map(key=>moveDefinition(m,key))
      .filter(move=>!move.pierce&&move.power>0).map(move=>moveElement(m,!!move.energy)))];
  }
  function squadCounterTypes(m){
    const attacks=squadAttackTypes(m);
    return standardTypes.filter(type=>attacks.some(t=>typeFactor(t,[type])>1));
  }
  function squadResistTypes(m){
    const types=battleElements(m);
    return standardTypes.filter(type=>typeFactor(type,types)<1);
  }
  function renderBattleAssessment(target){
    const label=document.getElementById("nextBattleReadiness");
    const strengths=document.getElementById("nextBattleStrengths");
    const risks=document.getElementById("nextBattleRisks");
    const advice=document.getElementById("nextBattleAdvice");
    if(!label||!strengths||!risks||!advice)return;
    if(!target||!selectedSquad.length){
      label.textContent="Select your squad to see its readiness.";
      strengths.textContent="";
      risks.textContent="";
      advice.textContent="";
      return;
    }
    const team=selectedSquad;
    const exact=Array.isArray(target.opponents)&&target.opponents.length>0;
    const foes=exact?target.opponents.map(battleElements):[...new Set(target.types)].map(type=>[type]);
    const enemyTypes=[...new Set(foes.flat())];
    const ownTypes=team.map(getBattleType);
    const ownRoles=team.map(getRole);
    const counters=foes.filter(types=>team.some(monster=>squadAttackTypes(monster).some(type=>typeFactor(type,types)>1)));
    const vulnerable=team.filter(monster=>enemyTypes.some(enemy=>typeFactor(enemy,battleElements(monster))>1));
    const avg=Math.round(team.reduce((sum,monster)=>sum+monster.level,0)/team.length);
    const gap=avg-target.level;
    const leadCounter=squadAttackTypes(team[0]).some(type=>typeFactor(type,foes[0])>1);
    const coverage=counters.length+"/"+foes.length;
    const leadVulnerable=foes[0].some(type=>typeFactor(type,battleElements(team[0]))>1);
    const typeCount=new Set(ownTypes).size;
    const roleCount=new Set(ownRoles).size;
    const underlevelled=team.filter(monster=>monster.level<target.level).length;
    const full=team.length===MAX_SQUAD_SIZE;
    const ready=gap>=0&&counters.length===foes.length&&leadCounter&&!leadVulnerable&&(!target.rival||full);
    label.textContent=ready?"Readiness: Well matched":gap>=-5&&counters.length?"Readiness: Mixed matchup":"Readiness: Needs preparation";
    strengths.textContent="Strengths: "+coverage+(exact?" opponents":" enemy elements")+" covered by equipped attack counters; "+
      typeCount+" allied elements and "+roleCount+" battle roles."+
      (leadCounter?" Your lead counters the opening enemy.":"");
    const warnings=[];
    if(gap<0)warnings.push("average level "+Math.abs(gap)+" below opponent");
    if(underlevelled)warnings.push(underlevelled+" squad member"+(underlevelled===1?"":"s")+" below opponent level");
    if(vulnerable.length)warnings.push(vulnerable.length+" member"+(vulnerable.length===1?" is":"s are")+" elementally vulnerable");
    if(leadVulnerable)warnings.push("your lead is vulnerable to an opening opponent element");
    if(counters.length<foes.length)warnings.push("missing counters for "+(foes.length-counters.length)+(exact?" opponent":" enemy element")+(foes.length-counters.length===1?"":"s"));
    if(target.rival&&!full)warnings.push("rival fights favour a full three-member squad");
    risks.textContent="Risks: "+(warnings.join("; ")||"No obvious level or elemental disadvantage detected.")+".";
    const suggestions=[];
    if(target.rival&&!full)suggestions.push("Add available members");
    if(counters.length<foes.length)suggestions.push(exact?"review the opponent and counter list":"try Counter next opponent");
    if(gap<0)suggestions.push("train your squad before battling");
    if(!leadCounter&&team.some(monster=>squadAttackTypes(monster).some(type=>typeFactor(type,foes[0])>1)))suggestions.push("move an opening counter into the first slot");
    advice.textContent="Suggestion: "+(suggestions.length?suggestions.join("; "):"Your squad looks promising. Consider enemy moves and stats before starting.")+".";
  }
  // Reward preview only: reads the existing ladders without granting or changing rewards.
  function nextLadderMilestone(kind,cleared){
    const milestones=kind==="rival"?
      rivalMilestones.map(reward=>({number:reward.number,label:reward.label})):
      arenaMilestones.map(([number,label])=>({number,label}));
    const next=milestones.find(reward=>reward.number>cleared&&reward.number<=campaignLadderLimit);
    return next?{...next,remaining:next.number-cleared}:null;
  }
  function previewLadderOpponents(stage,number,rival,storyIndex=null){
    const types=rival?stage.types:[stage.type];
    return types.map((type,index)=>{
      const monster={level:stage.level,attack:0,defence:0};
      setLadderSpecies(monster,type,storyIndex!==null?storyIndex+index:rival?number-1+index*5:Math.floor((number-1)/standardTypes.length));
      return monster;
    });
  }
  function renderUpcomingOpponents(opponents=[]){
    const panel=document.getElementById("nextBattleMatchups"),list=document.getElementById("nextBattleMatchupList");
    if(!panel||!list)return;
    panel.hidden=!opponents.length;list.replaceChildren();
    if(!opponents.length)return;
    const names=types=>types.map(type=>battleTypeNames[type]||type).join(" / ");
    for(const [index,enemy] of opponents.entries()){
      const types=battleElements(enemy),card=document.createElement("article");
      card.className="battle-matchup-row";
      const title=document.createElement("strong");
      title.textContent=(index===0?"Opening opponent":"Opponent "+(index+1))+": "+enemy.name+" · Lv "+enemy.level+" · "+names(types);
      const counter=document.createElement("p"),resist=document.createElement("p");
      const attackers=selectedSquad.filter(member=>squadAttackTypes(member).some(type=>typeFactor(type,types)>1));
      const safer=selectedSquad.filter(member=>types.every(type=>typeFactor(type,battleElements(member))<=1));
      const name=member=>member.nickname||member.name;
      counter.textContent="Equipped attack counters: "+(attackers.map(name).join(", ")||(selectedSquad.length?"None":"Select squad"));
      resist.textContent="No weakness to these elements: "+(safer.map(name).join(", ")||(selectedSquad.length?"None":"Select squad"));
      card.append(title,counter,resist);list.append(card);
    }
    const note=document.createElement("small");
    note.textContent="Uses known species and their actual dual elements. Coverage does not predict enemy moves, damage, weather or victory.";
    list.append(note);
  }
  function renderNextBattleBriefing(){
    const panel=document.getElementById("nextBattleBriefing");
    if(!panel)return;
    const opponent=document.getElementById("nextBattleOpponent");
    const difficulty=document.getElementById("nextBattleDifficulty");
    const rewards=document.getElementById("nextBattleRewards");
    const milestone=document.getElementById("nextBattleMilestone");
    if(!opponent||!difficulty||!rewards)return;
    const replayControl=document.getElementById("ladderReplayControl");
    const replayInput=document.getElementById("ladderReplayStage");
    if(replayControl)replayControl.hidden=true;
    renderUpcomingOpponents();
    if(pendingWildEncounter||championshipSelected||towerSelected||selectedRegion!==null){
      renderBattleAssessment(null);
      panel.hidden=true;
      return;
    }
    panel.hidden=false;
    if(developerPracticeSelected && authorizedDeveloperTest){
      renderBattleAssessment(null);
      opponent.textContent=selectedSquad.length ? "Matched opponents: "+selectedSquad.map(m=>"Level "+m.level+" "+m.rarity).join(" / ")+". Random species." : "Select 1–3 Scanborn. Each opponent matches a squad member’s level and rarity.";
      difficulty.textContent="Full-strength opponents with advanced AI; normal species strengths and weaknesses apply.";
      rewards.textContent="Practice only · No EXP, coins, mastery or ladder progress.";
      if(milestone)milestone.textContent="No milestone rewards.";
      return;
    }
    if(selectedStoryTrial!==null){
      const trial=storyTrials[selectedStoryTrial];
      if(!trial){panel.hidden=true;return;}
      const opponents=previewLadderOpponents(trial,0,true,selectedStoryTrial);
      renderUpcomingOpponents(opponents);
      renderBattleAssessment({rival:opponents.length>1,level:trial.level,types:trial.types,opponents});
      opponent.textContent="Story trial: "+trial.title+" · "+opponents.length+" opponent"+(opponents.length===1?"":"s")+" · Level "+trial.level;
      difficulty.textContent="Compare the selected squad with the story opponents below. Boss phases and combat stats affect difficulty.";
      rewards.textContent="First successful completion unlocks "+(gearNames[trial.gear]||trial.gear)+" · tier "+trial.tier+".";
      if(milestone)milestone.textContent="Story challenge · No Standard or Rival ladder milestone.";
      return;
    }
    const rival=rivalModeSelected;
    const cleared=rival?rivalCleared():standardCleared();
    refreshReplayOptions(replayInput);
    const stageNumber=cleared>=campaignLadderLimit?selectedReplayStage():cleared+1;
    if(replayControl)replayControl.hidden=cleared<campaignLadderLimit;
    if(replayInput)replayInput.onchange=()=>{
      if(cleared<campaignLadderLimit)return;
      rivalModeStatus.textContent=rival?rivalStatus():standardStatus();
      renderNextBattleBriefing();
    };
    if(milestone){
      const upcoming=nextLadderMilestone(rival?"rival":"standard",cleared);
      milestone.textContent=upcoming?
        "Next guaranteed milestone: "+upcoming.label+" at "+upcoming.number+
        " wins · "+upcoming.remaining+" more win"+(upcoming.remaining===1?"":"s")+
        ". Claim it from "+(rival?"Rival Trainer":"Standard Arena")+" rewards.":
        "All "+campaignLadderLimit+" ladder victories complete. Review any unclaimed milestone rewards in the Battle modes screen.";
    }
    const stage=rival?rivalStage(stageNumber):standardStage(stageNumber);
    const opponentTypes=rival?stage.types:[stage.type];
    const opponents=previewLadderOpponents(stage,stageNumber,rival);
    renderUpcomingOpponents(opponents);
    renderBattleAssessment({rival,level:stage.level,types:opponentTypes,opponents});
    const typeNames=opponents.map(enemy=>battleElements(enemy).map(type=>battleTypeNames[type]||type).join("/"));
    opponent.textContent=(rival?"Rival Trainer ":"Standard Battle ")+stageNumber+"/"+campaignLadderLimit+
      (cleared>=campaignLadderLimit?" • Replay / practice":"")+" • Opponent level "+stage.level+
      " • "+(rival?"3 opponents: ":"Opponent: ")+typeNames.join(", ")+".";
    if(!selectedSquad.length){
      difficulty.textContent="Select your squad to estimate the level gap and elemental coverage.";
    }else{
      const levels=selectedSquad.map(monster=>monster.level);
      const average=Math.round(levels.reduce((total,n)=>total+n,0)/levels.length);
      const gap=average-stage.level;
      const coverageCount=opponents.filter(enemy=>selectedSquad.some(monster=>
        squadAttackTypes(monster).some(type=>typeFactor(type,battleElements(enemy))>1))).length;
      const leadGap=levels[0]-stage.level;
      const difficultyLabel=gap>=10&&leadGap>=0?"Likely easier":gap>=0&&leadGap>=0?"Moderate":gap>=-8&&leadGap>=-8?"Challenging":"Very challenging";
      difficulty.textContent="Level-based difficulty: "+difficultyLabel+" • Team average level "+average+
        " vs. opponent level "+stage.level+" • Lead level "+levels[0]+" • Equipped counters for "+coverageCount+
        "/"+opponents.length+" enemy positions."+
        (rival&&selectedSquad.length<3?" A full three-member team is recommended.":"");
    }
    const previewBattle={regionIndex:null,rivalSquad:rival?[{}]:null,rivalLadder:rival,rivalNumber:rival&&cleared<campaignLadderLimit?stageNumber:0,replayStage:cleared>=campaignLadderLimit?stageNumber:0};
    rewards.textContent="Potential rewards: "+battleCoinReward(previewBattle)+
      " Honour Coins on a win • "+battleSeekerXP(previewBattle)+" Seeker EXP • Variable monster EXP"+
      (rival?" across three opponents":"")+
      " • "+Math.round(squadBattleShareRate(previewBattle)*100)+"% shared EXP for teammates"+
      (cleared>=campaignLadderLimit?" • Repeat training; no new ladder milestone.":" • Milestone rewards at specified ladder checkpoints.");
  }

  function renderSquadOrder(){
    const root=document.getElementById("squadOrderList");
    const strength=document.getElementById("squadOrderStrength"),speed=document.getElementById("squadOrderSpeed");
    const fill=document.getElementById("quickSquadFill");
    if(fill)fill.disabled=selectedSquad.length>=MAX_SQUAD_SIZE;
    if(!root||!strength||!speed)return;
    root.replaceChildren();
    document.getElementById("squadOrderStatus").textContent="";
    strength.disabled=speed.disabled=selectedSquad.length<2;
    document.getElementById("squadOrderPanel").hidden=!selectedSquad.length;
    document.getElementById("squadOrderHeading").textContent="Battle order"+(selectedSquad.length?" · Lead: "+(selectedSquad[0].nickname||selectedSquad[0].name):"");
    selectedSquad.forEach((monster,index)=>{
      const row=document.createElement("div");row.className="squad-order-row";
      const title=document.createElement("strong");title.textContent=(index===0?"Lead":"Slot "+(index+1))+": "+(monster.nickname||monster.name);
      row.append(title);
      for(const [direction,label] of [[-1,"Move earlier"],[1,"Move later"]]){
        const button=document.createElement("button");button.type="button";button.textContent=label;
        button.setAttribute("aria-label",label+" — "+(monster.nickname||monster.name));
        button.dataset.orderSlot=String(index);button.dataset.orderDirection=String(direction);
        button.disabled=index+direction<0||index+direction>=selectedSquad.length;
        button.onclick=()=>changeSquadOrder("swap",index,direction);
        row.append(button);
      }
      root.append(row);
    });
    globalThis.window?.ScanbornInterfaceFX?.squad(root,selectedSquad);
  }
  function changeSquadOrder(mode,index=0,direction=0){
    if(currentSection!=="battleSection"||battleSetupStep!=="squad"||battleSetup.style.display==="none"||selectedSquad.length<2)return;
    const status=document.getElementById("squadOrderStatus");
    const fresh=selectedSquad.map(member=>collection.find(m=>m.barcode===member.barcode&&!m.reserved&&!m.donated&&!onExpedition(m)));
    if(fresh.some(m=>!m)){status.textContent="A selected Scanborn is no longer available. Review the squad first.";return;}
    if(mode==="swap"){
      const next=index+direction;
      if(!Number.isInteger(index)||![-1,1].includes(direction)||index<0||next<0||next>=fresh.length)return;
      [fresh[index],fresh[next]]=[fresh[next],fresh[index]];
    }else if(mode==="strength"||mode==="speed"){
      const scores=fresh.map((monster,position)=>{
        const stats=monsterStats(monster);
        return {monster,position,score:mode==="speed"?stats.speed:Object.values(stats).reduce((sum,x)=>sum+x,0)};
      });
      fresh.splice(0,fresh.length,...scores.sort((a,b)=>b.score-a.score||a.position-b.position).map(entry=>entry.monster));
    }else return;
    selectedSquad=fresh;
    updateSquadSummary();refreshSquadCards();
    status.textContent=(selectedSquad[0].nickname||selectedSquad[0].name)+" leads. Only battle order changed; saved teams are untouched.";
    if(mode==="swap"){
      const slot=index+direction;
      const root=document.getElementById("squadOrderList");
      const moved=root.querySelector?.('[data-order-slot="'+slot+'"][data-order-direction="'+direction+'"]:not(:disabled)')||
        root.querySelector?.('[data-order-slot="'+slot+'"]:not(:disabled)');
      moved?.focus?.({preventScroll:true});
    }
  }
  document.getElementById("squadOrderStrength")?.addEventListener("click",()=>changeSquadOrder("strength"));
  document.getElementById("squadOrderSpeed")?.addEventListener("click",()=>changeSquadOrder("speed"));
  function updateSquadSummary(preloadMotion = true) {
    selectedBattleMonster = selectedSquad[0] || null;
    if(preloadMotion&&selectedBattleMonster&&currentSection==="battleSection")
      void window.ScanbornArtwork?.loadMotion(selectedBattleMonster.name,selectedBattleMonster.radiant===true);
    startBattleButton.disabled = selectedSquad.length === 0 || ((championshipSelected||towerSelected) && !pendingWildEncounter && selectedSquad.length !== 3);
    const startHint=document.getElementById("startBattleRequirement");
    if(startHint){
      const needsFull=(championshipSelected||towerSelected)&&!pendingWildEncounter;
      startHint.hidden=!startBattleButton.disabled;
      startHint.textContent=needsFull?"Select 3 available Scanborn ("+selectedSquad.length+"/3).":collection.length?"Select at least 1 active Scanborn. Return one from Sanctuary if needed.":"Discover your first Scanborn in the Rift Scanner to start battling.";
    }
    squadSummary.textContent = "SQUAD " + selectedSquad.length + " / " +
      MAX_SQUAD_SIZE + ": " + (selectedSquad.length
        ? selectedSquad.map(m => m.name).join(" • ") : "Choose your first Scanborn");
    squadBonus.textContent = describeSquadBonus(selectedSquad);
    renderSquadComparison();
    renderSquadOrder();
    renderNextBattleBriefing();
    startBattleButton.textContent = selectedBattleMonster
      ? "START BATTLE WITH " + selectedBattleMonster.name.toUpperCase()
      : "START BATTLE";
    globalThis.window?.ScanbornSquadUI?.selection?.(selectedSquad, removeSquadMember, createArtwork);
  }

  function showBattleSetupStep(step, focus = false) {
    battleSetupStep = step;
    document.getElementById("battleModePicker").hidden = step !== "modes";
    document.getElementById("battleRegionPicker").hidden = step !== "regions";
    document.getElementById("battleSquadPicker").hidden = step !== "squad";
    for(const id of ["arenaMilestones","rivalMilestones"]){const panel=document.getElementById(id);if(panel)panel.hidden=step!=="modes";}
    document.getElementById("battleTypeLegend").hidden = false;
    const back = document.getElementById("battleSetupBack");
    back.hidden = step === "modes" || Boolean(pendingWildEncounter);
    const regionSquad = step === "squad" && selectedRegion !== null;
    back.textContent = regionSquad ? "‹ Elemental Regions" : "‹ Battle modes";
    if (focus) {
      const heading = {modes:"battleModeHeading", regions:"battleRegionHeading", squad:"battleSquadHeading"}[step];
      document.getElementById(heading).focus?.({preventScroll:true});
      battleSetup.scrollIntoView?.({block:"start"});
    }
  }

  // Practice keeps the two formats, but uses the full battle HUD, moves
  // and terminal animations. The borrowed fighter never enters the save.
function setupDrills(){
  const byId=id=>document.getElementById(id);
  const modal=byId("drills"),picker=byId("drillPick"),format=byId("drillFormat");
  const roster=families.flatMap(f=>f.forms.map(m=>({name:m.name,familyId:f.id})));
  roster.forEach((m,i)=>picker.add(new Option(m.name,String(i))));
  byId("openDrills").onclick=()=>{
    if(!pendingWildEncounter&&!secureWildPending()&&!onlineNativeActive)modal.showModal();
  };
  byId("drillStart").onclick=()=>{
    const player=roster[Number(picker.value)];
    if(!player||!modal.open||pendingWildEncounter||secureWildPending()||onlineNativeActive)return;
    const pool=roster.filter(m=>m!==player);
    const foes=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    const drill={run:format.value==="run",wins:0,losses:0,round:0,hp:null};
    function nextRound(){
      if(currentSection!=="battleSection"||onlineNativeActive||pendingWildEncounter||secureWildPending()||
         expansion.pendingWildBarcode||drill.done||drill.round>=3)return;
      const foe=foes[drill.round++];
      const plan={drill,title:(drill.run?"Gauntlet":"Series")+" · Round "+drill.round+"/3",names:[foe.name]};
      launchArenaEncounter(plan,[practicePartner(player)],won=>{
        if(won)drill.wins++;else drill.losses++;
        drill.done=drill.round===3||(drill.run?!won:Math.max(drill.wins,drill.losses)===2);
        if(!drill.done&&drill.run&&currentBattle){
          const {playerHP,playerMaxHP}=currentBattle;
          drill.hp=Math.min(playerMaxHP,playerHP+Math.ceil(playerMaxHP*.35));
        }
      },true);
    }
    drill.next=nextRound;
    modal.close();
    nextRound();
  };
}
setupDrills();

function selectBattleMode(mode) {
    if (pendingWildEncounter) return;
    if (mode === "developer-practice" && !authorizedDeveloperTest) return;
    if (mode === "championship" && (!championshipWritable || !championshipUnlocked())) return;
    if (mode === "tower" && (PUBLIC_BETA_CONTENT_LIMITS || !championshipWins || !expansionWritable)) return;
    selectedStoryTrial=null;
    selectedRegion = null;
    developerPracticeSelected = mode === "developer-practice";
    rivalModeSelected = mode === "rival";
    championshipSelected = mode === "championship";
    towerSelected = mode === "tower";
    if (currentSection !== "battleSection") window.showSection("battleSection");
    renderBattleSelection();
    showBattleSetupStep("squad", true);
    renderNextBattleBriefing();
  }

  // Milestone claims use existing durable collection identifiers or expansion claims.
  const arenaMilestones=[
    [10,"Charged Essence (100 XP)","xp_charged"],[25,"Refined Essence (300 XP)","xp_refined"],
    [50,"Rare Scanborn","Rare"],[75,"Superior Essence (750 XP)","xp_superior"],
    [100,"Epic Scanborn","Epic"],[150,"Epic Power Fang","gear3"],
    [200,"Legendary Scanborn","Legendary"],[250,"Arena Vanguard milestone","outfit"],
    [300,"Legendary Guardian Armour","gear4"],[350,"Arena Elite title","title"],
    [400,"Champion Legendary Scanborn and title","Legendary"]
  ];
  function arenaMilestoneCode(n){return "ARENA-MILESTONE-"+n;}
  function arenaMilestoneClaimed(n){
    if(n===250||n===350)return standardCleared()>=n;
    return barcodeClaimed(arenaMilestoneCode(n));
  }
  function claimArenaMilestone(n){
    const reward=arenaMilestones.find(m=>m[0]===n);
    if(!reward||standardCleared()<n||arenaMilestoneClaimed(n)||!expansionWritable||!collectionWritable)return false;
    const kind=reward[2],code=arenaMilestoneCode(n);
    if(kind==="gear3"||kind==="gear4"){
      return saveExpansion({...expansion,claims:{...expansion.claims,[code]:{kind:"equipment",gear:kind==="gear3"?"fang":"armour",tier:kind==="gear3"?3:4}}});
    }
    const family=ordinaryFamilies[rewardHash(code)%ordinaryFamilies.length];
    const m={barcode:code,familyId:family.id,rarity:itemCatalog[kind]?.xp?"Common":kind,level:1,xp:0,attack:15,defence:15};
    updateMonsterForm(m);
    if(itemCatalog[kind]?.xp){
      const record={...m,donated:true,capsuleXP:itemCatalog[kind].xp,extractedEssence:kind};
      const next=[...donatedMonsters,record];
      if(!saveCollection(collection,next))return false;
      donatedMonsters=next;
    }else{
      if(!saveCollection([...collection,m]))return false;
      collection.push(m);if(globalThis.window?.ScanbornProgressionFX)progressionMonster(null,m);rememberBestiaryProgress();
    }
    return true;
  }
  function renderArenaMilestones(){
    const picker=document.getElementById("battleModePicker");if(!picker)return;
    let panel=document.getElementById("arenaMilestones");
    if(!panel){panel=document.createElement("details");panel.id="arenaMilestones";panel.className="inventory-card";picker.after(panel);}
    panel.hidden=battleSetupStep!=="modes";
    const cleared=standardCleared(),next=arenaMilestones.find(m=>m[0]>cleared&&m[0]<=campaignLadderLimit);
    const summary=document.createElement("summary");summary.textContent="Standard Arena rewards · "+ladderDisplayCount(cleared)+"/"+campaignLadderLimit+savedLadderNote(cleared);
    const bar=document.createElement("progress");bar.max=campaignLadderLimit;bar.value=ladderDisplayCount(cleared);bar.style.width="100%";bar.setAttribute("aria-label","Standard Arena progress");
    const note=document.createElement("p");note.textContent=next?"Next reward: battle "+next[0]+" · "+next[1]:PUBLIC_BETA_CONTENT_LIMITS?"Beta milestones complete":"Champion · all milestones reached";
    const status=document.createElement("p");status.setAttribute("role","status");
    panel.replaceChildren(summary,bar,note,status);
    for(const [n,label] of arenaMilestones.filter(m=>m[0]<=campaignLadderLimit||m[0]<=cleared)){
      const row=document.createElement("p"),button=document.createElement("button");button.type="button";
      const claimed=arenaMilestoneClaimed(n);
      row.textContent="Battle "+n+" · "+label+" ";
      button.textContent=claimed?(n===250||n===350?"UNLOCKED":"CLAIMED"):cleared>=n?"CLAIM":"LOCKED";
      button.disabled=claimed||cleared<n||!expansionWritable||!collectionWritable;
      if(!button.disabled)button.className="arena-milestone-claim";
      if(typeof markClaimableReward==="function")markClaimableReward(button,!button.disabled);
      button.onclick=()=>{if(claimArenaMilestone(n)){renderArenaMilestones();if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();}else status.textContent="Reward could not be saved. Try again.";};
      row.append(button);panel.append(row);
    }
  }
  const rivalMilestones=[
    {number:10,label:"Refined Essence (300 XP)",kind:"essence",item:"xp_refined"},
    {number:25,label:"Superior Essence (750 XP)",kind:"essence",item:"xp_superior"},
    {number:50,label:"Epic Scanborn · Level 10",kind:"monster",rarity:"Epic",level:10,count:1},
    {number:75,label:"Primal Essence (2,000 XP)",kind:"essence",item:"xp_primal"},
    {number:100,label:"Legendary Scanborn · Level 20",kind:"monster",rarity:"Legendary",level:20,count:1},
    {number:150,label:"Legendary Power Fang",kind:"equipment",gear:[{gear:"fang",tier:4}]},
    {number:200,label:"Legendary Scanborn · Level 40",kind:"monster",rarity:"Legendary",level:40,count:1},
    {number:250,label:"Rival Vanguard milestone",kind:"outfit"},
    {number:300,label:"Legendary Elemental Charm + Legendary Vitality Core",kind:"equipment",gear:[{gear:"charm",tier:4},{gear:"core",tier:4}]},
    {number:350,label:"Rival Elite title",kind:"title"},
    {number:400,label:"Two Legendary Scanborn · Level 75 · Different families + Rival Champion title",kind:"monster",rarity:"Legendary",level:75,count:2}
  ];
  function rivalMilestoneCode(number,index=0){return "RIVAL-MILESTONE-"+number+(index?"-"+index:"");}
  function rivalMilestoneClaimed(number){
    const reward=rivalMilestones.find(m=>m.number===number);
    if(!reward)return false;
    if(reward.kind==="outfit"||reward.kind==="title")return rivalCleared()>=number;
    return barcodeClaimed(rivalMilestoneCode(number));
  }
  function claimRivalMilestone(number){
    const reward=rivalMilestones.find(m=>m.number===number);
    if(!reward||rivalCleared()<number||rivalMilestoneClaimed(number))return false;
    const code=rivalMilestoneCode(number);
    if(reward.kind==="equipment"){
      if(!expansionWritable)return false;
      const claims={...expansion.claims};
      reward.gear.forEach((gear,index)=>{claims[rivalMilestoneCode(number,index)]={kind:"equipment",...gear};});
      // The full equipment bundle and its durable claim identifier save together.
      return saveExpansion({...expansion,claims});
    }
    if(!collectionWritable||!ordinaryFamilies.length)return false;
    const start=rewardHash(code)%ordinaryFamilies.length;
    const makeMonster=(index,level,rarity)=>{
      const monster={barcode:rivalMilestoneCode(number,index),familyId:ordinaryFamilies[(start+index)%ordinaryFamilies.length].id,
        rarity,level,xp:0,attack:15+2*(level-1),defence:15+(level-1)};
      updateMonsterForm(monster);
      return monster;
    };
    if(reward.kind==="essence"){
      const item=itemCatalog[reward.item];
      if(!item?.xp)return false;
      const record={...makeMonster(0,1,"Common"),donated:true,capsuleXP:item.xp,extractedEssence:reward.item};
      const next=[...donatedMonsters,record];
      // Consumed Essence retains this record, so it cannot be claimed again.
      if(!saveCollection(collection,next))return false;
      donatedMonsters=next;
      return true;
    }
    if(reward.kind!=="monster"||reward.count>ordinaryFamilies.length)return false;
    const rewards=Array.from({length:reward.count},(_,index)=>makeMonster(index,reward.level,reward.rarity));
    if(!saveCollection([...collection,...rewards]))return false;
    collection.push(...rewards);
    if(globalThis.window?.ScanbornProgressionFX)rewards.forEach(m=>progressionMonster(null,m));
    rememberBestiaryProgress();
    return true;
  }
  function renderRivalMilestones(){
    const picker=document.getElementById("battleModePicker");if(!picker)return;
    let panel=document.getElementById("rivalMilestones");
    if(!panel){panel=document.createElement("details");panel.id="rivalMilestones";panel.className="inventory-card";(document.getElementById("arenaMilestones")||picker).after(panel);}
    panel.hidden=battleSetupStep!=="modes";
    const cleared=rivalCleared(),next=rivalMilestones.find(m=>m.number>cleared&&m.number<=campaignLadderLimit);
    const ready=rivalMilestones.filter(m=>m.number<=cleared&&!rivalMilestoneClaimed(m.number)).length;
    const summary=document.createElement("summary");summary.textContent="Rival Trainer rewards · "+ladderDisplayCount(cleared)+"/"+campaignLadderLimit+savedLadderNote(cleared)+(ready?" · "+ready+" to claim":"");
    const bar=document.createElement("progress");bar.max=campaignLadderLimit;bar.value=ladderDisplayCount(cleared);bar.style.width="100%";bar.setAttribute("aria-label","Rival Trainer progress");
    const note=document.createElement("p");note.textContent=next?"Next reward: trainer "+next.number+" · "+next.label:PUBLIC_BETA_CONTENT_LIMITS?"Beta milestones complete":"Rival Champion · all milestones reached";
    const help=document.createElement("p");help.textContent="50–80 HC per victory, plus experience from all three opponents with the existing 20% trainer bonus. Milestones are earned once. Vanguard milestones and titles unlock automatically.";
    const status=document.createElement("p");status.setAttribute("role","status");
    panel.replaceChildren(summary,bar,note,help,status);
    for(const reward of rivalMilestones.filter(m=>m.number<=campaignLadderLimit||m.number<=cleared)){
      const row=document.createElement("p"),button=document.createElement("button");button.type="button";
      const claimed=rivalMilestoneClaimed(reward.number),automatic=reward.kind==="outfit"||reward.kind==="title";
      row.textContent="Trainer "+reward.number+" · "+reward.label+" ";
      button.textContent=claimed?(automatic?"UNLOCKED":"CLAIMED"):cleared>=reward.number?"CLAIM":"LOCKED";
      button.disabled=claimed||cleared<reward.number||(reward.kind==="equipment"?!expansionWritable:!collectionWritable);
      if(!button.disabled&&!automatic)button.className="arena-milestone-claim";
      if(typeof markClaimableReward==="function")markClaimableReward(button,!button.disabled&&!automatic);
      button.onclick=()=>{
        if(claimRivalMilestone(reward.number)){renderRivalMilestones();}
        else status.textContent="Reward could not be saved. Your milestone is still available; try again.";
      };
      row.append(button);panel.append(row);
    }
    if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();
  }
  function openHomeRewardMilestones(kind){
    window.showSection("battleSection");
    showBattleSetupStep("modes");
    const id=kind==="rival"?"rivalMilestones":"arenaMilestones";
    const panel=document.getElementById(id);
    if(panel){
      panel.open=true;
      const ready=panel.querySelector?.('button.arena-milestone-claim:not(:disabled)');
      if(ready){
        ready.scrollIntoView?.({block:"center",behavior:"auto"});
        ready.focus?.({preventScroll:true});
      }else panel.scrollIntoView?.({block:"start",behavior:"auto"});
    }
  }
  function discoveryMilestoneSummary(discoveries,claimed){
    const thresholds=[[25,50],[100,150],[250,300],[500,600],[1000,1200]];
    const ready=thresholds.filter(([count])=>discoveries>=count&&!claimed.includes("discover"+count));
    const next=thresholds.find(([count])=>count>discoveries);
    return {ready:ready.length,next:next?{target:next[0],coins:next[1],remaining:next[0]-discoveries}:null};
  }
  // Reward indicators are derived from existing claim state; they never write saves.
  function monsterQuestRewardNotificationCount(monster,claimed=null){
    if(!missionsWritable || !economyWritable || missionState.seekerPendingRank || !monster)return 0;
    return monsterQuestTasks(monster).filter(([id,,progress,target])=>
      progress>=target&&!(claimed?claimed.has("monsterQuest:"+monster.barcode+":"+id):missionState.achievements.includes("monsterQuest:"+monster.barcode+":"+id))
    ).length;
  }
  function expeditionRewardNotificationCount(discoveries){
    const active=expeditionActive();
    if(!active || !inventoryWritable || !expansionWritable)return 0;
    const route=expeditionRoutes[active.route];
    if(!route || !Number.isFinite(active.baseline))return 0;
    const earned=Math.max(0,(discoveries??uniqueDiscoveryCount())-active.baseline);
    return earned>=expeditionRequired(route,active) &&
      Number(inventory[route.item]||0)+route.amount<=9999 ? 1 : 0;
  }
  function rewardNotificationCounts({discoveries=uniqueDiscoveryCount(),quests:knownQuestCount}={}){
    const claimed=new Set(missionState.achievements);
    const today=missionDate();
    const dayValid=missionState.day===today;
    const week=missionWeek(today), weekly=weeklyProgress(missionState,week);
    const month=today.slice(0,7), season=seasonProgress(missionState,month);
    const prefix="season-"+month+"-", wp="week-"+week+"-";
    const checks=[
      [wp+"scan",weekly.scans,20],[wp+"win",weekly.wins,12],[wp+"evolve",weekly.scans,25],
      [prefix+"scan",season.scans,50],[prefix+"win",season.wins,25],[prefix+"evolve",season.scans,60],
      [prefix+"badge",["scan","win","evolve"].filter(k=>claimed.has(prefix+k)).length,3],
      ...[[3,3],[7,7],[14,14],[30,30]].map(([n,target])=>["streak"+n,missionState.bestScanStreak||0,target]),
      ...[25,100,250,500,1000].map(n=>["discover"+n,discoveries,n]),
      ["legend",collection.filter(m=>m.rarity==="Legendary").length,1],
      ["collector",collection.length,100],["veteran",missionState.lifetimeWins,25],
      ["medals",bossMedals.size,4],["champion",championshipWins,1]
    ];
    const lifetime=checks.filter(([id,value,target])=>value>=target&&!claimed.has(id)).length;
    const daily=dayValid?[
      ["dailyScan",missionState.scans,5],["dailyWin",missionState.wins,3],
      ["dailyEvolve",missionState.scans,1]
    ].filter(([id,value,target])=>value>=target&&!missionState.claimed.includes(id)).length:0;
    const standard=arenaMilestones.filter(([n])=>n!==250&&n!==350&&n<=standardCleared()&&!arenaMilestoneClaimed(n)).length;
    const rival=rivalMilestones.filter(({number,kind})=>kind!=="title"&&kind!=="outfit"&&number<=rivalCleared()&&!rivalMilestoneClaimed(number)).length;
    // The gift notice does not contain an authoritative gift count. Show a dot, never a guessed number.
    const notice=document.getElementById("giftNotice");
    const quests=knownQuestCount??collection.reduce((sum,monster)=>sum+monsterQuestRewardNotificationCount(monster,claimed),0);
    return {missions:missionsWritable&&economyWritable&&!missionState.seekerPendingRank?lifetime+daily:0,standard,rival,quests,rank:seekerRewardsReady(),expeditions:expeditionRewardNotificationCount(discoveries),gifts:Boolean(notice&&!notice.hidden)};
  }
  function markClaimableReward(button,ready,count=1){
    if(!button || !ready || !button.classList || typeof button.append!=="function")return;
    button.classList.add("has-reward-notification");
    const badge=document.createElement("span");
    badge.className="reward-notification-badge";
    badge.textContent=count>99?"99+":String(count);
    badge.setAttribute("aria-hidden","true");
    button.append(badge);
  }
  function applyRewardNotificationBadges(counts){
    if(typeof document.querySelectorAll!=="function")return;
    counts??=rewardNotificationCounts();
    const targets=[
      ["#homeMissionRewardsButton",counts.missions],
      ["#homeDailyMissionsButton",counts.missions],
      ["#homeSeekerRewardsButton",counts.rank],
      ["#homeQuestRewardsButton",counts.quests],
      ['[data-section="profileSection"]',counts.rank],
      ["#homeDailyMissionsButton",counts.missions],
      ['[data-section="collectionSection"]',counts.quests],
      ['.home-actions button[onclick*="collectionSection"]',counts.quests],
      ['.home-actions button[onclick*="missionsSection"]',counts.missions],
      ['[data-section="missionsSection"]',counts.missions],
      ['#missionsFilters [data-missions-filter="ready"]',counts.missions],
      ["#homeStandardRewardsButton",counts.standard],
      ["#arenaModeButton",counts.standard],
      ["#homeRivalRewardsButton",counts.rival],
      ["#adventureExpeditionsButton",counts.expeditions],
      ["#homeExpeditionRewardsButton",counts.expeditions],
      ['.secondary-navigation button[onclick*="adventureSection"]',counts.expeditions],
      ["#rivalModeButton",counts.rival],
      ['.bottom-navigation [data-section="moreSection"]',counts.missions+counts.expeditions+counts.rank],
      ['.bottom-navigation [data-section="battleSection"]',counts.standard+counts.rival],
      ['.bottom-nav [data-section="battleSection"]',counts.standard+counts.rival],
      ['#homeRewardCentre > summary',counts.missions+counts.standard+counts.rival+counts.expeditions+counts.rank+counts.quests+(counts.gifts?1:0)],
      ['.bottom-navigation [data-section="homeSection"]',counts.missions+counts.standard+counts.rival+counts.expeditions+counts.rank+counts.quests+(counts.gifts?1:0)],
      ['#homeRewardCentre a[href="gifts.html"]',counts.gifts?"":0],
      ['#accountGiftLink',counts.gifts?"":0]
    ];
    for(const [selector,count] of targets){
      for(const target of document.querySelectorAll(selector)){
        if(!target || typeof target.querySelector!=="function" || typeof target.append!=="function" || !target.classList)continue;
        let badge=target.querySelector(".reward-notification-badge");
        if(!count && count!==""){
          if(badge)badge.remove();
          globalThis.window?.ScanbornInterfaceFX?.notification(target,null,null);
          target.classList.remove("has-reward-notification");
          target.removeAttribute?.("data-reward-ready");
          target.removeAttribute?.("aria-description");
          continue;
        }
        if(!badge){badge=document.createElement("span");badge.className="reward-notification-badge";badge.setAttribute("aria-hidden","true");target.append(badge);}
        const label=count===""?"":count>99?"99+":String(count);
        if(badge.textContent!==label)badge.textContent=label;
        badge.classList.toggle("reward-notification-dot",count==="");
        target.classList.add("has-reward-notification");
        target.setAttribute("data-reward-ready",count===""?"Gift waiting":String(count)+" reward alerts");
        target.setAttribute("aria-description",count===""?"Gift waiting":String(count)+" reward alert"+(count===1?"":"s"));
        globalThis.window?.ScanbornInterfaceFX?.notification(target,badge,label);
      }
    }
  }
  function renderHomeObjectives(discoveries){
    const root=document.getElementById("homeObjectiveList");
    if(!root)return;
    const discovery=discoveryMilestoneSummary(discoveries,missionState.achievements);
    const standard=standardCleared(),rival=rivalCleared();
    const nextStandard=nextLadderMilestone("standard",standard),nextRival=nextLadderMilestone("rival",rival);
    const seen=visibleBestiaryForms().size,total=knownForms.size;
    const rank=hunterRank(hunterPoints());
    const awakened=mythicalFamilies.filter(f=>barcodeClaimed("MYTHICAL-"+f.id)||
      [...collection,...donatedMonsters].some(m=>m.familyId===f.id&&m.rarity==="Mythical")).length;
    const goals=[
      ["Lifetime discoveries",Math.min(discoveries,discovery.next?.target||1000),discovery.next?.target||1000,
        discovery.next?"Next reward: "+discovery.next.coins+" HC · "+discovery.next.remaining+" more barcodes":"All discovery milestones reached",
        "Scan a barcode",()=>window.showSection("scannerSection")],
      ["BornDex completion",seen,total,seen>=total?"All species discovered":(total-seen)+" species left",
        "Open BornDex",()=>window.showSection("bestiarySection")],
      ["Standard Arena",standard,nextStandard?.number||campaignLadderLimit,nextStandard?"Next milestone: "+nextStandard.label:ladderCompletionLabel(),
        "View milestones",()=>openHomeRewardMilestones("standard")],
      ["Rival Trainers",rival,nextRival?.number||campaignLadderLimit,nextRival?"Next milestone: "+nextRival.label:ladderCompletionLabel(),
        "View milestones",()=>openHomeRewardMilestones("rival")],
      ["Seeker Rank "+rank.rank,Math.max(0,hunterPoints()-rank.minimum),rank.next-rank.minimum,
        "Next: Rank "+(rank.rank+1)+" · "+seekerRewardLabel(rank.rank+1),"View Seeker profile",()=>window.showSection("profileSection")],
      ["Mythical guardians",awakened,mythicalFamilies.length,awakened===mythicalFamilies.length?"All guardians discovered":"Awaken the four guardians",
        "View Awakening",()=>{inventoryCategory="essence";window.showSection("inventorySection");}]
    ];
    root.replaceChildren();
    for(const [label,value,target,detail,action,go] of goals){
      const row=document.createElement("div");row.className="home-objective-row";
      const title=document.createElement("strong");title.textContent=label;
      const progress=document.createElement("progress");progress.max=Math.max(1,target);progress.value=Math.min(target,value);progress.setAttribute("aria-label",label);
      const count=document.createElement("span");count.textContent=Math.min(value,target)+" / "+target+(label.startsWith("Seeker Rank")?" EXP":"");
      const note=document.createElement("small");note.textContent=detail;
      const button=document.createElement("button");button.type="button";button.textContent=action;button.onclick=go;
      row.append(title,count,progress,note,button);root.append(row);
    }
    const summary=document.getElementById("homeObjectiveSummary");
    if(summary)summary.textContent=seen+"/"+total+" species · Rank "+rank.rank;
  }
  function renderHomeRewardCentre(){
    const home=document.getElementById("homeRewardCentre");
    if(!home)return;
    const discoveries=uniqueDiscoveryCount();
    renderHomeObjectives(discoveries);
    const total=rewardNotificationCounts({discoveries});
    const standardReady=total.standard,rivalReady=total.rival;
    const discovery=discoveryMilestoneSummary(discoveries,missionState.achievements);
    const seeker=document.getElementById("homeSeekerRewards");
    if(seeker){const rank=hunterRank(hunterPoints());const count=total.rank;seeker.textContent="Rank "+rank.rank+" • "+(hunterPoints()-rank.minimum)+"/"+(rank.next-rank.minimum)+" Seeker EXP • "+(count?count+" rewards ready":"Next: "+seekerRewardLabel(rank.rank+1));}
    const standard=document.getElementById("homeStandardRewards");
    const rival=document.getElementById("homeRivalRewards");
    const expedition=document.getElementById("homeExpeditionRewards");
    const status=document.getElementById("homeRewardsStatus");
    if(standard)standard.textContent=standardReady?standardReady+" reward"+(standardReady===1?"":"s")+" ready to claim":"No unclaimed milestones";
    if(rival)rival.textContent=rivalReady?rivalReady+" reward"+(rivalReady===1?"":"s")+" ready to claim":"No unclaimed milestones";
    const expeditionReady=total.expeditions;
    const expeditionProgress=expeditionProgressSummary(discoveries);
    if(expedition)expedition.textContent=expeditionProgress?
      expeditionProgress.route.name+" · "+(expeditionReady?"Reward ready to claim":expeditionProgress.remaining?expeditionProgress.remaining+" discoveries remaining":"Reward blocked — check expedition"):"No expedition reward waiting";
    const tracker=document.getElementById("homeExpeditionTracker");
    if(tracker){
      tracker.hidden=!expeditionProgress;
      if(expeditionProgress){
        const {route,done,required,remaining,claimable,blocked}=expeditionProgress;
        document.getElementById("homeExpeditionTitle").textContent=route.name;
        const progress=document.getElementById("homeExpeditionProgress");progress.max=required;progress.value=done;
        document.getElementById("homeExpeditionProgressText").textContent=done+"/"+required+" discoveries · "+(remaining?remaining+" to go":claimable?"Reward ready":blocked);
        document.getElementById("homeExpeditionOpen").textContent=claimable?"View and claim reward":"View expedition";
      }
    }
    const outstanding=total.missions+total.standard+total.rival+total.expeditions+total.rank+total.quests;
    const rewardSummary=document.getElementById("homeRewardsSummary");
    if(rewardSummary)rewardSummary.textContent=outstanding||total.gifts?
      (outstanding?outstanding+" ready":"")+(total.gifts?(outstanding?" · ":"")+"Gift waiting":""):"No rewards waiting";
    if(status)status.textContent=outstanding||total.gifts?"Choose a highlighted category to claim earned rewards.":"You're caught up on known rewards.";
    const quest=document.getElementById("homeQuestRewards");
    if(quest)quest.textContent=total.quests?total.quests+" monster quest reward"+(total.quests===1?"":"s")+" ready to claim":"No unclaimed monster quests";
    for(const [id,count] of [["homeStandardRewardsButton",total.standard],["homeRivalRewardsButton",total.rival],
      ["homeSeekerRewardsButton",total.rank],["homeMissionRewardsButton",total.missions],["homeQuestRewardsButton",total.quests],
      ["homeExpeditionRewardsButton",total.expeditions]]){
      document.getElementById(id)?.closest?.(".home-reward-row")?.classList.toggle("reward-ready",count>0);
    }
    home.querySelector?.('a[href="gifts.html"]')?.closest?.(".home-reward-row")?.classList.toggle("reward-ready",total.gifts);
    const discoveryNode=document.getElementById("homeDiscoveryMilestone");
    if(discoveryNode){
      discoveryNode.textContent=(discovery.ready?discovery.ready+" discovery reward"+(discovery.ready===1?"":"s")+" ready to claim. ":"")+
        (discovery.next?"Next discovery reward: "+discovery.next.target+" unique barcodes · "+
          discovery.next.remaining+" to go · "+discovery.next.coins+" HC.":
          "All lifetime discovery milestones reached.");
    }
    const missionButton=document.getElementById("homeMissionRewardsButton");
    const pendingDiscovery=discovery.ready;
    if(missionButton){
      missionButton.textContent=pendingDiscovery?"Claim discovery rewards ("+pendingDiscovery+")":"View mission rewards";
      missionButton.setAttribute("aria-label",pendingDiscovery?
        "Open Missions and claim "+pendingDiscovery+" discovery achievement reward"+(pendingDiscovery===1?"":"s"):
        "View Missions and achievements");
    }
    const gifts=document.getElementById("homeGiftRewards");
    const notice=document.getElementById("giftNotice");
    const noticeLink=document.getElementById("giftNoticeLink");
    if(gifts)gifts.textContent=notice&&!notice.hidden&&noticeLink?.textContent?
      noticeLink.textContent:"Open your inbox to check available gifts.";
    if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges(total);
  }
  for(const [id,kind] of [["homeStandardRewardsButton","standard"],["homeRivalRewardsButton","rival"]]){
    const button=document.getElementById(id);
    if(button)button.onclick=()=>openHomeRewardMilestones(kind);
  }
  const homeExpeditionRewardsButton=document.getElementById("homeExpeditionRewardsButton");
  function openHomeExpedition(){
    window.showSection("adventureSection");
    if(currentSection==="adventureSection")renderAdventure("expeditions",true);
  }
  if(homeExpeditionRewardsButton)homeExpeditionRewardsButton.onclick=openHomeExpedition;
  const homeExpeditionOpen=document.getElementById("homeExpeditionOpen");
  if(homeExpeditionOpen)homeExpeditionOpen.onclick=openHomeExpedition;
  function focusClaimableMission(preferDiscovery=false){
    const root=document.getElementById("missionsList");
    if(!root || typeof root.querySelector!=="function")return false;
    const target=(preferDiscovery?root.querySelector('[data-discovery-achievement] button.mission-reward-claim:not(:disabled)'):null)||
      root.querySelector('button.mission-reward-claim:not(:disabled)');
    if(!target)return false;
    if(missionsViewFilter!=="all"||target.closest?.("[data-mission-status]")?.hidden){
      missionsViewFilter="all";
      if(typeof missionsCategoryFilter!=="undefined")missionsCategoryFilter="all";
      if(typeof applyMissionsViewFilter==="function")applyMissionsViewFilter();
    }
    target.scrollIntoView?.({block:"center",behavior:"auto"});
    target.focus?.({preventScroll:true});
    return true;
  }
  function openClaimableMissions(preferDiscovery=false){
    window.showSection("missionsSection");
    focusClaimableMission(preferDiscovery);
  }
  const homeQuestRewardsButton=document.getElementById("homeQuestRewardsButton");
  if(homeQuestRewardsButton)homeQuestRewardsButton.onclick=()=>{
    window.showSection("collectionSection");
    const next=collection.find(monster=>monsterQuestRewardNotificationCount(monster)>0);
    if(next&&currentSection==="collectionSection")showMonsterDetails(next,true);
  };
  const homeQuestBoardButton=document.getElementById("homeQuestBoardButton");
  if(homeQuestBoardButton)homeQuestBoardButton.onclick=()=>{
    window.showSection("missionsSection");
    if(currentSection!=="missionsSection")return;
    const board=document.getElementById("monsterQuestBoard");if(board){board.open=true;board.scrollIntoView?.({block:"start",behavior:"auto"});board.querySelector?.("summary")?.focus?.({preventScroll:true});}
  };
  const homeMissionRewardsButton=document.getElementById("homeMissionRewardsButton");
  if(homeMissionRewardsButton)homeMissionRewardsButton.onclick=()=>{
    const ready=discoveryMilestoneSummary(uniqueDiscoveryCount(),missionState.achievements).ready;
    openClaimableMissions(ready>0);
  };
  const missionsClaimShortcut=document.getElementById("missionsClaimShortcut");
  if(missionsClaimShortcut)missionsClaimShortcut.onclick=()=>focusClaimableMission();
  function renderBattleModeCards() {
    const standardProgress=document.getElementById("standardJourneyBar");
    const rivalProgress=document.getElementById("rivalJourneyBar");
    const standardJourney=document.getElementById("standardJourneyText");
    const rivalJourney=document.getElementById("rivalJourneyText");
    if(standardProgress&&rivalProgress&&standardJourney&&rivalJourney){
      const completedStandard=standardCleared(),completedRival=rivalCleared();
      standardProgress.max=rivalProgress.max=campaignLadderLimit;
      standardProgress.value=ladderDisplayCount(completedStandard);
      rivalProgress.value=ladderDisplayCount(completedRival);
      standardJourney.textContent="Standard Arena: "+ladderDisplayCount(completedStandard)+"/"+campaignLadderLimit+" cleared. "+(completedStandard>=campaignLadderLimit?(PUBLIC_BETA_CONTENT_LIMITS?"Beta campaign complete — Level 1–13 repeat training available."+savedLadderNote(completedStandard):"All stages complete — Level 1–100 repeat training available."):"Next: Battle "+(completedStandard+1)+" · Level "+standardStage(completedStandard+1).level+" · "+battleTypeNames[standardStage(completedStandard+1).type].toUpperCase()+".");
      rivalJourney.textContent="Rival Trainers: "+ladderDisplayCount(completedRival)+"/"+campaignLadderLimit+" defeated. "+(completedRival>=campaignLadderLimit?(PUBLIC_BETA_CONTENT_LIMITS?"Beta campaign complete — Level 1–13 repeat training available."+savedLadderNote(completedRival):"All trainers complete — Level 1–100 repeat training available."):"Next: Trainer "+(completedRival+1)+" · Level "+rivalStage(completedRival+1).level+".");
    }
    renderArenaMilestones();
    renderRivalMilestones();
    const standard = document.getElementById("arenaModeButton");
    if(standard && standard.textContent.includes("Standard Arena")){const note=standard.querySelector("span");if(note)note.textContent=standardStatus().replace("STANDARD ARENA: ","");}
    const rivalNote=rivalModeButton.querySelector("span");if(rivalNote)rivalNote.textContent=rivalStatus().replace("TRAINER CHALLENGE: ","");
    const championship = document.getElementById("battleChampionshipButton");
    const tower = document.getElementById("battleTowerButton");
    championship.disabled = Boolean(pendingWildEncounter) || !championshipWritable || !championshipUnlocked();
    tower.disabled = PUBLIC_BETA_CONTENT_LIMITS || Boolean(pendingWildEncounter) || !expansionWritable || !championshipWins;
    document.getElementById("battleRegionModeNote").textContent = regionWritable
      ? regionDisplayCount(regionClears) + "/"+campaignRegionLimit+" cleared · Variable XP" : "Region progress unavailable";
    document.getElementById("battleChampionshipNote").textContent = championshipLockReason() || "Three Scanborn required · Variable XP";
    document.getElementById("battleTowerNote").textContent = towerLockReason() || "Floor " + (towerBest() + 1) + " · Three Scanborn required";
  }

  // Squad presets store only barcode references, never a copy of monster stats or saves.
  const squadPresetKey="scanbornBattleSquadPresets";
  const squadPresetNameKey="scanbornBattleSquadPresetNamesV1";
  const squadPresetSlots=6;
  const defaultSquadNames=["Standard Arena","Rival Trainers","Adventure","Tower","Championship","Custom"];
  function readSquadPresets(){
    try{
      const saved=JSON.parse(gameStorage.getItem(squadPresetKey)||"[]");
      if(!Array.isArray(saved))return Array.from({length:squadPresetSlots},()=>[]);
      return Array.from({length:squadPresetSlots},(_,i)=>{
        const codes=saved[i];
        return Array.isArray(codes)&&codes.length>=1&&codes.length<=MAX_SQUAD_SIZE&&
          codes.every(c=>typeof c==="string"&&c.length>0&&c.length<=80)&&new Set(codes).size===codes.length?codes:[];
      });
    }catch(error){return Array.from({length:squadPresetSlots},()=>[]);}
  }
  function readSquadPresetNames(){
    const names=defaultSquadNames.slice();
    try{
      const values=JSON.parse(gameStorage.getItem(squadPresetNameKey)||"[]");
      if(Array.isArray(values))for(let i=0;i<squadPresetSlots;i++){
        if(typeof values[i]==="string"&&values[i].trim())names[i]=values[i].trim().slice(0,32);
      }
    }catch(error){}
    return names;
  }
  function eligiblePresetTeam(codes){
    const team=[];
    for(const code of codes){
      if(team.length>=MAX_SQUAD_SIZE)break;
      const member=collection.find(m=>m.barcode===code&&!m.reserved&&!m.donated&&!monsterBusy(m));
      if(!member||team.includes(member))continue;
      if(member.rarity==="Mythical"&&team.some(m=>m.rarity==="Mythical"))continue;
      team.push(member);
    }
    return team;
  }
  let chosenPresetSlot=0;
  function renderSquadPresets(message=""){
    const actions=document.getElementById("squadPresetActions");
    if(!actions)return;
    actions.replaceChildren();
    const status=document.getElementById("squadPresetStatus");
    if(status)status.textContent=message;
    const saved=readSquadPresets(),names=readSquadPresetNames();
    const slot=chosenPresetSlot;
    const codes=saved[slot]||[];
    const selectorLabel=document.createElement("label");
    selectorLabel.textContent="Saved team";
    const selector=document.createElement("select");
    selector.setAttribute("aria-label","Choose saved squad");
    for(let i=0;i<squadPresetSlots;i++){
      const option=document.createElement("option");
      option.value=String(i);option.textContent=(i+1)+". "+names[i]+(saved[i].length?" · "+saved[i].length+"/3":" · Empty");
      selector.append(option);
    }
    selector.value=String(slot);
    selector.onchange=()=>{
      const next=Number(selector.value);
      if(Number.isInteger(next)&&next>=0&&next<squadPresetSlots)chosenPresetSlot=next;
      renderSquadPresets();
    };
    selectorLabel.append(selector);actions.append(selectorLabel);
    const group=document.createElement("div");group.className="squad-preset-slot";
    const name=document.createElement("strong");
    name.textContent=codes.length?codes.map(code=>collection.find(m=>m.barcode===code)).map(m=>m?(m.nickname||m.name):"Unavailable member").join(" · "):"No squad saved in this slot.";
    const available=eligiblePresetTeam(codes);
    const readiness=document.createElement("small");
    readiness.textContent=codes.length?available.length+" of "+codes.length+" saved members available":"Select monsters, then save your current squad.";
    const nameLabel=document.createElement("label");nameLabel.textContent="Team name";
    const input=document.createElement("input");input.type="text";input.maxLength=32;input.value=names[slot];input.setAttribute("aria-label","Saved team name");nameLabel.append(input);
    const rename=document.createElement("button");rename.type="button";rename.textContent="Rename";
    rename.onclick=()=>{
      const next=input.value.trim().slice(0,32);
      if(!next){renderSquadPresets("Enter a team name.");return;}
      const current=readSquadPresetNames();current[slot]=next;
      try{gameStorage.setItem(squadPresetNameKey,JSON.stringify(current));renderSquadPresets("Team renamed.");}
      catch(error){renderSquadPresets("Could not save the name. Check storage.");}
    };
    const load=document.createElement("button");load.type="button";load.textContent="Load team";load.disabled=!available.length;
    load.onclick=()=>{
      const fresh=readSquadPresets()[slot]||[],team=eligiblePresetTeam(fresh);
      if(!team.length){renderSquadPresets("No available Scanborn in this team.");return;}
      selectedSquad=team;
      updateSquadSummary();refreshSquadCards();
      renderSquadPresets("Loaded "+readSquadPresetNames()[slot]+(team.length<fresh.length?" — unavailable members were skipped.":"."));
    };
    const save=document.createElement("button");save.type="button";save.textContent=codes.length?"Replace saved squad":"Save current squad";
    save.disabled=!selectedSquad.length;
    save.onclick=()=>{
      const team=eligiblePresetTeam(selectedSquad.map(m=>m.barcode));
      if(!team.length){renderSquadPresets("Choose an available squad first.");return;}
      const current=readSquadPresets();
      if(current[slot].length&&!confirm("Replace the saved squad in "+names[slot]+"?"))return;
      current[slot]=team.map(m=>m.barcode);
      try{gameStorage.setItem(squadPresetKey,JSON.stringify(current));renderSquadPresets(names[slot]+" saved on this device.");}
      catch(error){renderSquadPresets("Unable to save the team. Check device storage.");}
    };
    const clear=document.createElement("button");clear.type="button";clear.textContent="Clear saved team";clear.disabled=!codes.length;
    clear.onclick=()=>{
      if(!confirm("Clear the saved squad in "+names[slot]+"? Your Scanborn will remain in your collection."))return;
      const current=readSquadPresets();current[slot]=[];
      try{gameStorage.setItem(squadPresetKey,JSON.stringify(current));renderSquadPresets(names[slot]+" cleared.");}
      catch(error){renderSquadPresets("Unable to clear team. Check device storage.");}
    };
    const buttons=document.createElement("div");buttons.className="squad-preset-buttons";buttons.append(load,save,rename,clear);
    group.append(name,readiness,nameLabel,buttons);actions.append(group);
  }
  function chooseBalancedSquad(eligible,initialTeam=[]){
    // Deterministic selection, valuing actual attack and defensive coverage
    // alongside stats and roles. No moves, equipment or saves are edited.
    const team=[...initialTeam],covered=new Set(team.flatMap(squadCounterTypes)),resisted=new Set(team.flatMap(squadResistTypes));
    const chosenCodes=new Set(team.map(m=>m.barcode));
    const power=monster=>Object.values(monsterStats(monster)).reduce((sum,value)=>sum+(Number.isFinite(value)?Math.max(0,value):0),0);
    const ranked=eligible.filter(monster=>!chosenCodes.has(monster.barcode)).map(monster=>({monster,power:power(monster),
      counters:squadCounterTypes(monster),resists:squadResistTypes(monster),
      free:equippedMoves(monster).some(key=>!(moveDefinition(monster,key).cost||0))}));
    const maxPower=Math.max(1,...ranked.map(entry=>entry.power));
    while(team.length<MAX_SQUAD_SIZE&&ranked.length){
      const existingTypes=new Set(team.map(getBattleType)),existingRoles=new Set(team.map(getRole));
      const candidates=ranked.filter(({monster})=>monster.rarity!=="Mythical"||!team.some(member=>member.rarity==="Mythical"));
      if(!candidates.length)break;
      const score=entry=>{
        const strength=entry.power/maxPower;
        const synergy=(team.length&&!existingTypes.has(getBattleType(entry.monster))?28:0)+
          (team.length&&!existingRoles.has(getRole(entry.monster))?25:0)+
          5*entry.counters.filter(t=>!covered.has(t)).length+
          3*entry.resists.filter(t=>!resisted.has(t)).length+(entry.free?4:0);
        // Preserve the strongest opening monster; complement it with the remaining slots.
        return strength*100+(team.length?synergy*Math.min(1,strength*2):0);
      };
      // A round's score is stable until the next member is selected. Compute
      // it once per candidate rather than rebuilding coverage in every comparison.
      const chosen=candidates.map(entry=>({entry,value:score(entry)}))
        .sort((a,b)=>b.value-a.value||b.entry.power-a.entry.power||String(a.entry.monster.barcode).localeCompare(String(b.entry.monster.barcode)))[0].entry;
      team.push(chosen.monster);
      chosen.counters.forEach(t=>covered.add(t));chosen.resists.forEach(t=>resisted.add(t));
      ranked.splice(ranked.indexOf(chosen),1);
    }
    return team;
  }
  // Recommend against the NEXT advertised ladder stage, not future hidden encounters.
  function nextCounterStage(){
    if(developerPracticeSelected||(typeof selectedStoryTrial!=="undefined"&&selectedStoryTrial!==null))return null;
    if(pendingWildEncounter||championshipSelected||towerSelected||selectedRegion!==null)return null;
    const rival=rivalModeSelected;
    const cleared=rival?rivalCleared():standardCleared();
    const number=cleared>=campaignLadderLimit?selectedReplayStage():cleared+1;
    const stage=rival?rivalStage(number):standardStage(number);
    return {rival,number,level:stage.level,types:rival?stage.types:[stage.type]};
  }
  function counterSquadCandidates(eligible,target){
    const team=[],remaining=[...eligible],covered=new Set();
    const powers=new Map(remaining.map(m=>[m.barcode,Object.values(monsterStats(m)).reduce((sum,n)=>sum+(Number.isFinite(n)?Math.max(0,n):0),0)]));
    const counters=new Map(remaining.map(m=>[m.barcode,squadCounterTypes(m)]));
    const resists=new Map(remaining.map(m=>[m.barcode,squadResistTypes(m)]));
    const maxPower=Math.max(1,...powers.values()),wanted=new Set(target.types);
    const levelValue=m=>m.level>=target.level?Math.min(35,(m.level-target.level)*2):Math.max(-140,(m.level-target.level)*7);
    while(team.length<MAX_SQUAD_SIZE&&remaining.length){
      const types=new Set(team.map(getBattleType)),roles=new Set(team.map(getRole));
      const choices=remaining.filter(m=>m.rarity!=="Mythical"||!team.some(x=>x.rarity==="Mythical"));
      if(!choices.length)break;
      const score=m=>{
        const hits=counters.get(m.barcode).filter(t=>wanted.has(t));
        const fresh=hits.filter(t=>!covered.has(t)).length;
        const safe=resists.get(m.barcode).filter(t=>wanted.has(t)).length;
        return fresh*85+hits.length*25+safe*12+levelValue(m)+powers.get(m.barcode)/maxPower*55+
          (!types.has(getBattleType(m))&&team.length?15:0)+(!roles.has(getRole(m))&&team.length?12:0);
      };
      const pick=choices.map(monster=>({monster,value:score(monster)}))
        .sort((a,b)=>b.value-a.value||b.monster.level-a.monster.level||String(a.monster.barcode).localeCompare(String(b.monster.barcode)))[0].monster;
      team.push(pick);
      counters.get(pick.barcode).forEach(t=>covered.add(t));
      remaining.splice(remaining.indexOf(pick),1);
    }
    // An actual opening counter is preferable, provided it is not badly underlevelled.
    const opening=target.types[0];
    const lead=team.filter(m=>counters.get(m.barcode).includes(opening)&&m.level>=target.level-5)
      .sort((a,b)=>(Number(resists.get(b.barcode).includes(opening))-Number(resists.get(a.barcode).includes(opening)))*20+
        levelValue(b)-levelValue(a)+(powers.get(b.barcode)-powers.get(a.barcode))/maxPower*55||
        String(a.barcode).localeCompare(String(b.barcode)))[0];
    if(lead&&lead!==team[0])team.unshift(team.splice(team.indexOf(lead),1)[0]);
    return team;
  }
  function renderCounterSquadHint(){
    const status=document.getElementById("quickSquadTarget");
    const button=document.getElementById("quickSquadCounter");
    if(!status||!button)return;
    const target=nextCounterStage();
    button.disabled=!target;
    status.textContent=target?
      (target.rival?"Next Rival Trainer ":"Next Standard Battle ")+target.number+
        " · Level "+target.level+" · "+target.types.map(t=>battleTypeNames[t]||t).join(" / ")+
        " · Recommended team counters these known types.":
      "Counter recommendation is available for Standard Arena and Rival Trainer battles.";
  }
  // Quick squad selection reuses normal battle eligibility and never edits or saves a monster.
  function quickBuildSquad(mode){
    const status=document.getElementById("quickSquadStatus");
    if(mode==="clear"){
      selectedSquad=[];
      if(status)status.textContent="Squad cleared. Your saved teams are untouched.";
      renderBattleSelection(true,true);
      return;
    }
    let eligible=activeMonsters().filter(monster=>!onExpedition(monster)&&!monster.donated);
    if(mode==="pinned"){
      const pins=pinnedMonsters();
      eligible=eligible.filter(monster=>pins.has(monster.barcode));
    }
    if(mode==="counter"){
      const target=nextCounterStage();
      if(!target){if(status)status.textContent="Choose Standard Arena or Rival Trainer first.";return;}
      const team=counterSquadCandidates(eligible,target);
      if(!team.length){if(status)status.textContent="No Scanborn are available for this battle.";return;}
      selectedSquad=team;
      renderBattleSelection(true,true);
      const covered=new Set(team.flatMap(squadCounterTypes));
      const matchCount=target.types.filter(type=>covered.has(type)).length;
      if(status)status.textContent="Suggested team: "+team.map(m=>m.nickname||m.name).join(", ")+". Counters for "+matchCount+"/"+target.types.length+" opponent positions. Recommendation only; victory is not guaranteed.";
      return;
    }
    if(mode==="fill"){
      if(selectedSquad.length>=MAX_SQUAD_SIZE){if(status)status.textContent="Your squad is already full. Remove a member to fill a different slot.";return;}
      const initial=selectedSquad.map(m=>eligible.find(candidate=>candidate.barcode===m.barcode));
      if(initial.some(m=>!m)){if(status)status.textContent="A selected member is no longer available. Review your current squad first.";return;}
      const team=chooseBalancedSquad(eligible,initial);
      if(team.length===initial.length){if(status)status.textContent="No additional eligible Scanborn. Your current picks are unchanged.";return;}
      selectedSquad=team;
      renderBattleSelection(true,true);
      if(status)status.textContent="Filled "+(team.length-initial.length)+" open slot(s). "+new Set(team.flatMap(squadCounterTypes)).size+"/"+standardTypes.length+" enemy elements countered by equipped moves. Your selected members and opening order are unchanged; saved teams are untouched.";
      return;
    }
    if(mode==="balanced"){
      const team=chooseBalancedSquad(eligible);
      if(!team.length){if(status)status.textContent="No Scanborn are currently available for battle.";return;}
      selectedSquad=team;
      renderBattleSelection(true,true);
      if(status)status.textContent="Balanced squad: "+team.map(m=>m.nickname||m.name).join(", ")+". "+new Set(team.map(getBattleType)).size+" elements, "+new Set(team.map(getRole)).size+" battle roles, "+new Set(team.flatMap(squadCounterTypes)).size+"/"+standardTypes.length+" enemy elements countered by equipped moves.";
      return;
    }
    // Score each candidate once, rather than recalculating six stats in every
    // sort comparison. Preserve the exact existing tie-break and team rules.
    const power=m=>Object.values(monsterStats(m)).reduce((sum,value)=>sum+(Number.isFinite(value)?value:0),0);
    eligible=eligible.map(monster=>({monster,power:power(monster)}))
      .sort((a,b)=>b.power-a.power || b.monster.level-a.monster.level || String(a.monster.barcode).localeCompare(String(b.monster.barcode)))
      .map(entry=>entry.monster);
    const team=[];
    for(const monster of eligible){
      if(team.length>=MAX_SQUAD_SIZE)break;
      if(monster.rarity==="Mythical"&&team.some(m=>m.rarity==="Mythical"))continue;
      team.push(monster);
    }
    if(!team.length){
      if(status)status.textContent=mode==="pinned"?"No pinned Scanborn are available. Pin an active Scanborn in your Collection first.":"No Scanborn are currently available for battle.";
      return;
    }
    selectedSquad=team;
    renderBattleSelection(true,true);
    if(status)status.textContent=(mode==="pinned"?"Pinned favourites":"Strongest available")+" selected: "+team.map(m=>m.nickname||m.name).join(", ")+(team.length<MAX_SQUAD_SIZE?" ("+team.length+" available).":".");
  }
  document.getElementById("quickSquadStrongest")?.addEventListener("click",()=>quickBuildSquad("strongest"));
  document.getElementById("quickSquadPinned")?.addEventListener("click",()=>quickBuildSquad("pinned"));
  document.getElementById("quickSquadFill")?.addEventListener("click",()=>quickBuildSquad("fill"));
  document.getElementById("quickSquadBalanced")?.addEventListener("click",()=>quickBuildSquad("balanced"));
  document.getElementById("quickSquadCounter")?.addEventListener("click",()=>quickBuildSquad("counter"));
  document.getElementById("quickSquadClear")?.addEventListener("click",()=>quickBuildSquad("clear"));
  function removeSquadMember(barcode){
    const slot=selectedSquad.findIndex(m=>m.barcode===barcode);
    if(slot<0)return;
    selectedSquad.splice(slot,1);
    updateSquadSummary();
    renderSquadPresets();
    refreshSquadCards();
  }
  function renderSquadRosterView(){
    globalThis.window?.ScanbornSquadUI?.roster?.(Array.from(battleMonsterSelect.children).filter(card=>card.__squadMonster),{
      elements:battleElements,typeNames:battleTypeNames,stats:monsterStats,pins:pinnedMonsters()
    });
  }
  function squadCardState(){
    const slots=new Map();
    selectedSquad.forEach((monster,index)=>{if(!slots.has(monster.barcode))slots.set(monster.barcode,index);});
    return {slots,full:selectedSquad.length>=MAX_SQUAD_SIZE,mythical:selectedSquad.some(m=>m.rarity==="Mythical")};
  }
  function refreshSquadCards(){
    const state=squadCardState();
    for(const choice of battleMonsterSelect.children)choice.__squadRefresh?.(state);
  }
  function squadCardKey(monster){
    // These are the values used by the card portrait, identity and level text.
    return JSON.stringify([monster.barcode,monster.familyId,monster.name,monster.nickname,monster.level,monster.rarity,monster.geneticTrait,monster.radiant===true]);
  }
  function renderBattleSelection(includeRoster = true, reuseRoster = false) {
    renderHunterIdentity(document.getElementById("battleSetupIdentity"),"battleHunterIdentity");
    // Reselecting the battle tab retains squad composition until changed;
    // never store extra squad data inside a monster or its barcode.
    selectedSquad = selectedSquad.filter(m =>
      collection.some(owned => owned.barcode === m.barcode && !owned.reserved)&&!onExpedition(m)).slice(0, MAX_SQUAD_SIZE);
    updateSquadSummary(includeRoster);
    renderSquadPresets();
    renderCounterSquadHint();
    renderRegions();
    renderChampionship();
    renderBattleModeCards();
    const storyIntro=document.getElementById("storyBattleIntro");
    if(storyIntro)renderStoryBattlePortrait(storyIntro,pendingWildEncounter?null:selectedRegion,!pendingWildEncounter&&championshipSelected);
    if (pendingWildEncounter) {
      if(globalThis.window?.ScanbornWorldFX&&!(typeof secureWildPending==="function"&&secureWildPending()))globalThis.window.ScanbornWorldFX.encounter(battleSetup,{name:pendingWildEncounter.enemy.name,type:getBattleType(pendingWildEncounter.enemy)},pendingWildEncounter.barcode,!!pendingWildEncounter.secret,()=>createArtwork(pendingWildEncounter.enemy,true));
      else globalThis.window?.ScanbornWorldFX?.endEncounter(battleSetup,false);
      squadBonus.textContent = "⚔️ WILD ENCOUNTER: " +
        pendingWildEncounter.enemy.name + " is waiting! " +
        describeSquadBonus(selectedSquad);
      rivalModeButton.disabled = true;
      rivalModeStatus.textContent = "Wild encounter — one enemy. Trainer challenge unavailable.";
    } else {
      globalThis.window?.ScanbornWorldFX?.endEncounter(battleSetup);
      rivalModeButton.disabled = false;
      rivalModeStatus.textContent = selectedStoryTrial!==null ? "STORY TRIAL: "+storyTrials[selectedStoryTrial].title+" • Level "+storyTrials[selectedStoryTrial].level : towerSelected ? "TOWER FLOOR "+(towerBest()+1)+" • Select three Scanborn" : championshipSelected ? "GRAND CHAMPIONSHIP: Select three Scanborn • Variable XP" : selectedRegion !== null
        ? "REGION CHALLENGE: " + regions[selectedRegion].name +
          " — defeat three rivals and the region boss for variable XP and a unique medal."
        : developerPracticeSelected && authorizedDeveloperTest
          ? "DEVELOPER TEST BATTLE: level- and rarity-matched opponents · No rewards"
          : rivalModeSelected
          ? rivalStatus()
          : standardStatus();
    }

    // Mode selection needs progress and unlock state, not a card for every creature.
    // Keep previously built artwork available for reuse when the squad opens.
    if(!includeRoster)return;
    const available = activeMonsters();
    // Quick picks only change the chosen squad. Keep card nodes, focus and
    // decoded art if the underlying collection and displayed values still match.
    // Full entry or a changed roster still follows the original rebuild path.
    const existingCards=new Map(Array.from(battleMonsterSelect.children).filter(card=>card.__squadMonster)
      .map(card=>[card.__squadMonster.barcode,card]));
    if(reuseRoster&&available.length&&available.length===battleMonsterSelect.children.length&&
      available.every(monster=>{
        const card=existingCards.get(monster.barcode);
        return card?.__squadMonster===monster&&card.__squadKey===squadCardKey(monster);
      })){
      refreshSquadCards();
      renderSquadRosterView();
      return;
    }
    const artworkPool=reusableArtwork(battleMonsterSelect);
    battleMonsterSelect.replaceChildren();
    if (!available.length) {
      const message = document.createElement("p");
      message.textContent = collection.length ? "Return a Scanborn from the Sanctuary to battle." : "You need to collect a Scanborn before battling!";
      battleMonsterSelect.appendChild(message);
      renderSquadRosterView();
      return;
    }

    const cardState=squadCardState();
    available.forEach((monster,index) => {
      const card = document.createElement("div");
      card.className = "battle-select-card rarity-"+monster.rarity.toLowerCase()+" type-"+getBattleType(monster);
      card.__squadMonster=monster;
      card.__squadIndex=index;
      card.__squadKey=squadCardKey(monster);
      const art = createArtwork(monster,false,false,artworkPool);
      const name = document.createElement("h3");
      name.textContent = monster.nickname||monster.name;
      const species=document.createElement("small");species.className="squad-species-name";
      species.textContent=monster.nickname&&monster.nickname!==monster.name?monster.name:"";
      species.hidden=!species.textContent;
      const level = document.createElement("p");
      level.textContent = "Level " + monster.level;
      const rarity = document.createElement("p");
      rarity.textContent = (monster.radiant===true?"Radiant · ":"")+monster.rarity;
      rarity.className="rarity-label";
      const identity = createTypeIdentity(monster);
      const selectButton = document.createElement("button");
      const selectHint=document.createElement("small");selectHint.className="unlock-requirement";selectHint.hidden=true;
      selectHint.id="squadCardRequirement"+index;
      selectButton.setAttribute("aria-describedby",selectHint.id);

      let renderedSelected=false;
      function refresh(state) {
        const slot=state.slots.get(monster.barcode),selected=slot!==undefined;
        const away=onExpedition(monster);
        const label=away?"ON EXPEDITION":selected?"REMOVE FROM SQUAD • "+(slot+1):"SELECT SCANBORN";
        const disabled=away||(!selected&&(state.full||(monster.rarity==="Mythical"&&state.mythical)));
        if(renderedSelected!==selected){card.classList.toggle("selected",selected);renderedSelected=selected;}
        if(selectButton.textContent!==label)selectButton.textContent=label;
        selectButton.setAttribute("aria-label",label);
        selectButton.dataset.squadAction=away?"Away":selected?"Remove":"Select";
        if(selectButton.disabled!==disabled)selectButton.disabled=disabled;
        selectButton.setAttribute("aria-pressed",String(selected));
        card.dataset.squadBlocked=away?"away":!selected&&state.full?"full":!selected&&monster.rarity==="Mythical"&&state.mythical?"mythical":"";
        const reason=away?"Recall from the expedition before battling.":!selected&&state.full?"Squad is full. Remove one to select this Scanborn.":!selected&&monster.rarity==="Mythical"&&state.mythical?"Only one Mythical per squad. Remove the selected Mythical first.":"";
        if(selectHint.textContent!==reason)selectHint.textContent=reason;
        selectHint.hidden=!reason;
      }
      selectButton.addEventListener("click", () => {
        if(onExpedition(monster))return;
        const slot = selectedSquad.findIndex(m => m.barcode === monster.barcode);
        if (slot >= 0) {removeSquadMember(monster.barcode);return;}
        else if (selectedSquad.length < MAX_SQUAD_SIZE && (monster.rarity!=="Mythical"||!selectedSquad.some(m=>m.rarity==="Mythical"))) selectedSquad.push(monster);
        updateSquadSummary();
        renderSquadPresets();
        refreshSquadCards();
      });
      card.__squadRefresh = refresh;
      const edit=document.createElement("button");
      edit.type="button";edit.className="secondary";edit.textContent="Moves & held item";edit.setAttribute("aria-label","Moves & held item — "+(monster.nickname||monster.name));edit.title="Moves & held item";
      edit.onclick=()=>{
        const dialog=document.createElement("dialog");
        dialog.className="kit-dialog";
        dialog.setAttribute("aria-label",monster.name+" moves and held item");
        const heading=document.createElement("strong");heading.textContent=monster.name+" · Lv "+monster.level;
        const panel=battleKitPanel(monster);panel.open=true;
        const close=document.createElement("button");close.type="button";close.textContent="Close";close.onclick=()=>dialog.close();
        dialog.append(heading,panel,close);document.body.append(dialog);
        dialog.addEventListener("close",()=>dialog.remove(),{once:true});
        dialog.showModal();
      };
      card.append(art, name, species, identity, level, rarity, selectButton,selectHint,edit);
      battleMonsterSelect.appendChild(card);
      refresh(cardState);
    });
    renderSquadRosterView();
  }

  // Track distinct discovered species; preserve the historical storage key.
  const bestiaryKey = "monsterBestiary";
  const knownForms = new Set(families.flatMap(f => f.forms.map(form => form.name)));
  const renamedForms = Object.freeze({...legacySpeciesNames,"Shadowmote":"Burrowbit","Duskstalker":"Cragclaw","Nightreaper":"Tremormaw","Ignarling":"Lavabud","Ignarion":"Lavarok","Ignaroth":"Lavathan","Leviapup":"Kraklet","Leviadon":"Krakthul","Leviathor":"Krakenor","Terraseed":"Oakling","Terravine":"Oakent","Terravion":"Oaklord","Raizlet":"Voltclaw","Raizwing":"Sparkraptor","Raizenth":"Thundoraptor"});
  const canonicalForm = name => {
    const renamed=typeof name==="string" && Object.hasOwn(renamedForms,name)?renamedForms[name]:name;
    return retiredMythicalNames[renamed]||renamed;
  };
  let bestiarySeen = new Set();
  let bestiaryWritable = true;

  try {
    const rawBestiary = gameStorage.getItem(bestiaryKey);
    if (rawBestiary !== null) {
      const names = JSON.parse(rawBestiary);
      if (!Array.isArray(names) ||
          names.some(name => typeof name !== "string" || !knownForms.has(canonicalForm(name)))) {
        throw new Error("Invalid Species guide data");
      }
      bestiarySeen = new Set(names.map(canonicalForm));
    }
  } catch (error) {
    // Never overwrite an unreadable Bestiary key. The collection is independent.
    console.warn("Species guide data could not be read:", error);
    bestiaryWritable = false;
  }

  function visibleBestiaryForms() {
    // Only owned/previously discovered species count. One species does not
    // automatically unlock other names from the same historic family.
    const seen=new Set([...bestiarySeen].map(canonicalForm).filter(n=>knownForms.has(n)));
    for(const monster of [...collection,...donatedMonsters]){
      // Rank Essence records are durable claim receipts, not discoveries.
      // Keep genuine donated monsters (including rank reward monsters).
      if(monster.donated===true&&/^SEEKER-RANK-\d+-ESSENCE-\d+$/.test(monster.barcode))continue;
      const family=getFamily(monster);
      const name=canonicalForm(monster.name);
      if(family.forms.some(f=>f.name===name))seen.add(name);
    }
    return seen;
  }

  function rememberBestiaryProgress() {
    if (!bestiaryWritable) return;
    const seen = visibleBestiaryForms();
    if (seen.size === bestiarySeen.size &&
        [...seen].every(name => bestiarySeen.has(name))) return;
    try {
      gameStorage.setItem(bestiaryKey, JSON.stringify([...seen]));
      globalThis.window?.ScanbornInterfaceFX?.registeredSpecies([...seen].filter(name=>!bestiarySeen.has(name)));
      bestiarySeen = seen;
    } catch (error) {
      console.warn("Species guide progress could not be saved:", error);
    }
  }

  const monsterJournal={"fire":["Volcanic ridges","Emberfang collects warm stones to line its nest.","Blazetail leaves glowing trails to warn its companions of danger.","Infernodrake patrols volcanic skies, guiding lost creatures away from eruptions."],"magma":["Lava caverns","Cindercub sleeps beside cooling lava.","Lavabastion grows protective plates from molten minerals.","Volcanox shelters smaller creatures behind its enormous volcanic armour."],"light":["Sunlit meadows","Luminala follows the first rays of dawn.","Prismwing scatters light into dazzling patterns to communicate.","Solmystra stores sunlight in its wings and illuminates dark valleys."],"smoke":["Ash fields","Cindergeist hides inside harmless clouds of soot.","Mourveil forms decoy shapes from drifting smoke.","Smokewraith guards abandoned volcanic passages with shifting ash illusions."],"water":["Deep coastal reefs","Tideclaw gathers shells to protect its burrow.","Riptalon uses powerful claws to carve underwater shelters.","Abyssalord protects entire reef colonies from deep-sea predators."],"reef":["Coral labyrinths","Razorfinn darts between coral branches.","Coralith uses its sharp fins to hunt in swift bursts.","Reefrazor navigates turbulent currents with extraordinary precision."],"tide":["Luminous lagoons","Aquavelle makes floating bubbles when curious.","Pearlora gathers energy in its luminous pearl core.","Tidalume releases gentle pulses that soothe injured reef creatures."],"ice":["Frozen mountain passes","Frosthorn leaves tiny frost patterns wherever it rests.","Glacierfang follows snowstorms to conceal its movements.","Frosttitan stands watch over ancient glaciers and disrupts approaching threats."],"stone":["Rocky ravines","Gravolith rolls downhill for fun.","Bouldrake collects mineral fragments to reinforce its shell.","Monolithorn is a living fortress that protects mountain trails."],"shadow":["Underground caverns","Terravex digs cosy tunnels beneath soft soil.","Cragclaw breaks through rock with reinforced claws.","Tremormaw sends tremors through the ground to defend its territory."],"nature":["Ancient woodlands","Mossback carries seedlings on its back.","Briarhorn clears paths through tangled undergrowth.","Elderbloom nurtures entire groves with energy stored in its roots."],"venom":["Desert burrows","Virofang digs small tunnels beneath warm sand.","Venomcoil uses warning colours to discourage predators.","Scorpionyx patrols desert canyons, weakening threats with its venom."],"wind":["Stormy cliffs","Zephyris practises flying in gentle updrafts.","Gustrel shelters smaller birds beneath its wings.","Tempestalon rides thunderstorms and shields its flock from violent winds."],"electric":["Magnetic highlands","Voltrix attracts tiny metallic objects when excited.","Stormvex channels stored charge into quick bursts of movement.","Thundermaw releases tremendous electrical energy through its charged jaws."],"metal":["Abandoned machinery","Ferravex gathers discarded metal fragments.","Gearmantis rearranges its armour to adapt to obstacles.","Steelarchon disrupts nearby energy signals with precisely tuned mechanical limbs."],"cosmic":["Meteorite craters","Psionyx gathers sparkling dust around its core.","Nebuloom’s orbiting fragments share stored energy.","Astralume guides wandering creatures using patterns resembling distant stars."],"mythfire":["Ancient magma chambers","Lavabud shelters a glowing ember within its rocky shell.","Lavarok reforges its armour in molten rock.","Lavathan commands rivers of magma with its colossal fists."],"mythwater":["Abyssal ocean trenches","Kraklet explores deep pools with curious tentacles.","Krakthul summons currents with its powerful arms.","Krakenor guards the ocean depths with immense tidal power."],"mythearth":["Sacred oak groves","Oakling nurtures tiny seedlings.","Oakent walks on living roots and channels ancient runes.","Oaklord shelters entire forests beneath its enchanted canopy."],"mythelectric":["Thunderstorm plateaus","Voltclaw stores static charge in its scales.","Sparkraptor races across stormy plains.","Thundoraptor channels lightning through its razor-sharp claws."]};
  function journalEntry(family,stage){const entry=monsterJournal[family.id]||monsterJournal[family.forms.at(-1).name.toLowerCase()];return entry?{habitat:entry[0],story:family.id.startsWith("myth")?entry[3]:entry[stage+1]}:null;}
  // Read-only presentation model: historical roster/save keys are unchanged.
  const bestiarySearch=document.getElementById("bestiarySearch");
  const bestiaryType=document.getElementById("bestiaryType");
  const bestiarySort=document.getElementById("bestiarySort");
  const bestiaryClosed=new Set();
  function dexNode(tag,text,className){
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    if(className)el.className=className;
    return el;
  }
  function dexTypes(monster){
    return battleElements(monster);
  }
  const dexRoster=families.flatMap(family=>family.forms.map((form,stage)=>({
    family,stage,monster:{...form,familyId:family.id},role:speciesProfiles[form.name].role
  })));
  for(const type of standardTypes){
    const option=dexNode("option",battleTypeSymbols[type]+" "+battleTypeNames[type]);
    option.value=type;bestiaryType.append(option);
  }
  function dexBadges(monster){
    const row=dexNode("div",undefined,"dex-badges");
    for(const type of dexTypes(monster)){
      row.append(dexNode("span",battleTypeSymbols[type]+" "+battleTypeNames[type],"battle-type-badge type-"+type));
    }
    return row;
  }
  function openDexJournal(record,trigger){
    const {monster,family,stage,role}=record;
    const dialog=dexNode("dialog",undefined,"dex-journal");
    dialog.setAttribute("aria-label",monster.name+" journal");
    const top=dexNode("header",undefined,"dex-journal-header");
    const close=dexNode("button","Close","secondary");close.type="button";
    close.onclick=()=>dialog.close();
    top.append(dexNode("h2",monster.name),close);
    let portrait=createArtwork(monster,true);
    dialog.append(top,portrait,dexBadges(monster),dexNode("p",role+" · Discovered","dex-role"));
    if(collection.some(m=>m.name===monster.name&&m.radiant===true)){
      const toggle=dexNode("button","Show Radiant form","secondary");
      toggle.type="button";
      let radiant=false;
      toggle.onclick=()=>{
        radiant=!radiant;
        const replacement=createArtwork({...monster,radiant},true);
        portrait.replaceWith(replacement);
        portrait=replacement;
        toggle.textContent=radiant?"Show normal form":"Show Radiant form";
      };
      dialog.append(toggle);
    }
    const add=(label,body)=>{dialog.append(dexNode("h3",label),dexNode("p",body));};
    const entry=journalEntry(family,stage);
    if(entry){add("Habitat",entry.habitat);add("Journal",entry.story);}
    dialog.append(dexNode("h3","Base stats"));
    const statGrid=dexNode("div",undefined,"dex-stats"),stats=getSpeciesBaseStats(monster);
    for(const [label,key] of [["HP","hp"],["Attack","attack"],["Defence","defence"],["Sp. Attack","specialAttack"],["Sp. Defence","specialDefence"],["Speed","speed"]]){
      const cell=dexNode("div");cell.append(dexNode("span",label),dexNode("strong",String(stats[key])));statGrid.append(cell);
    }
    dialog.append(statGrid);
    add("Signature Surge",surgeFor(monster).name+" — "+surgeDescription(monster));
    dialog.append(dexNode("h3","Possible passives"));
    for(const passive of passiveOptions(monster))dialog.append(dexNode("p",(passive.hidden?"Hidden · ":"")+passive.name+" — "+passive.description));
    const types=dexTypes(monster);
    const label=type=>battleTypeNames[type];
    const strong=standardTypes.filter(t=>types.some(a=>typeFactor(a,[t])>1)).map(label);
    const weak=standardTypes.filter(t=>typeFactor(t,types)>1).map(label);
    const resist=standardTypes.filter(t=>typeFactor(t,types)<1).map(label);
    add("Strong attacks against",strong.join(", ")||"None");
    add("Weak against",weak.join(", ")||"None");
    add("Resists",resist.join(", ")||"None");
    document.body.append(dialog);
    dialog.addEventListener("close",()=>{dialog.remove();trigger.focus?.({preventScroll:true});},{once:true});
    dialog.showModal();
  }
  function renderBestiary() {
    const seen=visibleBestiaryForms();
    const total=dexRoster.length,percentage=Math.round(seen.size/total*100);
    bestiaryCount.textContent=seen.size+" / "+total+" discovered";
    bestiaryPercent.textContent=percentage+"% complete";
    bestiaryProgress.style.width=percentage+"%";
    document.getElementById("bestiaryMissing").textContent=(total-seen.size)+" undiscovered";
    const artworkPool=reusableArtwork(bestiaryList);
    bestiaryList.replaceChildren();
    const query=bestiarySearch.value.trim().toLowerCase();
    const status=bestiaryFilter.value,typeFilter=bestiaryType.value,sort=bestiarySort.value;
    const matching=dexRoster.filter(({monster})=>{
      const revealed=seen.has(monster.name);
      return (status==="all"||(status==="discovered"?revealed:!revealed))&&
        (typeFilter==="all"||dexTypes(monster).includes(typeFilter))&&
        (!query||(revealed&&monster.name.toLowerCase().includes(query)));
    });
    document.getElementById("bestiaryResult").textContent=matching.length+" matching monsters";
    const compare=(a,b)=>{
      // Undiscovered identities remain hidden even when sorting.
      const av=seen.has(a.monster.name),bv=seen.has(b.monster.name);
      if(av!==bv)return av?-1:1;
      if(!av)return 0;
      return (sort==="role"?a.role.localeCompare(b.role):0)||a.monster.name.localeCompare(b.monster.name);
    };
    if(sort!=="dex")matching.sort(compare);
    for(const type of standardTypes){
      if(typeFilter!=="all"&&typeFilter!==type)continue;
      const records=matching.filter(r=>dexTypes(r.monster).includes(type));
      if(!records.length)continue;
      const members=dexRoster.filter(r=>dexTypes(r.monster).includes(type));
      const panel=dexNode("details",undefined,"dex-type-section");
      panel.dataset.dexType=type;
      panel.open=Boolean(query)||typeFilter!=="all"||!bestiaryClosed.has(type);
      const heading=dexNode("summary",undefined,"dex-type-heading");
      heading.append(dexNode("span",battleTypeSymbols[type]+" "+battleTypeNames[type],"battle-type-badge type-"+type),
        dexNode("span",members.filter(r=>seen.has(r.monster.name)).length+" / "+members.length+" discovered"));
      panel.append(heading);
      panel.addEventListener("toggle",()=>{if(query||typeFilter!=="all")return;if(panel.open)bestiaryClosed.delete(type);else bestiaryClosed.add(type);});
      const grid=dexNode("div",undefined,"dex-grid");
      for(const record of records){
        const {monster,role}=record,revealed=seen.has(monster.name);
        const card=dexNode(revealed?"button":"article",undefined,"dex-card "+(revealed?"discovered":"locked"));
        if(revealed){
          card.type="button";card.setAttribute("aria-label","Open "+monster.name+" journal");
          card.append(createArtwork(monster,false,false,artworkPool),dexNode("strong",monster.name),dexBadges(monster),dexNode("span",role,"dex-role"),dexNode("span","View journal ›","dex-card-action"));
          card.onclick=()=>openDexJournal(record,card);
        }else{
          const art=createArtwork(monster,false,false);
          art.classList.add("dex-silhouette","bestiary-silhouette");art.setAttribute("aria-hidden","true");
          const image=art.querySelector("img");
          if(image){image.alt="";const retry=image.onerror;image.onerror=()=>{retry?.();if(!art.querySelector("img"))art.replaceChildren(dexNode("span","?"));};}
          art.removeAttribute("data-roster-artwork");
          card.append(art,dexNode("strong","Undiscovered"),dexNode("span","Not yet recorded","dex-role"));
        }
        grid.append(card);
        globalThis.window?.ScanbornInterfaceFX?.bestiary(card,monster.name,revealed);
      }
      panel.append(grid);bestiaryList.append(panel);
    }
    if(!matching.length){
      const message=dexNode("p",!query&&status==="missing"&&typeFilter==="all"?"All monsters discovered!":"No monsters match these filters.","bestiary-complete-message");
      const reset=dexNode("button","Clear filters","secondary");reset.type="button";
      reset.onclick=()=>{bestiarySearch.value="";bestiaryFilter.value="all";bestiaryType.value="all";bestiarySort.value="dex";renderBestiary();bestiarySearch.focus?.({preventScroll:true});};
      bestiaryList.append(message,reset);
    }
  }
  bestiarySearch.addEventListener("input",renderBestiary);
  for(const control of [bestiaryFilter,bestiaryType,bestiarySort])control.addEventListener("change",renderBestiary);

  function prestigeAchievements(monster){
    const achievements=[["Max level",monster.level>=100],["Max training",isMasterTrained(monster)],["Legendary rarity",["Legendary","Mythical"].includes(monster.rarity)],["Battle mastery",masteryRank(monster).name==="Master"],["Maximum bond",bondRank(monster)==="Inseparable"]];
    achievements.push(["Perfection",achievements.every(a=>a[1])]);
    return achievements;
  }
  function prestigeDisplay(monster,achievements=prestigeAchievements(monster),deferLegend=false){
    const count=achievements.filter(a=>a[1]).length;
    const box=document.createElement("div");box.className="prestige-stars";
    const colors=["level","training","rarity","mastery","bond","perfection"];
    box.setAttribute("aria-label",count+" prestige stars: "+achievements.filter(a=>a[1]).map(a=>a[0]).join(", "));
    achievements.forEach(([label,earned],i)=>{if(!earned)return;const star=document.createElement("span");star.className="prestige-earned prestige-"+colors[i];star.textContent="★";star.title=label+" — +1% all stats";star.setAttribute("aria-label",star.title);box.append(star);});
    if(count){const note=document.createElement("small");note.textContent=(count===6?"PERFECTED • ":"")+"+"+count+"% ALL STATS";box.append(note);}
    const legend=document.createElement("details");legend.className="prestige-legend";const summary=document.createElement("summary");summary.textContent="Prestige achievements";legend.append(summary);
    // The six requirements are identical in every view. In the large BornDex
    // list they are not visible until expanded, so defer their DOM allocation.
    let populated=false;
    const populate=()=>{
      if(populated)return;
      populated=true;
      const requirements=["Level 100","30/30 stat upgrades","Legendary or Mythical","150 battle victories","500 bond points","All five other achievements"];
      achievements.forEach(([label,earned],i)=>{const line=document.createElement("small");line.textContent=label+" — "+requirements[i]+" ("+(earned?"earned":"not earned")+")";line.className="prestige-"+colors[i];legend.append(line);});
    };
    if(deferLegend)legend.addEventListener("toggle",()=>{if(legend.open)populate();});
    else populate();
    box.append(legend);return box;
  }
  function sortPrestigeCollection(monsters,mode){
    const stars=m=>prestigeAchievements(m).filter(a=>a[1]).length;
    const rarity=m=>["Common","Uncommon","Rare","Epic","Legendary","Mythical"].indexOf(m.rarity);
    const power=m=>Object.values(monsterStats(m)).reduce((a,b)=>a+b,0);
    if(mode==="name")return [...monsters].sort((a,b)=>(a.nickname||a.name).localeCompare(b.nickname||b.name));
    const score={prestige:stars,level:m=>m.level,rarity,power,speed:m=>monsterStats(m).speed};
    return score[mode]?[...monsters].map(m=>({m,score:score[mode](m)})).sort((a,b)=>b.score-a.score).map(x=>x.m):[...monsters];
  }
  function inspectCollectibleCard(monster){
    const dialog=document.createElement("dialog");dialog.className="collectible-inspection";dialog.setAttribute("aria-label",monster.name+" collectible card");
    const card=document.createElement("div");card.className="monster-card prestige-card rarity-"+monster.rarity.toLowerCase()+" type-"+getBattleType(monster);
    if(prestigeAchievements(monster).every(a=>a[1]))card.classList.add("prestige-perfect");
    const name=document.createElement("strong");name.textContent=monster.nickname?monster.nickname+" ("+monster.name+")":monster.name;
    const info=document.createElement("p");info.textContent=(monster.radiant===true?"Radiant · ":"")+monster.rarity+" • LV. "+monster.level+" • "+getStageName(monster.level);
    const stats=document.createElement("div");stats.className="prestige-stat-grid";const values=monsterStats(monster);
    for(const [label,key] of [["HP","hp"],["ATK","attack"],["DEF","defence"],["SP.ATK","specialAttack"],["SP.DEF","specialDefence"],["SPD","speed"]]){const cell=document.createElement("span");cell.textContent=label+" "+values[key];stats.append(cell);}
    const moves=document.createElement("p");moves.textContent=equippedMoves(monster).map(key=>moveTitle(monster,key)).join(" • ")+" · "+gearText(expansion.equipped[monster.barcode]);
    const close=document.createElement("button");close.textContent="CLOSE CARD";const dismiss=()=>dialog.remove();close.onclick=dismiss;dialog.addEventListener("cancel",e=>{e.preventDefault();dismiss();});
    const art=createArtwork(monster,true);globalThis.window?.ScanbornPolishFX?.creature(art,monster,battleElements(monster),true);
    card.append(name,prestigeDisplay(monster),art,createTypeIdentity(monster),info,stats,moves);dialog.append(card,close);document.body.append(dialog);
    if(typeof dialog.showModal==="function"){try{dialog.showModal();}catch(e){dialog.setAttribute("open","");}}else dialog.setAttribute("open","");close.focus();
  }
  function collectibleInspectButton(monster){const button=document.createElement("button");button.textContent="INSPECT CARD";button.onclick=()=>inspectCollectibleCard(monster);return button;}
  function showcaseCodes(){
    try{const raw=JSON.parse(gameStorage.getItem("monsterHunterShowcase")||"[]");return Array.isArray(raw)?[...new Set(raw.filter(code=>typeof code==="string"&&collection.some(m=>m.barcode===code)))].slice(0,6):[];}catch(e){return [];}
  }
  function toggleShowcase(monster){
    const codes=showcaseCodes(),exists=codes.includes(monster.barcode);
    if(!exists&&codes.length>=6){alert("Showcase full. Remove a Scanborn first.");return;}
    try{gameStorage.setItem("monsterHunterShowcase",JSON.stringify(exists?codes.filter(code=>code!==monster.barcode):[...codes,monster.barcode]));}catch(e){alert("Showcase could not be saved.");return;}
    renderCollection();
  }
  function renderShowcase(){
    const panel=document.getElementById("monsterShowcase");if(!panel)return;
    panel.replaceChildren();const codes=showcaseCodes();
    const heading=document.createElement("h3");heading.textContent="SCANBORN SHOWCASE • "+codes.length+"/6";panel.append(heading);
    const grid=document.createElement("div");grid.className="showcase-grid";
    for(const code of codes){const m=collection.find(x=>x.barcode===code);if(!m)continue;const card=document.createElement("div");card.className="monster-card prestige-card rarity-"+m.rarity.toLowerCase();if(prestigeAchievements(m).every(a=>a[1]))card.classList.add("prestige-perfect");const name=document.createElement("strong");name.textContent=m.nickname||m.name;const level=document.createElement("small");level.textContent=m.rarity+" • LV. "+m.level;const remove=document.createElement("button");remove.textContent="REMOVE";remove.onclick=()=>toggleShowcase(m);card.append(name,prestigeDisplay(m),createArtwork(m),level,collectibleInspectButton(m),remove);grid.append(card);}
    for(let i=codes.length;i<6;i++){const slot=document.createElement("div");slot.className="showcase-empty";slot.textContent="＋ Empty slot";grid.append(slot);}panel.append(grid);
  }
  function prestigeSummary(monsters){
    let stars=0,perfected=0,strongest=null,highestPower=-1,rarest=null,highestRarity=-1;
    const rarities=["Common","Uncommon","Rare","Epic","Legendary","Mythical"];
    for(const m of monsters){const count=prestigeAchievements(m).filter(a=>a[1]).length;stars+=count;if(count===6)perfected++;const power=Object.values(monsterStats(m,count)).reduce((a,b)=>a+b,0);if(power>highestPower){strongest=m;highestPower=power;}const rarity=rarities.indexOf(m.rarity);if(rarity>highestRarity){rarest=m;highestRarity=rarity;}}
    const rank=[[0,"Novice"],[10,"Collector"],[30,"Veteran"],[75,"Elite"],[150,"Master"],[300,"Legend"]].filter(r=>stars>=r[0]).at(-1)[1];
    return {stars,perfected,strongest,highestPower,rarest,rank};
  }
  function prestigeMilestones(summary,completion){
    return [{id:"collector",title:"Rising Collector",finish:"Emerald",earned:summary.stars>=10,goal:"10 prestige stars"},{id:"veteran",title:"Seasoned Seeker",finish:"Sapphire",earned:summary.stars>=30,goal:"30 prestige stars"},{id:"elite",title:"Elite Seeker",finish:"Amethyst",earned:summary.stars>=75,goal:"75 prestige stars"},{id:"master",title:"Prestige Master",finish:"Gold",earned:summary.stars>=150,goal:"150 prestige stars"},{id:"legend",title:"Living Legend",finish:"Diamond",earned:summary.stars>=300,goal:"300 prestige stars"},{id:"perfect",title:"Perfectionist",finish:"Crimson",earned:summary.perfected>=1,goal:"Own a perfected Scanborn"},{id:"Species guide",title:"Species guide Champion",finish:"Aurora",earned:completion>=100,goal:"Complete the Species guide"}];
  }
  function renderPrestigeRewards(panel,summary,completion){
    const milestones=prestigeMilestones(summary,completion),key="monsterHunterPrestigeTitle";
    let selected="";try{selected=gameStorage.getItem(key)||"";}catch(e){}
    const active=milestones.find(m=>m.id===selected&&m.earned);
    panel.dataset.finish=active?.id||"";
    const title=document.createElement("p");title.className="prestige-player-title";title.textContent=active?active.title:"No title equipped";panel.append(title);
    const details=document.createElement("details");details.className="prestige-rewards";const heading=document.createElement("summary");heading.textContent="Milestone rewards • "+milestones.filter(m=>m.earned).length+"/"+milestones.length;details.append(heading);
    for(const m of milestones){const row=document.createElement("div"),label=document.createElement("span"),button=document.createElement("button");label.textContent=m.title+" • "+m.finish+" profile border • "+m.goal;button.textContent=m.earned?(active?.id===m.id?"EQUIPPED":"EQUIP"):"LOCKED";button.disabled=!m.earned||active?.id===m.id;button.onclick=()=>{try{gameStorage.setItem(key,m.id);}catch(e){alert("Title could not be saved.");return;}renderPrestigeHall();};row.append(label,button);details.append(row);}panel.append(details);
  }
  function renderPrestigeHall(){
    const panel=document.getElementById("prestigeHall");if(!panel)return;
    const summary=prestigeSummary(collection),total=families.reduce((n,f)=>n+f.forms.length,0),seen=visibleBestiaryForms().size;
    panel.replaceChildren();const title=document.createElement("h3");title.textContent="PRESTIGE HALL OF FAME";panel.append(title);
    const grid=document.createElement("div");grid.className="prestige-hall-grid";
    for(const [label,value] of [["Player rank",summary.rank],["Total stars",summary.stars],["Perfected Scanborn",summary.perfected],["Species guide completion",Math.min(100,Math.round(seen/Math.max(1,total)*100))+"%"],["Strongest Scanborn",summary.strongest?summary.strongest.name+" • "+summary.highestPower+" stats":"None yet"],["Rarest Scanborn",summary.rarest?summary.rarest.name+" • "+summary.rarest.rarity:"None yet"]]){const tile=document.createElement("div"),caption=document.createElement("small"),number=document.createElement("strong");caption.textContent=label;number.textContent=value;tile.append(caption,number);grid.append(tile);}panel.append(grid);renderPrestigeRewards(panel,summary,total>0?seen/total*100:0);
  }
  // Lightweight multi-pin shortcuts. The Seeker profile's single favourite is separate.
  // Store barcode references only; never mutate collection data for UI preferences.
  const pinnedMonsterKey="scanbornPinnedMonsters";
  let pinnedOnly=false;
  const collectionViewKey="scanbornCollectionViewV1";
  const collectionFilterDefaults={collectionSort:"prestige",collectionRoleFilter:"all",collectionTypeFilter:"all",collectionRarityFilter:"all",collectionLevelFilter:"all"};
  let collectionScroll={active:0,reserve:0},collectionPages={active:0,reserve:0};
  function collectionTabKey(){return showingReserve?"reserve":"active";}
  function validCollectionScroll(value){return Number.isFinite(value)&&value>=0?Math.min(1000000,Math.round(value)):0;}
  function restoreCollectionPreferences(){
    try{
      const saved=JSON.parse(gameStorage.getItem(collectionViewKey)||"null");
      if(!saved||typeof saved!=="object"||Array.isArray(saved))return;
      for(const [id,fallback] of Object.entries(collectionFilterDefaults)){
        const select=document.getElementById(id);
        if(select)select.value=Array.from(select.options||[]).some(option=>option.value===saved.filters?.[id])?saved.filters[id]:fallback;
      }
      const search=document.getElementById("collectionSearch");
      if(search&&typeof saved.search==="string")search.value=saved.search.slice(0,80);
      const foldout=document.getElementById("collectionFilterFoldout");
      if(foldout)foldout.open=saved.foldoutOpen===true;
      pinnedOnly=saved.pinnedOnly===true;
      showingReserve=saved.reserve===true;
      collectionScroll={active:validCollectionScroll(saved.scroll?.active),reserve:validCollectionScroll(saved.scroll?.reserve)};
      collectionPages={active:validCollectionScroll(saved.pages?.active),reserve:validCollectionScroll(saved.pages?.reserve)};
    }catch(error){/* Preference corruption must never block gameplay. */}
  }
  function persistCollectionPreferences(){
    try{
      const filters=Object.fromEntries(Object.entries(collectionFilterDefaults).map(([id,fallback])=>[id,document.getElementById(id)?.value||fallback]));
      const next=JSON.stringify({filters,search:(document.getElementById("collectionSearch")?.value||"").slice(0,80),foldoutOpen:document.getElementById("collectionFilterFoldout")?.open===true,pinnedOnly,reserve:showingReserve,scroll:collectionScroll,pages:collectionPages});
      if(gameStorage.getItem(collectionViewKey)!==next)gameStorage.setItem(collectionViewKey,next);
    }catch(error){/* Nonessential UI preferences must never block saves. */}
  }
  function rememberCollectionScroll(){
    const profile=document.getElementById("collectionProfile");
    if(currentSection!=="collectionSection"||profile&&!profile.hidden)return;
    collectionScroll[collectionTabKey()]=validCollectionScroll(window.scrollY);
    persistCollectionPreferences();
  }
  function restoreCollectionScroll(){
    if(currentSection==="collectionSection")window.scrollTo?.(0,collectionScroll[collectionTabKey()]);
  }
  function collectionFiltersChanged(){
    collectionScroll={active:0,reserve:0};collectionPages={active:0,reserve:0};
    persistCollectionPreferences();
    renderCollection(false,true);
  }
  restoreCollectionPreferences();
  document.getElementById("collectionFilterFoldout")?.addEventListener("toggle",persistCollectionPreferences);
  window.addEventListener("pagehide",rememberCollectionScroll);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)rememberCollectionScroll();});
  function pinnedMonsters(){
    try{
      const value=JSON.parse(gameStorage.getItem(pinnedMonsterKey)||"[]");
      return Array.isArray(value)&&value.length<=500&&value.every(x=>typeof x==="string"&&x.length<=80)
        ?new Set(value):new Set();
    }catch(error){return new Set();}
  }
  function togglePinnedMonster(monster){
    if(!collection.some(m=>m.barcode===monster.barcode))return;
    const pinned=pinnedMonsters();
    if(pinned.has(monster.barcode)){
      if(!confirm("Unpin this Scanborn? It will no longer have pin protection from release on this device."))return;
      pinned.delete(monster.barcode);
    }else{
      if(pinned.size>=500){reserveNotice("You have reached the 500-pin limit. Unpin an existing Scanborn first.");return;}
      pinned.add(monster.barcode);
    }
    try{
      gameStorage.setItem(pinnedMonsterKey,JSON.stringify([...pinned]));
      renderCollection();
    }catch(error){reserveNotice("Could not save pinned Scanborn on this device. Check storage.");}
  }
  const pinnedFilterButton=document.getElementById("collectionPinnedFilter");
  if(pinnedFilterButton)pinnedFilterButton.onclick=()=>{
    pinnedOnly=!pinnedOnly;
    collectionFiltersChanged();
  };
  // Pure filtering rule shared by desktop, iPhone and automated tests.
  function filterVisibleCollection(visible, filters={}){
    const {pinnedOnly=false,pinned=new Set(),role="all",type="all",rarity="all",stage="all",level="all",search=""}=filters;
    const range=level==="all"?null:level.split("-").map(Number);
    const query=String(search).trim().toLocaleLowerCase();
    return visible.filter(monster=>
      (!pinnedOnly||pinned.has(monster.barcode)) &&
      (role==="all"||getRole(monster)===role) &&
      (type==="all"||battleElements(monster).includes(type)) &&
      (rarity==="all"||monster.rarity===rarity||rarity==="Radiant"&&monster.radiant===true) &&
      (stage==="all"||getStageName(monster.level)===stage) &&
      (!range||monster.level>=range[0]&&monster.level<=range[1]) &&
      (!query||[monster.radiant===true?"Radiant "+monster.name:monster.name,monster.nickname,monster.barcode].some(value=>String(value||"").toLocaleLowerCase().includes(query)))
    );
  }
  function renderCollection(forceVisible = false, viewOnly = false) {
    collectionCount.textContent = collection.length;
    const releaseMode=document.getElementById("collectionReleaseMode");
    if(releaseMode)releaseMode.disabled=!collection.length||!collectionWritable||!expansionWritable;
    document.getElementById("commonCount").textContent =
      collection.filter(m => m.rarity === "Common").length;
    document.getElementById("rareCount").textContent =
      collection.filter(m => ["Rare", "Epic", "Legendary"].includes(m.rarity)).length;
    document.getElementById("legendaryCount").textContent =
      collection.filter(m => m.rarity === "Legendary").length;

    const reserved = collection.filter(monster => monster.reserved);
    const activeTab = document.getElementById("activeMonstersButton");
    const reserveTab = document.getElementById("reserveMonstersButton");
    const sanctuaryOverview=document.getElementById("sanctuaryOverview"),sanctuaryCounts=document.getElementById("sanctuaryCounts");
    if(sanctuaryOverview)sanctuaryOverview.hidden=!showingReserve;
    if(sanctuaryCounts)sanctuaryCounts.textContent=reserved.length+" stored · "+activeMonsters().length+" active";
    activeTab.setAttribute("aria-pressed", String(!showingReserve));
    reserveTab.setAttribute("aria-pressed", String(showingReserve));
    reserveTab.textContent = "Sanctuary (" + reserved.length + ")";

    // Saving progression and navigation notifications must never depend on
    // opening BornDex. Defer only expensive, hidden visual work.
    if(forceVisible!==true && currentSection!=="collectionSection"){
      collectionViewDirty=true;
      collection.forEach(updateMonsterForm);
      saveCollection();
      if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges();
      return;
    }

    renderPrestigeHall();
    renderShowcase();
    // Filter/sort reuse only currently mounted cards, never a detached cache.
    // Full refreshes still rebuild cards after gameplay mutations.
    const reuse=viewOnly&&!collectionViewDirty;
    const previousCards=new Map();
    if(reuse)for(const child of Array.from(collectionList.children)){
      const record=collectionCardRecords.get(child);
      if(record)previousCards.set(record.monster,child);
    }
    // Do not pull artwork out of cards that are about to be reused.
    const artworkPool=reuse?undefined:reusableArtwork(collectionList);
    const nextChildren=[];
    const readyQuestCounts=new Map(),claimed=new Set(missionState.achievements);
    let ready=0;
    for(const monster of collection){
      const count=typeof monsterQuestRewardNotificationCount==="function"?monsterQuestRewardNotificationCount(monster,claimed):0;
      readyQuestCounts.set(monster,count);ready+=count;
    }
    const claimAll=document.getElementById("collectionQuestRewardsButton");
    if(claimAll){
      claimAll.hidden=ready===0;
      claimAll.textContent=ready+" quest reward"+(ready===1?"":"s")+" ready";
      claimAll.onclick=()=>{
        const next=collection.find(monster=>monsterQuestRewardNotificationCount(monster)>0);
        if(next)showMonsterDetails(next,true);
      };
    }

    const roleFilter=document.getElementById("collectionRoleFilter");
    const typeFilter=document.getElementById("collectionTypeFilter")?.value||"all";
    const rarityFilter=document.getElementById("collectionRarityFilter")?.value||"all";
    const stageFilter="all";
    const levelFilter=document.getElementById("collectionLevelFilter")?.value||"all";
    const sortMode=document.getElementById("collectionSort")?.value||"prestige";
    const visible = showingReserve ? reserved : activeMonsters();
    if (!visible.length) {
      if(showingReserve) nextChildren.push(emptyGameState("The Sanctuary is empty. Use Move to Sanctuary on an active Scanborn.","View active Scanborn",()=>{showReserveTab(false);document.getElementById("activeMonstersButton").focus?.({preventScroll:true});}));
      else if(reserved.length)nextChildren.push(emptyGameState("No active Scanborn. Open the Sanctuary to bring one back.","Open Sanctuary",()=>{showReserveTab(true);document.getElementById("reserveMonstersButton").focus?.({preventScroll:true});}));
      else nextChildren.push(emptyGameState("Scan a barcode to collect your first Scanborn.",firstHuntAvailable()?"Open First Hunt":"Open Rift Scanner",()=>window.showSection(firstHuntAvailable()?"firstHuntSection":"scannerSection")));
    }
    const pinned=pinnedMonsters();
    const pinnedCount=collection.filter(monster=>pinned.has(monster.barcode)).length;
    if(pinnedFilterButton){
      pinnedFilterButton.textContent=(pinnedOnly?"★":"☆")+" Pinned only ("+pinnedCount+")";
      pinnedFilterButton.setAttribute("aria-pressed",String(pinnedOnly));
    }
    const searchTerm=(document.getElementById("collectionSearch")?.value||"").trim().toLocaleLowerCase();
    const filtered = filterVisibleCollection(visible, {
      pinnedOnly, pinned, role:roleFilter?.value||"all", type:typeFilter,
      rarity:rarityFilter, stage:stageFilter, level:levelFilter, search:searchTerm
    });
    const collectionResults=document.getElementById("collectionFilterStatus");
    if(collectionResults){
      const description=filtered.length+" of "+visible.length+" "+(showingReserve?"Sanctuary":"active")+" Scanborn match";
      if(collectionResults.textContent!==description)collectionResults.textContent=description;
    }
    if (visible.length && !filtered.length) {
      const hint=pinnedOnly?"No pinned Scanborn match these filters.":searchTerm?"No Scanborn match your search or selected filters.":"No Scanborn match the selected filters.";
      nextChildren.push(emptyGameState(hint,"Clear collection filters",()=>{
        document.getElementById("collectionClearFilters").click();
        document.getElementById("collectionSearch").focus?.({preventScroll:true});
      }));
    }
    const sorted=sortPrestigeCollection(filtered,sortMode);
    if(sortMode!=="original")sorted.sort((left,right)=>Number(pinned.has(right.barcode))-Number(pinned.has(left.barcode)));
    const showcased=new Set(showcaseCodes());
    sorted.forEach(monster => {
      updateMonsterForm(monster);
      const readyQuests=readyQuestCounts.get(monster)??0;
      const reserveDisabled=!collectionWritable||monsterBusy(monster);
      const isPinned=pinned.has(monster.barcode);
      const key=JSON.stringify([monster,readyQuests,reserveDisabled,isPinned,showcased.has(monster.barcode)]);
      const existing=previousCards.get(monster);
      if(existing&&collectionCardRecords.get(existing)?.key===key){
        nextChildren.push(existing);
        return;
      }

      const card = document.createElement("div");
      card.className = "monster-card";
      card.classList.add("rarity-" + monster.rarity.toLowerCase(),"type-"+getBattleType(monster));
      card.dataset.mastery=masteryRank(monster).name;
      card.dataset.collectionCode=monster.barcode;
      card.classList.add("prestige-card");
      const achievements=prestigeAchievements(monster);
      if(achievements.every(a=>a[1]))card.classList.add("prestige-perfect");
      if(achievements[1][1]){card.classList.add("master-trained");const emblem=document.createElement("p");emblem.className="master-trained-emblem";emblem.textContent="🏅 MASTER TRAINED";card.append(emblem);}

      const art = createArtwork(monster,false,false,artworkPool);

      const name = document.createElement("strong");
      name.textContent = monster.nickname ? monster.nickname + " (" + monster.name + ")" : monster.name;
      if(globalThis.window?.ScanbornCollectionUI)name.textContent=monster.nickname||monster.name;
      card.setAttribute("role", "group");
      card.setAttribute("aria-label", (monster.radiant===true?"Radiant ":"")+(monster.nickname?monster.nickname+" ("+monster.name+")":monster.name));

      const rarity = document.createElement("p");
      rarity.textContent = (monster.radiant===true?"Radiant · ":"")+monster.rarity;
      rarity.className="rarity-label";
      const identity = createTypeIdentity(monster);

      const level = document.createElement("p");
      level.className="collection-level";
      level.textContent = `Level ${monster.level} / 100`;

      const progress = createProgressBar(monster);

      const xpText = document.createElement("small");
      xpText.textContent = monster.level >= 100
        ? "MAX LEVEL"
        : `${monster.xp} / ${getXPRequired(monster)} XP`;

      const actions = document.createElement("div");
      actions.className = "monster-card-actions";
      const viewButton = document.createElement("button");
      viewButton.type = "button";
      viewButton.textContent = "View details";
      viewButton.onclick = () => showMonsterDetails(monster);
      viewButton.className="collection-view-details-button";viewButton.setAttribute("aria-label","View details");
      if(readyQuests && typeof markClaimableReward==="function")markClaimableReward(viewButton,true,readyQuests);
      const reserveButton = document.createElement("button");
      reserveButton.type = "button";
      reserveButton.className = "secondary";
      reserveButton.textContent = monster.reserved ? "Return to active collection" : "Move to Sanctuary";
      reserveButton.disabled = reserveDisabled;
      reserveButton.onclick = () => moveMonsterToReserve(monster, {stayInView: true});
      const pinButton=document.createElement("button");
      pinButton.type="button";
      pinButton.className="secondary monster-pin-button";
      pinButton.textContent=isPinned?"★ Pinned":"☆ Pin";
      pinButton.setAttribute("aria-pressed",String(isPinned));
      pinButton.setAttribute("aria-label",(isPinned?"Unpin ":"Pin ")+(monster.nickname||monster.name));
      pinButton.onclick=()=>togglePinnedMonster(monster);
      actions.append(viewButton,pinButton,reserveButton);
      card.append(name, art, actions, prestigeDisplay(monster,achievements,true), identity, rarity, level, progress, xpText);
      if(globalThis.window?.ScanbornCollectionUI){
        name.classList.add("collection-card-name");
        if(monster.nickname&&monster.nickname!==monster.name){const species=document.createElement("small");species.className="collection-species-name";species.textContent=monster.name;card.append(species);}
        progress.classList.add("collection-card-xp-bar");xpText.className="collection-card-xp";
        reserveButton.classList.add("collection-reserve-button");
        level.textContent="Level "+monster.level;
        const meta=document.createElement("div");meta.className="collection-card-meta";meta.append(level,rarity);card.append(meta);
        progress.setAttribute("role","progressbar");progress.setAttribute("aria-label",xpText.textContent);progress.setAttribute("aria-valuemin","0");progress.setAttribute("aria-valuemax",String(getXPRequired(monster)));progress.setAttribute("aria-valuenow",String(monster.level>=100?getXPRequired(monster):Math.min(monster.xp,getXPRequired(monster))));
        if(onExpedition(monster)){const away=document.createElement("small");away.className="collection-away";away.textContent="On expedition";card.append(away);}
      }

      const extras = document.createElement("details");
      extras.className = "collection-card-extras";
      const summary = document.createElement("summary");
      summary.textContent = "Traits & progression";
      if(readyQuests && typeof markClaimableReward==="function")markClaimableReward(summary,true,readyQuests);
      extras.append(summary);
      if(globalThis.window?.ScanbornCollectionUI){summary.textContent="Manage & traits";if(monster.reserved)reserveButton.classList.add("collection-return-button");else extras.append(reserveButton);const legend=card.querySelector(":scope > .prestige-stars > .prestige-legend");if(legend){const wrap=document.createElement("div");wrap.className="prestige-stars";wrap.append(legend);extras.append(wrap);}}
      // The collapsed panel is not visible. Calculate its stats and controls
      // only when opened, once per card render (native mouse/keyboard toggle).
      let populated=false;
      extras.addEventListener("toggle",()=>{
        if(!extras.open||populated)return;
        populated=true;
        const stage = document.createElement("p");
        stage.textContent = getStageName(monster.level);

        const stats = document.createElement("p");
        stats.className="prestige-stat-grid";
        const values=monsterStats(monster);
        for(const [label,key] of [["HP","hp"],["ATK","attack"],["DEF","defence"],["SP.ATK","specialAttack"],["SP.DEF","specialDefence"],["SPD","speed"]]){const cell=document.createElement("span");cell.textContent=label+" "+values[key];stats.append(cell);}

        const bond = document.createElement("small");
        bond.textContent = "Bond: " + bondRank(monster);
        const showcaseButton = document.createElement("button");
        showcaseButton.type = "button";
        showcaseButton.textContent = showcaseCodes().includes(monster.barcode) ? "Remove from showcase" : "Add to showcase";
        showcaseButton.onclick = () => toggleShowcase(monster);
        extras.append(stage, geneticDisplay(monster), stats, masteryDisplay(monster), bond,
          monsterQuestSummary(monster), showcaseButton, collectibleInspectButton(monster));
        if (monster.abilityUnlocked) {
          const ability = document.createElement("p");
          ability.textContent = "⭐ SPECIAL ABILITY UNLOCKED";
          extras.append(ability);
        }
      });
      card.append(extras);
      collectionCardRecords.set(card,{monster,key});
      nextChildren.push(card);
    });

    collectionList.replaceChildren(...nextChildren);
    globalThis.window?.ScanbornCollectionUI?.roster(collectionList,collectionPages[collectionTabKey()],(page,changed)=>{
      collectionPages[collectionTabKey()]=page;
      if(changed)collectionScroll[collectionTabKey()]=validCollectionScroll(window.scrollY);
      persistCollectionPreferences();
    });
    collectionViewDirty=false;
    saveCollection();
    if(typeof applyRewardNotificationBadges==="function")applyRewardNotificationBadges(rewardNotificationCounts({quests:ready}));
  }

  const evolutionQueue=[];
  let evolutionShowing=false;
  function showNextEvolution(){
    if(evolutionShowing||!evolutionQueue.length)return;
    evolutionShowing=true;
    const {before,after,kind="evolution"}=evolutionQueue.shift();
    playGameSound(kind);
    const dialog=document.createElement("dialog");dialog.className="evolution-dialog type-"+getBattleType(after)+" celebration-"+kind;
    dialog.setAttribute("aria-label",kind==="egg"?"Mystery egg hatched":kind==="mythical"?"Mythical awakened":"Scanborn discovered");
    const heading=document.createElement("h2");heading.textContent=kind==="egg"?"MYSTERY EGG HATCHED!":kind==="mythical"?"MYTHICAL AWAKENED!":"SCANBORN DISCOVERED!";
    const stage=document.createElement("div");stage.className="evolution-stage";
    const oldArt=before?createArtwork(before,true):document.createElement("div"),newArt=createArtwork(after,true);
    if(!before){oldArt.className="creature-artwork";const symbol=document.createElement("span");symbol.className="celebration-symbol";symbol.textContent=kind==="egg"?"🥚":"✦";oldArt.append(symbol);if(kind==="egg"){const crack=document.createElement("span");crack.className="egg-crack";crack.textContent="ϟ";oldArt.append(crack);}}
    oldArt.classList.add("evolution-before");newArt.classList.add("evolution-after");
    const ring=document.createElement("span");ring.className="evolution-ring";ring.setAttribute("aria-hidden","true");
    stage.append(oldArt,newArt,ring);
    if(kind!=="evolution"){const sparks=document.createElement("div");sparks.className="awakening-sparks";sparks.setAttribute("aria-hidden","true");const n=kind==="mythical"?16:8;for(let i=0;i<n;i++){const p=document.createElement("i");p.textContent=i%2?"✦":"✧";p.style.setProperty("--dx",Math.cos(i*2*Math.PI/n)*125+"px");p.style.setProperty("--dy",Math.sin(i*2*Math.PI/n)*90+"px");sparks.append(p);}stage.append(sparks);}
    const name=document.createElement("p");name.textContent=before?before.name+" → "+after.name:after.name+" • "+after.rarity;
    const button=document.createElement("button");button.textContent="CONTINUE";
    dialog.append(heading,stage,name,button);
    document.body.append(dialog);
    const close=()=>{if(!dialog.isConnected)return;dialog.remove();evolutionShowing=false;showNextEvolution();};
    button.onclick=close;dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
    if(typeof dialog.showModal==="function"){try{dialog.showModal();}catch(e){dialog.setAttribute("open","");}}else dialog.setAttribute("open","");
    globalThis.window?.ScanbornDiscoveryFX?.awakening(stage,after,kind);
    button.focus();
  }
  function applyMonsterXP(monster, amount) {
    monster.xp += amount;
    while (monster.level < 100) {
      const required = getXPRequired(monster);
      if (monster.xp < required) break;
      monster.xp -= required;
      monster.level++;
      monster.attack += 2;
      monster.defence += 1;
    }
    const applied = monster.level === 100 ? Math.max(0, amount - monster.xp) : amount;
    if (monster.level === 100) monster.xp = 0;
    updateMonsterForm(monster);
    return applied;
  }

  function progressionMonster(before, monster, extra={}){
    const fx=globalThis.window?.ScanbornProgressionFX;
    if(!fx||!monster)return false;
    try{
      const prior=before?prestigeAchievements(before):[];
      const earned=prestigeAchievements(monster).flatMap(([name,yes],i)=>yes&&!prior[i]?.[1]?[i]:[]);
      const level=!!before&&monster.level>before.level;
      const ability=level&&before.level<50&&monster.level>=50;
      const max=level&&before.level<100&&monster.level>=100;
      if(!level&&!extra.crystal&&!extra.stat&&!earned.length)return false;
      const title=max?"MAXIMUM LEVEL":ability?"ABILITY UNLOCKED":extra.stat?"STAT UPGRADED":level?"LEVEL UP":extra.crystal?"ESSENCE ABSORBED":"PRESTIGE STAR EARNED";
      const labels=[];
      if(level)labels.push("Level "+before.level+" → "+monster.level);
      if(ability&&max)labels.push("Level 50 ability unlocked");
      if(extra.crystal)labels.push("+"+extra.crystal+" EXP from crystals/items");
      if(extra.stat)labels.push((fx.stats[extra.stat]?.[0]||extra.stat)+" "+extra.from+" → "+extra.to+" / 10");
      if(earned.length)labels.push(earned.map(i=>fx.stars[i][0]).join(" · ")+" · +"+earned.length+"% all stats");
      const snapshot={...monster};
      return fx.notify({kind:"monster",type:getBattleType(monster),title,label:monster.nickname||monster.name,detail:labels.join(" • "),ability,max,crystal:!!extra.crystal,stat:extra.stat,stars:earned,color:max?"#ffc964":extra.stat?fx.stats[extra.stat]?.[1]:undefined,art:()=>createArtwork(snapshot,false),duration:max||ability||earned.length?3.5:2.6});
    }catch(error){console.warn("Progression visual unavailable",error);return false;}
  }
  function finishMonsterXP(before, monster, extra={}) {
    // Levels still increase stats, but species never evolves.
    if(globalThis.window?.ScanbornProgressionFX)progressionMonster(before,monster,extra);
    rememberBestiaryProgress();
    renderCollection();
    if(extra.crystal)globalThis.window?.ScanbornInterfaceFX?.xpSaved(document.getElementById("inventoryStatus"));
  }

  function addXP(monster, amount, receipt=null) {
    if(receipt)receipt.applied=0;
    if (monster.level >= 100) return true;
    const before = {...monster};
    const applied=applyMonsterXP(monster, Math.ceil(amount * (1 + gearFor(monster,"relic") + geneBonus(monster,"Adaptive"))));
    if (!saveCollection()) {
      Object.assign(monster, before);
      return false;
    }
    if(receipt)receipt.applied=applied;
    finishMonsterXP(before, monster);
    return true;
  }

  function monsterBusy(monster) {
    return onExpedition(monster) || (!battleFinished &&
      currentBattle?.squad?.some(member => member.monster === monster));
  }

  function reserveNotice(message) {
    document.getElementById("monsterReserveStatus").textContent = message;
  }

  function showReserveTab(reserve) {
    rememberCollectionScroll();
    showingReserve = reserve;
    persistCollectionPreferences();
    const profile = document.getElementById("collectionProfile");
    profile.hidden = true;
    profile.replaceChildren();
    reserveNotice("");
    renderCollection();
    restoreCollectionScroll();
  }

  function moveMonsterToReserve(monster, {reviewReserve = false, stayInView = false} = {}) {
    if (!collection.includes(monster) || monsterBusy(monster)) return;
    const reserved = !monster.reserved;
    const next = collection.map(owned => owned === monster ? {...owned, reserved} : owned);
    if (!saveCollection(next)) {
      reserveNotice("Could not save the move. Try again.");
      return;
    }
    monster.reserved = reserved;
    showReserveTab(stayInView ? showingReserve : reserved);
    reserveNotice((monster.nickname || monster.name) + (reserved ? " moved to the Sanctuary." : " returned to your active collection."));
    if (reserved && reviewReserve) showMonsterDetails(monster);
  }

  // Release uses the original donated record as both the claimed-barcode
  // receipt and the Essence reward. All selected Scanborn commit in one write.
  function releaseProtection(monster, bulk=false, pins=pinnedMonsters(), identities=null) {
    const unavailable=identities?identities.owned.get(monster.barcode)!==1||identities.donated.has(monster.barcode):
      !collection.includes(monster)||collection.filter(m=>m.barcode===monster.barcode).length!==1||donatedMonsters.some(m=>m.barcode===monster.barcode);
    if(unavailable||monster.donated)
      return "This Scanborn is no longer available for release.";
    if(expansion.profile?.favourite===monster.barcode)return "Your favourite is protected from release.";
    if(pins.has(monster.barcode))return "Pinned Scanborn are protected from release on this device. Unpin it first if you really intend to release it.";
    if(onlineNativeActive||secureWildPending()||monsterBusy(monster))return "Finish this Scanborn’s battle or expedition before releasing it.";
    if(!collectionWritable||!expansionWritable)return "Storage is unavailable for release.";
    if(bulk&&monster.radiant===true)return "Radiant — protected from bulk release.";
    if(bulk&&["Legendary","Mythical"].includes(monster.rarity))return monster.rarity+" — protected from bulk release.";
    return "";
  }

  function releasePlan(monsters, bulk=false) {
    if(!monsters.length)return {reason:"Select Scanborn to release."};
    if(new Set(monsters.map(m=>m.barcode)).size!==monsters.length)return {reason:"Duplicate selection. Review your Scanborn."};
    if(bulk&&monsters.length>50)return {reason:"Release up to 50 Scanborn at a time."};
    const pins=pinnedMonsters();
    for(const monster of monsters){
      const reason=releaseProtection(monster,bulk,pins);
      if(reason)return {reason};
    }
    if(bulk&&monsters.length>=collection.length)return {reason:"Keep at least one Scanborn in your collection."};
    if(bulk&&activeMonsters().length&&monsters.filter(m=>!m.reserved).length>=activeMonsters().length)
      return {reason:"Keep at least one active Scanborn for battling."};
    return {items:monsters.map(monster=>({monster,id:extractionReward(monster)}))};
  }

  function releaseRewardSummary(items) {
    const counts=new Map();
    for(const {id} of items)counts.set(id,(counts.get(id)||0)+1);
    return extractionTiers.filter(id=>counts.has(id)).map(id=>counts.get(id)+" × "+itemCatalog[id].name+" ("+(counts.get(id)*itemCatalog[id].xp)+" XP)").join(" · ");
  }

  function releaseIdentity(monster) {
    return (monster.radiant===true?"Radiant ":"")+(monster.nickname?monster.nickname+" ("+monster.name+")":monster.name)+" · Lv. "+monster.level+" · "+monster.rarity+" · "+monster.barcode;
  }

  function commitScanbornRelease(monsters, bulk=false) {
    const plan=releasePlan(monsters,bulk);
    if(plan.reason)return {ok:false,message:plan.reason};
    const selected=new Set(monsters);
    const records=plan.items.map(({monster,id})=>({...monster,donated:true,reserved:false,capsuleXP:itemCatalog[id].xp,extractedEssence:id}));
    const remaining=collection.filter(m=>!selected.has(m));
    const returnedGear=records.filter(record=>Object.hasOwn(expansion.equipped,record.barcode)).length;
    if(!saveCollection(remaining,[...donatedMonsters,...records]))
      return {ok:false,message:"Could not save the release. All selected Scanborn are still in your collection."};
    collection=remaining;
    donatedMonsters.push(...records);
    const codes=new Set(records.map(r=>r.barcode));
    selectedSquad=selectedSquad.filter(m=>!codes.has(m.barcode));
    if(selectedBattleMonster&&codes.has(selectedBattleMonster.barcode))selectedBattleMonster=selectedSquad[0]||null;
    const assignmentsSaved=!clearDonatedAssignments(records)||saveExpansion(expansion);
    rememberBestiaryProgress();
    showReserveTab(showingReserve);
    const message=records.length+" Scanborn released. "+releaseRewardSummary(plan.items)+" added to Inventory."+
      (assignmentsSaved?(returnedGear?" Equipped gear returned to inventory.":""):" Equipment cleanup could not be saved. Check Save & Recovery; the release and Essence rewards have been saved.");
    reserveNotice(message);
    return {ok:true,message};
  }

  function monsterReserveControls(monster) {
    const panel=document.createElement("section");
    panel.className="monster-reserve-controls";
    const move=document.createElement("button");
    move.type="button";
    move.textContent=monster.reserved?"Return to active collection":"Move to Sanctuary";
    move.disabled=!collectionWritable||monsterBusy(monster);
    move.onclick=()=>moveMonsterToReserve(monster);
    panel.append(move);

    const notice=document.createElement("p");
    notice.setAttribute("role","status");
    const protectedReason=releaseProtection(monster);
    if(protectedReason){notice.textContent=protectedReason;panel.append(notice);return panel;}
    const essence=itemCatalog[extractionReward(monster)];
    notice.textContent="Release reward: "+essence.name+" ("+essence.xp+" XP).";
    const button=document.createElement("button");
    button.type="button";
    button.className="scanborn-release-danger";
    button.textContent="Release Scanborn";
    panel.append(notice,button);
    button.onclick=()=>{
      const plan=releasePlan([monster]);
      if(plan.reason){notice.textContent=plan.reason;return;}
      const reward=itemCatalog[plan.items[0].id];
      const rarityWarning=["Legendary","Mythical"].includes(monster.rarity)?" This is a "+monster.rarity+" Scanborn.":"";
      if(!confirm("Permanently release "+releaseIdentity(monster)+" for "+reward.name+" ("+reward.xp+" XP)?"+rarityWarning+" This cannot be undone."))return;
      const result=commitScanbornRelease([monster]);
      if(!result.ok)notice.textContent=result.message;
    };
    return panel;
  }

  const releaseDialog=document.getElementById("bulkReleaseDialog");
  const releaseSearch=document.getElementById("bulkReleaseSearch");
  const releaseScope=document.getElementById("bulkReleaseScope");
  const releaseRarity=document.getElementById("bulkReleaseRarity");
  const releaseDuplicates=document.getElementById("bulkReleaseDuplicates");
  const releaseRows=document.getElementById("bulkReleaseList");
  const releaseConfirm=document.getElementById("bulkReleaseConfirm");
  const releaseSelected=new Set();
  let releaseDuplicateOnly=false,releaseDialogOpen=false;
  function bulkReleaseMonsters(){return [...releaseSelected].map(code=>collection.find(m=>m.barcode===code)).filter(Boolean);}
  function updateBulkReleaseSummary(){
    const selected=bulkReleaseMonsters();
    const plan=selected.length===releaseSelected.size?releasePlan(selected,true):{reason:"Your collection changed. Clear the selection and review again."};
    document.getElementById("bulkReleaseCount").textContent=releaseSelected.size+" selected · maximum 50";
    document.getElementById("bulkReleaseRewards").textContent=selected.length?releaseRewardSummary(selected.map(monster=>({monster,id:extractionReward(monster)}))):"Choose Scanborn to preview your Essence rewards.";
    const review=document.getElementById("bulkReleaseReviewList");
    review.replaceChildren();
    for(const monster of selected){const li=document.createElement("li");li.textContent=releaseIdentity(monster);review.append(li);}
    document.getElementById("bulkReleaseReview").hidden=!selected.length;
    document.getElementById("bulkReleaseStatus").textContent=selected.length?(plan.reason||"Release is permanent. Review your selection before confirming."):"";
    releaseConfirm.disabled=!!plan.reason;
    releaseConfirm.textContent="Release selected ("+releaseSelected.size+")";
    document.getElementById("bulkReleaseClear").disabled=!releaseSelected.size;
  }
  function renderBulkRelease(){
    if(!releaseDialogOpen)return;
    releaseRows.replaceChildren();
    const search=releaseSearch.value.trim().toLocaleLowerCase();
    const scope=releaseScope.value,rarity=releaseRarity.value;
    const bySpecies=new Map(),ownedCodes=new Map();
    for(const m of collection){const species=canonicalForm(m.name);bySpecies.set(species,(bySpecies.get(species)||0)+1);ownedCodes.set(m.barcode,(ownedCodes.get(m.barcode)||0)+1);}
    const identities={owned:ownedCodes,donated:new Set(donatedMonsters.map(m=>m.barcode))};
    const matches=collection.filter(m=>(scope==="all"||(scope==="reserve"?m.reserved:!m.reserved))&&
      (rarity==="all"||m.rarity===rarity)&&(!releaseDuplicateOnly||bySpecies.get(canonicalForm(m.name))>1)&&
      (!search||[m.name,m.nickname,m.barcode].some(value=>String(value||"").toLocaleLowerCase().includes(search))))
      .sort((a,b)=>rarityXP[a.rarity]-rarityXP[b.rarity]||a.level-b.level||a.name.localeCompare(b.name)||a.barcode.localeCompare(b.barcode));
    const pins=pinnedMonsters();
    for(const monster of matches){
      const protectedReason=releaseProtection(monster,true,pins,identities);
      const reward=itemCatalog[extractionReward(monster)];
      const row=document.createElement("button");row.type="button";row.className="bulk-release-row";
      row.dataset.releaseCode=monster.barcode;
      row.disabled=!!protectedReason;
      const selected=releaseSelected.has(monster.barcode);
      row.setAttribute("aria-pressed",String(selected));
      const name=document.createElement("strong");name.textContent=monster.nickname?monster.nickname+" ("+monster.name+")":monster.name;
      const trait=geneticTrait(monster);
      const meta=document.createElement("small");meta.textContent="Lv. "+monster.level+" · "+monster.rarity+(trait?" · "+trait:"")+" · "+(monster.reserved?"Sanctuary":"Active")+" · "+monster.barcode;
      const detail=document.createElement("small");detail.textContent=protectedReason||reward.name+" · "+reward.xp+" XP"+((bySpecies.get(canonicalForm(monster.name))||0)>1?" · "+bySpecies.get(canonicalForm(monster.name))+" owned":"");
      const check=document.createElement("span");check.className="bulk-release-check";check.setAttribute("aria-hidden","true");check.textContent=protectedReason?"🔒":selected?"✓":"□";
      const info=document.createElement("div");info.append(name,meta,detail);row.append(check,info);
      row.setAttribute("aria-label",releaseIdentity(monster)+" · "+(protectedReason||reward.name+" "+reward.xp+" XP"));
      row.onclick=()=>{
        if(releaseProtection(monster,true))return;
        if(releaseSelected.has(monster.barcode))releaseSelected.delete(monster.barcode);
        else if(releaseSelected.size<50)releaseSelected.add(monster.barcode);
        else{document.getElementById("bulkReleaseStatus").textContent="Maximum 50 selected. Clear or release your current selection first.";return;}
        row.setAttribute("aria-pressed",String(releaseSelected.has(monster.barcode)));
        check.textContent=releaseSelected.has(monster.barcode)?"✓":"□";
        updateBulkReleaseSummary();
      };
      releaseRows.append(row);
    }
    document.getElementById("bulkReleaseMatches").textContent=matches.length+" matching Scanborn";
    if(!matches.length){const hint=document.createElement("p");hint.textContent="No matching Scanborn. Try another filter.";releaseRows.append(hint);}
    updateBulkReleaseSummary();
  }
  function closeBulkRelease(){
    releaseDialogOpen=false;
    releaseSelected.clear();
    if(typeof releaseDialog.close==="function"&&releaseDialog.open)releaseDialog.close();
    else releaseDialog.removeAttribute("open");
    releaseRows.replaceChildren();
    document.getElementById("collectionReleaseMode")?.focus?.();
  }
  document.getElementById("collectionReleaseMode").onclick=()=>{
    if(!collection.length||currentSection!=="collectionSection"||releaseDialogOpen)return;
    releaseSelected.clear();releaseDuplicateOnly=false;
    releaseSearch.value="";releaseScope.value=showingReserve?"reserve":"active";releaseRarity.value="all";
    releaseDuplicates.setAttribute("aria-pressed","false");
    releaseDialogOpen=true;renderBulkRelease();
    if(typeof releaseDialog.showModal==="function"){try{releaseDialog.showModal();}catch(e){releaseDialog.setAttribute("open","");}}
    else releaseDialog.setAttribute("open","");
    document.getElementById("bulkReleaseCancel").focus?.();
  };
  releaseSearch.addEventListener("input",renderBulkRelease);
  releaseScope.addEventListener("change",renderBulkRelease);
  releaseRarity.addEventListener("change",renderBulkRelease);
  releaseDuplicates.onclick=()=>{releaseDuplicateOnly=!releaseDuplicateOnly;releaseDuplicates.setAttribute("aria-pressed",String(releaseDuplicateOnly));renderBulkRelease();};
  document.getElementById("bulkReleaseClear").onclick=()=>{releaseSelected.clear();renderBulkRelease();};
  document.getElementById("bulkReleaseCancel").onclick=closeBulkRelease;
  releaseDialog.addEventListener("cancel",event=>{event.preventDefault();closeBulkRelease();});
  releaseDialog.addEventListener("close",()=>{if(releaseDialog.open)return;releaseDialogOpen=false;releaseSelected.clear();releaseRows.replaceChildren();});
  releaseConfirm.onclick=()=>{
    if(!releaseDialogOpen)return;
    const selected=bulkReleaseMonsters();
    if(selected.length!==releaseSelected.size){updateBulkReleaseSummary();return;}
    const plan=releasePlan(selected,true);
    if(plan.reason){updateBulkReleaseSummary();return;}
    if(!confirm("Permanently release "+selected.length+" selected Scanborn for "+releaseRewardSummary(plan.items)+"? This cannot be undone. Review selected Scanborn before confirming."))return;
    const result=commitScanbornRelease(selected,true);
    if(result.ok)closeBulkRelease();
    else document.getElementById("bulkReleaseStatus").textContent=result.message;
  };

  function discoveryReveal(rarity,visual=null){
    playGameSound(String(rarity).toLowerCase());
    const visuals=globalThis.window?.ScanbornDiscoveryFX;
    if(visuals){
      if(visual?.kind&&visuals.expansion(monsterPanel,visual,rarity))return;
      if(monsterPanel.querySelector(".scanborn-discovery-icon"))return;
      if(visuals.art(monsterPanel,rarity,visual?.theme))return;
    }
    monsterPanel.querySelectorAll(".discovery-fx").forEach(node=>node.remove());
    if(reducedMotionRequested())return;
    const tier=["common","uncommon","rare","epic","legendary","mythical"].includes(String(rarity).toLowerCase())?String(rarity).toLowerCase():"common";
    const duration={common:350,uncommon:450,rare:650,epic:850,legendary:1100,mythical:1250}[tier];
    const fx=document.createElement("div");fx.className="discovery-fx reveal-"+tier;fx.setAttribute("aria-hidden","true");fx.style.setProperty("--reveal-time",duration+"ms");
    const ring=document.createElement("span");ring.className="discovery-ring";fx.append(ring);
    const n={common:4,uncommon:6,rare:8,epic:10,legendary:14,mythical:16}[tier];
    for(let i=0;i<n;i++){const p=document.createElement("i");p.textContent=i%2?"✧":"✦";const angle=i*2*Math.PI/n;p.style.setProperty("--dx",Math.cos(angle)*105+"px");p.style.setProperty("--dy",Math.sin(angle)*85+"px");fx.append(p);}
    monsterPanel.append(fx);
    const art=monsterPanel.querySelector(".creature-artwork");
    if(art&&typeof art.animate==="function")art.animate([{opacity:.25,filter:"brightness(0)",transform:"scale(.88)"},{opacity:1,filter:"brightness(1.8)",transform:"scale(1.05)",offset:.55},{opacity:1,filter:"brightness(1)",transform:"scale(1)"}],{duration,easing:"ease-out"});
    setTimeout(()=>fx.remove(),duration+100);
  }
  const firstHuntBarcode = "0200000000035";
  const firstHuntMonsterId = "FIRST-HUNT";

  // Existing collection history is authoritative, even if the original starter
  // was released. Never grant a second starter when reopening the story.
  function firstHuntClaimed() {
    return Boolean(missionState.lifetimeWins || collection.length || donatedMonsters.length);
  }
  function firstHuntAvailable() {
    return !testMode && collectionWritable && expansionWritable && !firstHuntClaimed();
  }

  function firstBattleMonster() {
    const available = activeMonsters().filter(monster => !onExpedition(monster));
    return available.find(monster => monster.barcode === firstHuntMonsterId) ?? available[0];
  }

  function startFirstBattle() {
    const monster = firstBattleMonster();
    if (!monster || missionState.lifetimeWins) return;
    selectedSquad = [monster];
    developerPracticeSelected = false;
    championshipSelected = false;
    towerSelected = false;
    selectedRegion = null;
    rivalModeSelected = false;
    window.showSection("battleSection");
    startArenaBattle(true);
  }

  function showFirstHuntDiscovery() {
    barcodeNumber.textContent = firstHuntBarcode;
    if (!firstHuntAvailable()) {
      monsterPanel.replaceChildren();
      statusText.textContent = "The First Hunt barcode is reserved for your first Scanborn. Try a different barcode.";
      return;
    }
    window.showSection("firstHuntSection");
    const status = document.getElementById("firstHuntStatus");
    // Lyra's story partner and the existing First Hunt receipt are one monster.
    // Pin the species explicitly; family-only selection could choose Riptalon instead.
    const family = ordinaryFamilies.find(entry => entry.forms.some(form => form.name === "Tideclaw"));
    if (!family || (expansion.firstHuntFamily !== family.id &&
        !saveExpansion({...expansion, firstHuntFamily: family.id}))) {
      status.textContent = "Could not save your starter. Try scanning this barcode again.";
      return;
    }
    const monster = {
      barcode: firstHuntMonsterId, familyId: family.id, name: "Tideclaw", rarity: "Common",
      level: 1, xp: 0, attack: 18, defence: 17
    };
    updateMonsterForm(monster);
    monsterPanel.style.display = "block";
    status.textContent = "First Hunt signal found!";
    // Keep the starter controls available until the collection write succeeds.
    const collected = showDiscovery(monster, null, true);
    document.getElementById("firstHuntSignal").hidden = collected === true;
  }

  function showDiscovery(monster, sharedScan, firstHunt = false, physicalBarcode = monster.barcode) {
    monsterPanel.replaceChildren();
    const status = firstHunt ? document.getElementById("firstHuntStatus") : statusText;

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = monster.radiant===true?"RADIANT SCANBORN DISCOVERED":"SCANBORN DISCOVERED";

    const art = createArtwork(monster, true);

    const heading = document.createElement("h2");
    const displayName=(monster.radiant===true?"Radiant ":"")+monster.name;
    heading.textContent = displayName;

    const details = document.createElement("p");
    details.textContent =
      `${monster.rarity} | Level 1`+(monster.radiant===true?" · +3% to all stats · 5% minimum potential":"");
    const identity = createTypeIdentity(monster);

    const reward = document.createElement("p");
    reward.className="scan-reveal-secondary";
    reward.textContent = "Automatically added to your BornDex • 50 monster XP and 25 Seeker EXP";

    const collectButton = document.createElement("button");
    collectButton.textContent = "SCANBORN COLLECTED!";
    collectButton.disabled = true;

    const collectNow = () => {
      if ((firstHunt && !firstHuntAvailable()) ||
          (!firstHunt && (!inventoryWritable || !expansionWritable || barcodeClaimed(monster.barcode)))) {
        status.textContent = "This Scanborn is already collected.";
        return;
      }

      collection.push(monster);
      if(!addXP(monster,50)){collection.pop();status.textContent="Collection could not be saved. Try again.";return;}

      if(globalThis.window?.ScanbornProgressionFX)progressionMonster(null,monster);
      collectButton.textContent = "SCANBORN COLLECTED!";
      collectButton.disabled = true;
      recordDiscovery("monster",displayName,monster.rarity+(firstHunt?" · Starter collected":" · Added to BornDex"));

      if (firstHunt) {
        const seekerAwarded=awardSeekerXP(25);
        status.textContent = `${monster.name} joined your BornDex!`+(seekerAwarded?" +25 Seeker EXP":"");
        const battle = document.createElement("button");
        battle.textContent = "Start your first battle";
        battle.onclick = startFirstBattle;
        const next = document.createElement("button");
        next.className = "secondary";
        const storyReturn = lostChart?.away?.();
        next.textContent = storyReturn ? "Return to story" : pendingClubCode ? "Continue to club invite" : "Continue";
        next.onclick = storyReturn ? () => lostChart.start() : openGameStart;
        // The story's first duel is Riven. The legacy dashboard retains its tutorial battle.
        if (!storyReturn) monsterPanel.append(battle);
        monsterPanel.append(next);
        return true;
      }

      missionEvent("scans",25);
      const coinReward = earnCoins(15);
      statusText.textContent = `${displayName} joined your BornDex!` + (coinReward ? " +15 HC" : "");
      countSharedDiscovery(physicalBarcode, sharedScan);
      return true;
    };

    monsterPanel.append(eyebrow);
    if (firstHunt) monsterPanel.append(art);
    monsterPanel.append(heading, identity, details, reward, collectButton);
    if (!firstHunt) monsterPanel.append(art);
    if (!collectNow()) { monsterPanel.replaceChildren(); return false; }
    openScannerReveal(monster.rarity,firstHunt?"firstHuntSection":"scannerSection");
    discoveryReveal(monster.rarity);
    return true;
  }

  // Phase 10F.4: a familiar barcode trains its own Scanborn once per day.
  // The base award grows with level, but cannot exceed level 100.
  function duplicateScanXP(level){
    if(!Number.isSafeInteger(level)||level<1||level>=100)return 0;
    return 25+2*(level-1);
  }
  function claimMaxDuplicateEssence(monster,day){
    if(monster.level!==100||!/^\d{13}$/.test(monster.barcode)||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
    const code="DAILY-ESSENCE-"+day+"-"+monster.barcode;
    if(barcodeClaimed(code))return false;
    const record={barcode:code,familyId:monster.familyId,rarity:"Common",level:1,xp:0,attack:15,defence:15,donated:true,capsuleXP:25,extractedEssence:"xp_lesser"};
    updateMonsterForm(record);
    const next=[...donatedMonsters,record];
    if(!saveCollection(collection,next))return false;
    donatedMonsters=next;
    return true;
  }
  function discoverMonster(barcode,acceptedDay=null,physicalBarcode=barcode,radiant=false,radiantToken=null) {
    showScannerResult(true);
    const sharedScan = startSharedScan();
    playGameSound("scan");
    gameVibrate(25);
    barcodeNumber.textContent = physicalBarcode;
    clearScannerFeedback();

    const existing = collection.find(
      monster => monster.barcode === barcode
    );

    if (existing && physicalBarcode===barcode) {
      const receipt={applied:0};
      const maxed=existing.level===100;
      if(maxed ? !acceptedDay||!claimMaxDuplicateEssence(existing,acceptedDay) : !addXP(existing,duplicateScanXP(existing.level),receipt)){
        statusText.textContent="Could not save duplicate training EXP. Check device storage.";
        scannerFeedback("warning","Training not saved","No monster EXP was saved.","Check your save before scanning again.");
        return;
      }

      const heading = document.createElement("h2");
      heading.textContent = existing.name;

      const art = createArtwork(existing, true);

      const message = document.createElement("p");
      const result=maxed?existing.name+" awarded 1 Lesser Essence (25 transferable EXP).":receipt.applied>0
        ?existing.name+" received +"+receipt.applied+" monster EXP"+(existing.level===100?" and reached Level 100!":"!")
        :existing.name+" is already at maximum Level 100.";
      message.textContent="Already collected! "+result;
      monsterPanel.replaceChildren(heading, art, message);
      statusText.textContent=result;
      scannerFeedback("success","Duplicate Scanborn",result,"Scan a different barcode to discover something new.",[scanBornDexAction()]);
      recordDiscovery("monster",existing.name,maxed?"Duplicate · 1 Lesser Essence":"Duplicate · +"+receipt.applied+" monster EXP");
      openScannerReveal(existing.rarity);
      discoveryReveal(existing.rarity,{theme:"duplicate"});
      countSharedDiscovery(barcode, sharedScan);
      return;
    }

    if (barcodeClaimed(barcode)) {
      showClaimedBarcode(physicalBarcode);
      return true;
    }

    const reward = radiant?{kind:"monster"}:rewardForBarcode(barcode);
    if(researchPoints()>=1200){const labels={encounter:"Wild encounter",monster:"Scanborn",item:"Supply",material:"Material",equipment:"Equipment",fragment:"Relic fragment",key:"Relic key",essence:"Mythical essence",egg:"Mystery egg",secret:"Secret encounter",skin:"Cosmetic",mystery:"Mystery cache"};barcodeNumber.textContent=physicalBarcode+" • Intelligence: "+(labels[reward.kind]||"Unknown signal");}
    if (reward.kind === "encounter") {
      if(!collection.length){return showLootDiscovery(barcode,{kind:"item",items:{potion:1}},physicalBarcode);}
      if(!inventoryWritable||!saveExpansion({...expansion,pendingWildBarcode:barcode})){statusText.textContent="Could not save encounter. Check device storage.";return false;}
      restoreWildEncounter();
      missionEvent("scans",25);
      accountCheckpoint();
      showWildEncounter(barcode);
      discoveryReveal("rare",{theme:"wild"});
      statusText.textContent = "A wild enemy appeared!";
      scannerFeedback("warning","Wild encounter","This barcode revealed an enemy.","Resolve the encounter before scanning again.");
      recordDiscovery("encounter","Wild encounter discovered","Encounter must be resolved in Battle.");
      return true;
    }
    if (reward.kind === "skin") return showExpansionReward(barcode,reward);
    if (reward.kind === "fragment" || reward.kind === "key") return showExpansionReward(barcode,reward);
    if (reward.kind === "secret") return showExpansionReward(barcode,reward);
    if (reward.kind === "egg") return showExpansionReward(barcode,reward);
    if (reward.kind === "essence") return showExpansionReward(barcode,reward);
    if (reward.kind === "equipment") return showExpansionReward(barcode,reward);
    if (reward.kind !== "monster") {
      const saved=showLootDiscovery(barcode,reward,physicalBarcode);
      if(saved)discoveryReveal(reward.rareEvent||reward.kind==="material"?"rare":"common");
      return saved;
    }

    const digits = barcode.split("").map(Number);
    const total = digits.reduce((sum, digit) => sum + digit, 0);
    // Existing captured monsters retain their saved familyId. A new
    // barcode draws deterministically from all 16 evolution families.
    const family = ordinaryFamilies[discoveryHash(barcode+"family") % ordinaryFamilies.length];

    const rarityRoll=discoveryHash(barcode+"rarity")%100;
    const rarity=rarityRoll<50?"Common":rarityRoll<80?"Uncommon":rarityRoll<94?"Rare":rarityRoll<99?"Epic":"Legendary";

    const monster = {
      barcode,
      ...(radiant?{radiant:true,...(radiantToken?{radiantToken}:{})}:{}),
      familyId: family.id,
      level: 1,
      xp: 0,
      attack: 10 + (total % 15),
      defence: 10 + (digits[1] % 15),
      rarity
    };

    updateMonsterForm(monster);
    // Matching the same physical barcode's earlier species and rarity trains it.
    // Different species or rarity rolls still allow unique individuals.
    const duplicate=physicalBarcode!==barcode&&!radiant&&collection.find(m=>m.radiant!==true&&(expansion.scanOrigins?.[m.barcode]||m.barcode)===physicalBarcode&&m.name===monster.name&&m.rarity===monster.rarity);
    if(duplicate){
      const maxed=duplicate.level===100,receipt={applied:0};
      if(maxed){
        const capsule={...monster,donated:true,capsuleXP:25,extractedEssence:"xp_lesser"};
        if(!saveCollection(collection,[...donatedMonsters,capsule]))return false;
        donatedMonsters.push(capsule);
      }else{
        const previous=duplicate.scannerReceipts;
        duplicate.scannerReceipts=[...(previous||[]),barcode];
        if(!addXP(duplicate,duplicateScanXP(duplicate.level),receipt)){
          if(previous===undefined)delete duplicate.scannerReceipts;else duplicate.scannerReceipts=previous;
          return false;
        }
      }
      const detail=maxed?duplicate.name+" awarded 1 Lesser Essence (25 transferable EXP).":duplicate.name+" received +"+receipt.applied+" monster EXP!";
      const heading=document.createElement("h2");heading.textContent=duplicate.name;
      const message=document.createElement("p");message.textContent=detail;
      monsterPanel.replaceChildren(createArtwork(duplicate,true),heading,message);
      statusText.textContent=detail;
      scannerFeedback("success","Duplicate Scanborn",detail,"Your duplicate reward has been added.",[scanBornDexAction()]);
      recordDiscovery("monster",duplicate.name,detail);
      openScannerReveal(duplicate.rarity);
      discoveryReveal(duplicate.rarity,{theme:"duplicate"});
      if(awardSeekerXP(5))showSeekerScanXP(5);countSharedDiscovery(physicalBarcode,sharedScan);
      return true;
    }
    const saved=showDiscovery(monster, sharedScan,false,physicalBarcode);
    if(saved) scannerFeedback("success",radiant?"Radiant Scanborn collected":"New Scanborn collected",monster.name+" • "+monster.rarity+" • Level 1","Added to your BornDex.",[scanBornDexAction()]);
    return saved;
  }

  let scannerBusy=false;
  let scannerStarting = false;
  let scannerSuspended = false;
  let releaseScannerPlayback = null;
  let pendingScannerSection = null;
  let scannerHasResult = false;
  let scannerPhotoGeneration=0;
  let torchOn=false;
  const scannerViewport = document.getElementById("scannerViewport");
  const scannerReader = document.getElementById("reader");
  const scannerSection = document.getElementById("scannerSection");
  const torchButton=document.getElementById("torchButton");
  const photoInput=document.getElementById("barcodePhoto");
  const photoButton = document.getElementById("scannerPhotoButton");
  const cameraPhotoInput = document.getElementById("barcodeCameraPhoto");
  const cameraPhotoButton = document.getElementById("scannerTakePhotoButton");
  photoButton.addEventListener("click", () => photoInput.click());
  cameraPhotoButton.addEventListener("click", () => cameraPhotoInput.click());

  const scannerRevealDialog=document.getElementById("scannerRevealDialog");
  const scannerRevealBody=document.getElementById("scannerRevealBody");
  const scannerRevealNext=document.getElementById("scannerRevealNext");
  let revealHome=null,revealAnchor=null,revealDestination="scannerSection",revealDisplay="";
  function openScannerReveal(rarity,destination="scannerSection"){
    // Native modal top layer provides true background inertness and focus
    // containment. DOM-less clients/older browsers retain the original card.
    if(scannerRevealActive||!scannerRevealDialog?.showModal||!scannerRevealBody||!scannerRevealNext)return false;
    revealHome=monsterPanel.parentNode;revealAnchor=monsterPanel.nextSibling;
    revealDestination=destination;revealDisplay=monsterPanel.style.display;
    scannerRevealDialog.dataset.rarity=String(rarity).toLowerCase();
    const heading=monsterPanel.querySelector("h2");
    if(heading){heading.id="scannerRevealTitle";scannerRevealDialog.setAttribute("aria-labelledby","scannerRevealTitle");}
    else scannerRevealDialog.removeAttribute("aria-labelledby");
    monsterPanel.style.display="block";
    scannerRevealBody.append(monsterPanel);
    try{
      scannerRevealDialog.showModal();
      scannerRevealActive=true;
      if(destination==="battleSection")globalThis.window?.ScanbornMusic?.scene("wild",true);
      else globalThis.window?.ScanbornMusic?.cue("discovery",null,destination==="firstHuntSection"?"home":"scanner");
      scannerRevealNext.focus?.({preventScroll:true});
      return true;
    }catch{
      revealHome.insertBefore(monsterPanel,revealAnchor?.parentNode===revealHome?revealAnchor:null);
      monsterPanel.style.display=revealDisplay;
      return false;
    }
  }
  function finishScannerReveal(){
    if(!scannerRevealActive)return;
    scannerRevealActive=false;
    const destination=revealDestination;
    globalThis.window?.ScanbornMusic?.scene(destination==="battleSection"?"wild":destination==="firstHuntSection"?"home":"scanner",true);
    // Restoring the same panel preserves the tutorial's real action handlers;
    // acknowledgment never repeats or grants a reward.
    revealHome.insertBefore(monsterPanel,revealAnchor?.parentNode===revealHome?revealAnchor:null);
    if(scannerRevealDialog.open)scannerRevealDialog.close();
    if(destination==="firstHuntSection"){
      monsterPanel.style.display="block";
      // The host guard still owns resumption. If an action is busy the existing
      // Return to Story button remains available for another attempt.
      if(lostChart?.away?.())lostChart.start();
      return;
    }
    scannerRevealAcknowledged=true;
    monsterPanel.style.display="none";
    if(destination!==currentSection)window.showSection(destination);
    else startButton.focus?.({preventScroll:true});
  }
  scannerRevealNext?.addEventListener("click",finishScannerReveal);
  scannerRevealDialog?.addEventListener("cancel",event=>event.preventDefault());
  scannerRevealDialog?.addEventListener("close",finishScannerReveal);

  function showScannerResult(ready) {
    scannerRevealAcknowledged=false;
    scannerHasResult = ready;
    if(!ready)clearScannerFeedback();
    scannerViewport.hidden = ready;
    document.getElementById("scannerActivity").hidden = ready;
    startButton.textContent = ready ? "Scan another barcode" : "Start camera";
    if (currentSection === "scannerSection" && !firstHuntCamera) {
      monsterPanel.style.display = ready ? "block" : "none";
    }
  }
  function normalizeBarcode(text,format){
    let code=String(text).trim();
    if(!/^\d+$/.test(code))return null;
    if(format==="UPC_E"){
      if(!/^[01]\d{7}$/.test(code))return null;
      const [n,a,b,c,d,e,f,k]=code;
      code=f<="2"?n+a+b+f+"0000"+c+d+e+k:f==="3"?n+a+b+c+"00000"+d+e+k:f==="4"?n+a+b+c+d+"00000"+e+k:n+a+b+c+d+e+"0000"+f+k;
    }
    if(![8,12,13].includes(code.length))return null;
    let sum=0;
    for(let i=code.length-2,weight=3;i>=0;i--,weight=4-weight)sum+=Number(code[i])*weight;
    if((10-sum%10)%10!==Number(code.at(-1)))return null;
    return code.padStart(13,"0");
  }
  const energyDisplay = document.createElement("div");
  energyDisplay.id = "scannerEnergyStatus";
  energyDisplay.setAttribute("aria-live", "off");
  energyDisplay.style.cssText = "padding:10px 14px;margin:10px 0;border:1px solid currentColor;border-radius:12px;font-weight:600;text-align:center";
  energyDisplay.textContent = "⚡ Scanner Energy: checking…";
  scannerSection.insertBefore(energyDisplay, document.getElementById("scannerEnergyProgress"));
  let scannerEnergyReadId = 0;
  let scannerEnergySnapshot=null,scannerResetAt=null,scannerEnergyVerifiedAt=null;
  let homeEnergyReading=false,homeEnergyFailed=false,scannerEnergyReadPending=false;
  const homeEnergyRefresh=document.getElementById("homeEnergyRefresh");
  function renderHomeEnergy(){
    const status=document.getElementById("homeEnergyStatus");
    if(!status||!homeEnergyRefresh)return;
    const state=readScannerEnergy?scannerEnergySnapshot:null;
    homeEnergyRefresh.hidden=!readScannerEnergy;
    homeEnergyRefresh.disabled=homeEnergyReading||scannerEnergyReadPending||navigator.onLine===false;
    let label;
    if(!readScannerEnergy)label="Guest scanning · Sign in to sync scanner energy.";
    else if(navigator.onLine===false)label="Scanner energy unavailable offline.";
    else if(homeEnergyReading||scannerEnergyReadPending)label="Checking scanner energy…";
    else if(!state)label=homeEnergyFailed?"Energy check failed. Tap Check energy to retry.":"Tap Check energy to view your current charges.";
    else if(state.developer)label="Unlimited developer scans · verified.";
    else{
      const deadline=Date.parse(state.next_at||"");
      const next=state.energy>=state.capacity?"Full at check":Number.isFinite(deadline)?deadline>Date.now()?"Next charge expected in "+Math.ceil((deadline-Date.now())/60000)+" min":"Charge due · check energy for the latest balance":"Next charge time unavailable";
      label="Energy: "+state.energy+"/"+state.capacity+" at last check · "+next+
        " · Verified "+new Date(scannerEnergyVerifiedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
    }
    if(status.textContent!==label)status.textContent=label;
  }
  if(homeEnergyRefresh)homeEnergyRefresh.onclick=async()=>{
    if(homeEnergyReading||scannerEnergyReadPending||!readScannerEnergy||navigator.onLine===false)return;
    homeEnergyReading=true;renderHomeEnergy();
    try{await refreshScannerEnergy();}finally{homeEnergyReading=false;renderHomeEnergy();}
  };
  let dailyPlayClockMinute=-1,dailyPlayClockSection="";
  function renderVisibleDailyPlay(){
    if(document.hidden)return;
    const section=currentSection;
    if(section==="homeSection"||section==="missionsSection"){
      if(dailyPlayRenderedDay&&dailyPlayRenderedDay!==missionDate()){
        if(section==="homeSection"){renderHomeDailyDashboard();renderHomeRewardCentre();}
        else renderMissions("Daily mission reset checked. Review current objectives.");
      }
    }
    if(section==="homeSection"||section==="scannerSection"){
      const minute=Math.floor(Date.now()/60000);
      if(minute!==dailyPlayClockMinute||section!==dailyPlayClockSection){
        dailyPlayClockMinute=minute;dailyPlayClockSection=section;
        renderDailyResetInfo();
        if(section==="homeSection")renderHomeEnergy();
      }
    }
  }
  function countdownText(milliseconds){
    const seconds=Math.max(0,Math.ceil(milliseconds/1000));
    const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),sec=seconds%60;
    return (h?h+"h ":"")+m+"m "+String(sec).padStart(2,"0")+"s";
  }
  function renderScannerCountdowns(){
    renderVisibleDailyPlay();
    if(document.hidden||currentSection!=="scannerSection"||scannerSection.classList.contains("scanner-fullscreen"))return;
    const state=scannerEnergySnapshot;
    if(state){
      const deadline=Date.parse(state.next_at||"");
      const label=state.developer?"⚡ Scanner Energy: unlimited developer scans":
        "⚡ Scanner Energy: "+state.energy+"/"+state.capacity+
        (Number.isFinite(deadline)?deadline>Date.now()?" • +1 in "+countdownText(deadline-Date.now()):" • Charge due; checking at next refresh":
          state.energy>=state.capacity?" • fully charged":" • Next charge time unavailable");
      if(energyDisplay.textContent!==label)energyDisplay.textContent=label;
      const progress=document.getElementById("scannerEnergyProgress");
      if(progress){progress.hidden=state.developer===true;progress.max=Math.max(1,state.capacity||1);progress.value=state.energy;}
      globalThis.window?.ScanbornInterfaceFX?.energy(state);
    }
    const reset=document.getElementById("scannerResetCountdown");
    if(reset&&!reset.hidden&&scannerResetAt){
      const remaining=scannerResetAt-Date.now();
      const label=remaining>0?"Daily reset in "+countdownText(remaining)+" · 00:00 UTC":"Daily reset reached — scan again to verify eligibility.";
      if(reset.textContent!==label)reset.textContent=label;
    }
  }
  // Display-only timer. Existing visible panel polling is the sole periodic RPC.
  setInterval(renderScannerCountdowns,1000);
  async function refreshScannerEnergy(read = readScannerEnergy) {
    const id = ++scannerEnergyReadId, accountRead = readScannerEnergy;
    if (!accountRead) {
      scannerEnergySnapshot=null;scannerEnergyVerifiedAt=null;homeEnergyFailed=false;scannerEnergyReadPending=false;
      document.getElementById("scannerEnergyProgress").hidden=true;
      energyDisplay.textContent = "⚡ Scanner Energy: sign in to sync charges";
      renderHomeEnergy();return;
    }
    scannerEnergyReadPending=true;homeEnergyFailed=false;renderHomeEnergy();
    try {
      const state = await read();
      if (id !== scannerEnergyReadId || accountRead !== readScannerEnergy) return;
      scannerEnergySnapshot=state;scannerEnergyVerifiedAt=Date.now();
      renderScannerCountdowns();
    } catch {
      if (id === scannerEnergyReadId && accountRead === readScannerEnergy){
        scannerEnergySnapshot=null;scannerEnergyVerifiedAt=null;homeEnergyFailed=true;
        document.getElementById("scannerEnergyProgress").hidden=true;
        energyDisplay.textContent = "⚡ Scanner Energy: unavailable while offline";
      }
    }finally{
      if(id===scannerEnergyReadId&&accountRead===readScannerEnergy){scannerEnergyReadPending=false;renderHomeEnergy();}
    }
  }
  const verifiedBattleProgressBox = document.createElement("div");
  verifiedBattleProgressBox.style.cssText = "padding:8px 12px;margin:6px 0;border:1px solid #667;border-radius:10px;text-align:center";
  verifiedBattleProgressBox.textContent = "Battle Energy challenges: verification coming soon";
  scannerSection.insertBefore(verifiedBattleProgressBox,document.getElementById("scannerActivity"));
  let scannerBattleReadId = 0;
  async function refreshVerifiedBattleProgress(read = verifiedBattleWeeklyProgress) {
    const id = ++scannerBattleReadId, accountRead = verifiedBattleWeeklyProgress;
    if (!accountRead) return;
    try {
      const result = await read();
      if (id !== scannerBattleReadId || accountRead !== verifiedBattleWeeklyProgress) return;
      verifiedBattleProgressBox.textContent = "Battle Energy challenges (not yet claimable): " +
        "Standard " + result.standard_wins + "/10 • Rival " + result.rival_wins + "/5";
    } catch {
      if (id === scannerBattleReadId && accountRead === verifiedBattleWeeklyProgress)
        verifiedBattleProgressBox.textContent = "Battle Energy challenges: progress unavailable";
    }
  }
  const weeklyChallengeBox = document.createElement("div");
  weeklyChallengeBox.style.cssText = "padding:8px 12px;margin:6px 0;border:1px solid #667;border-radius:10px;text-align:center";
  const weeklyChallengeLabel = document.createElement("span");
  weeklyChallengeLabel.textContent = "Weekly scanner challenge: loading…";
  const weeklyClaimButton = document.createElement("button");
  weeklyClaimButton.type = "button";
  weeklyClaimButton.textContent = "Claim +3 Energy";
  weeklyClaimButton.hidden = true;
  weeklyClaimButton.style.marginLeft = "10px";
  weeklyChallengeBox.append(weeklyChallengeLabel,weeklyClaimButton);
  scannerSection.insertBefore(weeklyChallengeBox,document.getElementById("scannerActivity"));
  let scannerWeeklyReadId = 0, weeklyClaimInProgress = false, weeklyClaimBlocked = false;
  async function refreshWeeklyScannerChallenge(read = scannerWeeklyChallenge && (() => scannerWeeklyChallenge(false))) {
    const id = ++scannerWeeklyReadId, accountRead = scannerWeeklyChallenge;
    if (!accountRead) {
      weeklyChallengeLabel.textContent = "Weekly challenge: sign in to participate";
      return;
    }
    try {
      const state = await read();
      if (id !== scannerWeeklyReadId || accountRead !== scannerWeeklyChallenge) return;
      weeklyChallengeLabel.textContent = "Weekly challenge: " + Math.min(state.scans,state.target) + "/" + state.target +
        " different daily barcode scans • +3 Energy" + (state.claimed ? " • Claimed" : "");
      weeklyClaimButton.hidden = state.claimed || state.scans < state.target;
      weeklyClaimBlocked = !state.claimed && state.scans >= state.target && state.energy > 47;
      weeklyClaimButton.disabled = weeklyClaimBlocked || weeklyClaimInProgress;
      if (weeklyClaimBlocked) weeklyChallengeLabel.textContent += " • Spend energy to claim (47 or fewer)";
    } catch {
      if (id !== scannerWeeklyReadId || accountRead !== scannerWeeklyChallenge) return;
      weeklyChallengeLabel.textContent = "Weekly challenge unavailable offline";
      weeklyClaimButton.hidden = true;
    }
  }
  weeklyClaimButton.onclick = async () => {
    if (weeklyClaimInProgress || weeklyClaimBlocked || !scannerWeeklyChallenge) return;
    weeklyClaimInProgress = true;
    weeklyClaimButton.disabled = true;
    ++scannerWeeklyReadId;
    ++scannerEnergyReadId;
    scannerEnergySnapshot=null;scannerEnergyVerifiedAt=null;scannerEnergyReadPending=false;
    renderHomeEnergy();
    energyDisplay.textContent="⚡ Scanner Energy: checking…";
    document.getElementById("scannerEnergyProgress").hidden=true;
    try {
      const result = await scannerWeeklyChallenge(true);
      if (result.need_space) weeklyChallengeLabel.textContent = "Use some energy first (47 or fewer) to claim all 3 charges.";
      await refreshScannerPanelBatch();
    } catch { weeklyChallengeLabel.textContent = "Could not claim energy. Please try again."; }
    finally {
      weeklyClaimInProgress = false;
      weeklyClaimButton.disabled = weeklyClaimBlocked;
    }
  };
  function refreshScannerPanelBatch(includeBattleProgress = false) {
    const reads = readScannerPanels?.(includeBattleProgress);
    const energy = refreshScannerEnergy(reads ? () => reads.energy : undefined);
    const weekly = refreshWeeklyScannerChallenge(reads ? () => reads.weekly : undefined);
    const battle = includeBattleProgress
      ? refreshVerifiedBattleProgress(reads ? () => reads.battle : undefined) : null;
    return Promise.all([energy, weekly, battle]);
  }
  // Visible polling/entry can share a still-running refresh. An explicit scan or
  // claim always starts a fresh read, whose result supersedes older requests.
  let visibleScannerRefresh = null;
  function refreshVisibleScannerPanels(includeBattleProgress = false){
    if(document.hidden||currentSection!=="scannerSection"||weeklyClaimInProgress)return;
    if (visibleScannerRefresh && Date.now() - visibleScannerRefresh.started < 15000 &&
      (!includeBattleProgress || visibleScannerRefresh.includesBattle)) return;
    const refresh = {started: Date.now(), includesBattle: includeBattleProgress};
    visibleScannerRefresh = refresh;
    void refreshScannerPanelBatch(includeBattleProgress).finally(() => {
      if (visibleScannerRefresh === refresh) visibleScannerRefresh = null;
    });
  }
  setInterval(refreshVisibleScannerPanels,60000);
  document.addEventListener("scanborn-scanner-account-ready",()=>{refreshVisibleScannerPanels(true);renderHomeEnergy();});
  document.addEventListener("visibilitychange",()=>{
    refreshVisibleScannerPanels(true);
    if(!document.hidden){dailyPlayClockMinute=-1;renderVisibleDailyPlay();if(currentSection==="homeSection")renderHomeEnergy();}
  });
  window.addEventListener("online",renderHomeEnergy);
  window.addEventListener("offline",renderHomeEnergy);
  const guestRoll = async id => (await import("./cloud-save.mjs?v=20261227-hqa1")).requestGuestRoll(id);
  const dailyScanKey = "monsterHunterDailyScans";
  const pendingAccountScans = new Map();
  // Device-local journal, scoped by gameStorage (guest or verified account).
  // This is deliberately outside the ten cloud-save keys.
  const pendingLootScans=new Map();
  const scanDay=()=>new Date().toISOString().slice(0,10);
  function readScanJournal(day=scanDay()){
    const record=JSON.parse(gameStorage.getItem(dailyScanKey)??"null");
    if(record?.day!==day)return {day,codes:[],receipts:{}};
    if(!Array.isArray(record.codes)||record.codes.some(code=>typeof code!=="string"))throw Error("Invalid scan journal");
    const receipts=record.receipts??{};
    if(!receipts||typeof receipts!=="object"||Array.isArray(receipts))throw Error("Invalid scan receipts");
    return {day,codes:record.codes,receipts};
  }
  const scanUUID=value=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  function radiantReceipt(source){
    if(source.radiant!==true)return {};
    return {radiant:true,...(source.radiantToken?{radiantToken:source.radiantToken}:{})};
  }
  function validScanReceipt(receipt){
    return !!receipt&&["request","accepted","settling"].includes(receipt.phase)&&
      (receipt.requestId==null||scanUUID(receipt.requestId))&&
      (receipt.guestRequest==null||!receipt.requestId&&scanUUID(receipt.guestRequest))&&
      (receipt.radiant==null||receipt.radiant===true&&!!(receipt.requestId||scanUUID(receipt.radiantToken)))&&
      (receipt.phase==="request"?!!(receipt.requestId||receipt.guestRequest)&&receipt.rewardCode==null:
       /^029977\d{7}$/.test(receipt.rewardCode)&&normalizeBarcode(receipt.rewardCode)===receipt.rewardCode);
  }
  function readScanReceipt(barcode,day=scanDay()){
    const receipt=readScanJournal(day).receipts[barcode];
    if(receipt!==undefined&&!validScanReceipt(receipt))throw Error("Invalid pending scan");
    return receipt;
  }
  function writeScanReceipt(barcode,receipt,day=scanDay()){
    if(day!==scanDay())throw Error("Scan day changed");
    if(receipt&&!validScanReceipt(receipt))throw Error("Invalid pending scan");
    const record=readScanJournal(day);
    if(receipt)record.receipts[barcode]=receipt;else delete record.receipts[barcode];
    gameStorage.setItem(dailyScanKey,JSON.stringify(record));
  }
  // Check durable saved claims, not just this tab's in-memory collection.
  function storedScanClaimed(code){
    const monsters=JSON.parse(gameStorage.getItem("monsterCollection")??"[]");
    const ledger=JSON.parse(gameStorage.getItem("monsterRewardBarcodes")??"[]");
    const ex=JSON.parse(gameStorage.getItem("monsterDiscoveryExpansion")??"{}");
    if(!Array.isArray(monsters)||!Array.isArray(ledger)||!ex||typeof ex!=="object")throw Error("Invalid reward storage");
    return ledger.includes(code)||ex.pendingWildBarcode===code||ex.resolvedWildEncounters?.includes(code)||
      Object.hasOwn(ex.claims||{},code)||monsters.some(m=>m?.barcode===code||m?.scannerReceipts?.includes(code))||false;
  }
  function renderPendingScanRecovery(){
    const panel=document.getElementById("scanRecoveryPanel"),button=document.getElementById("resumePendingScan");
    if(!panel||!button)return;
    panel.hidden=true;button.onclick=null;
    if(firstHuntCamera||developerScannerSandbox()||scannerRevealActive)return;
    try{
      const journal=readScanJournal();
      const pending=Object.entries(journal.receipts).find(([code,receipt])=>
        normalizeBarcode(code)===code&&validScanReceipt(receipt)&&(!receipt.rewardCode||!storedScanClaimed(receipt.rewardCode)));
      if(!pending)return;
      const [barcode,receipt]=pending;
      panel.hidden=false;
      document.getElementById("scanRecoveryMessage").textContent=receipt.phase==="settling"?
        "An interrupted reward needs a save review. No additional scan energy will be used.":
        "Resume the original scan. If already accepted, no additional energy is charged and its reward will not reroll.";
      button.textContent=receipt.phase==="settling"?"Open Save & Recovery":"Resume interrupted scan";
      button.disabled=scannerBusy||!!scanner;
      button.onclick=async()=>{
        if(scannerBusy||scanner||scannerRevealActive||currentSection!=="scannerSection"||document.hidden)return;
        if(receipt.phase==="settling"){window.showSection("settingsSection");return;}
        if(journal.day!==scanDay()){renderPendingScanRecovery();return;}
        scannerBusy=true;scannerControls();
        try{await completeDecodedScan(barcode);}
        finally{scannerBusy=false;scannerControls();renderPendingScanRecovery();}
      };
    }catch{panel.hidden=false;document.getElementById("scanRecoveryMessage").textContent="Scan recovery data is unavailable. Check Save & Recovery before scanning.";button.textContent="Open Save & Recovery";button.disabled=false;button.onclick=()=>window.showSection("settingsSection");}
  }

  // 029977 is an internal Scanborn reward-code namespace (never retail input).
  function randomGuestRewardCode(){
    for(let attempt=0;attempt<100;attempt++){
      const numbers=new Uint32Array(1);crypto.getRandomValues(numbers);
      const body="029977"+String(numbers[0]%1000000).padStart(6,"0");
      const checksum=(10-[...body].reduce((sum,d,i)=>sum+Number(d)*(i%2?3:1),0)%10)%10;
      const code=body+checksum;
      if(!barcodeClaimed(code)&&!expansion.scanOrigins?.[code]&&!Object.values(readScanJournal().receipts).some(r=>r?.rewardCode===code))return code;
    }
    throw Error("Unable to allocate a reward code");
  }
  function registerGuestScan(barcode,roll={radiant:false}) {
    const today=scanDay(),journal=readScanJournal(today);
    if(journal.codes.includes(barcode)){
      const prior=readScanReceipt(barcode,today);
      if(prior?.phase==="accepted"&&!prior.requestId&&!storedScanClaimed(prior.rewardCode)&&!barcodeClaimed(prior.rewardCode))
        return {status:"accepted",day:today,replayed:true,rewardCode:prior.rewardCode,...radiantReceipt(prior)};
      return {status:"already_scanned_today",day:today};
    }
    if(typeof roll?.radiant!=="boolean"||roll.radiant&&(!scanUUID(roll.token)||!/^029977\d{7}$/.test(roll.rewardCode)||normalizeBarcode(roll.rewardCode)!==roll.rewardCode))
      throw Error("Invalid guest roll");
    // Only the first unused candidate is claimable. All share one server receipt.
    const rewardCode=roll.radiant?[roll.rewardCode,...(roll.alternates||[])].find(code=>
      /^029977\d{7}$/.test(code)&&normalizeBarcode(code)===code&&!storedScanClaimed(code)&&
      !barcodeClaimed(code)&&!expansion.scanOrigins?.[code]&&!Object.values(journal.receipts).some(r=>r?.rewardCode===code)
    ):randomGuestRewardCode();
    if(!rewardCode)throw Error("No unused reward code");
    const form=roll.radiant?{radiant:true,radiantToken:roll.token}:{};
    journal.codes.push(barcode);
    journal.receipts[barcode]={phase:"accepted",rewardCode,...form};
    // Acceptance and its random code are persisted together in one write.
    gameStorage.setItem(dailyScanKey,JSON.stringify(journal));
    return {status:"accepted",day:today,replayed:false,rewardCode,...form};
  }

  function showScanRejection(barcode, status, day) {
    showScannerResult(true);
    barcodeNumber.textContent=barcode;
    monsterPanel.replaceChildren();
    if(status==="already_claimed"){showClaimedBarcode(barcode);return;}
    if(status==="already_scanned_today"){
      const reset=document.getElementById("scannerResetCountdown");
      if(reset){
        const midnight=Date.parse(day+"T00:00:00Z");
        scannerResetAt=Number.isFinite(midnight)?midnight+86400000:Date.parse(new Date().toISOString().slice(0,10)+"T00:00:00Z")+86400000;
        reset.hidden=false;
        renderScannerCountdowns();
      }
      statusText.textContent="Already scanned today — no energy used.";
      scannerFeedback("info","Already scanned today","You can scan this barcode again after the daily reset. No energy was used.","Try a different barcode.");
    }else if(status==="insufficient_energy"){
      statusText.textContent="Insufficient energy — no energy used.";
      scannerFeedback("info","Insufficient energy","You need at least 1 Scanner Energy to scan this barcode.","Wait for energy to regenerate.");
    }else{
      throw Error("Unknown scan result");
    }
  }

  async function processDailyScan(barcode) {
    // Serialise receipt registration AND local reward settlement across tabs.
    // Existing browsers without Web Locks keep normal scans; restored receipts
    // are not automatically replayed on those browsers.
    try{
      if(navigator.locks&&!testMode)return await navigator.locks.request(dailyScanKey,()=>processDailyScanLocked(barcode));
      return await processDailyScanLocked(barcode);
    }finally{renderPendingScanRecovery();}
  }
  async function processDailyScanLocked(barcode) {
    if(scannerRevealActive)return;
    let coinChange=null;
    if(!testMode&&!scanProgressCurrent()){
      coinChange=secureWild&&secureWildMode!=="disabled"?scanCoinChange():null;
      if(!coinChange){statusText.textContent="Newer device progress detected — refresh before scanning. No additional energy used.";return;}
    }
    if(secureWildPending()||expansion.pendingWildBarcode){window.showSection("battleSection");return;}
    if(secureWild){
      const recovery={label:"Save & Recovery",go:()=>window.showSection("settingsSection")};
      const retry=()=>{const action=scanLootRetryAction(barcode,false);return action&&{...action,label:"Retry sync and scan"};};
      const blocked=(title,details,next,actions)=>{statusText.textContent=title+" — no energy used.";scannerFeedback("warning",title,details+" No Scanner Energy was used.",next,actions);};
      try{
        await refreshSecureWild();
      }catch{
        blocked("Encounter status unavailable","The server could not confirm whether a wild encounter is pending.","Retry when connected.",[retry(),recovery]);
        return;
      }
      if(secureWildPending()){window.showSection("battleSection");return;}
      if(secureWildMode==="enabled"){
        let result;
        try{result=await secureWildSync();}catch{result={status:"unavailable"};}
        if(secureWildPending()){window.showSection("battleSection");return;}
        if(result.status!=="ready"){
          if(result.status==="refreshing"){
            statusText.textContent="Refreshing newer cloud progress — no energy used. Scan again once the game reloads.";
            return;
          }
          if(result.status==="conflict"){
            blocked("Cloud save needs attention","Device and cloud progress could not be safely reconciled.","Open Save & Recovery to review your saves before scanning.",[recovery,retry()]);
          }else{
            blocked(result.status==="offline"?"You are offline":"Cloud sync not ready","Your progress has not yet been confirmed in the cloud.","Retry when connected or check Save & Recovery.",[retry(),recovery]);
          }
          return;
        }
        if(coinChange&&!reconcileScanCoins(coinChange,result.remote)){
          statusText.textContent="Newer device progress detected — refresh before scanning. No additional energy used.";return;
        }
      }
    }
    if(!testMode&&!scanProgressCurrent()){
      statusText.textContent="Newer device progress detected — refresh before scanning. No additional energy used.";return;
    }
    const seekerNotice=document.getElementById("scannerSeekerXP");if(seekerNotice)seekerNotice.hidden=true;
    // The training barcode grants one monster per save and is separate from discovery tracking.
    if (barcode === firstHuntBarcode) {
      showFirstHuntDiscovery();
      return;
    }
    if (firstHuntCamera) {
      statusText.textContent = "Scan the starter barcode to discover your first Scanborn.";
      return;
    }
    if(barcode.startsWith("029977")){statusText.textContent="Internal Scanborn reward codes cannot be scanned.";return;}
    if (barcode.startsWith("029978")) {
      if (!requestInviteReward) {
        statusText.textContent = "Sign in to the Seeker account that received this reward barcode.";
        return;
      }
      try {
        const reward = await requestInviteReward("scan", barcode);
        if (!reward) {
          statusText.textContent = "This reward barcode does not belong to your account.";
          return;
        }
        if (reward.redeemed || barcodeClaimed(barcode)) {
          statusText.textContent = "You’ve already collected this invite reward.";
          return;
        }
        if (!ordinaryFamilies.some(family => family.id === reward.family)) throw Error("Unknown reward family");
        const monster = {barcode, familyId: reward.family, rarity: "Epic", level: 1, xp: 0,
          attack: 10 + discoveryHash(barcode + "attack") % 15, defence: 10 + discoveryHash(barcode + "defence") % 15};
        updateMonsterForm(monster);
        if (!saveCollection([...collection, monster])) return;
        collection.push(monster);
        rememberBestiaryProgress();
        renderCollection();
        accountCheckpoint();
        showScannerResult(true);
        monsterPanel.replaceChildren(createArtwork(monster, true));
        const title = document.createElement("h2");
        title.textContent = monster.name;
        const details = document.createElement("p");
        details.textContent = "Epic • Level 1 • Added to your BornDex";
        monsterPanel.append(title, details);
        monsterPanel.style.display = "block";
        barcodeNumber.textContent = barcode;
        statusText.textContent = "Epic invite reward collected!";
        recordDiscovery("monster",monster.name,"Epic · Invite reward");
        scannerFeedback("success","Epic invite reward collected",monster.name+" • Epic • Level 1","Added to your BornDex.",[scanBornDexAction()]);
        openScannerReveal("Epic");
        discoveryReveal("Epic");
      } catch {
        statusText.textContent = "Could not check your invite reward. Reconnect and scan again.";
      }
      return;
    }
    let result;
    const today=new Date().toISOString().slice(0,10);
    const testScan=developerScannerSandbox();
    let pending=pendingLootScans.get(barcode);
    const receipt=readScanReceipt(barcode,today);
    if(receipt){
      if(receipt.guestRequest&&registerAccountScan){
        statusText.textContent="Return to guest play to recover this scan.";return;
      }
      if(receipt.requestId&&(!registerAccountScan||testScan)){
        statusText.textContent="Sign in to the original account before recovering this scan.";return;
      }
      if(receipt.rewardCode&&(storedScanClaimed(receipt.rewardCode)||barcodeClaimed(receipt.rewardCode))){
        pendingLootScans.delete(barcode);pendingAccountScans.delete(barcode);
        showScanRejection(barcode,"already_scanned_today",today);return;
      }
      if(receipt.phase==="settling"){
        statusText.textContent="Interrupted reward requires save review — no additional energy used.";
        scannerFeedback("warning","Reward recovery paused","A previous save may have been partially written.","Check Save & Recovery before continuing.",[{label:"Save & Recovery",go:()=>window.showSection("settingsSection")}]);
        return;
      }
      if(!navigator.locks&&!testMode&&!pending&&!pendingAccountScans.has(barcode)&&!receipt.guestRequest){
        statusText.textContent="Use a browser with safe multi-tab locking to resume this scan.";return;
      }
      if(receipt.phase==="accepted")pending={day:today,rewardCode:receipt.rewardCode,...radiantReceipt(receipt)};
      if(receipt.requestId)pendingAccountScans.set(barcode,receipt.requestId);
    }
    if(pending&&pending.day!==today){
      pendingLootScans.delete(barcode);pendingAccountScans.delete(barcode);pending=null;
    }
    if(pending&&barcodeClaimed(pending.rewardCode)){
      pendingLootScans.delete(barcode);pendingAccountScans.delete(barcode);
      showScanRejection(barcode,"already_scanned_today",today);return;
    }
    if(!testMode&&!scanProgressCurrent()){
      statusText.textContent="Newer device progress detected — refresh before scanning. No additional energy used.";
      return;
    }
    if(!inventoryWritable||!expansionWritable||!collectionWritable){
      statusText.textContent="Progress storage is unavailable — no energy used.";
      return;
    }
    try {
      if (registerAccountScan&&!testScan) {
        statusText.textContent = "Checking today’s scans…";
        const requestId = pendingAccountScans.get(barcode) ?? crypto.randomUUID();
        // Persist before the network call; a lost response reuses this ID.
        writeScanReceipt(barcode,{phase:receipt?.phase==="accepted"?"accepted":"request",requestId,...(receipt?.rewardCode?{rewardCode:receipt.rewardCode,...radiantReceipt(receipt)}:{})},today);
        pendingAccountScans.set(barcode, requestId);
        result = await registerAccountScan(barcode, requestId, false);
      } else if(pending){
        result={status:"accepted",replayed:true,...pending};
      } else if(testScan||testMode||readScanJournal(today).codes.includes(barcode)){
        result=registerGuestScan(barcode);
      } else {
        const guestRequest=receipt?.guestRequest??crypto.randomUUID();
        writeScanReceipt(barcode,{phase:"request",guestRequest},today);
        statusText.textContent="Checking today’s scans…";
        const roll=await guestRoll(guestRequest);
        if(today!==scanDay()||readScanReceipt(barcode,today)?.guestRequest!==guestRequest||!scanProgressCurrent())
          throw Error("Guest scan changed");
        result=registerGuestScan(barcode,roll);
      }
    } catch {
      statusText.textContent = registerAccountScan&&!testScan
        ? "Could not check today’s scans. Reconnect and scan this barcode again."
        : "Could not confirm this scan. Check your connection and browser storage, then retry the same barcode.";
      return;
    }
    if (result.status!=="accepted") {
      writeScanReceipt(barcode,null,today);
      pendingAccountScans.delete(barcode);pendingLootScans.delete(barcode);
      showScanRejection(barcode,result.status,result.day);
      void refreshScannerEnergy();
      return;
    }
    // Store the accepted result before any local reward handling. Retries
    // recover the exact same code instead of rolling again or spending twice.
    const rewardCode=result.rewardCode;
    // Do not settle until the accepted code has been durably recorded.
    if(result.day!==today||receipt?.rewardCode&&(receipt.rewardCode!==rewardCode||!!receipt.radiant!==!!result.radiant))throw Error("Scan receipt changed");
    const acceptedReceipt={phase:"accepted",rewardCode,...radiantReceipt(result),...(pendingAccountScans.has(barcode)?{requestId:pendingAccountScans.get(barcode)}:{})};
    writeScanReceipt(barcode,acceptedReceipt,today);
    pendingLootScans.set(barcode,{day:result.day,rewardCode,...radiantReceipt(result)});
    if(barcodeClaimed(rewardCode)||storedScanClaimed(rewardCode)){
      pendingLootScans.delete(barcode);pendingAccountScans.delete(barcode);
      showScanRejection(barcode,"already_scanned_today",result.day);return;
    }
    if(registerAccountScan&&!testScan&&secureWild&&secureWildMode==="enabled"){
      try{
        await refreshSecureWild();
        if(secureWildPending()){
          pendingLootScans.delete(barcode);pendingAccountScans.delete(barcode);
          recordDiscovery("encounter","Wild encounter discovered","Server-verified encounter must be resolved in Battle.");
          accountCheckpoint();
          // The server encounter is already pending and cannot be discarded.
          // First present the actual opponent; Next enters mandatory battle.
          showScannerResult(true);barcodeNumber.textContent=barcode;
          statusText.textContent="A wild enemy appeared!";
          const revealed=showWildEncounter(secureWild.view().encounter.barcode,true);
          if(revealed)discoveryReveal("rare",{theme:"wild"});
          else window.showSection("battleSection");
          void refreshScannerEnergy();return;
        }
      }catch{statusText.textContent="Your accepted scan is awaiting verification. Reconnect and retry.";return;}
    }
    if(!testMode&&!scanProgressCurrent()){
      statusText.textContent="Newer device progress detected. Refresh to recover the accepted scan without rerolling.";
      return;
    }
    // Secure wild encounters are written by the server at settlement. The
    // browser owns ordinary loot only, so it must not create a divergent
    // gameplay snapshot while a server encounter has paused account autosave.
    if(!saveExpansion({...expansion,scanOrigins:{...expansion.scanOrigins,[rewardCode]:barcode}})){
      showInventoryRewardBlocked(barcode,{reason:"storage"},true);return;
    }
    const scanReward=result.radiant===true?{kind:"monster"}:rewardForBarcode(rewardCode);
    if(scanReward.items){
      const plan=inventoryRewardPlan(scanReward.items,testScan);
      if(!plan.ok){showInventoryRewardBlocked(barcode,plan,true);return;}
    }
    // An interrupted inventory write can be ambiguous because contents and
    // ledger are separate storage keys. Never replay an uncertain settlement.
    writeScanReceipt(barcode,{...acceptedReceipt,phase:"settling"},today);
    const saved=result.radiant===true
      ?discoverMonster(rewardCode,result.day,barcode,true,result.radiantToken)
      :discoverMonster(rewardCode,result.day,barcode);
    if(saved===true){
      pendingLootScans.delete(barcode);pendingAccountScans.delete(barcode);
    }else if(saved===false){
      if(inventoryWritable&&collectionWritable&&expansionWritable&&!storedScanClaimed(rewardCode)&&!barcodeClaimed(rewardCode))
        writeScanReceipt(barcode,acceptedReceipt,today);
      if(!scanReward.items)showInventoryRewardBlocked(barcode,{reason:"storage"},true);
    }
    void refreshScannerPanelBatch();
  }

  function makeScanner(){
    return new Html5Qrcode("reader",{formatsToSupport:[Html5QrcodeSupportedFormats.EAN_13,Html5QrcodeSupportedFormats.EAN_8,Html5QrcodeSupportedFormats.UPC_A,Html5QrcodeSupportedFormats.UPC_E],useBarCodeDetectorIfSupported:true});
  }
  let scannerLibraryPromise=null;
  function scannerLibraryReady(){
    return typeof Html5Qrcode!=="undefined"&&typeof Html5QrcodeSupportedFormats!=="undefined";
  }
  function loadScannerLibrary(){
    if(scannerLibraryReady())return Promise.resolve();
    if(scannerLibraryPromise)return scannerLibraryPromise;
    const job=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js";
      script.async=true;
      let timer,settled=false;
      const finish=ok=>{
        if(settled)return;
        settled=true;clearTimeout(timer);
        script.onload=script.onerror=null;
        if(ok&&scannerLibraryReady())resolve();
        else{script.remove();reject(Error("Rift Scanner library unavailable. Reconnect and try again"));}
      };
      script.onload=()=>finish(true);script.onerror=()=>finish(false);
      timer=setTimeout(()=>finish(false),15000);
      try{document.head.append(script);}catch{finish(false);}
    });
    scannerLibraryPromise=job;
    void job.catch(()=>{if(scannerLibraryPromise===job)scannerLibraryPromise=null;});
    return job;
  }
  function decodedBarcode(text,result){
    return normalizeBarcode(text,result?.result?.format?.formatName);
  }
  // html5-qrcode samples in video layout pixels. Keep that surface stable
  // and scale only its presentation, including after Safari toolbar resizes.
  const zoomButton=document.getElementById("scanZoom");
  const focusBox=document.getElementById("scanFocus");
  let surface, focusTimer;
  function fitPreview(){
    if(!surface)return;
    const {w,h,box}=surface;
    const scale=Math.max(scannerViewport.clientWidth/w,scannerViewport.clientHeight/h);
    scannerReader.style.setProperty("--feed-scale",scale);
    if(box){
      scannerViewport.style.setProperty("--scanner-reticle-width",box.width*scale+"px");
      scannerViewport.style.setProperty("--scanner-reticle-height",box.height*scale+"px");
    }
    return scale;
  }
  if(window.ResizeObserver)new ResizeObserver(fitPreview).observe(scannerViewport);
  scannerReader.addEventListener("loadedmetadata",({target:v})=>{
    if(!scanner||!v.videoWidth||!v.videoHeight)return;
    surface={w:v.videoWidth,h:v.videoHeight};
    scannerReader.style.setProperty("--feed-w",surface.w+"px");
    scannerReader.style.setProperty("--feed-h",surface.h+"px");
    fitPreview();
  },true);
  function enableCameraTools(video){
    const track=video?.srcObject?.getVideoTracks?.()[0];
    if(!track?.getCapabilities||!track.applyConstraints)return;
    const caps=track.getCapabilities();
    const current=scanner;
    const base=track.getConstraints?.()||{};
    const settings={};
    async function configure(change){
      const next={...settings,...(caps.torch?{torch:torchOn}:{}),...change};
      await track.applyConstraints({...base,advanced:[next]});
      Object.assign(settings,change);
    }
    if(caps.focusMode?.includes("continuous"))configure({focusMode:"continuous"}).catch(()=>{});
    if(caps.zoom?.min<=1 && caps.zoom.max>=2){
      zoomButton.hidden=false;
      zoomButton.disabled=false;
      zoomButton.textContent="1×";
      zoomButton.onclick=async()=>{
        const zoom=zoomButton.textContent==="1×"?2:1;
        zoomButton.disabled=true;
        try{
          await configure({zoom});
          if(scanner===current){
            if(track.getSettings().zoom!==zoom)zoomButton.hidden=true;
            else zoomButton.textContent=zoom+"×";
          }
        }catch{if(scanner===current)zoomButton.hidden=true;}
        finally{if(scanner===current)zoomButton.disabled=false;}
      };
    }
    if(!navigator.mediaDevices.getSupportedConstraints?.().pointsOfInterest || !surface)return;
    scannerViewport.onclick=async event=>{
      const r=video.getBoundingClientRect();
      const point={x:(event.clientX-r.left)/r.width,y:(event.clientY-r.top)/r.height};
      const frame=scannerViewport.getBoundingClientRect();
      try{
        await configure({pointsOfInterest:[point]});
        if(scanner!==current)return;
        focusBox.style.left=event.clientX-frame.left+"px";
        focusBox.style.top=event.clientY-frame.top+"px";
        focusBox.hidden=false;
        clearTimeout(focusTimer);
        focusTimer=setTimeout(()=>focusBox.hidden=true,900);
      }catch{if(scanner===current)scannerViewport.onclick=null;}
    };
  }
  function scannerControls(){
    const fullscreen = !scannerSuspended && (scannerStarting || Boolean(scanner));
    if (fullscreen) scannerSection.classList.add("scanner-fullscreen");
    else scannerSection.classList.remove("scanner-fullscreen");
    startButton.disabled=scannerBusy||!!scanner;
    startButton.hidden = fullscreen;
    document.getElementById("scannerRewardActions")?.querySelectorAll("button").forEach(button=>button.disabled=scannerBusy||!!scanner);
    document.getElementById("scannerActivity").dataset.state=scannerBusy?"busy":scanner?"active":"idle";
    document.getElementById("scannerActivity").textContent=scannerBusy?(scannerStarting?"STARTING CAMERA":"PROCESSING BARCODE"):scanner?"SCANNING":"RIFT SCANNER STANDBY";
    globalThis.window?.ScanbornInterfaceFX?.activity(document.getElementById("scannerActivity"),scannerBusy?"busy":scanner?"active":"idle");
    globalThis.window?.ScanbornInterfaceFX?.section();
    globalThis.window?.ScanbornPolishFX?.section();
    photoInput.disabled=scannerBusy;
    photoButton.disabled=scannerBusy;
    cameraPhotoInput.disabled = scannerBusy;
    cameraPhotoButton.disabled = scannerBusy;
    photoButton.hidden = fullscreen;
    cameraPhotoButton.hidden = fullscreen;
    document.getElementById("firstHuntBack").disabled = scannerBusy;
    const resume=document.getElementById("resumePendingScan");if(resume)resume.disabled=scannerBusy||!!scanner;
    stopButton.disabled = !fullscreen;
    stopButton.hidden = !fullscreen;
    stopButton.textContent = "Close camera";
    if(!fullscreen){
      surface=null;
      scannerViewport.onclick=null;
      zoomButton.hidden=focusBox.hidden=true;
      zoomButton.onclick=null;
      scannerViewport.classList.remove("read-ok");
      for(const key of ["--feed-w","--feed-h","--feed-scale"])scannerReader.style.removeProperty(key);
    }
    torchButton.hidden=true;
    if (!scanner) {
      torchOn = false;
      torchButton.textContent = "Torch";
    }
  }
  function releaseCameraTracks() {
    const tracks = scannerReader.querySelector("video")?.srcObject?.getTracks?.() ?? [];
    for (const track of tracks) track.stop();
  }

  function suspendScannerCamera() {
    if (!scanner && !scannerStarting) return;
    scannerSuspended = true;
    if (!scanner) {
      scannerControls();
      if(currentSection==="scannerSection")statusText.textContent="Camera off. Tap Start camera to scan.";
      return;
    }
    // Release hardware even if the browser is about to suspend page scripts.
    if (scannerBusy) releaseCameraTracks();
    else void stopScanner(true);
    releaseScannerPlayback?.();
    if (currentSection === "scannerSection") statusText.textContent = "Camera off. Tap Start camera to scan.";
  }

  async function startScanner(){
    if(expansion.pendingWildBarcode){window.showSection("battleSection");return;}
    if(scannerRevealActive||scanner||scannerBusy||document.hidden)return;
    showScannerResult(false);
    scannerSuspended = false;
    scannerStarting = true;
    scannerBusy=true;scannerControls();
    try{
      if(!scannerLibraryReady()){
        statusText.textContent="Loading Rift Scanner…";
        await loadScannerLibrary();
        if(scannerSuspended||document.hidden||currentSection!=="scannerSection")return;
      }
      scanner=makeScanner();
      statusText.textContent="Starting rear camera...";
      let accepted=false;
      const active=scanner;
      const config = {
        fps: 15,
        videoConstraints:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},
        qrbox(w, h) {
          surface={w,h};
          const scale=fitPreview();
          const width=Math.floor(Math.min(w*.94,scannerViewport.clientWidth*.90/scale,1920));
          const height=Math.floor(Math.min(h*.7,scannerViewport.clientHeight*.4/scale,width*.49));
          surface.box={width,height};
          fitPreview();
          return surface.box;
        }
      };
      const onScan=async(text,result)=>{
        if(accepted||scanner!==active||scannerBusy||scannerSuspended||pendingScannerSection||currentSection!=="scannerSection")return;
        const code=decodedBarcode(text,result);
        if(!code){statusText.textContent="Barcode detected but checksum or format is invalid. Try again.";return;}
        accepted = true;
        scannerViewport.classList.add("read-ok");
        statusText.textContent="Barcode detected";
        await new Promise(resolve=>setTimeout(resolve,240));
        if(scanner!==active||scannerSuspended||currentSection!=="scannerSection")return;
        await stopScanner(true);
        scannerBusy = true;
        scannerControls();
        try {
          await completeDecodedScan(code);
        } finally {
          scannerBusy = false;
          scannerControls();
        }
      };
      await active.start({facingMode:"environment"},config,onScan,()=>{});
      // The decoder starts the stream before the video has begun playing.
      // Wait for playback so closing the scanner cannot interrupt startup.
      const video = scannerReader.querySelector("video");
      if (video && !scannerSuspended) {
        const suspended = new Promise(resolve => { releaseScannerPlayback = resolve; });
        await Promise.race([video.play(), suspended]);
      }
      scannerBusy=false;
      if (scannerSuspended || document.hidden) {
        await stopScanner(true);
        return;
      }
      scannerControls();
      if (pendingScannerSection) return;
      statusText.textContent="Fit the whole barcode inside the frame.";
      try{
        enableCameraTools(video);
      }catch(e){console.debug("Optional camera controls unavailable",e);}
      if(scanner===active){try{torchButton.hidden=!active.getRunningTrackCapabilities().torch;}catch(e){}}
    }catch(error){
      if(!scannerSuspended){
        const kind=String(error?.name||"")+" "+String(error?.message||error||"");
        statusText.textContent=/NotAllowed|PermissionDenied|permission|denied/i.test(kind)
          ?"Camera access was denied. Allow camera access in browser settings, then try again or upload a photo."
          :/NotFound|DevicesNotFound|no camera|not found/i.test(kind)
          ?"No camera was found. Use Take photo or Upload photo instead."
          :/NotReadable|TrackStart|already in use|could not start/i.test(kind)
          ?"The camera could not start. Close other camera apps, retry, or upload a photo."
          :"Camera could not start. Retry, check camera permissions or upload a photo.";
      }
      scannerBusy = false;
      await stopScanner(true);
      scannerControls();
    } finally {
      releaseScannerPlayback = null;
      scannerStarting = false;
      if (!scanner) {scannerBusy=false;scannerControls();}
      if (pendingScannerSection) {
        const destination = pendingScannerSection;
        pendingScannerSection = null;
        window.showSection(destination);
      }
    }
  }
  async function stopScanner(silent=false){
    if(scannerBusy||!scanner)return;
    scannerBusy=true;const active=scanner;scanner=null;scannerControls();
    releaseCameraTracks();
    try { await active.stop(); } catch (error) { console.error("Rift Scanner stop error", error); }
    try { await active.clear(); } catch (error) { console.error("Rift Scanner clear error", error); }
    scannerBusy=false;scannerControls();
    if(!silent)statusText.textContent="Rift Scanner stopped.";
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) suspendScannerCamera();
  });
  window.addEventListener("pagehide", suspendScannerCamera);
  torchButton.addEventListener("click",async()=>{
    if(!scanner||scannerBusy)return;
    try{await scanner.applyVideoConstraints({advanced:[{torch:!torchOn,...(zoomButton.hidden?{}:{zoom:parseInt(zoomButton.textContent,10)})}]});torchOn=!torchOn;torchButton.textContent=torchOn?"TORCH OFF":"TORCH ON";}catch(e){statusText.textContent="Torch unavailable on this browser.";}
  });
  // Decoder errors and reward-processing errors are different. Never tell a
  // player a readable barcode was invalid because a subsequent save/RPC failed.
  async function completeDecodedScan(code){
    try{await processDailyScan(code);}
    catch(error){
      console.error("Barcode processing failed",error);
      statusText.textContent="Barcode read, but processing could not finish.";
      scannerFeedback("warning","Scan processing interrupted","The barcode was read, but its result could not be confirmed.","Check Save & Recovery or reconnect before scanning again.",[{label:"Save & Recovery",go:()=>window.showSection("settingsSection")}]);
    }
  }
  async function scanPhoto(input) {
    const file = input.files?.[0];
    const generation=scannerPhotoGeneration;
    input.value = "";
    if (!file || scannerBusy || scannerRevealActive) return;
    if(expansion.pendingWildBarcode){window.showSection("battleSection");return;}
    await stopScanner(true);
    if (scannerBusy || scanner) return;
    showScannerResult(false);
    scannerBusy = true;
    scannerControls();
    let decoder,submitted=false;
    try {
      if(!scannerLibraryReady()){
        statusText.textContent = "Loading Rift Scanner…";
        await loadScannerLibrary();
      }
      // The system photo picker can briefly hide the page, even after selection.
      if(currentSection!=="scannerSection"||generation!==scannerPhotoGeneration)return;
      statusText.textContent = "Reading barcode photo...";
      decoder = makeScanner();
      const result = await decoder.scanFileV2(file, false);
      // Leaving before decoding finishes cancels the attempt. Once a valid
      // barcode begins processing, the ordinary reward/encounter rules apply.
      if(currentSection!=="scannerSection"||generation!==scannerPhotoGeneration)return;
      const code = decodedBarcode(result.decodedText, result);
      if (!code) throw Error("Invalid or unsupported barcode");
      submitted=true;
      await completeDecodedScan(code);
    } catch {
      if(currentSection==="scannerSection"&&generation===scannerPhotoGeneration){
        statusText.textContent = scannerLibraryReady()?"No valid barcode found. Try a sharp, well-lit close-up.":"Rift Scanner library unavailable. Reconnect and try again.";
        scannerFeedback("info",scannerLibraryReady()?"Barcode not recognised":"Scanner unavailable",statusText.textContent,"No scanner energy was used. Try another photo or the live camera.");
      }
    } finally {
      if (decoder) {
        try { await decoder.clear(); } catch {}
      }
      if(!submitted&&generation!==scannerPhotoGeneration)statusText.textContent="Photo scan cancelled. No scanner energy was used.";
      scannerBusy = false;
      scannerControls();
    }
  }
  photoInput.addEventListener("change", () => scanPhoto(photoInput));
  cameraPhotoInput.addEventListener("change", () => scanPhoto(cameraPhotoInput));
  // The game's starter image has a known code. The same-device button works without camera permission or the scanner library.
  document.getElementById("scanFirstHunt").onclick = () => processDailyScan(firstHuntBarcode);
  document.getElementById("firstHuntCamera").onclick = () => {
    firstHuntCamera = true;
    statusText.textContent = "Ready to scan the starter barcode.";
    window.showSection("scannerSection");
  };
  document.getElementById("firstHuntBack").onclick = async () => {
    await stopScanner(true);
    window.showSection("firstHuntSection");
  };
  document.getElementById("battleFirstHunt").onclick = startFirstBattle;
    
  document.querySelectorAll(".championship-button").forEach(button =>
    button.addEventListener("click", () => selectBattleMode("championship")));
  document.getElementById("battleChampionshipButton").addEventListener("click", () => selectBattleMode("championship"));
  document.getElementById("battleTowerButton").addEventListener("click", () => selectBattleMode("tower"));
  document.getElementById("arenaModeButton").addEventListener("click", () => selectBattleMode("arena"));
  rivalModeButton.addEventListener("click", () => selectBattleMode("rival"));
  document.getElementById("regionModeButton").addEventListener("click", () => showBattleSetupStep("regions", true));
  document.getElementById("battleSetupBack").addEventListener("click", () => {
    if (pendingWildEncounter) return;
    const previousStep = battleSetupStep === "squad" && selectedRegion !== null ? "regions" : "modes";
    showBattleSetupStep(previousStep, true);
  });

  function generateBattleOpponent(playerMonster) {
  const family = ordinaryFamilies[
    Math.floor(Math.random() * ordinaryFamilies.length)
  ];

  const rarityNames = [
    "Common",
    "Uncommon",
    "Rare",
    "Epic",
    "Legendary"
  ];

  const rarity = rarityNames[
    Math.floor(Math.random() * rarityNames.length)
  ];

  const level = Math.max(
    1,
    Math.min(100, playerMonster.level + Math.floor(Math.random() * 5) - 2)
  );

  const opponent = {
    familyId: family.id,
    level: level,
    xp: 0,
    // Slightly stronger rivals create a real risk without making
    // monster levels or saved player stats artificially weaker.
    attack: Math.max(1, Math.round(playerMonster.attack * 1.10) +
      Math.floor(Math.random() * 7) - 3),
    defence: Math.max(1, playerMonster.defence + Math.floor(Math.random() * 7) - 3),
    rarity: rarity,
    barcode: "BATTLE OPPONENT"
  };

  updateMonsterForm(opponent);

  return opponent;
}

// Ladder slots rotate through permanent species without changing the advertised element.
function setLadderSpecies(monster,type,slot){
  // Rotate primary families and their species as before the dual-type roster.
  // Only use secondary types when no ordinary primary family represents the type.
  // Shadow remains playable in the ladder without changing approved species types.
  const primary=ordinaryFamilies.filter(f=>getBattleType(f.id)===type);
  if(primary.length){
    const family=primary[slot%primary.length];
    monster.familyId=family.id;
    monster.name=family.forms[Math.floor(slot/primary.length)%family.forms.length].name;
  }else{
    const pool=ordinaryFamilies.flatMap(f=>f.forms
      .filter(form=>battleElements({familyId:f.id,name:form.name}).includes(type))
      .map(form=>({familyId:f.id,name:form.name})));
    if(!pool.length)throw Error("No ladder species for battle type: "+type);
    const selected=pool[((slot%pool.length)+pool.length)%pool.length];
    monster.familyId=selected.familyId;
    monster.name=selected.name;
  }
  updateMonsterForm(monster);
}

function guardianRecovery(b){
  const tower=!!b.towerFloor;
  const percent=tower?10:65;
  for(const member of b.squad){
    if(tower&&member.hp<=0)continue;
    member.hp=Math.min(member.maxHP,member.hp+Math.ceil(member.maxHP*percent/100));
  }
  b.playerHP=b.squad[b.activeSquadIndex].hp;
  return tower?" Surviving allies recover up to 10% HP.":" Your team recovers up to 65% HP for the final showdown!";
}

// Rival trainer rosters are temporary, generated for each battle.
const rivalTrainerNames = [
  "Scout Rowan", "Captain Mira", "Challenger Flint", "Tactician Nova"
];

// Developer-only practice opponents use the real species stat formula, not ladder scaling.
function makeDeveloperPracticeSquad(team, random=Math.random) {
  const used=new Set();
  return team.map((player,index)=>{
    const pool=(player.rarity==="Mythical"?mythicalFamilies:ordinaryFamilies)
      .flatMap(f=>f.forms.map(form=>({familyId:f.id,name:form.name})));
    const fresh=pool.filter(m=>!used.has(m.name));
    const choices=fresh.length?fresh:pool;
    const pick=choices[Math.floor(random()*choices.length)];
    used.add(pick.name);
    const monster={...pick,barcode:"DEV-PRACTICE-"+index+"-"+Math.floor(random()*1000000000),
      level:Math.max(1,Math.min(100,Math.floor(Number(player.level)||1))),
      rarity:player.rarity,xp:0,attack:1,defence:1,
      statTraining:{...trainingAllocation(player)}};
    updateMonsterForm(monster);
    const stats=monsterStats(monster);
    monster.attack=stats.attack;monster.defence=stats.defence;
    const maxHP=getMaxHP(monster);
    return {monster,hp:maxHP,maxHP,signal:20,guard:false};
  });
}

function makeRivalSquad(leadMonster, leadEnemy) {
  const rivalTypes = [getBattleType(leadEnemy)];
  const roster = [leadEnemy];
  const available = ordinaryFamilies.filter(f => getBattleType(f.id) !== rivalTypes[0]);
  while (roster.length < 3) {
    // Distinct family identity and preferably a different battle type.
    const choices = available.filter(f => !rivalTypes.includes(getBattleType(f.id)));
    const pool = choices.length ? choices : available;
    const family = pool[Math.floor(Math.random() * pool.length)];
    const monster = generateBattleOpponent(leadMonster);
    monster.familyId = family.id;
    updateMonsterForm(monster);
    roster.push(monster);
    rivalTypes.push(getBattleType(monster));
  }
  return roster.map(monster => {
    // A rival has a whole team, unlike the strong single-monster arena foe.
    // Keep three-on-three matches challenging but realistically winnable.
    monster.attack = Math.max(1, Math.round(monster.attack * 0.76));
    monster.defence = Math.max(1, Math.round(monster.defence * 0.88));
    const maxHP = Math.ceil(getMaxHP(monster) * 0.82);
    return {monster, hp:maxHP, maxHP, signal:20, guard:false};
  });
}

function saveActiveRivalState() {
  if (!currentBattle || !currentBattle.rivalSquad) return;
  const active = currentBattle.rivalSquad[currentBattle.activeRivalIndex];
  if (!active) return;
  active.hp = currentBattle.enemyHP;
  active.signal = currentBattle.enemySignal;
  active.guard = currentBattle.enemyGuard;
}

function livingRivals() {
  if (!currentBattle || !currentBattle.rivalSquad) return [];
  return currentBattle.rivalSquad.filter(entry => entry.hp > 0);
}

// These roster rows show current state rather than running combat. Preserve
// their identity until the squad itself changes, updating HP and classes only.
function renderBattleRosterRows(root,members,activeIndex,rival=false){
  const typeKey=entry=>entry.monster.familyId+"|"+entry.monster.name;
  if(root.children.length!==members.length||members.some((entry,index)=>{
    const line=root.children[index];
    return line.__rosterEntry!==entry||line.__rosterType!==typeKey(entry);
  })){
    root.replaceChildren();
    for(const entry of members){
      const line=document.createElement("div");
      line.__rosterEntry=entry;line.__rosterType=typeKey(entry);
      line.append(createBattleTypeBadge(entry.monster),document.createElement("span"));
      root.appendChild(line);
    }
  }
  members.forEach((entry,index)=>{
    const line=root.children[index];
    const className="squad-member"+(index===activeIndex?" squad-member-active":"")+(entry.hp<=0?" squad-member-fainted":"");
    const label=(rival&&entry.boss?"👑 "+entry.bossTitle+" • ":"")+entry.monster.name+" • "+entry.hp+"/"+entry.maxHP+" HP";
    if(line.className!==className)line.className=className;
    if(line.children[1].textContent!==label)line.children[1].textContent=label;
    globalThis.window?.ScanbornInterfaceFX?.heal(line.children[1],entry.monster,currentBattle,entry.hp,entry.maxHP,index===activeIndex?null:line);
  });
}

function renderRivalRoster() {
  if (!currentBattle || !currentBattle.rivalSquad) {
    if(rivalRoster.children.length)rivalRoster.replaceChildren();
    rivalRoster.hidden = true;
    rivalTrainerName.hidden = true;
    return;
  }
  rivalRoster.hidden = false;
  rivalTrainerName.hidden = false;
  const title=(currentBattle.regionIndex !== null
    ? "REGIONAL GAUNTLET: " : "RIVAL TRAINER: ") + currentBattle.rivalName +
    " • " + livingRivals().length + "/" +
      currentBattle.rivalSquad.length + " REMAINING";
  if(rivalTrainerName.textContent!==title)rivalTrainerName.textContent=title;
  renderBattleRosterRows(rivalRoster,currentBattle.rivalSquad,currentBattle.activeRivalIndex,true);
}

function activateRivalMember(index) {
  if (!currentBattle || !currentBattle.rivalSquad ||
      index === currentBattle.activeRivalIndex ||
      !currentBattle.rivalSquad[index] ||
      currentBattle.rivalSquad[index].hp <= 0) return false;
  const transition=globalThis.window?.ScanbornTransitions?.capture(currentBattle,"enemy",currentBattle.enemyHP<=0);
  saveActiveRivalState();
  currentBattle.stages?.delete(currentBattle.enemy);
  const member = currentBattle.rivalSquad[index];
  currentBattle.activeRivalIndex = index;
  currentBattle.enemy = member.monster;
  currentBattle.enemyHP = member.hp;
  currentBattle.enemyMaxHP = member.maxHP;
  currentBattle.enemySignal = member.signal;
  currentBattle.enemyGuard = member.guard;
  currentBattle.enemyEntry=triggerHazard(currentBattle,"enemy");
  entryPassive(currentBattle,"enemy");
  renderArenaMonster(enemyBattleMonster, currentBattle.enemy);
  globalThis.window?.ScanbornTransitions?.switched(currentBattle,"enemy",transition);
  const activeRival = currentBattle.rivalSquad[index];
  if (activeRival.boss) {
    battleMatchup.textContent = "👑 " + activeRival.bossTitle + " has entered!";
  }
  updateBattleHealth();
  updateBattleSignals();
  return true;
}

// Phase 10E.3: evaluate a reserve's actual HP and Signal after entry hazards.
function rivalSwitchEntry(b,member){
  let hp=member.hp,signal=member.signal;
  const hazard=b.hazards?.enemy;
  if(hazard==="shards")hp-=Math.max(0,Math.min(hp-1,Math.ceil(member.maxHP*.12)));
  if(hazard==="mine")signal-=Math.min(25,signal);
  return {hp,signal};
}
function rivalSwitchCandidate(detail=false) {
  const b=currentBattle;
  if (!b || !b.rivalSquad) return -1;
  const now=b.activeRivalIndex,active=b.rivalSquad[now];
  if(!active||active.boss||b.enemyHP<=0)return -1;
  // Voluntary swaps are occasional tactical decisions, not a repetitive loop.
  // Forced replacements use activateRivalMember directly and are never limited.
  if(b.turn<5||(b.voluntaryRivalSwitches||0)>=3||b.turn-(b.lastRivalSwitch||0)<5)return -1;
  const player=b.player;
  const score=(member,hp,signal)=>{
    const role=getRole(member.monster);
    const best=(a,d,charge)=>Math.max(elementMultiplier(a,d,false,b),
      charge>=ELEMENTAL_COST?elementMultiplier(a,d,true,b):0);
    return 2*best(member.monster,player,signal)-best(player,member.monster,b.playerSignal)
      +0.6*hp/member.maxHP
      +(role==="tank"&&b.playerSignal>=35?0.35:0)
      +(role==="disruptor"&&b.playerSignal>=55&&signal>=40?0.45:0)
      +(role==="attacker"&&b.playerHP<b.playerMaxHP*0.25?0.3:0);
  };
  const baseline=score(active,b.enemyHP,b.enemySignal);
  let best=-1,bestScore=baseline+0.45;
  b.rivalSquad.forEach((member,index)=>{
    if(index===now||member.hp<=0||member.boss)return;
    const entry=rivalSwitchEntry(b,member);
    // Require a healthy incoming fighter even after applying entry hazards.
    if(entry.hp<=member.maxHP*.30)return;
    // A switch straight back to the previous fighter must justify twice the
    // ordinary matchup improvement (0.45 baseline + 0.45 penalty).
    const value=score(member,entry.hp,entry.signal)-(index===b.previousRivalIndex?.45:0);
    if(value>bestScore){best=index;bestScore=value;}
  });
  return detail?{index:best,improvement:bestScore-baseline}:best;
}

function elementMultiplier(attacker,defender,energy=false,battle=null){
  const type=moveElement(attacker,energy);
  return typeFactor(type,battleElements(defender))*weatherFactor(type,battle);
}
function matchupPreview(a,d,b){
  return battleElements(a).map((t,i)=>battleTypeNames[t]+" ×"+elementMultiplier(a,d,i===1,b)).join(" / ");
}

function getMoveDamage(attacker, defender, power = 1, typed = false, breaker = false, elemental = typed, conditions = typeof currentBattle === "undefined" ? null : currentBattle?.conditions) {
  const a=monsterStats(attacker),d=monsterStats(defender);
  const level=Math.max(1,Math.min(100,Number(attacker.level)||1));
  const offense=(typed?a.specialAttack:a.attack)*(getRole(attacker)==="attacker"?1.12:1)*(1+gearFor(attacker,"fang")+geneBonus(attacker,"Ferocious"));
  const resistance=(typed?d.specialDefence:d.defence)*(getRole(defender)==="tank"?1.12:1)*(1+gearFor(defender,"armour")+geneBonus(defender,"Resilient"));
  const battle=typeof currentBattle==="undefined"?null:currentBattle;
  const affinity=elemental?elementMultiplier(attacker,defender,typed,battle):1;
  const status=m=>battle?combatCondition(m)?.kind:conditions?.get(m)?.kind;
  const stages=battle?.stages;
  const boost=stages?stageFactor(stages.get(attacker)?.attack)/stageFactor(stages.get(defender)?.defence):1;
  const disruption=typed&&status(attacker)==="disruption"?.8:!typed&&status(attacker)==="burn"?.8:1;
  const armour=!typed&&status(defender)==="armour break"?.8:1;
  const traits=battle?soloDamageFactor(attacker,defender,typed,elemental,battle):1;
  const damage=(2+level*.35)*power*offense*boost*disruption*traits/Math.max(1,resistance*armour*(breaker?.65:1));
  return Math.max(1,Math.round(damage*affinity*(1+(typed?gearFor(attacker,"charm"):0))));
}

function powerStrikeDamage(attacker,defender){
  return Math.ceil(getMoveDamage(attacker,defender)*1.45);
}

function gainSignal(side, amount) {
  if (!currentBattle) return;
  const key = side === "player" ? "playerSignal" : "enemySignal";
  currentBattle[key] = Math.min(MAX_SIGNAL,
    Math.max(0, currentBattle[key] + amount));
}

function storeActiveSquadState() {
  if (!currentBattle || !currentBattle.squad) return;
  const member = currentBattle.squad[currentBattle.activeSquadIndex];
  if (!member) return;
  member.hp = currentBattle.playerHP;
  member.signal = currentBattle.playerSignal;
  member.specialUsed = currentBattle.specialUsed;
}

function livingSquadMembers() {
  if (!currentBattle || !currentBattle.squad) return [];
  return currentBattle.squad.filter(member => member.hp > 0);
}

function renderSquadRoster() {
  if (!currentBattle || !currentBattle.squad){
    if(squadRoster.children.length)squadRoster.replaceChildren();
    return;
  }
  renderBattleRosterRows(squadRoster,currentBattle.squad,currentBattle.activeSquadIndex);
  squadSwitchButton.disabled = battleFinished || combatCondition(currentBattle.player)?.kind==="rooted" ||
    livingSquadMembers().length < 2;
}

function syncActiveSquadUi() {
  const roleButton=document.getElementById("roleMoveButton");
  if(roleButton) roleButton.textContent=({tank:"FORTIFY",attacker:"POWER STRIKE",support:"TEAM HEAL",disruptor:"SIGNAL JAM"})[getRole(currentBattle.player)]+" • 40 SIGNAL";
  const monster = currentBattle.player;
  renderArenaMonster(playerBattleMonster, monster);
  const activeAbility = specialAbilities[monster.familyId];
  specialButton.hidden = monster.level < 50;
  specialHelp.hidden = false;
  if(monster.level<50)specialHelp.textContent="Special ability locked · Reach Level 50 ("+(50-monster.level)+" levels remaining).";
  if (monster.level >= 50) {
    specialButton.textContent = "SPECIAL: " + activeAbility.name.toUpperCase();
    specialHelp.textContent = "⭐ " + activeAbility.description + " (once per Scanborn)";
  }
  updateBattleHealth();
  updateBattleSignals();
  renderSquadRoster();
}

function activateSquadMember(index) {
  if (!currentBattle || !currentBattle.squad ||
      index === currentBattle.activeSquadIndex ||
      !currentBattle.squad[index] || currentBattle.squad[index].hp <= 0) return false;
  const transition=globalThis.window?.ScanbornTransitions?.capture(currentBattle,"player",currentBattle.playerHP<=0);
  storeActiveSquadState();
  currentBattle.stages?.delete(currentBattle.player);
  const incoming = currentBattle.squad[index];
  currentBattle.activeSquadIndex = index;
  currentBattle.player = incoming.monster;
  currentBattle.masteryParticipants?.add(incoming.monster.barcode);
  currentBattle.playerMaxHP = incoming.maxHP;
  currentBattle.playerHP = incoming.hp;
  currentBattle.playerSignal = incoming.signal;
  currentBattle.specialUsed = incoming.specialUsed;
  currentBattle.playerEntry=triggerHazard(currentBattle,"player");
  entryPassive(currentBattle,"player");
  // A guard belongs to the outgoing monster, not the whole squad.
  playerIsDefending = false;
  shieldCapsuleActive = false;
  squadSwitchPanel.hidden = true;
  battleItemsPanel.hidden = true;
  globalThis.window?.ScanbornTransitions?.switched(currentBattle,"player",null);
  syncActiveSquadUi();
  globalThis.window?.ScanbornTransitions?.switched(currentBattle,"player",transition);
  return true;
}

// Phase 10D.3: read-only entry preview. The existing manual switch still costs a turn.
function tacticalSwitchPreview(b,member){
  const m=member.monster,enemy=b.enemy,hazard=b.hazards?.player;
  let hp=member.hp,signal=member.signal;
  if(hazard==="shards")hp-=Math.max(0,Math.min(hp-1,Math.ceil(member.maxHP*.12)));
  if(hazard==="mine")signal-=Math.min(25,signal);
  const moveOptions=equippedMoves(m).map(key=>{
    const move=moveDefinition(m,key);
    return {name:moveTitle(m,key),cost:move.cost||0,pierce:!!move.pierce,
      factor:move.pierce?1:elementMultiplier(m,enemy,!!move.energy,b)};
  });
  const ready=moveOptions.filter(move=>move.cost<=signal);
  const enemyFactors=battleElements(enemy).map((type,i)=>({type,factor:elementMultiplier(enemy,m,i===1,b)}));
  const counters=ready.filter(move=>!move.pierce&&move.factor>1);
  return {hp,signal,hazard:hazardRules[hazard]?.[0]||"",hazardDetail:hazardRules[hazard]?.[1]||"",
    moveOptions,ready,counters,enemyFactors,
    resistant:enemyFactors.every(move=>move.factor<1),
    exposed:enemyFactors.some(move=>move.factor>1)};
}
function renderSwitchChoices() {
  squadSwitchPanel.replaceChildren();
  if (!currentBattle || battleFinished) return;
  const battle=currentBattle;
  const explanation=document.createElement("p");
  explanation.textContent="Switching costs a turn. Entry HP and Signal exclude the enemy counterattack.";
  squadSwitchPanel.appendChild(explanation);
  const close=document.createElement("button");close.type="button";close.textContent="Close switch menu";close.onclick=()=>{squadSwitchPanel.hidden=true;};squadSwitchPanel.appendChild(close);
  battle.squad.forEach((member,index)=>{
    if(index===battle.activeSquadIndex||member.hp<=0)return;
    const preview=tacticalSwitchPreview(battle,member);
    const button=document.createElement("button");
    button.type="button";
    const name=member.monster.nickname||member.monster.name;
    const role=roleInfo[getRole(member.monster)][1];
    const available=preview.ready.length?preview.ready.map(move=>move.name+(move.pierce?" (piercing)":" ×"+move.factor)).join(", "):"None — build Signal";
    button.textContent="SWITCH TO "+name.toUpperCase()+" · "+role+
      "\nEntry HP "+preview.hp+"/"+member.maxHP+" · Signal "+preview.signal+
      (preview.hazard?" · "+preview.hazard+" — "+preview.hazardDetail:"")+
      effectLabel(member.monster)+
      "\nAvailable moves: "+available+
      "\nEnemy elements: "+preview.enemyFactors.map(move=>battleTypeNames[move.type]+" ×"+move.factor).join(" / ")+
      (preview.exposed?" · Elemental risk":preview.resistant?" · Resists enemy elements":"")+
      (preview.counters.length?" · Elemental counter available":"");
    globalThis.window?.scanbornReactions?.switchCard?.(button,{
      title:"SWITCH TO "+name.toUpperCase()+" · "+role,species:member.monster.name,
      type:battleElements(member.monster).map(t=>battleTypeSymbols[t]+" "+battleTypeNames[t]).join(" / "),
      summary:"Entry HP "+preview.hp+"/"+member.maxHP+" · Signal "+preview.signal+effectLabel(member.monster),
      detail:(preview.hazard?preview.hazard+" — "+preview.hazardDetail+"\n":"")+
        "Available moves: "+available+"\nEnemy elements: "+preview.enemyFactors.map(move=>battleTypeNames[move.type]+" ×"+move.factor).join(" / ")+
        (preview.exposed?" · Elemental risk":preview.resistant?" · Resists enemy elements":"")+
        (preview.counters.length?" · Elemental counter available":""),
      hp:preview.hp,maxHP:member.maxHP
    });
    button.style.whiteSpace="pre-line";
    button.style.textAlign="left";
    button.disabled=pacedBattle===battle||combatCondition(battle.player)?.kind==="rooted";
    button.addEventListener("click",()=>{
      if(currentBattle!==battle||battleFinished||pacedBattle===battle||combatCondition(battle.player)?.kind==="rooted"||!activateSquadMember(index))return;
      // Manual swaps cost a turn: the enemy gets a counterattack.
      endPlayerTurn(currentBattle.player.name+" enters the battle!"+currentBattle.playerEntry);
    });
    squadSwitchPanel.appendChild(button);
  });
}

squadSwitchButton.addEventListener("click", () => {
  if (!currentBattle || battleFinished || livingSquadMembers().length < 2) return;
  battleItemsPanel.hidden=true;
  for(const id of ["overloadPanel","fieldMenu","turnTactics"])document.getElementById(id).open=false;
  squadSwitchPanel.hidden = !squadSwitchPanel.hidden;
  if (!squadSwitchPanel.hidden) renderSwitchChoices();
});

// The sovereign commits its intent once, before the player makes a choice.
// Mid-turn hits, speed changes and extra UI refreshes cannot spring an unseen wave.
function updateMoonTide(b){
  const tide=b.moon;
  if(tide.turn!==b.turn){
    tide.turn=b.turn;
    const fraction=b.enemyHP/b.enemyMaxHP;
    const phase=Math.max(tide.phase,fraction<=.35 ? 3 : fraction<=.70 ? 2 : 1);
    const change=phase!==tide.phase;
    tide.phase=phase;
    tide.wave=change||(phase>1&&b.turn>=tide.nextWave);
    if(tide.wave)tide.nextWave=b.turn+(phase===3?3:5);
    if(change)bossVisual(phase===3?"Abyssal Tide":"Undertow",true);
    battleArena.dataset.moonPhase=String(phase);
    battleArena.dataset.moonWave=tide.wave?"ready":"calm";
    const strip=document.getElementById("moonBattleTide");
    if(strip){
      strip.hidden=false;
      const label=["","Moonlit shallows","Undertow","Abyssal Tide"][phase];
      strip.textContent="Phase "+phase+"/3  ·  "+label+(tide.wave?"  ·  Guard now!":"");
    }
  }
}
function clearMoonArena(){
  delete battleArena.dataset.moonPhase;
  delete battleArena.dataset.moonWave;
  const strip=document.getElementById("moonBattleTide");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Announce the eruption before the turn starts. Crossing half HP during a
// hit cannot change an already displayed attack or consume the counter window.
function updateCraterHeat(b){
  const heat=b.crater;
  if(heat.turn===b.turn)return;
  heat.turn=b.turn;
  if(heat.phase===1&&b.enemyHP<=b.enemyMaxHP/2){
    heat.phase=2;
    heat.next=Math.min(heat.next,Math.max(b.turn,heat.last+2));
    bossVisual("Molten core",true);
  }
  heat.surge=b.turn>=heat.next;
  if(heat.surge){
    heat.last=b.turn;
    heat.next=b.turn+(heat.phase===1?4:3);
  }
  battleArena.dataset.craterPhase=String(heat.phase);
  battleArena.dataset.craterState=heat.surge?"surge":heat.exposed?"exposed":"heating";
  const strip=document.getElementById("craterBattleHeat");
  if(strip){
    strip.hidden=false;
    const cue=heat.surge?"Magma Surge · Guard now!":heat.exposed?"Armour cooled · Next hit +50%":
      heat.next===b.turn+1?"Magma Surge next turn":"Obsidian armour · Surge in "+(heat.next-b.turn);
    strip.textContent="Phase "+heat.phase+"/2 · "+cue;
  }
}
function clearCraterArena(){
  delete battleArena.dataset.craterPhase;
  delete battleArena.dataset.craterState;
  const strip=document.getElementById("craterBattleHeat");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Rootheart. Lock in the warning at the start of each turn. Crossing half
// HP during an attack never changes the player's advertised counter window.
function updateRootBind(b){
  const roots=b.roots;
  if(roots.turn===b.turn)return;
  roots.turn=b.turn;
  roots.cut=false;
  if(roots.phase===1&&b.enemyHP<=b.enemyMaxHP/2){
    roots.phase=2;
    roots.next=Math.min(roots.next,Math.max(b.turn,roots.last+2));
    bossVisual("Heartwood awakens",true);
  }
  roots.bind=b.turn>=roots.next;
  if(roots.bind){
    roots.last=b.turn;
    roots.next=b.turn+(roots.phase===1?4:3);
  }
  battleArena.dataset.rootPhase=String(roots.phase);
  battleArena.dataset.rootState=roots.bind?"bind":"growing";
  const strip=document.getElementById("hollowBattlePulse");
  if(strip){
    strip.hidden=false;
    const cue=roots.bind?"Root Bind · Guard to heal or pierce!":
      roots.next===b.turn+1?"Root Bind next turn":"Roots gather · Bind in "+(roots.next-b.turn);
    strip.textContent="Phase "+roots.phase+"/2 · "+cue;
  }
}
function clearRootheartArena(){
  delete battleArena.dataset.rootPhase;
  delete battleArena.dataset.rootState;
  const strip=document.getElementById("hollowBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Lock Sky Dive when a turn starts, even if a hit crosses half HP.
// A grounded turn always stays free of counterattacks and dives.
function updateSkyDive(b){
  const storm=b.spire;
  if(storm.turn===b.turn)return;
  storm.turn=b.turn;
  storm.grounded=storm.opening===b.turn;
  if(storm.phase===1&&b.enemyHP<=b.enemyMaxHP/2){
    storm.phase=2;
    storm.next=Math.min(storm.next,Math.max(b.turn+1,storm.last+3));
    bossVisual("Storm front closes in",true);
  }
  storm.dive=b.turn>=storm.next;
  if(storm.dive){
    storm.last=b.turn;
    storm.next=b.turn+(storm.phase===1?4:3);
  }
  battleArena.dataset.spirePhase=String(storm.phase);
  battleArena.dataset.spireState=storm.dive?"dive":storm.grounded?"grounded":"charging";
  const strip=document.getElementById("spireBattlePulse");
  if(strip){
    strip.hidden=false;
    const cue=storm.dive?"Sky Dive · Guard to ground!":
      storm.grounded?"Grounded · Free strike +50%":
      storm.next===b.turn+1?"Sky Dive next turn":"Sky Dive in "+(storm.next-b.turn)+" turns";
    strip.textContent="Phase "+storm.phase+"/2 · "+cue;
  }
}
function clearSpireArena(){
  delete battleArena.dataset.spirePhase;
  delete battleArena.dataset.spireState;
  const strip=document.getElementById("spireBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Aurora Vault. Lock in each Whiteout before input. A phase change can
// accelerate the next blast, but must leave at least one turn of warning.
function updateWhiteout(b){
  const ice=b.frost;
  if(ice.turn===b.turn)return;
  ice.turn=b.turn;
  if(ice.phase===1&&b.enemyHP<=b.enemyMaxHP/2){
    ice.phase=2;
    ice.next=Math.min(ice.next,Math.max(b.turn+1,ice.last+3));
    bossVisual("The vault freezes over",true);
  }
  ice.whiteout=b.turn>=ice.next;
  if(ice.whiteout){
    ice.last=b.turn;
    ice.next=b.turn+(ice.phase===1?4:3);
  }
  battleArena.dataset.frostPhase=String(ice.phase);
  battleArena.dataset.frostState=ice.whiteout?"whiteout":ice.shard?"thaw":"charging";
  const strip=document.getElementById("frostBattlePulse");
  if(strip){
    strip.hidden=false;
    const cue=ice.whiteout?"Whiteout · Guard for a shard!":
      ice.next===b.turn+1?"Whiteout next turn":
      ice.shard?"Ice shard · Next hit +"+ice.shard+" damage":"Whiteout in "+(ice.next-b.turn)+" turns";
    strip.textContent="Phase "+ice.phase+"/2 · "+cue;
  }
}
function clearFrostArena(){
  delete battleArena.dataset.frostPhase;
  delete battleArena.dataset.frostState;
  const strip=document.getElementById("frostBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// The Eye of the Storm. Commit each forecast once, before the player picks
// a move. Passing half HP cannot add a surprise dive to a sequence in flight.
function forecastTempest(b){
  const storm=b.tempest;
  if(storm.turn===b.turn)return;
  storm.turn=b.turn;
  if(storm.phase===1&&b.enemyHP<=b.enemyMaxHP/2){
    storm.phase=2;
    bossVisual("Twin dives",true);
  }
  if(storm.state==="tailwind"){
    storm.state="dive";
    storm.dives=storm.phase;
  }else if(storm.state==="dive"){
    if(--storm.dives===0)storm.state="eye";
  }else{
    storm.state="tailwind";
    storm.gusts=0;
  }
  storm.bonus=storm.state==="eye"?Math.ceil(b.enemyMaxHP*.08*storm.gusts):0;
  battleArena.dataset.tempestPhase=String(storm.phase);
  battleArena.dataset.tempestState=storm.state;
  const strip=document.getElementById("tempestBattlePulse");
  if(strip){
    strip.hidden=false;
    const cue=storm.state==="tailwind"?"Tailwind · Hit for a gust":
      storm.state==="dive"?(storm.dives>1?"Twin dive · Guard twice":"Dive · Guard now")+" · Gusts "+storm.gusts:
      "Calm eye · Free hit"+(storm.bonus?" +"+storm.bonus+" damage":"");
    strip.textContent="Phase "+storm.phase+"/2 · "+cue;
  }
}
function clearTempestArena(){
  delete battleArena.dataset.tempestPhase;
  delete battleArena.dataset.tempestState;
  const strip=document.getElementById("tempestBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// The cable crew can secure one support per guarded Dominion. Forecast once
// per turn, so a switch, an Overload command or a redraw never moves the lift.
function forecastArchon(b){
  const a=b.archon;
  if(a.turn===b.turn)return;
  a.turn=b.turn;
  const phase=b.enemyHP*3<=b.enemyMaxHP?3:b.enemyHP*3<=b.enemyMaxHP*2?2:1;
  if(phase>a.phase){
    a.phase=phase;
    bossVisual(phase===2?"The chains tighten":"Final lift",true);
  }
  if(a.state==="dominion")a.state="lift";
  else if(a.state==="brace"||a.phase===3)a.state="dominion";
  else a.state="brace";
  a.bonus=a.state==="lift"?Math.ceil(b.enemyMaxHP*a.cables/20):0;
  battleArena.dataset.archonPhase=String(a.phase);
  battleArena.dataset.archonState=a.state;
  const strip=document.getElementById("archonBattlePulse");
  if(strip){
    const cue=a.state==="brace"?"Brace · Piercing hits +50%":
      a.state==="dominion"?"Dominion · Guard now · "+a.cables+"/3 cables":
      "Lift · Free strike"+(a.bonus?" +"+a.bonus+" damage":"");
    strip.textContent="Phase "+a.phase+"/3 · "+cue;
    strip.hidden=false;
  }
}

function secureArchonCable(b){
  if(b.playerHP<=0||b.archon.cables>=3)return "";
  b.archon.cables++;
  const gain=Math.min(b.playerMaxHP-b.playerHP,Math.ceil(b.playerMaxHP*.08));
  b.playerHP+=gain;
  return " Timed Guard secured cable "+b.archon.cables+"/3!"+(gain?" +"+gain+" HP.":"");
}

// A missed or absorbed blow still spends this turn's Guard. It must not
// silently secure a cable on the following turn.
function finishArchonGuard(b){
  if(!playerIsDefending)return "";
  playerIsDefending=false;
  shieldCapsuleActive=false;
  return b.archon.state==="dominion"?secureArchonCable(b):"";
}

function clearArchonArena(){
  delete battleArena.dataset.archonPhase;
  delete battleArena.dataset.archonState;
  const strip=document.getElementById("archonBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Glass Sanctum. Resolve the seed's pulse only once per turn, even when a
// free command refreshes the panel. Guard the second phase to silence its echo.
function forecastFen(b){
  const f=b.fen;
  if(f.turn===b.turn)return;
  f.turn=b.turn;
  const repeat=f.state==="sting"&&f.phase===2&&!f.petal&&!f.echo;
  const phase=b.enemyHP*3<=b.enemyMaxHP?3:b.enemyHP*3<=b.enemyMaxHP*2?2:1;
  if(phase>f.phase){
    f.phase=phase;
    bossVisual(phase===2?"A second heartbeat":"The glass cracks",true);
  }
  if(f.state==="sting"){
    if(repeat)f.echo=true;
    else f.state="bloom";
  }else{
    f.petal=false;
    f.echo=false;
    if(f.state==="claw"||f.phase===3)f.state="sting";
    else f.state="claw";
  }
  f.split=false;
  battleArena.dataset.fenPhase=String(f.phase);
  battleArena.dataset.fenState=f.state;
  const strip=document.getElementById("fenBattlePulse");
  if(strip){
    const canPierce=f.state==="claw"&&equippedMoves(b.player).some(key=>{
      const move=moveDefinition(b.player,key);
      return move.pierce&&b.playerSignal>=(move.cost||0);
    });
    const cue=f.state==="claw"?(canPierce?"Glass claw · Pierce to stop it":"Glass claw · Build Signal"):
      f.state==="sting"?(f.echo?"Echo sting":f.phase===2?"Double sting":"Blackthorn Sting")+" · Guard now":
      f.petal?"Bloom · Strike to recover HP":"Bloom · Free strike";
    strip.textContent="Phase "+f.phase+"/3 · "+cue;
    strip.hidden=false;
  }
}

// An absorbed or skipped attack still consumes Guard. One petal belongs to
// this bloom only and is spent on a landed hit, never on a redraw.
function finishFenGuard(b){
  if(!playerIsDefending)return "";
  playerIsDefending=false;
  shieldCapsuleActive=false;
  return freeFenPetal(b);
}

function freeFenPetal(b){
  if(b.fen.state!=="sting"||b.playerHP<=0)return "";
  b.fen.petal=true;
  return " Timed Guard freed a petal!";
}

function clearFenArena(){
  delete battleArena.dataset.fenPhase;
  delete battleArena.dataset.fenState;
  const strip=document.getElementById("fenBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Only an on-time Guard opens the lens for a counter. Wait for the next
// actual turn before changing the forecast, including after Seeker commands.
function forecastPort(b){
  const p=b.port;
  if(p.turn===b.turn)return;
  p.turn=b.turn;
  if(p.phase===1&&b.enemyHP*2<=b.enemyMaxHP){
    p.phase=2;
    bossVisual("High tide",true);
  }
  if(p.state==="dive")p.state=p.caught?"stagger":p.phase===2?"dive":"swell";
  else p.state=p.state==="swell"?"dive":"swell";
  p.caught=false;
  p.bonus=p.state==="stagger"?Math.ceil(b.enemyMaxHP*.14):0;
  battleArena.dataset.portPhase=String(p.phase);
  battleArena.dataset.portState=p.state;
  const strip=document.getElementById("portBattlePulse");
  if(strip){
    const tide=p.phase===2?"High tide":"Low tide";
    strip.textContent=p.state==="stagger"?"Staggered · Strike for bonus damage":
      tide+(p.state==="dive"?" · Cyclone Dive · Guard now":" · Build Signal");
    strip.hidden=false;
  }
}

function clearPortArena(){
  delete battleArena.dataset.portPhase;
  delete battleArena.dataset.portState;
  const strip=document.getElementById("portBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// The squad keeps the lit dials through switches. A missed ray repeats
// until caught. Each of the two exposed turns has its own single-use bonus.
const prismRays=["Sun Ray","Moon Ray","Mirage Cascade"];
function forecastPrism(b){
  const p=b.prism;
  if(p.turn===b.turn)return;
  p.turn=b.turn;
  if(p.state==="open"){
    if(--p.opening===0){p.lit=0;p.state="orbit";}
  }else if(p.lit===3){
    p.state="open";
    p.opening=2;
    bossVisual("All three dials lit");
  }else if(!p.state||p.reflected&&p.lit===1){
    p.state="orbit";
  }else p.state="ray";
  p.reflected=false;
  p.bonus=p.state==="open"?Math.ceil(b.enemyMaxHP*.18):0;
  battleArena.dataset.prismState=p.state;
  battleArena.dataset.prismLit=String(p.lit);
  const strip=document.getElementById("prismBattlePulse");
  if(strip){
    strip.hidden=false;
    strip.textContent=p.state==="orbit"?"Dials "+p.lit+"/3 · Build Signal":
      p.state==="ray"?prismRays[p.lit]+" · Guard now":
      "Wings open · Strike now ("+p.opening+" left)";
  }
}
function clearPrismArena(){
  delete battleArena.dataset.prismState;
  delete battleArena.dataset.prismLit;
  const strip=document.getElementById("prismBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Signal Archive. Count full turns, never paint cycles or move animations.
// A guarded fourth knock opens two counterattacks for the whole squad.
function forecastKnock(b){
  const q=b.quiet;
  if(q.turn===b.turn)return;
  q.turn=b.turn;
  if(q.opening>0)q.opening--;
  if(q.caught){
    q.opening=2;
    q.caught=false;
    bossVisual("Trench Armour opens");
  }
  q.count=q.opening?0:q.count%4+1;
  q.bonus=q.opening?Math.ceil(b.enemyMaxHP*.19):0;
  battleArena.dataset.quietState=q.opening?"open":q.count===4?"fourth":"count";
  battleArena.dataset.quietCount=String(q.count);
  const strip=document.getElementById("quietBattlePulse");
  if(strip){
    strip.hidden=false;
    strip.textContent=q.opening?"Armour open · Strike now ("+q.opening+" left)":
      q.count===4?"Fourth knock · Guard now!":"Knock "+q.count+"/4 · "+(q.count===3?"Guard next turn":"Build Signal");
  }
}
function clearQuietArena(){
  delete battleArena.dataset.quietState;
  delete battleArena.dataset.quietCount;
  const strip=document.getElementById("quietBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// The First Bell. Heat advances once per committed turn. Rain can be
// prepared ahead of time and works across switches, while Guard works
// for every partner. Neither depends on the duration of an animation.
function forecastCaldera(b){
  const k=b.caldera;
  if(k.turn===b.turn)return;
  k.turn=b.turn;
  k.opening=k.counter||Math.max(0,k.opening-1);
  if(k.counter)bossVisual(k.counter===2?"Caldera Wall quenched":"Caldera Wall cracked");
  k.counter=0;
  k.beat=k.opening?0:k.beat%3+1;
  k.bonus=k.opening?Math.ceil(b.enemyMaxHP*.20):0;
  const raining=activeWeather(b)===weatherRules.rain;
  const rainReady=canPlayField(b,"player","weather","rain");
  battleArena.dataset.bellState=k.opening?"open":k.beat===3?"wall":"heat";
  battleArena.dataset.bellBeat=String(k.beat);
  if(k.beat===3&&rainReady)battleArena.dataset.bellRain="ready";
  else delete battleArena.dataset.bellRain;
  const strip=document.getElementById("bellBattlePulse");
  if(strip){
    strip.hidden=false;
    strip.textContent=k.opening?"Wall open · Strike now ("+k.opening+" left)":
      k.beat===3?raining?"Heavy Rain · Strike now!":rainReady?"Field → Heavy Rain or Guard!":"Caldera Wall · Guard now!":
      "Heat "+k.beat+"/3 · "+(k.beat===1?"Build Signal":raining&&b.weather.until>b.turn?"Rain ready":"Caldera Wall next");
  }
}
function clearBellArena(){
  delete battleArena.dataset.bellState;
  delete battleArena.dataset.bellBeat;
  delete battleArena.dataset.bellRain;
  const strip=document.getElementById("bellBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// Source Hall. Freeze the reflected hit when the cue appears so a faster
// attacker, a switch or a free scanner command can't change the wager.
function forecastSolar(b){
  const s=b.solar;
  if(s.turn===b.turn)return;
  s.turn=b.turn;
  s.bonus=0;
  if(s.state==="echo"&&s.phase===2){
    s.state="wake";
  }else if((s.state==="echo"&&s.broken)||(s.state==="wake"&&s.guarded)){
    s.state="open";
    s.bonus=Math.ceil(b.enemyMaxHP*(s.phase===1 ? .13 : s.broken ? .20 : .10));
    bossVisual("Mirror open");
  }else{
    // Finish an announced sequence before switching to the shorter
    // moon cycle. The player never loses an opening for crossing 50%.
    if(s.phase===1&&b.enemyHP<=b.enemyMaxHP/2){
      s.phase=2;
      bossVisual("Moonwake",true);
    }
    if(s.state==="sun")s.state="echo";
    else s.state=s.state==="dawn"||s.phase===2?"sun":"dawn";
    s.broken=false;
    s.guarded=false;
    if(s.state==="echo")s.reflected=s.lastHit;
  }
  battleArena.dataset.solarState=s.state;
  battleArena.dataset.solarPhase=String(s.phase);
  const strip=document.getElementById("solarBattlePulse");
  if(strip){
    strip.hidden=false;
    strip.textContent="Phase "+s.phase+" · "+(s.state==="dawn"?"Sunrise · Build Signal":
      s.state==="sun"?"Strike now · Solar Echo next":
      s.state==="echo"?"Solar Echo · Tactics → Quick Jab":
      s.state==="wake"?"Moonwake · Guard now!":"Mirror open · Strike for +"+s.bonus);
  }
}
function clearSolarArena(){
  delete battleArena.dataset.solarState;
  delete battleArena.dataset.solarPhase;
  const strip=document.getElementById("solarBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

// The Sky Vault repeats the ferry's three knocks. Only the fourth beat
// can release a chain. Freeze the cue until the whole turn has resolved,
// including any free scanner commands or a forced replacement.
function forecastVault(b){
  const v=b.vault;
  if(v.turn===b.turn)return;
  v.turn=b.turn;
  v.beat=v.chains?(b.turn-1)%4+1:0;
  v.state=v.released?"open":!v.chains?"free":v.beat===4?"undertow":v.beat===3?"warning":"knock";
  v.released=false;
  v.bonus=v.state==="open"?Math.ceil(b.enemyMaxHP*(v.chains ? .22 : .30)):
    v.state==="free"?Math.ceil(b.enemyMaxHP*.12):0;
  battleArena.dataset.vaultState=v.state;
  battleArena.dataset.vaultChains=String(v.chains);
  const strip=document.getElementById("vaultBattlePulse");
  if(strip){
    strip.hidden=false;
    strip.textContent=v.state==="undertow"?"4/4 · Abyssal Undertow · Guard now!":
      v.state==="open"?(v.chains?"One chain left":"Both chains free")+" · Free hit +"+v.bonus:
      v.state==="free"?"Open tide · Strike for +"+v.bonus:
      v.state==="warning"?"Knock 3/4 · Guard NEXT turn":
      "Knock "+v.beat+"/4 · "+(v.chains===2?"Two chains":"Last chain")+" · Guard on 4";
  }
}
function clearVaultArena(){
  delete battleArena.dataset.vaultState;
  delete battleArena.dataset.vaultChains;
  const strip=document.getElementById("vaultBattlePulse");
  if(strip){strip.hidden=true;strip.textContent="";}
}

function updateBattleSignals() {
  if (!currentBattle) return;
  playerSignalText.textContent = currentBattle.playerSignal + " / " + MAX_SIGNAL;
  enemySignalText.textContent = currentBattle.enemySignal + " / " + MAX_SIGNAL;
  playerSignalBar.style.width = currentBattle.playerSignal + "%";
  enemySignalBar.style.width = currentBattle.enemySignal + "%";
  const trial=currentBattle.arenaEncounter?.legendaryTrial;
  // Keep the start of each turn, before initiative, conditions or healing.
  if(trial&&trial.turns.length<currentBattle.turn)trial.turns.push({hp:currentBattle.enemyHP,move:"skip"});
  battleTurnText.textContent = (trial?"LEGENDARY TRIAL · ":"")+"TURN " + currentBattle.turn;
  if(!battleFinished&&currentBattle.moon)updateMoonTide(currentBattle);
  if(!battleFinished&&currentBattle.crater)updateCraterHeat(currentBattle);
  if(!battleFinished&&currentBattle.roots)updateRootBind(currentBattle);
  if(!battleFinished&&currentBattle.spire)updateSkyDive(currentBattle);
  if(!battleFinished&&currentBattle.frost)updateWhiteout(currentBattle);
  if(!battleFinished&&currentBattle.tempest)forecastTempest(currentBattle);
  if(!battleFinished&&currentBattle.archon)forecastArchon(currentBattle);
  if(!battleFinished&&currentBattle.fen)forecastFen(currentBattle);
  if(!battleFinished&&currentBattle.port)forecastPort(currentBattle);
  if(!battleFinished&&currentBattle.prism)forecastPrism(currentBattle);
  if(!battleFinished&&currentBattle.quiet)forecastKnock(currentBattle);
  if(!battleFinished&&currentBattle.caldera)forecastCaldera(currentBattle);
  if(!battleFinished&&currentBattle.solar)forecastSolar(currentBattle);
  if(!battleFinished&&currentBattle.vault)forecastVault(currentBattle);
  if(battleFinished){
    updateBattleHealth();storeActiveSquadState();saveActiveRivalState();
    renderSquadRoster();renderRivalRoster();return;
  }
  const turnStatus=document.getElementById("battleTurnStatus");
  if(turnStatus){
    turnStatus.textContent=battleFinished?"Battle finished — review your results":pacedBattle===currentBattle
      ?"Turn in progress — actions temporarily locked"
      :"Your turn — choose a move";
  }
  globalThis.window?.ScanbornTransitions?.sync(currentBattle,MAX_SIGNAL,battleFinished?"finished":pacedBattle===currentBattle?"locked":"player");
  battleMatchup.textContent="You · "+matchupPreview(currentBattle.player,currentBattle.enemy,currentBattle)+
    " | Rival · "+matchupPreview(currentBattle.enemy,currentBattle.player,currentBattle);
  const active = !battleFinished && pacedBattle !== currentBattle &&
    currentBattle.playerHP > 0 && currentBattle.enemyHP > 0;
  renderField(currentBattle,active);
  renderOverload(currentBattle,active);
  const roleControl=document.getElementById("roleMoveButton");
  if(roleControl){const preview=roleActionPreview(currentBattle);roleControl.disabled=!active||currentBattle.playerSignal<40||!preview.available;roleControl.textContent=preview.label;roleControl.title=preview.description;roleControl.setAttribute("aria-label",preview.description);}
  const player=currentBattle.player;
  const ready=currentBattle.playerSignal;
  const moves=equippedMoves(player);
  if(currentBattle.tutorial&&!battleFinished){
    const charged=moves.filter(key=>moveDefinition(player,key).cost>0);
    const affordable=charged.filter(key=>ready>=moveDefinition(player,key).cost);
    document.getElementById("firstBattleTip").textContent=affordable.length
      ?"You have enough Signal for "+affordable.map(key=>moveTitle(player,key)).join(" or ")+". Check affinity and hit chance before choosing."
      :"Build Signal with a move that shows +Signal, or Guard (+30 Signal) to reduce the next hit. Charged moves show how much Signal you still need.";
  }
  [attackButton,surgeButton,elementalButton,breakerButton].forEach((button,i)=>{
    const key=moves[i],move=moveDefinition(player,key);
    const accuracy=moveAccuracy(key,player),crit=moveCrit(key,player);
    button.classList.add("core-move");
    const icon=move.pierce?"":battleTypeSymbols[moveElement(player,move.energy)]+" ";
    const multiplier=move.pierce?1:elementMultiplier(player,currentBattle.enemy,!!move.energy,currentBattle);
    const affinity=move.pierce?"Guard pierce":(multiplier>1?"Advantage":multiplier<1?"Resisted":"Neutral")+" ×"+Math.round(multiplier*100)/100;
    const missing=Math.max(0,(move.cost||0)-ready);
    button.textContent=icon+moveTitle(player,key).toUpperCase()+"\n"+moveSignal(move)+(missing?" · Need "+missing:"")+"\n"+accuracy+"% hit · "+crit+"% crit\n"+affinity;
    const condition=move.effect?moveConditions[player.familyId]:null;
    if(button.dataset)button.dataset.compactLabel=moveTitle(player,key).toUpperCase()+"\n"+(move.cost?"−"+move.cost:"+"+move.gain)+(missing?" · Need "+missing:" Sig")+"\n"+(move.pierce?"Pierce guard":"×"+Math.round(multiplier*100)/100);
    button.title=[move.energy?"Special attack":"Physical attack",affinity,move.priority===1?"High priority":move.priority===-1?"Low priority":"",
      condition?Math.round(conditionRules[condition][0]*100)+"% chance of "+condition:"",
      tacticalMoveDescription(move.tactical)].filter(Boolean).join(" · ");
    button.disabled=!active||ready<(move.cost||0);
  });
  defendButton.disabled = !active;
  specialButton.disabled = !active || currentBattle.specialUsed || player.level < 50 || combatCondition(player)?.kind==="signal jam";
  const statsInfo=document.getElementById("moveStatsInfo");
  if(statsInfo)statsInfo.textContent=moves.map(key=>moveTitle(player,key)+" · "+moveAccuracy(key,player)+"% hit · "+moveCrit(key,player)+"% crit").join("\n");
  const menu=document.getElementById("turnTactics");
  if(menu){
    menu.hidden=battleFinished;
    for(const button of menu.querySelectorAll("button")){
      const plan=plans[button.dataset.plan];
      button.disabled=!active||!!plan&&(ready<15||atStageLimit(plan));
    }
  }
  updateBattleHealth();
  if(active){
    const panel=document.getElementById("passiveInfo");
    if(panel){
      const describeTrait=m=>{
        const p=activePassive(m,currentBattle),nature=monsterPersonality(m);
        return m.name+" · "+(nature?nature.name+" · "+nature.description+" ":"")+
          (p?passiveLabel(m)+" — "+p.description:"Passive disrupted");
      };
      panel.textContent=describeTrait(player)+"\nHeld · "+gearText(expansion.equipped[player.barcode])+"\n"+describeTrait(currentBattle.enemy);
    }
    const a=battleSpeed(player),b=battleSpeed(currentBattle.enemy);
    moveHint.textContent="Speed "+a+" vs "+b+" · "+(a>=b?"You act first at equal priority":"Opponent acts first at equal priority")+
      ". "+moves.map(key=>{
        const m=moveDefinition(player,key);
        const extra=m.priority===1?"first":m.priority===-1?"last":m.pierce?"pierces guard":
          m.effect?Math.round(conditionRules[moveConditions[player.familyId]][0]*100)+"% "+moveConditions[player.familyId]:"";
        const hint=[extra,tacticalMoveDescription(m.tactical)].filter(Boolean).join(" · ");
        return hint?moveTitle(player,key)+" · "+hint:"";
      }).filter(Boolean).join(" · ");
  }
  storeActiveSquadState();
  saveActiveRivalState();
  renderSquadRoster();
  renderRivalRoster();
  renderEasyBattleControls(currentBattle);
  scheduleEasyBattle(currentBattle);
}

// Visual-only effects. HP, damage, XP, turns and enemy decisions remain synchronous.
const battleAnimations=new WeakMap();
function animateBattleNode(node,frames,options,key){
  // Artwork reset: no attack lunges or sprite movement.
  return;
}

function moveVisual(side,title,from=side){
  if(typeof currentBattle!=="undefined"&&currentBattle?.easySpeed>1)return false;
  if(!window.scanbornMoves)return false;
  const target=side==="player"?playerBattleMonster:enemyBattleMonster;
  const origin=from==="player"?playerBattleMonster:enemyBattleMonster;
  return window.scanbornMoves.play(target,origin,title,origin?.dataset.element);
}
function battleEffect(side, amount, kind = "hit", typed=false, move="", critical=false, strong=false, resisted=false) {
  if(typeof currentBattle!=="undefined"&&currentBattle?.easySpeed>1)return;
  const container=side==="player"?playerBattleMonster:enemyBattleMonster;
  // Retain audible combat feedback; combat math and text logs run elsewhere.
  const attacker=side==="player"?enemyBattleMonster:playerBattleMonster;
  const type=typed?attacker?.dataset.element:"neutral";
  playGameSound(kind==="hit"?(typed&&type?type:"hit"):kind);
  // Damage and GUARD/HEAL labels are gameplay feedback, not creature artwork.
  // Preserve these while retiring sprite animations.
  if(!container)return;
  const number=document.createElement("span");
  number.className="battle-floating-number "+(kind==="heal"?"heal":kind==="guard"?"guard":"damage");
  number.textContent=kind==="guard"?"GUARD":kind==="heal"?"+"+amount:"-"+amount;
  number.setAttribute("aria-hidden","true");
  const title=move||(kind==="guard"?"Guard":kind==="heal"?"Heal":"");
  const from=kind==="hit"?(side==="enemy"?"player":"enemy"):side;
  const animated=title&&moveVisual(side,title,from);
  if(animated&&number.style){
    number.style.animationDelay="340ms";
    number.style.animationFillMode="both";
    // Keep number inside the fighter card, above the artwork.
  }
  if(kind==="hit" && amount>0)globalThis.window?.scanbornReactions?.hit(container,
    side==="player"?playerHealthBar:enemyHealthBar,side,animated?340:0,critical,strong,number,resisted);
  if(kind==="hit"&&amount>0)globalThis.window?.ScanbornPolishFX?.impact(container,{type,move:title,critical,strong,delay:animated?340:0});
  (document.getElementById(side+"BattleFeedback")||container).append(number);
  setTimeout(()=>number.remove(),animated?1320:980);
}

function celebrationArt() {
  const glitter = document.createElement("div");
  glitter.className = "battle-victory-sparks";
  glitter.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 8; i++) {
    const spark = document.createElement("span");
    spark.textContent = i % 2 ? "✦" : "★";
    glitter.appendChild(spark);
  }
  return glitter;
}

function battleConditionDetail(monster){
  const c=combatCondition(monster);
  if(!c)return "";
  const descriptions={
    burn:"Physical damage reduced by 20%; takes nonlethal damage on actions.",
    poison:"Takes nonlethal damage on actions.",
    paralysis:"Speed halved.",
    rooted:"Cannot voluntarily switch.",
    blindness:"Core move hit chance reduced by 20 percentage points.",
    confusion:"May lose an action and take nonlethal self-damage.",
    sleep:"Misses an action.",
    freeze:"Misses an action.",
    bleeding:"Takes nonlethal damage when using a physical action.",
    "signal jam":"Level-50 special ability blocked.",
    "armour break":"Physical defence reduced by 20%.",
    disruption:"Energy damage reduced by 20%."
  };
  return c.kind+" · "+(c.remaining>0?c.remaining+" action"+(c.remaining===1?"":"s")+" remaining":"Ends after current action")+
    " · "+(descriptions[c.kind]||"Battle condition active.");
}
function renderBattleConditionGuide(battle){
  const panel=document.getElementById("battleConditionGuide"),player=document.getElementById("playerConditionDetail"),enemy=document.getElementById("enemyConditionDetail");
  if(!panel||!player||!enemy)return;
  const own=!battleFinished&&battle.playerHP>0?battleConditionDetail(battle.player):"";
  const other=!battleFinished&&battle.enemyHP>0?battleConditionDetail(battle.enemy):"";
  panel.hidden=!own&&!other;
  player.hidden=!own;enemy.hidden=!other;
  player.textContent=own?"You ("+(battle.player.nickname||battle.player.name)+"): "+own:"";
  enemy.textContent=other?"Opponent ("+battle.enemy.name+"): "+other:"";
}
function updateBattleHealth() {
  const playerHP = Math.max(0, currentBattle.playerHP);
  const enemyHP = Math.max(0, currentBattle.enemyHP);
  const playerMax = currentBattle.playerMaxHP;
  const enemyMax = currentBattle.enemyMaxHP;

  globalThis.window?.scanbornReactions?.health(playerHealthBar,currentBattle.player,playerHP/playerMax*100);
  globalThis.window?.scanbornReactions?.health(enemyHealthBar,currentBattle.enemy,enemyHP/enemyMax*100);
  playerHealthBar.style.width = Math.min(100, playerHP / playerMax * 100) + "%";
  enemyHealthBar.style.width = Math.min(100, enemyHP / enemyMax * 100) + "%";
  globalThis.window?.ScanbornInterfaceFX?.heal(playerHealthBar,currentBattle.player,currentBattle,playerHP,playerMax,playerBattleMonster);
  globalThis.window?.ScanbornInterfaceFX?.heal(enemyHealthBar,currentBattle.enemy,currentBattle,enemyHP,enemyMax,enemyBattleMonster);

  const stage=enemyBattleMonster.closest?.(".battle-stage-3d");
  if(stage)stage.dataset.polishFast=String((currentBattle.easySpeed||1)>1);
  globalThis.window?.ScanbornPolishFX?.hp(playerBattleMonster,currentBattle,currentBattle.player,playerHP,currentBattle.easySpeed>1);
  globalThis.window?.ScanbornPolishFX?.hp(enemyBattleMonster,currentBattle,currentBattle.enemy,enemyHP,currentBattle.easySpeed>1);
  globalThis.window?.ScanbornPolishFX?.section();
  renderBattleConditionGuide(currentBattle);
  if(!battleFinished) globalThis.window?.ScanbornBattleFX?.sync(currentBattle,["player","enemy"].map(side=>({identity:currentBattle[side],kind:combatCondition(currentBattle[side])?.kind,alive:currentBattle[side+"HP"]>0})));
  if(!battleFinished&&currentBattle.passiveEntryFX){
    for(const m of currentBattle.passiveEntryFX)passiveVisual(currentBattle,m,"chill");
    currentBattle.passiveEntryFX.clear();
  }
  if(!battleFinished) globalThis.window?.ScanbornBattleFX?.fieldSync?.(currentBattle,{hazards:currentBattle.hazards,amplify:currentBattle.overload?.amplify,firewall:currentBattle.overload?.firewall,disrupt:Object.fromEntries(["player","enemy"].map(side=>[side,currentBattle[side+"HP"]>0&&currentBattle.overload?.target===currentBattle[side]&&currentBattle.overload?.until>currentBattle.turn]))});
  const conditionLabel=effectLabel;
  playerHealthText.textContent = playerHP + " / " + playerMax + " HP"+conditionLabel(currentBattle.player)+(playerIsDefending?" · Guarding":"")+(shieldCapsuleActive?" · Shield":"");
  enemyHealthText.textContent = enemyHP + " / " + enemyMax + " HP"+conditionLabel(currentBattle.enemy)+(currentBattle.enemyGuard?" · Guarding":"");

  playerHealthBar.style.background =
    playerHP <= playerMax * 0.25 ? "#ef4444" : playerHP <= playerMax * 0.5 ? "#fbbf24" : "#22c55e";
  enemyHealthBar.style.background =
    enemyHP <= enemyMax * 0.25 ? "#ef4444" : enemyHP <= enemyMax * 0.5 ? "#fbbf24" : "#22c55e";
}

function bossVisual(title,phase=false){
  if(phase) globalThis.window?.ScanbornBattleFX?.event("enemy","boss");
  playGameSound("boss");
  const arena=enemyBattleMonster;
  if(!arena)return;
  const message=phase?"⚡ "+title+" • AWAKENED":"👑 "+title;
  const line=document.getElementById("battleAnnouncement");if(line)line.textContent=message;
  globalThis.window?.ScanbornWorldFX?.boss(arena,arena.dataset.element);
}
// V100: optional frame-strip animations; static art remains visible until decoded.
const creatureAnimationAssets=Object.freeze({});
const creaturePlayers=new WeakMap();
// iPhone keeps native images. Animate their wrapper without touching the
// child's mirror/perspective transform or allocating a canvas backing store.
const nativeCreatureStates=new WeakMap();
const activeNativeCreatures=new Set();
const nativeMotionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");
function resetNativeCreatureState(art){
  if(!art)return;
  const record=nativeCreatureStates.get(art);
  nativeCreatureStates.delete(art);activeNativeCreatures.delete(art);
  if(record?.animation){record.animation.onfinish=null;record.animation.oncancel=null;record.animation.cancel();}
  art.classList.remove("motion-native-active","motion-native-defeated");
  delete art.dataset.nativeMotionState;
}
function settleNativeCreatureState(art,record){
  if(nativeCreatureStates.get(art)!==record)return;
  if(!art.isConnected){resetNativeCreatureState(art);return;}
  activeNativeCreatures.delete(art);
  art.classList.remove("motion-native-active");
  if(record.state==="defeat")art.classList.add("motion-native-defeated");
  if(record.animation){record.animation.onfinish=null;record.animation.oncancel=null;record.animation.cancel();record.animation=null;}
  if(!record.terminal){nativeCreatureStates.delete(art);delete art.dataset.nativeMotionState;}
}
function playNativeCreatureState(art,state,delay=0){
  if(!art?.classList?.contains?.("motion-native-idle"))return false;
  if(state==="idle"){resetNativeCreatureState(art);return true;}
  if(nativeCreatureStates.get(art)?.terminal)return true;
  const emberfang=art.dataset.motionCreature==="Emberfang";
  if(!["guard","heal","victory","defeat"].includes(state)&&!(emberfang&&["attack","special","hit"].includes(state))){
    // A new strike can replace an obsolete brace/lift, but never a result pose.
    resetNativeCreatureState(art);return false;
  }
  resetNativeCreatureState(art);
  const record={state,terminal:state==="victory"||state==="defeat",animation:null};
  nativeCreatureStates.set(art,record);art.dataset.nativeMotionState=state;
  if(reducedMotionRequested()||typeof art.animate!=="function"){
    settleNativeCreatureState(art,record);return true;
  }
  const direction=art.dataset.battleSide==="enemy"?-1:1;
  const neutral={transform:"translateY(0) scale(1) rotate(0deg)",opacity:1};
  const clips={
    ...(emberfang ? {
      attack:{duration:440,frames:[neutral,{transform:"translateX("+(-direction*5)+"px) translateY(3px) scale(.96,1.04)",opacity:1,offset:.24},{transform:"translateX("+(direction*16)+"px) translateY(-7px) scale(1.08,.96)",opacity:1,offset:.62},neutral]},
      special:{duration:620,frames:[neutral,{transform:"translateX("+(-direction*6)+"px) scale(.95,1.05)",opacity:1,offset:.22},{transform:"translateX("+(direction*20)+"px) translateY(-10px) scale(1.1,.95)",opacity:1,offset:.69},neutral]},
      hit:{duration:340,frames:[neutral,{transform:"translateX("+(-direction*12)+"px) translateY(5px) scale(.94,.92)",opacity:.83,offset:.35},{transform:"translateX("+(direction*3)+"px) scale(1.02,1.02)",opacity:1,offset:.68},neutral]}
    } : {}),
    guard:{duration:460,frames:[neutral,{transform:"translateY(6px) scale(1.07,.86)",opacity:1,offset:.28},{transform:"translateY(6px) scale(1.07,.86)",opacity:1,offset:.72},neutral]},
    heal:{duration:520,frames:[neutral,{transform:"translateY(-8px) scale(1.04,1.06)",opacity:1,offset:.5},neutral]},
    victory:{duration:680,frames:[neutral,{transform:"translateY(-13px) scale(1.03) rotate("+(-direction*4)+"deg)",opacity:1,offset:.3},{...neutral,offset:.52},{transform:"translateY(-7px) scale(1.02) rotate("+(direction*3)+"deg)",opacity:1,offset:.75},neutral]},
    defeat:{duration:520,frames:[neutral,{transform:"translateY(7px) scale(1.04,.75) rotate("+(-direction*7)+"deg)",opacity:.62}]}
  };
  const clip=clips[state];
  art.classList.add("motion-native-active");
  try{
    // Forward fill holds the final frame until its static pose is applied,
    // while leaving a queued final strike untouched during the start delay.
    record.animation=art.animate(clip.frames,{duration:clip.duration,delay:Math.max(0,delay),easing:"ease-in-out",fill:"forwards"});
    record.animation.onfinish=()=>settleNativeCreatureState(art,record);
    record.animation.oncancel=()=>{if(nativeCreatureStates.get(art)===record)resetNativeCreatureState(art);};
    activeNativeCreatures.add(art);
    pauseCreatureAnimations();
  }catch{settleNativeCreatureState(art,record);}
  return true;
}
function finishNativeBattleMotion(winnerArt,loserArt){
  if(![winnerArt,loserArt].every(art=>art?.classList?.contains?.("motion-native-idle")))return false;
  let delay=0;
  if(!reducedMotionRequested()){
    // Both result poses follow the same final lunge/impact, including a lethal
    // counterattack. Infinite breathing must never postpone the result.
    for(const art of [winnerArt,loserArt])for(const animation of art.getAnimations?.({subtree:true})||[]){
      if(animation.playState==="finished"||animation.playState==="idle")continue;
      const end=animation.effect?.getComputedTiming?.().endTime;
      if(Number.isFinite(end))delay=Math.max(delay,end-Number(animation.currentTime||0));
    }
  }
  delay=Math.max(0,Math.min(950,Math.ceil(delay)));
  playNativeCreatureState(winnerArt,"victory",delay);
  playNativeCreatureState(loserArt,"defeat",delay);
  return true;
}
function updateNativeMotionPreference(){
  if(!reducedMotionRequested())return;
  for(const art of [...activeNativeCreatures]){
    const record=nativeCreatureStates.get(art);
    if(record)settleNativeCreatureState(art,record);
  }
  // Stop an in-flight native lunge/recoil too when the preference changes.
  for(const container of [playerBattleMonster,enemyBattleMonster]){
    const art=container.querySelector(".creature-artwork");
    if(!art?.classList?.contains?.("motion-native-idle"))continue;
    for(const node of [art,art.firstElementChild]){
      const animations=battleAnimations.get(node);
      if(animations){for(const animation of animations.values())animation.cancel();animations.clear();}
    }
  }
}
if(typeof nativeMotionPreference.addEventListener==="function")nativeMotionPreference.addEventListener("change",updateNativeMotionPreference);
else nativeMotionPreference.addListener?.(updateNativeMotionPreference);
function spriteFrames(count,columns=count,rows=1){
  const frames=Array.from({length:count},(_,i)=>({backgroundPosition:(columns===1?0:(i%columns)*100/(columns-1))+"% "+(rows===1?0:Math.floor(i/columns)*100/(rows-1))+"%",offset:i/count}));
  return frames.concat([{...frames[count-1],offset:1}]);
}
function mountCreatureAnimation(container,monster,art){
  const old=creaturePlayers.get(container);if(old){old.animation?.cancel();creaturePlayers.delete(container);}
  const asset=creatureAnimationAssets[monster.name];
  if(!asset||typeof Image!=="function"||reducedMotionRequested())return;
  const sprite=document.createElement("div");sprite.className="creature-frame-strip";sprite.setAttribute("aria-hidden","true");
  creaturePlayers.set(container,{sprite,art,asset,animation:null,token:0});
  playCreatureState(container,"idle");
}
function playCreatureState(container,state){
  // Artwork reset: creature poses are intentionally static until the new art
  // direction and animation rig are approved.
  return;
}

function pauseCreatureAnimations(){
  const hidden=document.hidden||document.getElementById("battleSection").style.display==="none"||battleArena.style.display==="none";
  for(const container of [playerBattleMonster,enemyBattleMonster]){
    const p=creaturePlayers.get(container);if(!p)continue;
    if(hidden)p.animation?.pause();else p.animation?.play();
  }
  for(const art of [...activeNativeCreatures]){
    if(!art.isConnected){resetNativeCreatureState(art);continue;}
    const animation=nativeCreatureStates.get(art)?.animation;
    if(hidden)animation?.pause();else animation?.play();
  }
}
document.addEventListener("visibilitychange",pauseCreatureAnimations);

function renderArenaMonster(container, monster) {
  resetNativeCreatureState(container.querySelector(".creature-artwork"));
  container.dataset.element=getBattleType(monster);
  const info = document.createElement("p");
  info.textContent = container===enemyBattleMonster&&currentBattle?.arenaEncounter?.legendaryTrial
    ? "Legendary "+monster.name+" · Lv "+monster.level
    : (monster.radiant===true?"Radiant ":"")+monster.name + " • Level " + monster.level;
  const art = createBattleArtwork(monster, container === playerBattleMonster ? "player" : "enemy");
  container.replaceChildren(art, info, createTypeIdentity(monster));
  if(container===playerBattleMonster)mountFieldSeeker(container);
  else if(currentBattle?.online||currentBattle?.rivalSquad)mountFieldSeeker(container,true,currentBattle.opponentLook);
  globalThis.window?.ScanbornPolishFX?.creature(art,monster,battleElements(monster));
  if(container===enemyBattleMonster)globalThis.window?.ScanbornPolishFX?.arena(container.closest?.(".battle-stage-3d"),getBattleType(monster));
  void window.ScanbornArtwork?.loadMotion(monster.name,monster.radiant===true);
  mountCreatureAnimation(container,monster,art);
  container.classList.remove("arena-boss","arena-boss-awakened");
  if(container===enemyBattleMonster&&currentBattle){
    const member=currentBattle.rivalSquad?.[currentBattle.activeRivalIndex];
    if(member?.boss||currentBattle.secretCode){
      container.classList.add("arena-boss");
      if(member?.hasAwakened)container.classList.add("arena-boss-awakened");
      bossVisual(member?.bossTitle||"HIDDEN BOSS");
    }
  }
}

function battleExperience(enemy, player, battle, boss=false) {
  const rarity=({Common:1,Uncommon:1.15,Rare:1.35,Epic:1.6,Legendary:1.9,Mythical:2.2})[enemy.rarity]||1;
  const level=Math.max(1,enemy.level), relative=Math.max(.05,Math.min(2.5,Math.pow((2*level+10)/(level+player.level+10),2.5)));
  const stats=monsterStats(enemy,0);const species=Math.max(.85,Math.min(1.25,(stats.attack+stats.defence+stats.specialAttack+stats.specialDefence+stats.speed+stats.hp)/(65+level*9)));
  const mode=battle.towerFloor?1.45:battle.championship?1.5:battle.regionIndex!==null?1.35:battle.rivalSquad?1.2:battle.secretCode?1.5:1;
  return Math.max(1,Math.round((22+level*5)*rarity*relative*species*mode*(boss?1.5:1)));
}
// Phase 10F.2: all selected squad members train from a successful battle.
// The knockout recipient earns full EXP; teammates usually earn half of
// their own level-adjusted award, even if unused or knocked out.
// Phase 10F.7: high-level completed Standard replays train reserves faster.
// Only the victory path commits this ledger; mastery remains separate.
function squadBattleShareRate(battle){
  const advancedStandardReplay=[200,300,400].includes(battle.replayStage)&&
    !battle.standardNumber&&!battle.rivalNumber&&!battle.rivalLadder&&!battle.rivalSquad&&
    !battle.tutorial&&!battle.developerPractice&&!battle.wildEncounter&&!battle.secretCode&&
    !battle.championship&&!battle.towerFloor&&battle.regionIndex==null;
  return advancedStandardReplay?.75:.5;
}
function recordSquadBattleXP(battle,recipient,boss=false){
  if(battle.developerPractice)return;
  const members=new Set([recipient,...(battle.squad||[]).map(member=>member.monster)]);
  for(const monster of members){
    if(!monster||monster.level>=100)continue;
    const rate=monster===recipient?1:squadBattleShareRate(battle);
    const amount=Math.max(1,Math.round(battleExperience(battle.enemy,monster,battle,boss)*rate));
    battle.xpLedger.set(monster,(battle.xpLedger.get(monster)||0)+amount);
  }
}
function battleEXPReason(battle){
  if(battle.arenaEncounter?.boss)return "Story guardian bonus";
  if(battle.towerFloor)return "Tower challenge bonus";
  if(battle.championship)return "Championship bonus";
  if(battle.regionIndex!=null)return "Regional challenge bonus";
  if(battle.rivalSquad)return "Rival trainer team bonus";
  if(battle.secretCode)return "Secret encounter bonus";
  return "Standard battle EXP";
}
function battleCoinReward(battle){
  if(battle.towerFloor)return 50+Math.min(battle.towerFloor,100)*5;
  if(battle.championship)return 150;
  if(battle.regionIndex!=null)return 80;
  // Scale repeat-only currency by the selected opponent level. The previous
  // level-100 repeat award and every first-clear award remain unchanged.
  if(battle.replayStage){
    const level=Math.ceil(battle.replayStage/4);
    return Math.max(1,Math.ceil((battle.rivalSquad?rivalVictoryCoins(battle.replayStage):20)*level/100));
  }
  if(battle.rivalSquad)return rivalVictoryCoins(battle.rivalNumber||(battle.rivalLadder?400:1));
  return 20;
}
function battleSeekerXP(battle){
  if(battle.developerPractice)return 0;
  if(battle.towerFloor)return 35;
  if(battle.championship)return 75;
  if(battle.regionIndex!=null)return 50;
  if(battle.replayStage)return Math.max(1,Math.ceil((battle.rivalSquad?25:10)*Math.ceil(battle.replayStage/4)/100));
  if(battle.rivalSquad)return 25;
  return battle.wildEncounter||battle.secretCode?15:10;
}
function battleResultContext(battle){
  if(battle.arenaEncounter?.legendaryTrial)return battle.arenaEncounter.title;
  if(battle.arenaEncounter?.drill)return "Arena practice · "+battle.arenaEncounter.title;
  if(battle.arenaEncounter)return (battle.arenaEncounter.preview?"Preview · ":"Story · ")+battle.arenaEncounter.title;
  if(battle.developerPractice)return "Developer practice";
  if(battle.tutorial)return "First hunt";
  if(battle.storyTrial!=null)return "Story trial "+(battle.storyTrial+1);
  if(battle.secretCode)return "Hidden boss";
  if(battle.towerFloor)return "Battle Tower · Floor "+battle.towerFloor;
  if(battle.championship)return "Grand Championship";
  if(battle.regionIndex!=null)return (regions[battle.regionIndex]?.name||"Elemental region");
  if(battle.wildEncounter)return "Wild encounter";
  if(battle.rivalNumber)return "Rival Trainer · Battle "+battle.rivalNumber+"/"+campaignLadderLimit;
  if(battle.standardNumber)return "Standard Arena · Battle "+battle.standardNumber+"/"+campaignLadderLimit;
  if(battle.replayStage)return (battle.rivalLadder?"Rival Trainer":"Standard Arena")+" · Replay "+battle.replayStage+"/"+campaignLadderLimit;
  return battle.rivalSquad?"Rival battle":"Signal battle";
}
function renderBattleResultOverview(battle,won,coins,paid,seekerEarned){
  const context=document.getElementById("battleResultContext");
  if(context)context.textContent=battleResultContext(battle);
  const root=document.getElementById("battleResultOverview");
  if(!root)return;
  root.replaceChildren();
  if(battle.arenaEncounter?.legendaryTrial){
    const line=document.createElement("p");
    line.textContent="Solo duel · "+battle.turn+" turns · "+battle.playerHP+" / "+battle.playerMaxHP+" HP";
    root.append(line);
    return;
  }
  if(battle.developerPractice||!won){
    if(battle.arenaEncounter?.preview)renderBattleMetrics(root,"+0","+0 HC","+0","0");
    const line=document.createElement("p");
    line.textContent=battle.developerPractice?"Practice only · No rewards or ladder progress":"No victory rewards awarded";
    root.append(line);return;
  }
  const xp=battle.rewardXP;
  const entries=xp?.saved===true?xp.entries||[]:[];
  const total=entries.reduce((sum,entry)=>sum+entry.amount,0);
  const levels=entries.reduce((sum,entry)=>sum+Math.max(0,entry.levelAfter-entry.levelBefore),0);
  renderBattleMetrics(root,
    xp?.saved===true?"+"+total:xp?.saved===false?"Not saved":"Unavailable",
    paid?"+"+coins+" HC":"Not saved",
    seekerEarned===null?"Not saved":"+"+seekerEarned,
    xp?.saved===true?String(levels):"—");
}
function renderBattleMetrics(root,squad,coins,seeker,levels){
  root.replaceChildren();
  for(const [label,value] of [
    ["Squad EXP",squad],["Honour Coins",coins],["Seeker EXP",seeker],["Levels gained",levels]
  ]){
    const item=document.createElement("div");item.className="battle-result-metric";
    const heading=document.createElement("small");heading.textContent=label;
    const detail=document.createElement("strong");detail.textContent=value;
    item.append(heading,detail);root.append(item);
  }
}
// Session-only assistance: repeated early Standard defeats never change combat
// stats, give rewards, affect advanced modes, or write to player progress.
let beginnerLossStage=0,beginnerLossCount=0;
function beginnerHelpState(stage,count,battle,won){
  const n=battle?.standardNumber;
  if(!Number.isInteger(n)||n<1||n>4||battle.tutorial||battle.replayStage||battle.developerPractice||battle.wildEncounter||battle.mandatoryWildBarcode||battle.rivalSquad||battle.rivalLadder||battle.rivalNumber||battle.storyTrial!=null||battle.regionIndex!=null||battle.towerFloor||battle.championship||battle.secretCode)return {stage,count,show:false};
  if(won)return {stage:0,count:0,show:false};
  const next=stage===n?Math.min(2,count+1):1;
  return {stage:n,count:next,show:next>=2};
}
function renderBattleNextSteps(won){
  const panel=document.getElementById("battleNextSteps");
  const actions=document.getElementById("battleNextStepsActions");
  const hint=document.getElementById("battleNextStepsHint");
  if(!panel||!actions||!hint||!currentBattle)return;
  panel.hidden=false;
  actions.replaceChildren();
  const battle=currentBattle;
  const storyVictory=document.getElementById("storyBattleVictory");
  if(storyVictory)renderStoryBattlePortrait(storyVictory,won?battle.regionIndex:null,!!(won&&battle.championship),true);
  const isRival=Boolean(battle.rivalLadder);
  const isStandard=Boolean(battle.standardNumber||(!isRival&&battle.replayStage));
  const isLadder=isRival||isStandard;
  const mode=isRival?"rival":"arena";
  hint.textContent=won?"Review your reward breakdown and choose what to do next.":
    "You can retry with a different squad or improve your Scanborn before returning.";
  const addAction=(label,handler)=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=label;
    button.onclick=()=>{if(currentBattle!==battle)return;handler();};
    actions.append(button);
  };
  const trial=battle.arenaEncounter?.legendaryTrial;
  if(trial){
    hint.textContent=won?"Return to your monster to complete Ascension.":"Try again at full HP or return to your monster.";
    if(!won)addAction("Retry for free",()=>{
      if(!startLegendaryTrial(battle.player,trial.finished))hint.textContent="Return to Ascension to start another trial.";
    });
    addAction(won?"Ascend to Legendary":"Return to Ascension",()=>{
      const proof=won?legendaryTrialResult(battle):null;
      window.showSection("collectionSection");
      if(currentSection==="collectionSection")trial.finished(won,proof);
    });
    return;
  }
  if(battle.arenaEncounter?.drill){
    const drill=battle.arenaEncounter.drill;
    const winner=drill.run?drill.wins===3:drill.wins>drill.losses;
    hint.textContent=drill.wins+" wins · "+drill.losses+" losses"+
      (drill.done?(winner?" · Challenge won!":" · Challenge over."):drill.run?" · Recover 35% of maximum HP.":" · HP resets next round.");
    if(!drill.done)addAction("Next round",drill.next);
    addAction("Choose practice",()=>{window.showSection("battleSection");document.getElementById("openDrills").click();});
    addAction("Return to Battle Centre",()=>window.showSection("battleSection"));
    return;
  }
  if(battle.arenaEncounter){
    hint.textContent=won?"Return to the adventure to continue.":"Return to your encounter to try again.";
    addAction(won?"Continue story":"Return to story",()=>lostChart.start());
    return;
  }
  if(battle.developerPractice){
    hint.textContent="Practice complete. No rewards or ladder progress recorded.";
    addAction("Test again",()=>{battleAgainButton.click();selectBattleMode("developer-practice");});
    addAction("Choose another battle",()=>battleAgainButton.click());
    return;
  }
  if(battle.storyTrial!=null||won&&(battle.tutorial||battle.regionIndex!=null||battle.championship))addAction("Continue story",openStory);
  if(isLadder){
    addAction(battle.replayStage||(won&&PUBLIC_BETA_CONTENT_LIMITS&&(isRival?rivalCleared():standardCleared())>=campaignLadderLimit)?"Replay with same squad":won?"Prepare next with same squad":"Retry with same squad",()=>{
      const codes=(battle.squad||[]).map(member=>member.monster.barcode);
      battleAgainButton.click();
      if(secureWildPending()||pendingWildEncounter)return;
      selectedSquad=eligiblePresetTeam(codes);
      const replay=document.getElementById("ladderReplayStage");
      if(replay&&battle.replayStage)replay.value=String(battle.replayStage);
      selectBattleMode(mode);
      const status=document.getElementById("squadPresetStatus");
      if(status)status.textContent=selectedSquad.length===codes.length?"Previous squad restored in battle order. Review the briefing before starting.":"Unavailable members were skipped. Review your remaining squad.";
    });
  }
  if(won&&isLadder){
    const cleared=isRival?rivalCleared():standardCleared();
    if(cleared>=campaignLadderLimit)addAction("Train again",()=>{
      battleAgainButton.click();
      selectBattleMode(mode);
    });
    if(cleared<campaignLadderLimit)addAction("Continue "+(isRival?"Rival Trainer":"Standard Arena"),()=>{
      battleAgainButton.click();
      selectBattleMode(mode);
    });
    const ready=isRival?
      rivalMilestones.some(({number})=>number<=rivalCleared()&&!rivalMilestoneClaimed(number)):
      arenaMilestones.some(([number])=>number<=standardCleared()&&!arenaMilestoneClaimed(number));
    if(ready)addAction("Claim available "+(isRival?"Rival":"Standard")+" rewards",()=>{
      battleAgainButton.click();
      openHomeRewardMilestones(isRival?"rival":"standard");
    });
  }
  if(!won&&battle.beginnerHelp){
    hint.textContent="Need a little help? Use a charged move when Signal is ready, Guard before strong attacks, and try an elemental advantage. Your starter can gain EXP from discoveries and training items.";
    addAction("Find another Scanborn",()=>window.showSection("scannerSection"));
    addAction("Open elemental guide",()=>{battleAgainButton.click();const legend=document.getElementById("battleTypeLegend");const details=legend?.closest("details");if(details)details.open=true;legend?.scrollIntoView({block:"nearest"});});
  }
  if(won)addAction("View mission rewards",()=>openClaimableMissions());
  if(battle.regionIndex!=null||battle.championship||battle.towerFloor)addAction("Return to regions",()=>{
    window.showSection("adventureSection");
    if(currentSection==="adventureSection")renderAdventure("regions",true);
  });
  addAction(won?"Review your Scanborn":"Train your Scanborn",()=>{
    window.showSection(won?"collectionSection":"trainingSection");
  });
  addAction("Edit team / choose battle",()=>battleAgainButton.click());
}

function resetBattleEndPresentation(){
  delete battleArena.dataset.legendaryTrial;
  delete battleArena.dataset.finalPresentation;
  if(battleArena.dataset.moonPhase)clearMoonArena();
  if(battleArena.dataset.craterPhase)clearCraterArena();
  if(battleArena.dataset.rootPhase)clearRootheartArena();
  if(battleArena.dataset.spirePhase)clearSpireArena();
  if(battleArena.dataset.frostPhase)clearFrostArena();
  if(battleArena.dataset.tempestPhase)clearTempestArena();
  if(battleArena.dataset.archonPhase)clearArchonArena();
  if(battleArena.dataset.fenPhase)clearFenArena();
  if(battleArena.dataset.prismState)clearPrismArena();
  if(battleArena.dataset.quietState)clearQuietArena();
  if(battleArena.dataset.bellState)clearBellArena();
  if(battleArena.dataset.portPhase)clearPortArena();
  document.getElementById("battleUtility").inert=false;
  document.getElementById("easyBattleControls").inert=false;
  battleControls.inert=false;
}
function finishBattle(won, message) {
  if (battleFinished) return;
  if(!won&&currentBattle?.mandatoryWildBarcode&&!settleWildEncounter(currentBattle))message+=" Encounter resolution could not be saved; retry after checking storage.";
  const chainSpeed=won&&currentBattle?.autoEnabled&&currentBattle.standardNumber>0&&!currentBattle.replayStage?(currentBattle.easySpeed||1):0;
  const completedBattle=currentBattle, completedSpeed=currentBattle.easySpeed||1;
  battleFinished = true;
  if(completedBattle.moon){
    battleArena.dataset.moonWave="calm";
    const strip=document.getElementById("moonBattleTide");
    if(strip)strip.textContent=won?"Anchor Shrine  ·  The sea falls still":"Anchor Shrine  ·  The tide returns";
  }
  if(completedBattle.crater){
    battleArena.dataset.craterState="settled";
    const strip=document.getElementById("craterBattleHeat");
    if(strip)strip.textContent=won?"Crater Heart · The lava cools":"Crater Heart · The fires rise";
  }
  if(completedBattle.roots){
    battleArena.dataset.rootState="settled";
    const strip=document.getElementById("hollowBattlePulse");
    if(strip)strip.textContent=won?"Rootheart · The roots release":"Rootheart · The forest falls quiet";
  }
  if(completedBattle.spire){
    battleArena.dataset.spireState="settled";
    const strip=document.getElementById("spireBattlePulse");
    if(strip)strip.textContent=won?"High Array · The storm breaks":"High Array · Thunder rolls";
  }
  if(completedBattle.frost){
    battleArena.dataset.frostState="settled";
    const strip=document.getElementById("frostBattlePulse");
    if(strip)strip.textContent=won?"Aurora Vault · The ice sings":"Aurora Vault · Snow falls again";
  }
  if(completedBattle.tempest){
    battleArena.dataset.tempestState="settled";
    const strip=document.getElementById("tempestBattlePulse");
    if(strip)strip.textContent=won?"Tempestalon lands · The sky clears":"The storm closes in";
  }
  if(completedBattle.fen){
    battleArena.dataset.fenState="settled";
    const strip=document.getElementById("fenBattlePulse");
    if(strip)strip.textContent=won?"Scorpionyx opens its claws":"The glass closes · Try again";
  }
  if(completedBattle.prism){
    battleArena.dataset.prismState="settled";
    const strip=document.getElementById("prismBattlePulse");
    if(strip)strip.textContent="The three dials fall still";
  }
  if(completedBattle.vault){
    battleArena.dataset.vaultState="settled";
    const strip=document.getElementById("vaultBattlePulse");
    if(strip)strip.textContent="The tide falls silent";
  }
  if(completedBattle.solar){
    battleArena.dataset.solarState="settled";
    delete battleArena.dataset.solarPhase;
    const strip=document.getElementById("solarBattlePulse");
    if(strip)strip.textContent="The water falls still";
  }
  if(completedBattle.caldera){
    battleArena.dataset.bellState="settled";
    delete battleArena.dataset.bellBeat;
    delete battleArena.dataset.bellRain;
    const strip=document.getElementById("bellBattlePulse");
    if(strip)strip.textContent="The bell falls silent";
  }
  if(completedBattle.quiet){
    battleArena.dataset.quietState="settled";
    delete battleArena.dataset.quietCount;
    const strip=document.getElementById("quietBattlePulse");
    if(strip)strip.textContent="The archive falls silent";
  }
  if(completedBattle.port){
    battleArena.dataset.portState="settled";
    const strip=document.getElementById("portBattlePulse");
    if(strip)strip.textContent=won?"Riptalon releases the lens":"The tide turns · Try again";
  }
  if(completedBattle.archon){
    battleArena.dataset.archonState="settled";
    const strip=document.getElementById("archonBattlePulse");
    if(strip)strip.textContent=won?"Steelarchon lowers the carriage":"Steelarchon holds on · Try again";
  }
  if(completedBattle.arenaEncounter)settleArenaEncounter(completedBattle,won);
  // The combat outcome is committed now, but the live stage must not reflow
  // while the final move, impact and both terminal creature poses are playing.
  const utility=document.getElementById("battleUtility");
  utility.inert=true;
  for(const details of utility.querySelectorAll("details"))details.open=false;
  battleArena.dataset.finalPresentation="true";
  document.getElementById("easyBattleControls").inert=true;
  const help=beginnerHelpState(beginnerLossStage,beginnerLossCount,currentBattle,won);
  beginnerLossStage=help.stage;beginnerLossCount=help.count;
  currentBattle.beginnerHelp=help.show;
  stopEasyBattle(currentBattle,"");
  const presentMotion=()=>{
  if(typeof finishFieldSeekers==="function")finishFieldSeekers(won);
  globalThis.window?.ScanbornWeather?.sync(null);
  globalThis.window?.ScanbornBattleFX?.finish();
  const winnerArt = (won?playerBattleMonster:enemyBattleMonster).querySelector(".creature-artwork");
  const loserArt = (won?enemyBattleMonster:playerBattleMonster).querySelector(".creature-artwork");
  let finishedMotion = false;
  try {
    // The cutout rig is not registered in ScanbornMotion, so finish both
    // participants through their individual engines for mixed battles.
    if (!window.EmberfangRig?.active(winnerArt) && !window.EmberfangRig?.active(loserArt))
      finishedMotion = window.ScanbornMotion?.finish(winnerArt,loserArt) === true;
  }
  catch { /* The battle result is independent of presentation. */ }
  if(!finishedMotion){
    try{finishedMotion=finishNativeBattleMotion(winnerArt,loserArt);}catch{ /* Static result artwork remains available. */ }
  }
  if (!finishedMotion) {
    playCreatureState(won?playerBattleMonster:enemyBattleMonster,"victory");
    playCreatureState(won?enemyBattleMonster:playerBattleMonster,"defeat");
  }
  if(!finishedMotion)globalThis.window?.scanbornReactions?.finish(winnerArt,loserArt);
  playGameSound(won?"victory":"defeat");
  if(typeof currentSection!=="undefined"&&currentSection==="battleSection")globalThis.window?.ScanbornMusic?.cue(won?"victory":"defeat",null,"home");
  if(won)gameVibrate([30,60,30]);
  };
  surgeButton.disabled = true;
  attackButton.disabled = true;
  defendButton.disabled = true;
  elementalButton.disabled = true;
  breakerButton.disabled = true;
  specialButton.disabled = true;
  if(document.getElementById("roleMoveButton"))document.getElementById("roleMoveButton").disabled=true;
  battleItemsButton.disabled = true;
  battleItemsPanel.hidden = true;
  squadSwitchPanel.hidden = true;
  squadSwitchButton.disabled = true;
  // Leave the upper utility panels and the move grid in their existing positions.
  battleControls.inert=true;

  battleResult.className = won ? "battle-result victory" : "battle-result defeat";
  battleResultTitle.textContent = won ? "🏆 VICTORY!" : "BATTLE LOST";
  const coins = battleCoinReward(currentBattle);
  if(won&&currentBattle.storyTrial!=null){const i=currentBattle.storyTrial,trial=storyTrials[i],code=storyTrialCode(i);if(storyTrialUnlocked(i)&&!barcodeClaimed(code)&&saveExpansion({...expansion,claims:{...expansion.claims,[code]:{kind:"equipment",gear:trial.gear,tier:trial.tier}}}))message+=" Story trial complete! Exclusive equipment unlocked.";else message+=" Story reward not saved; return to the story journal to check.";selectedStoryTrial=null;}
  if(won&&currentBattle.secretCode&&!currentBattle.developerPractice){
    const code=currentBattle.secretCode,r=expansion.claims[code];
    if(r?.kind==="secret"){
      const family=guardianBossFamily(code);
      const essence=addGuardianEssence(expansion.claims,family,"BOSS-"+code,10);
      const claims=r.defeated?essence.claims:{...essence.claims,[code]:{...r,defeated:true},["BOSS-"+code]:{kind:"equipment",gear:Object.keys(gearNames)[rewardHash(code)%8],tier:3}};
      if(claims!==expansion.claims){
        if(saveExpansion({...expansion,claims})){
          if(!r.defeated)message+=" First hidden boss victory: Epic equipment unlocked!";
          if(essence.added)message+=" +"+essence.added+" "+guardianName(family)+" guardian essence!";
        }else message+=" Boss reward could not be saved; retry after checking Save & Recovery.";
      }
    }
  }
  if(won&&currentBattle.towerFloor){const floor=currentBattle.towerFloor;if(floor===towerBest()+1&&saveExpansion({...expansion,towerBest:floor}))message+=" Tower floor "+floor+" cleared!";else message+=" Tower record could not be saved.";}
  if(won&&currentBattle.rivalNumber){const n=currentBattle.rivalNumber;if(n<=campaignLadderLimit&&n===rivalCleared()+1&&saveExpansion({...expansion,rivalCleared:n}))message+=" Rival trainer "+n+"/"+campaignLadderLimit+" defeated!"+(rivalMilestones.some(m=>m.number===n)?" Milestone reward unlocked — claim in Rival Trainer rewards.":"")+(n===campaignLadderLimit?(PUBLIC_BETA_CONTENT_LIMITS?" Beta Rival campaign complete!":" Rival ladder complete! Rival Champion title unlocked!"):"");else message+=" Rival progress could not be saved.";}
  if(won&&currentBattle.standardNumber){const n=currentBattle.standardNumber;if(n<=campaignLadderLimit&&n===standardCleared()+1&&saveExpansion({...expansion,standardCleared:n}))message+=" Standard battle "+n+"/"+campaignLadderLimit+" cleared!"+(arenaMilestones.some(m=>m[0]===n)?" Milestone reward unlocked — claim in Standard Arena.":"")+(n===campaignLadderLimit?(PUBLIC_BETA_CONTENT_LIMITS?" Beta Standard campaign complete!":" Ladder complete!"):"");else message+=" Standard progress could not be saved.";}
  let seekerEarned=null;
  if (won && !currentBattle.developerPractice) {
    const seekerAward=battleSeekerXP(currentBattle);
    const beforeSeeker=hunterPoints();
    if(missionEvent("wins",seekerAward)){
      seekerEarned=Math.max(0,hunterPoints()-beforeSeeker);
      message+=" +"+seekerEarned+" Seeker EXP.";
    }else message+=" Seeker EXP could not be saved.";
    message+=awardMastery();
  }
  renderHunterIdentity(battleResult,"resultHunterIdentity",won?"victory":"defeat");
  const paid = won && !currentBattle.developerPractice && earnCoins(coins);
  renderBattleResultOverview(currentBattle,won,coins,paid,seekerEarned);
  const summary=document.getElementById("battleRewardSummary");
  const xpSummary=document.getElementById("battleRewardXP");
  const coinSummary=document.getElementById("battleRewardCoins");
  const milestoneSummary=document.getElementById("battleRewardMilestone");
  if(summary&&xpSummary&&coinSummary&&milestoneSummary){
    summary.hidden=!won||currentBattle.developerPractice;
    summary.open=false;
    xpSummary.replaceChildren();
    if(won&&!currentBattle.developerPractice){
      const rewardXP=currentBattle.rewardXP;
      const xpLines=rewardXP?.saved===false?["EXP: Save unsuccessful — no EXP awarded."]:
        rewardXP?.entries?.length?rewardXP.entries.map(entry=>entry.name+": +"+entry.amount+" EXP"):
        ["EXP: No additional EXP (MAX LEVEL or no eligible recipient)."];
      for(const line of xpLines){const item=document.createElement("p");item.textContent=line;xpSummary.append(item);}
      if(rewardXP?.saved!==false&&rewardXP?.entries?.length){
        const total=rewardXP.entries.reduce((sum,entry)=>sum+entry.amount,0);
        const totalLine=document.createElement("strong");
        totalLine.textContent="Total EXP awarded: +"+total;
        xpSummary.append(totalLine);
        for(const entry of rewardXP.entries){
          if(!Number.isFinite(entry.base)||!Number.isFinite(entry.boosted))continue;
          const detail=document.createElement("p");
          const bonus=Math.max(0,entry.boosted-entry.base-(entry.booster||0));
          detail.textContent=entry.name+": "+entry.base+" battle EXP"+
            (bonus?" +"+bonus+" training bonus":"")+
            (entry.booster?" +"+entry.booster+" EXP Booster":"")+
            (entry.levelAfter>entry.levelBefore?" · Level "+entry.levelBefore+" → "+entry.levelAfter:"")+
            (entry.amount<entry.boosted?" · capped at Level 100":"")+
            (entry.progress?" · "+entry.progress:"");
          xpSummary.append(detail);
        }
      }
      const reason=document.createElement("p");
      reason.textContent="EXP calculation: "+battleEXPReason(currentBattle)+
        ". Opponent level, rarity, combat stats and your Scanborn's level affect the award. "+
        "Each knockout grants full EXP to the active Scanborn and "+Math.round(squadBattleShareRate(currentBattle)*100)+"% of their own level-adjusted EXP to every other selected teammate.";
      xpSummary.append(reason);
      coinSummary.textContent=paid?"Honour Coins: +"+coins+" HC":"Honour Coins: Reward could not be saved.";
      const milestoneUnlocked=message.match(/Milestone reward unlocked[^.]*\./g)||[];
      const unlockedEquipment=message.includes("Epic equipment unlocked!");
      milestoneSummary.textContent=milestoneUnlocked.length
        ?milestoneUnlocked.join(" ")
        :unlockedEquipment?"Bonus: Epic equipment unlocked."
        :"Milestones: No new milestone reward this battle.";
    }
  }
  const legendaryTrial=currentBattle.arenaEncounter?.legendaryTrial;
  if(legendaryTrial){
    battleResultTitle.textContent=won?"TRIAL VICTORY!":"TRY AGAIN";
    battleResultMessage.textContent=won
      ? currentBattle.player.name+" defeated its Legendary counterpart!"
      : "You keep all your shards. You can retry this duel for free.";
  }else battleResultMessage.textContent = currentBattle.developerPractice ? message+" Practice only — no rewards." : message + (paid ? " +" + coins + " HC earned!" : won ? " Coin reward could not be saved." : "");
  battleResultArtwork.replaceChildren(
    createArtwork(won ? currentBattle.player : currentBattle.enemy, true, (won ? currentBattle.player : currentBattle.enemy).name === "Nebuloom")
  );
  if (won) battleResultArtwork.appendChild(celebrationArt());
  document.getElementById("continueClubInvite").hidden = !currentBattle.tutorial || !pendingClubCode;
  const finalTurnStatus=document.getElementById("battleTurnStatus");
  const presentResult=()=>{
    if(currentBattle!==completedBattle||!battleFinished)return;
    if(completedBattle.prism){
      const strip=document.getElementById("prismBattlePulse");
      if(strip)strip.textContent=won?"Prismwing reveals the echo":"The dials fade · Try again";
    }
    if(completedBattle.quiet){
      const strip=document.getElementById("quietBattlePulse");
      if(strip)strip.textContent=won?"Abyssalord answers the signal":"The knock fades · Try again";
    }
    if(completedBattle.vault){
      const strip=document.getElementById("vaultBattlePulse");
      if(strip)strip.textContent=won?"Krakenor answers the fourth knock":"The tide rises · Try again";
    }
    if(completedBattle.solar){
      const strip=document.getElementById("solarBattlePulse");
      if(strip)strip.textContent=won?"Solmystra yields · Listen to the pool":"The reflection fades · Try again";
    }
    if(completedBattle.caldera){
      const strip=document.getElementById("bellBattlePulse");
      if(strip)strip.textContent=won?"The First Bell rings":"The forge cools · Try again";
    }
    delete battleArena.dataset.finalPresentation;
    battleControls.style.display="none";
    document.getElementById("easyBattleControls").hidden=true;
    renderBattleConditionGuide(completedBattle);
    if(finalTurnStatus)finalTurnStatus.textContent=legendaryTrial?"Legendary Trial complete":completedBattle.developerPractice?"Test battle complete":won?"Victory — view your rewards below":"Defeat — view the battle result below";
    battleAgainButton.hidden=!!completedBattle.arenaEncounter;
    battleResult.style.display = "block";
    globalThis.window?.ScanbornTransitions?.result(completedBattle,won,chainSpeed);
    renderBattleNextSteps(won);
    if(chainSpeed&&paid&&completedBattle.rewardXP?.saved!==false&&standardCleared()===completedBattle.standardNumber&&standardCleared()<campaignLadderLimit)
      scheduleNextEasyBattle(completedBattle,chainSpeed);
  };
  // Progress is already saved; the final hit gets its own presentation window.
  const visible=()=>currentBattle===completedBattle&&battleFinished&&currentSection==="battleSection"&&battleArena.style.display!=="none";
  if(completedSpeed>1||document.hidden){
    if(visible())presentMotion();
    presentResult();
  }else{
    if(finalTurnStatus)finalTurnStatus.textContent="Final action — showing battle result shortly";
    setTimeout(()=>{
      if(!visible()){presentResult();return;}
      presentMotion();
      // Reduced motion retains the final-action message pacing, not the long pose wait.
      if(reducedMotionRequested()){presentResult();return;}
      // The longest creature-specific result animations take about 2.7 s.
      // Keep the original battlefield mounted until they have settled.
      setTimeout(presentResult,3600);
    },battleActionWait(completedBattle));
  }
}


 // Easy Standard battles only. No new rewards, saved flags, combat math or online rules.
 function easyBattleEligible(b){
   const stage=b?.standardNumber||b?.replayStage;
   if(!(b&&Number.isInteger(stage)&&stage>=1&&stage<=400&&
     !b.tutorial&&!b.developerPractice&&!b.wildEncounter&&!b.rivalSquad&&!b.rivalLadder&&!b.championship&&!b.towerFloor&&
     b.regionIndex==null&&!b.secretCode&&Number.isFinite(b.player?.level)&&Number.isFinite(b.enemy?.level)&&
     b.player.level>=b.enemy.level+5))return false;
   // Level alone is insufficient: a lower-level rare or well-built opponent
   // may still be stronger. Require a clear total-stat advantage as well.
   const stats=m=>monsterStats(m);
   const total=v=>["hp","attack","defence","specialAttack","specialDefence","speed"]
     .reduce((sum,k)=>sum+(Number.isFinite(v[k])?Math.max(0,v[k]):0),0);
   const ours=total(stats(b.player)),theirs=total(stats(b.enemy));
   return theirs>0&&ours>=theirs*1.15;
 }
 function easyBattleSafe(b){
   return easyBattleEligible(b)&&b.playerHP>0&&b.enemyHP>0&&
     b.playerHP>b.playerMaxHP*.35&&(!b.autoPlayer||b.autoPlayer===b.player)&&
     (!b.autoEnabled||b.turn-b.autoStartTurn<40);
 }
 // Simple one-turn attack selection. No opponent forecasting, combo planning,
 // special abilities, automatic switching, healing items or advanced actions.
 // Normal move accuracy, guard, Signal cost and damage still apply.
 function easyBattleChoice(b){
   let best=null;
   for(const key of equippedMoves(b.player)){
     const move=moveDefinition(b.player,key),cost=move.cost||0;
     if(cost>b.playerSignal)continue;
     const raw=move.pierce?getMoveDamage(b.player,b.enemy,move.power,false,true):
       standardMoveDamage(b.player,b.enemy,!!move.energy)*move.power;
     const hit=Math.max(0,Math.min(100,moveAccuracy(key,b.player)))/100;
     const guard=b.enemyGuard?(move.pierce?.8:.5):1;
     const score=Math.max(1,Math.round(raw))*hit*guard-cost*.035;
     if(!best||score>best.score)best={key,score};
   }
   return best?.key||null;
 }
 function renderEasyBattleControls(b){
   const panel=document.getElementById("easyBattleControls");
   if(!panel)return;
   if(battleArena.dataset.finalPresentation==="true")return;
   const visible=!battleFinished&&easyBattleEligible(b);
   panel.hidden=!visible;
   if(!visible){
     if(b)b.easySpeed=1; // Do not retain accelerated turns on an ineligible monster.
     return;
   }
   const toggle=document.getElementById("autoBattleToggle"),speed=document.getElementById("battleSpeedButton");
   toggle.textContent=b.autoEnabled?"Pause auto battle":"Auto battle";
   toggle.setAttribute("aria-pressed",String(!!b.autoEnabled));
   toggle.disabled=!b.autoEnabled&&!easyBattleSafe(b);
   speed.textContent="Fast forward: "+(b.easySpeed||1)+"×";
   document.getElementById("easyBattleNotice").textContent=b.autoNotice||
     (b.autoEnabled?"Auto battle is choosing your equipped moves. Tap Pause at any time.":"Easy Standard battle · 5+ levels and 15% total-stat advantage. Auto pauses at 35% HP.");
 }
 function stopEasyBattle(b,message=""){
   if(!b)return;
   if(b.autoTimer!=null){clearTimeout(b.autoTimer);b.autoTimer=null;}
   if(b.autoChainTimer!=null){clearTimeout(b.autoChainTimer);b.autoChainTimer=null;}
   b.autoEnabled=false;b.autoPlayer=null;b.autoNotice=message;
   if(currentBattle===b)renderEasyBattleControls(b);
 }
 function scheduleNextEasyBattle(b,speed){
   if(currentSection!=="battleSection"||document.hidden||pendingWildEncounter)return;
   const hint=document.getElementById("battleNextStepsHint"),actions=document.getElementById("battleNextStepsActions");
   const pause=document.createElement("button");
   pause.textContent="Stop auto progression";
   pause.onclick=()=>{stopEasyBattle(b,"Auto progression stopped.");if(hint)hint.textContent="Choose what to do next.";pause.remove();};
   actions?.prepend(pause);
   if(hint)hint.textContent="Auto battle — preparing the next Standard battle.";
   b.autoChainTimer=setTimeout(()=>{
     b.autoChainTimer=null;
     if(currentBattle!==b||!battleFinished||currentSection!=="battleSection"||document.hidden||pendingWildEncounter||standardCleared()!==b.standardNumber||standardCleared()>=campaignLadderLimit)return;
     const team=b.squad.map(member=>member.monster);
     if(!team.length||team.some(m=>!collection.includes(m)||m.reserved||onExpedition(m)))return;
     selectedSquad=team;selectedBattleMonster=team[0];
     startArenaBattle();
     const next=currentBattle;
     if(next===b||!next)return;
     if(!easyBattleSafe(next)){next.autoNotice="Auto stopped — next battle needs manual control.";const status=document.getElementById("battleTurnStatus");if(status)status.textContent=next.autoNotice;renderEasyBattleControls(next);return;}
     next.easySpeed=speed;next.autoEnabled=true;next.autoStartTurn=next.turn;next.autoPlayer=next.player;
     renderEasyBattleControls(next);scheduleEasyBattle(next);
   },Math.max(500,Math.round(1600/speed)));
 }
 function scheduleEasyBattle(b){
   if(!b?.autoEnabled||b.autoTimer!=null||pacedBattle===b||battleFinished)return;
   // The final-hit UI refresh runs before finishBattle records the victory.
   // Don't schedule another move OR clear auto intent during that transition.
   // finishBattle owns the saved-reward checks and next-stage scheduling.
   if(b.enemyHP<=0)return;
   if(!easyBattleSafe(b)){stopEasyBattle(b,"Auto paused — review your Scanborn's HP or battle conditions.");return;}
   if(currentSection!=="battleSection"||document.hidden||battleArena.style.display==="none"){
     stopEasyBattle(b,"Auto paused — battle is not visible.");return;
   }
   b.autoTimer=setTimeout(()=>{
     b.autoTimer=null;
     if(currentBattle!==b||!b.autoEnabled||battleFinished)return;
     if(!easyBattleSafe(b)||currentSection!=="battleSection"||document.hidden||battleArena.style.display==="none"){
       stopEasyBattle(b,"Auto paused — return to manual control.");return;
     }
     if(pacedBattle===b)return; // The unlock path schedules the next action.
     const key=easyBattleChoice(b);
     if(key)useCoreMove(key);
     else performBattleGuard(); // All equipped attacks require more Signal.
   },Math.max(100,Math.round(350/(b.easySpeed||1))));
 }
// Separate the two combat actions so hit, damage number and condition feedback can finish.
const battleActionDelay = 1800;
function battleActionWait(battle) {
  const speed=battle?.easySpeed||1;
  // Keep the previously approved 2× / 4× fast-forward timings for easy battles.
  return speed>1?Math.round(950/speed):battleActionDelay;
}
function holdBattleAfterAction(battle) {
  if(pacedBattle===battle||battleFinished)return;
  lockBattleTurn(battle);
  setTimeout(()=>unlockBattleTurn(battle),battleActionWait(battle));
}
// Keep the real defeated rig mounted until the final hit and its defeat
// animation have completed. Simulated/accelerated battles replace immediately.
function queueForcedSwitch(battle,side,replace) {
  const fx=globalThis.window?.ScanbornTransitions;
  if((battle.easySpeed||1)>1||!fx?.defeat||document.hidden){replace();return;}
  lockBattleTurn(battle);
  battle.forcedSwitchPending=true;
  const name=battle[side].name;
  fx.defeat(side,name);
  // 650 ms impact lead-in + up to ~2.7 s of creature-specific defeat motion.
  setTimeout(()=>{
    if(currentBattle!==battle||battleFinished)return;
    try{
      replace();
      if(battle.advanceTurnAfterForcedSwitch){delete battle.advanceTurnAfterForcedSwitch;battle.turn++;updateBattleSignals();}
    }finally{
      setTimeout(()=>{
        if(currentBattle!==battle)return;
        battle.forcedSwitchPending=false;
        unlockBattleTurn(battle);
      },850);
    }
  },3600);
}
function lockBattleTurn(battle) {
  pacedBattle = battle;
  battleArena.setAttribute("aria-busy", "true");
  const status=document.getElementById("battleTurnStatus");
  if(status)status.textContent="Turn in progress — actions temporarily locked";
  globalThis.window?.ScanbornTransitions?.turn(battle,"locked");
}
function unlockBattleTurn(battle) {
  if (pacedBattle !== battle || battle.forcedSwitchPending) return;
  pacedBattle = null;
  battleArena.removeAttribute("aria-busy");
  if (currentBattle === battle) updateBattleSignals();
}
battleArena.addEventListener("click", event => {
  if(event.target.closest?.("#autoBattleToggle,#battleSpeedButton"))return;
  if((currentBattle?.autoEnabled||currentBattle?.autoChainTimer!=null)&&event.target.closest?.("button"))stopEasyBattle(currentBattle,"Auto paused — manual control.");
  if (pacedBattle && pacedBattle === currentBattle && !battleFinished) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  // An intentional move tap restores the compact mobile battle view BEFORE
  // the action begins, never during impact, forced switching or result motion.
  if(currentBattle&&!battleFinished&&globalThis.window?.scrollY>1&&
    event.target.closest?.("#battleControls button,#battleItemsPanel button,#squadSwitchPanel button,[data-overload],[data-field],[data-plan]"))
    globalThis.window?.scrollTo?.(0,0);
}, true);
 document.getElementById("autoBattleToggle")?.addEventListener("click",()=>{
   const b=currentBattle;
   if(!b||battleFinished||!easyBattleEligible(b))return;
   if(b.autoEnabled){stopEasyBattle(b,"Auto paused — you are in control.");return;}
   if(!easyBattleSafe(b))return;
   b.autoEnabled=true;b.autoStartTurn=b.turn;b.autoPlayer=b.player;b.autoNotice="";
   renderEasyBattleControls(b);scheduleEasyBattle(b);
 });
 document.getElementById("battleSpeedButton")?.addEventListener("click",()=>{
   const b=currentBattle;
   if(!b||battleFinished||!easyBattleEligible(b))return;
   b.easySpeed=b.easySpeed===2?4:b.easySpeed===4?1:2;
   renderEasyBattleControls(b);
 });
 document.addEventListener("visibilitychange",()=>{
   if(document.hidden&&(currentBattle?.autoEnabled||currentBattle?.autoChainTimer!=null))stopEasyBattle(currentBattle,"Auto paused — game was hidden.");
 });
function endPlayerTurn(actionMessage, skipCounterattack = false) {
  if (!currentBattle || battleFinished) return;
  if(currentBattle.conditionNote){actionMessage=currentBattle.conditionNote+actionMessage;delete currentBattle.conditionNote;}
  if (currentBattle.initiativeLog) {
    battleLog.textContent=currentBattle.initiativeLog+" "+actionMessage;
  } else if (skipCounterattack) {
    battleLog.textContent = "TURN " + currentBattle.turn + ": " +
      actionMessage + " " + currentBattle.enemy.name +
      " is frozen and misses a turn!";
  } else {
    const battle = currentBattle;
    lockBattleTurn(battle);
    battleLog.textContent = "TURN " + battle.turn + ": " + actionMessage + " — " + battle.enemy.name + " acts next.";
    updateBattleSignals();
    setTimeout(() => {
      if (currentBattle !== battle || battleFinished) { unlockBattleTurn(battle); return; }
      try {
        enemyAttack(actionMessage);
        if (!battleFinished) {
          if (battle.forcedSwitchPending) battle.advanceTurnAfterForcedSwitch=true;
          else battle.turn++;
        }
        updateBattleSignals();
      } finally { setTimeout(() => unlockBattleTurn(battle), battleActionWait(battle)); }
    }, battleActionWait(battle));
    return;
  }
  if (!battleFinished) currentBattle.turn++;
  holdBattleAfterAction(currentBattle);
  updateBattleSignals();
}

// V123: estimate actual damage using the same cap and guard rules as combat.
function enemyProjectedDamage(raw,maxHP,guard=false,shield=false,breaker=false,pressure=1){
  const capped=Math.max(1,Math.floor(Math.min(Math.ceil(maxHP*.34),Math.max(1,Math.round(raw*1.10)))*pressure));
  return guard?Math.max(1,Math.ceil(capped*(shield?(breaker?.55:.25):(breaker?.8:.5)))):capped;
}
function enemyPrefersElemental(normal,elemental,hp,conditionValue=0){
  if(normal>=hp)return false;
  if(elemental>=hp)return true;
  return elemental+conditionValue>normal*1.15;
}
// Phase 10E.1: choose a potential finishing attack before spending a turn on setup.
function enemyFinishingMove(b,normalDamage,elementalDamage,breakerDamage,guarded=false,shield=false){
  const projected=(raw,pierce=false)=>enemyProjectedDamage(raw,b.playerMaxHP,guarded,shield,pierce,b.arenaEncounter?.pressure);
  if(b.playerHP<=0)return null;
  // Prefer the free physical attack when its ordinary hit is sufficient.
  if(projected(normalDamage)>=b.playerHP)return "physical";
  if(!guarded&&b.enemySignal>=ELEMENTAL_COST&&projected(elementalDamage)>=b.playerHP)return "energy";
  if(guarded&&b.enemySignal>=BREAKER_COST&&breakerDamage>0&&projected(breakerDamage,true)>=b.playerHP)return "breaker";
  return null;
}

// Phase 10E.2: evaluate the HP a support can actually restore, not just missing HP.
function enemyTeamHealPreview(b){
  const members=b.rivalSquad?.length?b.rivalSquad.map((member,i)=>i===b.activeRivalIndex
    ?{hp:b.enemyHP,maxHP:b.enemyMaxHP}:member):[{hp:b.enemyHP,maxHP:b.enemyMaxHP}];
  return members.reduce((total,member)=>{
    if(!(member.hp>0&&member.maxHP>0))return total;
    const missing=Math.max(0,member.maxHP-member.hp);
    return total+Math.min(missing,Math.ceil(member.maxHP*.15));
  },0);
}

// Phase 10E.4: value a possible secondary effect without changing its actual chance or outcome.
// Conservative estimates use only visible battle state, existing rules and the damage cap.
function enemyConditionValue(b,kind,damage){
  const rule=conditionRules[kind],max=b.playerMaxHP;
  if(!rule||!(max>0)||!(damage>0)||damage>=b.playerHP)return 0;
  const [chance,duration,strength]=rule;
  const cap=max*.04;
  if(kind==="life drain"){
    const healing=Math.max(0,Math.min(b.enemyMaxHP-b.enemyHP,Math.floor(damage*strength)));
    return Math.min(cap,chance*healing);
  }
  if(combatCondition(b.player))return 0;
  const passive=activePassive(b.player,b);
  if((passive?.id==="cold"&&kind==="freeze")||(passive?.id==="clear"&&["sleep","confusion"].includes(kind)))return 0;
  let utility=0;
  if(["burn","poison","bleeding"].includes(kind)){
    // Assume at most two subsequent actions, and never value residual damage as a knockout.
    const ticks=Math.min(duration,kind==="bleeding"?1:2);
    utility=Math.min(Math.max(0,b.playerHP-damage-1),Math.ceil(max*strength)*ticks);
  }else if(kind==="freeze"||kind==="sleep")utility=max*.20;
  else if(kind==="confusion")utility=max*.20*Math.min(2,duration)*strength;
  else if(kind==="paralysis"){
    const ours=battleSpeed(b.enemy),theirs=battleSpeed(b.player);
    utility=theirs>=ours&&Math.max(1,Math.round(theirs*strength))<ours?max*.15:0;
  }else if(kind==="rooted"){
    utility=b.squad?.some(member=>member.monster!==b.player&&member.hp>0)?max*.08:0;
  }else if(kind==="blindness")utility=max*.18*Math.min(2,duration)*strength;
  else if(kind==="armour break")utility=max*.12*Math.min(2,duration);
  else if(kind==="disruption")utility=max*(b.playerSignal>=ELEMENTAL_COST?.16:.06)*Math.min(2,duration);
  return Math.max(0,Math.min(cap,chance*utility));
}

// Phase 10E.7: count only successful voluntary switches and keep the turn cost.
function tryRivalVoluntarySwitch(random=Math.random){
  const b=currentBattle;
  if(!b?.rivalSquad||combatCondition(b.enemy)?.kind==="rooted")return false;
  const choice=rivalSwitchCandidate(true);
  const candidate=choice?.index??-1;
  // Ordinary swaps remain infrequent. Strong matchup improvements are more
  // reliable, but never bypass the cooldown or three-swap cap.
  if(candidate<0||random()>=(choice.improvement>=1.25?.95:.35))return false;
  const from=b.activeRivalIndex;
  if(!activateRivalMember(candidate))return false;
  b.lastRivalSwitch=b.turn;
  b.previousRivalIndex=from;
  b.voluntaryRivalSwitches=(b.voluntaryRivalSwitches||0)+1;
  return true;
}

function enemyAttack(previousAction = "") {
  if (!currentBattle || battleFinished || currentBattle.enemyHP <= 0) return;
  globalThis.window?.ScanbornTransitions?.turn(currentBattle,"enemy");

  const condition=conditionTurn("enemy");
  previousAction+=" "+condition.note;
  const vault=currentBattle.vault;
  const undertow=vault?.state==="undertow";
  if(vault&&(vault.state==="open"||condition.skip||undertow&&playerIsDefending)){
    if(undertow&&playerIsDefending){
      if(!condition.skip)moveVisual("player",surgeFor(currentBattle.enemy).name,"enemy");
      vault.chains--;
      vault.released=true;
      currentBattle.overload.charge=100;
      bossVisual(vault.chains?"First chain breaks":"Last chain breaks",true);
      previousAction+=" Timed Guard breaks "+(vault.chains?"the first":"the last")+" chain! Overload full.";
    }else if(vault.state==="open")previousAction+=" The tide carries the broken chain away.";
    playerIsDefending=false;
    shieldCapsuleActive=false;
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction;
    updateBattleSignals();
    return;
  }
  const solar=currentBattle.solar;
  const echo=solar?.state==="echo",wake=solar?.state==="wake";
  if(solar&&(solar.state==="open"||condition.skip||echo&&solar.broken||wake&&playerIsDefending)){
    if(echo&&solar.broken){
      if(!condition.skip)moveVisual("player","Solar Echo","enemy");
      currentBattle.overload.charge=100;
      previousAction+=" Quick Jab breaks Solar Echo! Overload full.";
    }else if(wake&&playerIsDefending){
      if(!condition.skip)moveVisual("player",surgeFor(currentBattle.enemy).name,"enemy");
      solar.guarded=true;
      previousAction+=" Timed Guard turns Moonwake back on the mirror!";
    }else if(solar.state==="open")previousAction+=" Solmystra waits by the pool.";
    playerIsDefending=false;
    shieldCapsuleActive=false;
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction;
    updateBattleSignals();
    return;
  }
  const caldera=currentBattle.caldera;
  const wall=caldera?.beat===3;
  const quenched=wall&&activeWeather(currentBattle)===weatherRules.rain;
  if(caldera&&(caldera.opening||condition.skip||quenched||wall&&playerIsDefending)){
    if(quenched||wall&&playerIsDefending){
      if(!condition.skip)moveVisual("player",surgeFor(currentBattle.enemy).name,"enemy");
      caldera.counter=quenched?2:1;
      previousAction+=quenched?" Heavy Rain quenches Caldera Wall! Two free strikes.":
        " Timed Guard cracks Caldera Wall! One free strike.";
    }else if(caldera.opening)previousAction+=" Lavabastion is cooling down.";
    playerIsDefending=false;
    shieldCapsuleActive=false;
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction;
    updateBattleSignals();
    return;
  }
  const quiet=currentBattle.quiet;
  const fourth=quiet?.count===4;
  if(quiet&&(quiet.opening||condition.skip||fourth&&playerIsDefending)){
    if(fourth&&playerIsDefending){
      if(!condition.skip)moveVisual("player",surgeFor(currentBattle.enemy).name,"enemy");
      quiet.caught=true;
      previousAction+=" Timed Guard echoes the fourth knock! Trench Armour opens.";
    }else if(quiet.opening)previousAction+=" Abyssalord listens to the echo.";
    playerIsDefending=false;
    shieldCapsuleActive=false;
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction;
    updateBattleSignals();
    return;
  }
  const prism=currentBattle.prism;
  const ray=prism?.state==="ray";
  if(prism&&(prism.state==="open"||condition.skip||ray&&playerIsDefending)){
    if(ray&&playerIsDefending){
      if(!condition.skip)moveVisual("player",prism.lit===2?surgeFor(currentBattle.enemy).name:speciesMove(currentBattle.enemy,true),"enemy");
      previousAction+=" Guard reflects "+prismRays[prism.lit]+"!";
      prism.lit++;
      prism.reflected=true;
    }else if(prism.state==="open")previousAction+=" Prismwing holds its wings open.";
    playerIsDefending=false;
    shieldCapsuleActive=false;
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction;
    updateBattleSignals();
    return;
  }
  const port=currentBattle.port;
  const cyclone=port?.state==="dive";
  // A parried dive cannot break Guard. A skipped or absorbed strike must
  // still consume it, so guarding a turn too early never wins a free stagger.
  if(port&&(port.state==="stagger"||condition.skip||cyclone&&playerIsDefending)){
    port.caught=cyclone&&playerIsDefending;
    playerIsDefending=false;
    shieldCapsuleActive=false;
    if(port.caught){
      if(!condition.skip)moveVisual("player",surgeFor(currentBattle.enemy).name,"enemy");
      previousAction+=" Timed Guard stops Cyclone Dive! Riptalon staggers.";
    }else if(port.state==="stagger")previousAction+=" Riptalon cannot strike while staggered.";
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction;
    updateBattleSignals();
    return;
  }
  const archon=currentBattle.archon;
  const fen=currentBattle.fen;
  const sting=fen?.state==="sting";
  if(fen&&(condition.skip||fen.state==="bloom"||fen.split)){
    previousAction+=finishFenGuard(currentBattle);
    if(fen.state==="bloom"||fen.split){
      battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+
        (fen.split?" Scorpionyx loses its claw strike.":" Scorpionyx rests as the seed blooms.");
      updateBattleSignals();
      return;
    }
  }
  const dominion=archon?.state==="dominion";
  if(archon&&(condition.skip||archon.state==="lift"))previousAction+=finishArchonGuard(currentBattle);
  if(archon?.state==="lift"){
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" Steelarchon lifts the carriage instead of striking.";
    updateBattleSignals();
    return;
  }
  const tempest=currentBattle.tempest;
  if(tempest?.state==="eye"){
    playerIsDefending=false;
    shieldCapsuleActive=false;
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" Tempestalon circles without striking.";
    updateBattleSignals();
    return;
  }
  if(currentBattle.spire?.grounded){
    playerIsDefending=false;
    shieldCapsuleActive=false;
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" Thundoraptor is grounded and misses its strike!";
    updateBattleSignals();
    return;
  }
  if(currentBattle.roots?.cut){
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" The roots are severed. Oaklord loses its strike!";
    updateBattleSignals();
    return;
  }
  if(condition.skip){battleLog.textContent=previousAction;updateBattleSignals();return;}
  const enemy = currentBattle.enemy;
  const player = currentBattle.player;
  const projected=(raw,breaker=false)=>enemyProjectedDamage(raw,currentBattle.playerMaxHP,playerIsDefending,shieldCapsuleActive,breaker,currentBattle.arenaEncounter?.pressure);
  const normalDamage = standardMoveDamage(enemy,player);
  const elementalDamage = standardMoveDamage(enemy,player,true);
  const advancedAI=Boolean(currentBattle.rivalSquad||currentBattle.towerFloor||currentBattle.championship||currentBattle.regionIndex!=null||currentBattle.secretCode);
  const breakerDamage=advancedAI&&playerIsDefending&&currentBattle.enemySignal>=BREAKER_COST
    ?getMoveDamage(enemy,player,coreMoves.breaker.power,false,true):0;
  const finishingMove=advancedAI?enemyFinishingMove(currentBattle,normalDamage,elementalDamage,breakerDamage,playerIsDefending,shieldCapsuleActive):null;
  const clearFirewall=advancedAI&&currentBattle.overload?.firewall;
  const finishingHit=!!finishingMove;
  const commitAttack=finishingHit||clearFirewall;
  if(currentBattle.rivalSquad&&!commitAttack&&!currentBattle.rivalSquad[currentBattle.activeRivalIndex].boss){
    const fieldNote=rivalFieldAction(currentBattle);
    if(fieldNote){
      battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" "+fieldNote;
      updateBattleSignals();
      return;
    }
  }
  // Rival trainers sometimes sacrifice their counterattack to swap
  // into a fresh teammate that counters the player's current type.
  if (!commitAttack && currentBattle.rivalSquad && tryRivalVoluntarySwitch()) {
    battleLog.textContent = "TURN " + currentBattle.turn + ": " +
      previousAction + " " + currentBattle.rivalName +
      " switches to " + currentBattle.enemy.name + " for a better tactical matchup!"+currentBattle.enemyEntry;
    return;
  }

  const bossMember = currentBattle.rivalSquad &&
    currentBattle.rivalSquad[currentBattle.activeRivalIndex];
  const jammed=combatCondition(enemy)?.kind==="signal jam";
  const bossAwakened = !jammed && bossMember && bossMember.boss && bossMember.awakened;
  const tide=currentBattle.moon;
  const roots=currentBattle.roots;
  const heat=currentBattle.crater;
  const dive=currentBattle.spire?.dive;
  const ice=currentBattle.frost;
  const wave=tide?.wave?(tide.phase===3?"Abyssal Tide":"Undertow"):null;
  // A last-second random Freeze must never take away the advertised Guard.
  const canUseElemental = currentBattle.enemySignal >= ELEMENTAL_COST &&
    ice?.next!==currentBattle.turn+1;
  const canBreakGuard = currentBattle.enemySignal >= BREAKER_COST &&
    playerIsDefending;

  // A threatened rival sometimes braces for a charged hit, rather than
  // randomly skipping turns. The visible Signal meter helps players plan.
  const aboutToBeHit = currentBattle.playerSignal >= ELEMENTAL_COST ||
    (player.level >= 50 && !currentBattle.specialUsed);
  const role=getRole(enemy);
  const roleReady=!jammed&&currentBattle.enemySignal>=40 &&
    currentBattle.turn-(currentBattle.lastEnemyRoleTurn||-3)>=3;
  const lethal=advancedAI?finishingHit:normalDamage>=currentBattle.playerHP&&!playerIsDefending;
  // Oaklord draws life only through unblocked roots, never a second Team Heal.
  if(!wave&&!roots&&!dive&&!ice&&!tempest&&!archon&&!fen&&!port&&!prism&&!quiet&&!caldera&&!solar&&!vault&&!heat?.surge&&!clearFirewall&&roleReady&&!lethal&&!bossAwakened&&!canBreakGuard){
    let roleMessage="",roleCost=40;
    if(role==="tank"&&aboutToBeHit&&!currentBattle.enemyGuard&&currentBattle.enemyHP<currentBattle.enemyMaxHP*0.7){
      currentBattle.enemyGuard=true;
      // Limit the stronger resource-saving choice to a single emergency per battle.
      // Keep normal Fortify elsewhere to preserve the campaign's defensive balance.
      const conserve=advancedAI&&!currentBattle.enemyConserveUsed&&
        currentBattle.enemyHP<currentBattle.enemyMaxHP*.47&&
        currentBattle.enemySignal<BREAKER_COST&&currentBattle.playerSignal>=ELEMENTAL_COST;
      if(conserve){
        roleCost=0;
        currentBattle.enemyConserveUsed=true;
        gainSignal("enemy",30);
        battleEffect("enemy",null,"guard");
        roleMessage="guards to conserve resources and builds 30 Signal!";
      }else{
        battleEffect("enemy",null,"guard",false,"Fortify");
        if(!advancedAI)gainSignal("enemy",15);
        roleMessage="uses Fortify and braces for your next attack, recovering 15 Signal!";
      }
    } else if(role==="support"){
      const roster=currentBattle.rivalSquad;
      const missing=roster?roster.reduce((sum,m,i)=>sum+(i===currentBattle.activeRivalIndex?currentBattle.enemyMaxHP-currentBattle.enemyHP:m.hp>0?m.maxHP-m.hp:0),0):currentBattle.enemyMaxHP-currentBattle.enemyHP;
      if(missing>=currentBattle.enemyMaxHP*0.35&&
         (!advancedAI||enemyTeamHealPreview(currentBattle)>=Math.ceil(currentBattle.enemyMaxHP*.15))){
        const before = currentBattle.enemyHP;
        if(roster){
          saveActiveRivalState();
          roster.forEach(m=>{if(m.hp>0)m.hp=Math.min(m.maxHP,m.hp+Math.ceil(m.maxHP*0.15));});
          currentBattle.enemyHP=roster[currentBattle.activeRivalIndex].hp;
        }else currentBattle.enemyHP=Math.min(currentBattle.enemyMaxHP,currentBattle.enemyHP+Math.ceil(currentBattle.enemyMaxHP*0.15));
        battleEffect("enemy", currentBattle.enemyHP - before, "heal",false,"Team Heal");
        updateBattleHealth();
        roleMessage="uses Team Heal to restore health to surviving allies!";
      }
    }
    if(roleMessage){
      currentBattle.enemySignal-=roleCost;
      if(advancedAI&&role==="tank"&&roleCost===40)gainSignal("enemy",15);
      currentBattle.lastEnemyRoleTurn=currentBattle.turn;
      battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" "+enemy.name+" "+roleMessage;
      updateBattleSignals();
      return;
    }
  }
  const shouldGuard = !wave && !roots && !currentBattle.spire && !ice && !tempest && !archon && !fen && !port && !prism && !quiet && !caldera && !solar && !vault && !heat && !clearFirewall && currentBattle.turn > 1 &&
    currentBattle.enemyHP < currentBattle.enemyMaxHP * 0.47 &&
    aboutToBeHit && !currentBattle.enemyGuard &&
    (advancedAI?!finishingHit:currentBattle.playerHP>normalDamage) &&
    Math.random() < 0.25;

  if (shouldGuard) {
    currentBattle.enemyGuard = true;
    gainSignal("enemy", 30);
    battleEffect("enemy", null, "guard");
    battleLog.textContent = "TURN " + currentBattle.turn + ": " +
      previousAction + " " + enemy.name +
      " anticipates your next attack, guards and builds 30 Signal!";
    updateBattleSignals();
    return;
  }

  let action;
  let damage;
  let breakingGuard = false;
  let jamHit=false;
  let enemyCore=null;
  let secondaryMove=false;
  let specialMotion=false;

  const effect=moveConditions[enemy.familyId];
  const effectAvailable=effect==="life drain"?currentBattle.enemyHP<currentBattle.enemyMaxHP*.85:!combatCondition(player);
  const effectValue=advancedAI
    ?(effect?enemyConditionValue(currentBattle,effect,projected(elementalDamage)):0)
    :(effectAvailable&&effect?currentBattle.playerMaxHP*.025:0);
  // Boss signatures, Firewall clearing and reliable finishing hits take precedence.
  const specialtyChoice=advancedAI&&!commitAttack&&!bossMember?.boss?
    selectEnemySpecialty(currentBattle,playerIsDefending,shieldCapsuleActive,normalDamage,elementalDamage,effectValue):null;
  let usedSpecialty=null;
  if(wave){
    // The anchor powers the wave independently of Signal. Guard at the
    // warning to divert it. Conditions, Phase Shield and damage caps still apply.
    const strength=tide.phase===3?2.1:1.55;
    const minimum=currentBattle.playerMaxHP*(tide.phase===3 ? .21 : .15);
    damage=Math.max(Math.ceil(minimum),getMoveDamage(enemy,player,strength,true));
    specialMotion=true;
    action=enemy.name+" calls "+wave+" for ";
  } else if(undertow){
    damage=Math.ceil(currentBattle.playerMaxHP*.34);
    specialMotion=true;
    action=enemy.name+" pulls both of you into Abyssal Undertow for ";
  } else if(vault){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" uses "+speciesMove(enemy)+" for ";
  } else if(echo){
    damage=solar.reflected+Math.ceil(currentBattle.playerMaxHP*.09);
    specialMotion=true;
    action=enemy.name+" reflects Solar Echo for ";
  } else if(wake){
    damage=Math.ceil(currentBattle.playerMaxHP*.31);
    specialMotion=true;
    action=enemy.name+" calls Moonwake for ";
  } else if(solar){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" uses "+speciesMove(enemy)+" for ";
  } else if(wall){
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*.30),getMoveDamage(enemy,player,2.15,true));
    specialMotion=true;
    action=enemy.name+" raises Caldera Wall for ";
  } else if(caldera){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" strikes the casting for ";
  } else if(fourth){
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*.31),getMoveDamage(enemy,player,2.2,true));
    specialMotion=true;
    action=enemy.name+" uses Trench Eclipse for ";
  } else if(quiet){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" knocks on the glass for ";
  } else if(ray){
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*(.22+.06*prism.lit)),getMoveDamage(enemy,player,1.4+.25*prism.lit,true));
    specialMotion=true;
    action=enemy.name+" uses "+prismRays[prism.lit]+" for ";
  } else if(prism){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" uses "+speciesMove(enemy)+" for ";
  } else if(cyclone){
    const high=port.phase===2;
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*(high ? .34 : .26)),getMoveDamage(enemy,player,high?2.1:1.7,true));
    specialMotion=true;
    action=enemy.name+" uses Cyclone Dive for ";
  } else if(port){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" rides the swell for ";
  } else if(sting){
    const force=fen.phase===1 ? .22 : fen.phase===2 ? .27 : .34;
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*force),getMoveDamage(enemy,player,1.3+fen.phase*.25,true));
    specialMotion=true;
    action=enemy.name+" uses Blackthorn Sting for ";
  } else if(fen){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" slashes with its glass claw for ";
  } else if(dominion){
    const force=archon.phase===1 ? .22 : archon.phase===2 ? .28 : .34;
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*force),getMoveDamage(enemy,player,1.25+archon.phase*.25,true));
    specialMotion=true;
    action=enemy.name+" uses Iron Dominion for ";
  } else if(archon){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" braces the carriage and strikes for ";
  } else if(tempest?.state==="dive"){
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*.30),getMoveDamage(enemy,player,1.85,true));
    specialMotion=true;
    action=enemy.name+" uses Thunderhead Dive for ";
  } else if(tempest){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" rides the tailwind for ";
  } else if(ice?.whiteout){
    const awake=ice.phase===2;
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*(awake ? .32 : .25)),
      getMoveDamage(enemy,player,awake?2:1.6,true));
    specialMotion=true;
    action=enemy.name+" calls Whiteout for ";
  } else if(dive){
    const awake=currentBattle.spire.phase===2;
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*(awake ? .32 : .24)),
      getMoveDamage(enemy,player,awake?2:1.5,true));
    specialMotion=true;
    action=enemy.name+" strikes with Sky Dive for ";
  } else if(roots?.bind){
    const awake=roots.phase===2;
    damage=Math.max(Math.ceil(currentBattle.playerMaxHP*(awake ? .31 : .22)),
      getMoveDamage(enemy,player,awake?1.95:1.45,true));
    specialMotion=true;
    action=enemy.name+" casts Root Bind for ";
  } else if(heat?.surge){
    const molten=heat.phase===2;
    const minimum=currentBattle.playerMaxHP*(molten ? .30 : .22);
    damage=Math.max(Math.ceil(minimum),getMoveDamage(enemy,player,molten?2.25:1.65,true));
    specialMotion=true;
    action=enemy.name+" unleashes Magma Surge for ";
  } else if(clearFirewall||(finishingMove==="physical"&&!bossAwakened)){
    damage=normalDamage;
    enemyCore="physical";
    action=enemy.name+" uses "+speciesMove(enemy)+" for ";
  } else if(finishingMove==="energy"&&!bossAwakened){
    currentBattle.enemySignal-=ELEMENTAL_COST;
    damage=elementalDamage;
    secondaryMove=true;
    enemyCore="energy";
    action=enemy.name+" uses "+speciesMove(enemy,true)+" for ";
  } else if (bossAwakened && currentBattle.enemySignal >= ELEMENTAL_COST &&
      !playerIsDefending) {
    currentBattle.enemySignal -= ELEMENTAL_COST;
    const signaturePower=currentBattle.regionIndex===1?1.6:currentBattle.storyTrial===5?1.65:1.5;
    damage = getMoveDamage(enemy, player, signaturePower, true);
    specialMotion = true;
    action = "👑 " + bossMember.bossTitle + " uses " + bossMember.bossMove + " for ";
    bossMember.awakened = false;
  } else if (specialtyChoice) {
    usedSpecialty=specialtyChoice.move;
    enemyCore=specialtyChoice.key;
    currentBattle.enemySignal-=usedSpecialty.cost||0;
    currentBattle.lastEnemySpecialtyTurn=currentBattle.turn;
    currentBattle.enemySpecialtyAttempts=(currentBattle.enemySpecialtyAttempts||0)+1;
    damage=specialtyChoice.damage;
    breakingGuard=!!usedSpecialty.pierce;
    secondaryMove=!!usedSpecialty.effect;
    specialMotion=!!(usedSpecialty.energy||usedSpecialty.pierce);
    action=enemy.name+" uses "+usedSpecialty.name+" for ";
  } else if (canBreakGuard) {
    // Repeated guarding is not a guaranteed win: charged rivals
    // can spend Signal on a move that pierces much of that protection.
    currentBattle.enemySignal -= BREAKER_COST;
    damage = breakerDamage||getMoveDamage(enemy, player, 1.55, false, true);
    breakingGuard = true;
    enemyCore="breaker";
    specialMotion = true;
    action = enemy.name + " uses RIFT BREAKER against your guard for ";
  } else if (roleReady && role==="disruptor" && currentBattle.playerSignal>=55 && !playerIsDefending) {
    currentBattle.enemySignal-=40;
    jamHit=true;
    currentBattle.lastEnemyRoleTurn=currentBattle.turn;
    damage=getMoveDamage(enemy,player,0.85);
    action=enemy.name+" uses SIGNAL JAM (drains 35 Signal) for ";
  } else if (roleReady && role==="attacker" && !playerIsDefending && (advancedAI ? (projected(powerStrikeDamage(enemy,player)) >= currentBattle.playerHP || (projected(powerStrikeDamage(enemy,player)) > projected(normalDamage)*1.15 && (!canUseElemental || projected(powerStrikeDamage(enemy,player)) >= projected(elementalDamage)+effectValue))) : (elementalDamage<=normalDamage*1.15 || currentBattle.playerHP<=normalDamage*1.5))) {
    currentBattle.enemySignal-=40;
    currentBattle.lastEnemyRoleTurn=currentBattle.turn;
    damage=powerStrikeDamage(enemy,player);
    action=enemy.name+" uses POWER STRIKE for ";
  } else if (canUseElemental && !playerIsDefending &&
      (advancedAI?enemyPrefersElemental(projected(normalDamage),projected(elementalDamage),currentBattle.playerHP,effectValue):(elementalDamage > normalDamage * 1.1 || Math.random() < 0.65))) {
    currentBattle.enemySignal -= ELEMENTAL_COST;
    damage = elementalDamage;
    secondaryMove=true;
    enemyCore="energy";
    action = enemy.name + " uses " + speciesMove(enemy,true) + " for ";
  } else {
    damage = normalDamage;
    enemyCore="physical";
    action = enemy.name + " uses "+speciesMove(enemy)+" for ";
  }

  if(!secondaryMove && (!specialMotion||breakingGuard) && combatCondition(enemy)?.kind==="bleeding"){
    const loss=Math.min(currentBattle.enemyHP-1,Math.ceil(currentBattle.enemyMaxHP*conditionRules.bleeding[2]));
    currentBattle.enemyHP-=loss;
    previousAction+=" "+enemy.name+" loses "+loss+" HP to bleeding.";
    updateBattleHealth();
  }
  let criticalHit=false;
  if(enemyCore){
    const hit=rollCoreHit(enemyCore,damage,Math.random,enemy);
    if(!hit.damage){
      if(archon)previousAction+=finishArchonGuard(currentBattle);
      if(fen)previousAction+=finishFenGuard(currentBattle);
      if(port||prism||quiet||caldera||solar||vault){playerIsDefending=false;shieldCapsuleActive=false;}
      globalThis.window?.ScanbornBattleFX?.event("player","miss");
      if(currentBattle.easySpeed<=1||!currentBattle.easySpeed)globalThis.window?.scanbornReactions?.notice?.(playerBattleMonster,"MISS");
      battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" "+enemy.name+
        " missed with "+(usedSpecialty?usedSpecialty.name:breakingGuard?"RIFT BREAKER":speciesMove(enemy,true))+"!";
      updateBattleSignals();
      return;
    }
    if(enemyCore==="physical")gainSignal("enemy",25);
    else if(usedSpecialty?.gain)gainSignal("enemy",usedSpecialty.gain);
    criticalHit=hit.critical;
    if(hit.critical)action="Critical hit! "+action;
    damage=hit.damage;
  }

  // Catch the gust even if a charged Phase Shield absorbs the remaining hit.
  const caughtGust=tempest?.state==="dive"&&playerIsDefending;
  if(caughtGust)tempest.gusts++;
  if(currentBattle.overload?.firewall){
    globalThis.window?.ScanbornBattleFX?.event("player","firewall-block");
    currentBattle.overload.firewall=false;
    if(archon)previousAction+=finishArchonGuard(currentBattle);
    if(fen)previousAction+=finishFenGuard(currentBattle);
    if(port||prism||quiet||caldera||solar||vault){playerIsDefending=false;shieldCapsuleActive=false;}
    if(caughtGust){
      previousAction+=" Timed Guard catches a gust!";
      playerIsDefending=false;
      shieldCapsuleActive=false;
    }
    battleLog.textContent="TURN "+currentBattle.turn+": "+previousAction+" Phase Shield blocked "+enemy.name+"’s attack!";
    battleEffect("player",null,"guard",false,"Phase Shield");
    updateBattleSignals();
    return;
  }
  if(jamHit){
    currentBattle.playerSignal=Math.max(0,currentBattle.playerSignal-35);
    action=jamSpecial(player)+" "+action;
  }
  // Leave room for a lone Fire-weak partner to answer the third beat
  // four or five times. The Wall itself keeps its full damage cap.
  if(caldera&&!wall)damage=Math.min(damage,Math.floor(currentBattle.playerMaxHP*.12));
  if(vault&&!undertow)damage=Math.min(damage,Math.floor(currentBattle.playerMaxHP*(vault.chains===2 ? .11 : .15)));
  if(solar&&!echo&&!wake)damage=Math.min(damage,Math.floor(currentBattle.playerMaxHP*.12));
  // Modest rival pressure makes battles threatening, but a single action
  // still cannot take more than about a third of max player HP.
  damage = Math.min(
    Math.ceil(currentBattle.playerMaxHP * 0.34),
    Math.max(1, Math.round(damage * 1.10))
  );
  if (currentBattle.tutorial) damage = Math.max(1, Math.floor(damage * 0.85));
  if(currentBattle.arenaEncounter)damage=Math.max(1,Math.floor(damage*currentBattle.arenaEncounter.pressure));

  const guarded=playerIsDefending;
  if (playerIsDefending) {
    const factor = shieldCapsuleActive
      ? (breakingGuard ? 0.55 : 0.25)
      : (breakingGuard ? 0.8 : 0.5);
    const guardedDamage=wave||dive||dominion||sting||tempest?.state==="dive"||ice?.whiteout||heat?.surge||roots?.bind ? (shieldCapsuleActive ? .10 : .20) : factor;
    damage = Math.max(1, Math.ceil(damage * guardedDamage));
    const shieldText = shieldCapsuleActive
      ? "Shield Capsule absorbed the impact"
      : wave ? "Timed Guard diverted the wave" : breakingGuard ? (usedSpecialty?.name||"Rift Breaker")+" pierced your guard" : "Guard reduced the impact";
    playerIsDefending = false;
    shieldCapsuleActive = false;
    if(dive){
      currentBattle.spire.opening=currentBattle.turn+1;
      const gain=Math.min(25,MAX_SIGNAL-currentBattle.playerSignal);
      gainSignal("player",gain);
      action="Timed Guard grounds Sky Dive! "+(gain?"+"+gain+" Signal. ":"Signal full. ");
    }else if(caughtGust){
      action="Timed Guard catches a gust from Thunderhead Dive! ";
    }else if(heat?.surge){
      heat.exposed=true;
      action=enemy.name+" unleashes Magma Surge! Timed Guard cools the armour. ";
    }else if(wave)action=enemy.name+" calls "+wave+"! "+shieldText+". ";
    else action += "("+shieldText+") ";
  }
  const typedHit=usedSpecialty?!!usedSpecialty.energy:enemyCore==="energy"||(!enemyCore&&specialMotion&&!breakingGuard);
  const elementalHit=usedSpecialty?!usedSpecialty.pierce:enemyCore?enemyCore!=="breaker":typedHit;
  damagePassiveVisuals(currentBattle,enemy,player,typedHit,elementalHit);
  const survival=surviveHit(currentBattle,"player",damage);
  const actual = Math.min(currentBattle.playerHP,survival.damage);
  if(actual>0)chargeOverload(currentBattle,8+(guarded?12:0));
  action+=actual+" damage!"+survival.note;
  currentBattle.playerHP = Math.max(0, currentBattle.playerHP - actual);
  if(dominion&&guarded)action+=secureArchonCable(currentBattle);
  if(sting&&guarded)action+=freeFenPetal(currentBattle);
  if(ice?.whiteout&&guarded&&currentBattle.playerHP>0){
    // The shard belongs to the squad, persists through misses and cannot stack.
    ice.shard=Math.ceil(currentBattle.enemyMaxHP*(ice.phase===2 ? .18 : .12));
    const gain=Math.min(currentBattle.playerMaxHP-currentBattle.playerHP,Math.ceil(currentBattle.playerMaxHP*.08));
    currentBattle.playerHP+=gain;
    action+=" Timed Guard catches an ice shard! +"+gain+" HP.";
  }
  if(roots?.bind&&currentBattle.playerHP>0){
    const side=guarded?"player":"enemy",hp=side+"HP",max=currentBattle[side+"MaxHP"];
    const gain=Math.min(max-currentBattle[hp],Math.ceil(max*(guarded ? .09 : .04)));
    currentBattle[hp]+=gain;
    action+=guarded?" Timed Guard draws "+gain+" HP from the roots.":" Oaklord draws "+gain+" HP from the roots.";
  }
  // Story guardians use their species' own battle animations.
  const enemyMove=wave?(tide.phase===3?surgeFor(enemy).name:speciesMove(enemy,true)):
    undertow?surgeFor(enemy).name:echo?"Solar Echo":wake?surgeFor(enemy).name:
    ray?(prism.lit===2?surgeFor(enemy).name:speciesMove(enemy,true)):
    ice?.whiteout||dive||dominion||sting||cyclone||fourth||wall||tempest?.state==="dive"||heat?.surge||roots?.bind?surgeFor(enemy).name:
    usedSpecialty?coreMoves[enemyCore].name:enemyCore==="breaker"?"Rift Breaker":enemyCore?speciesMove(enemy,secondaryMove):
    jamHit?"Signal Jam":specialMotion?bossMember?.bossMove:"Power Strike";
  const feedbackAffinity=!breakingGuard&&(enemyCore||specialMotion)&&globalThis.window?.scanbornReactions
    ?elementMultiplier(enemy,player,secondaryMove||specialMotion,currentBattle):1;
  battleEffect("player", actual, "hit", secondaryMove || specialMotion,enemyMove,criticalHit,
    feedbackAffinity>1,feedbackAffinity<1);
  if(secondaryMove)action+=inflictMoveCondition("enemy",actual);
  if(usedSpecialty?.tactical){const note=applyTacticalMoveEffect(currentBattle,usedSpecialty.tactical,actual,"enemy");if(note)action+=" "+note;}
  updateBattleHealth();
  battleLog.textContent = "TURN " + currentBattle.turn + ": " +
    previousAction + " " + action;
  if (currentBattle.playerHP <= 0) {
    battleLog.textContent += " " + player.name + " was defeated!"+knockoutBonus(enemy);
    storeActiveSquadState();
    const replacement = currentBattle.squad
      ? currentBattle.squad.findIndex((member, index) =>
          index !== currentBattle.activeSquadIndex && member.hp > 0) : -1;
    if (replacement >= 0) {
      const battle=currentBattle;
      queueForcedSwitch(battle,"player",()=>{
        activateSquadMember(replacement);
        battleLog.textContent += " " + battle.player.name +
          " steps in to continue the battle!"+battle.playerEntry;
      });
    } else {
      finishBattle(false, "Your entire squad was defeated. Try changing your team or tactics!");
    }
  }
  updateBattleSignals();
}

  function renderBattleItems() {
    battleItemsPanel.replaceChildren();
    if (!currentBattle || currentBattle.arenaEncounter?.preview || battleFinished) return;
    for (const id of ["potion", "battery", "shield"]) {
      if (inventory[id] === 0) continue;
      const item = itemCatalog[id];
      const button = document.createElement("button");
      button.textContent = item.emoji + " " + item.name + " × " + inventory[id];
      button.disabled = !inventoryWritable ||
        (id === "potion" && currentBattle.playerHP >= currentBattle.playerMaxHP) ||
        (id === "battery" && currentBattle.playerSignal >= MAX_SIGNAL);
      button.addEventListener("click", () => {
        if (!currentBattle || currentBattle.arenaEncounter?.preview || battleFinished ||
            currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0 ||
            (id === "potion" && currentBattle.playerHP >= currentBattle.playerMaxHP) ||
            (id === "battery" && currentBattle.playerSignal >= MAX_SIGNAL) ||
            !(inventory[id]>0)) return;
        if(!playerConditionAllowsAction()||!useInventoryItem(id))return;
        let result = "";
        if (id === "potion") {
          const before = currentBattle.playerHP;
          currentBattle.playerHP = Math.min(currentBattle.playerMaxHP,
            before + Math.ceil(currentBattle.playerMaxHP * 0.30));
          const healed = currentBattle.playerHP - before;
          battleEffect("player", healed, "heal",false,"Healing Potion");
          updateBattleHealth();
          result = "used Healing Potion and recovered " + healed + " HP!";
        } else if (id === "battery") {
          const before = currentBattle.playerSignal;
          gainSignal("player", 35);
          moveVisual("player","Signal Battery");
          result = "used Signal Battery and gained " +
            (currentBattle.playerSignal - before) + " Signal!";
        } else if (id === "shield") {
          playerIsDefending = true;
          shieldCapsuleActive = true;
          battleEffect("player", null, "guard",false,"Shield Capsule");
          result = "used Shield Capsule for 75% damage protection against the next hit!";
        }
        battleItemsPanel.hidden = true;
        endPlayerTurn(currentBattle.player.name + " " + result);
      });
      battleItemsPanel.appendChild(button);
    }
    battleItemsButton.disabled = !inventoryWritable ||
      !["potion", "battery", "shield"].some(id => inventory[id] > 0);
    if (!battleItemsPanel.children.length) {
      const msg = document.createElement("p");
      msg.textContent = "No battle items available. Find more by scanning.";
      battleItemsPanel.appendChild(msg);
    }
    const close=document.createElement("button");close.type="button";close.textContent="Close item menu";close.onclick=()=>{battleItemsPanel.hidden=true;};battleItemsPanel.appendChild(close);
  }

  battleItemsButton.addEventListener("click", () => {
    if (!currentBattle || currentBattle.arenaEncounter?.preview || battleFinished) return;
    squadSwitchPanel.hidden=true;
    for(const id of ["overloadPanel","fieldMenu","turnTactics"])document.getElementById(id).open=false;
    battleItemsPanel.hidden = !battleItemsPanel.hidden;
    if (!battleItemsPanel.hidden) renderBattleItems();
  });

startBattleButton.addEventListener("click", () => startArenaBattle());

// The map passes an encounter ID only. All combatants, levels, item use,
// knockouts and rewards belong to the existing account's Arena.
// Story health is local to this account's journey. Store exact remaining HP by
// owned monster, so levelling, swapping slots and leaving town never cure damage.
function storyPartyKey(){
  return PUBLIC_BETA_CONTENT_LIMITS?"scanbornStoryPartyBetaV1":"scanbornStoryPartyV1";
}
function storyState(){
  const raw=gameStorage.getItem(storyPartyKey());
  const saved=JSON.parse(raw||'{"order":[],"hp":[]}');
  if(!Array.isArray(saved.order)||!Array.isArray(saved.hp))throw Error("Invalid story squad");
  const hp=new Map(saved.hp);
  for(const [code,n] of hp){
    if(!Number.isSafeInteger(n)||n<0)throw Error("Invalid story health");
  }
  const roster=activeMonsters().filter(m=>!m.donated&&!monsterBusy(m));
  let team=eligiblePresetTeam(saved.order);
  if(!team.length){
    const preset=selectedSquad.length?selectedSquad.map(m=>m.barcode):readSquadPresets()[chosenPresetSlot];
    team=eligiblePresetTeam(preset);
    if(!team.length)team=eligiblePresetTeam([firstBattleMonster()?.barcode,...roster.map(m=>m.barcode)]);
  }
  return {raw,hp,team,roster};
}
function writeStoryState(state){
  if(!collectionWritable||gameStorage.getItem(storyPartyKey())!==state.raw)return false;
  const known=new Set(collection.map(m=>m.barcode));
  const next=JSON.stringify({order:state.team.map(m=>m.barcode),hp:[...state.hp].filter(([key])=>known.has(key))});
  gameStorage.setItem(storyPartyKey(),next);
  state.raw=next;
  return true;
}
function storyHealth(state,monster,max){
  return Math.min(max,state.hp.get(monster.barcode)??max);
}
function storyParty(action="view",input){
  try{
    const state=storyState();
    const {roster,hp}=state;
    if(action==="order"){
      if(!Array.isArray(input)||!input.length||input.length>MAX_SQUAD_SIZE)return null;
      const team=eligiblePresetTeam(input);
      if(team.length!==input.length)return null;
      state.team=team;
      if(!writeStoryState(state))return null;
    }else if(action==="centre"){
      for(const m of state.team)hp.delete(m.barcode);
      if(!writeStoryState(state))return null;
    }else if(action==="potion"){
      const m=state.team.find(m=>m.barcode===input);
      if(!m||!inventoryWritable||!(inventory.potion>0))return null;
      const max=storyMaxHP(m,state.team),before=storyHealth(state,m,max);
      if(!before||before===max)return null;
      const old=state.raw;
      hp.set(input,Math.min(max,before+Math.ceil(max*.30)));
      if(!writeStoryState(state))return null;
      if(!useInventoryItem("potion")){
        if(old===null)gameStorage.removeItem(storyPartyKey());
        else gameStorage.setItem(storyPartyKey(),old);
        return null;
      }
    }else if(action!=="view")return null;
    const team=state.team;
    return {order:team.map(m=>m.barcode),potions:inventory.potion||0,
      roster:roster.map(m=>{
        const max=team.includes(m)?storyMaxHP(m,team):getMaxHP(m);
        return {code:m.barcode,name:m.name,...(m.radiant===true?{radiant:true}:{}),level:m.level,rare:m.rarity==="Mythical",hp:storyHealth(state,m,max),max};
      })};
  }catch(error){console.warn("Story squad unavailable",error);return null}
}
// The launcher checks objectives against its current story slot. Keep the
// receipt with equipment and inventory so a replay cannot re-award a quest.
function moonReward(id,mode="claim"){
  const grants={
    fisher:{coins:120},crystals:{items:{xp_charged:2}},nets:{items:{potion:3}},
    champion:{gear:"armour"},ruins:{items:{xp_refined:1,crystal:2,shield:1}}
  };
  if(typeof id!=="string"||!Object.hasOwn(grants,id)||!expansionWritable)return false;
  const gearCode="MOONWAKE-CHAMPION",grant=grants[id];
  const receipts=expansion.moonRewards??[];
  if(!Array.isArray(receipts))return false;
  const claimed=receipts.includes(id)||Boolean(grant.gear&&Object.hasOwn(expansion.claims,gearCode));
  if(mode==="has")return claimed;
  if(mode!=="claim"||claimed||!collectionWritable)return false;
  const next={...expansion,moonRewards:[...receipts,id]};
  try{
    // A second tab may have collected a reward since this frame started.
    const disk=JSON.parse(gameStorage.getItem(expansionKey)||"null");
    if(JSON.stringify(disk?.moonRewards??[])!==JSON.stringify(receipts))return false;
    if(grant.gear){
      if(disk?.claims?.[gearCode])return false;
      return saveExpansion({...next,claims:{...expansion.claims,[gearCode]:{kind:"equipment",gear:grant.gear,tier:2}}});
    }
    const key=grant.coins?economyKey:inventoryKey;
    const raw=gameStorage.getItem(key);
    let value;
    if(grant.coins){
      value=hunterCoins+grant.coins;
      if(!economyWritable||missionState.seekerPendingRank||!Number.isSafeInteger(value)||
        JSON.parse(raw??"0")!==hunterCoins)return false;
    }else{
      const plan=inventoryRewardPlan(grant.items,false);
      const saved=JSON.parse(raw??"{}");
      if(!plan.ok||itemIDs.some(key=>(saved[key]??0)!==inventory[key]))return false;
      value=plan.future;
    }
    gameStorage.setItem(key,JSON.stringify(value));
    if(!saveExpansion(next)){
      try{if(raw===null)gameStorage.removeItem(key);else gameStorage.setItem(key,raw);}
      catch(error){
        if(grant.coins)economyWritable=false;else inventoryWritable=false;
        saveNotice("Quest save interrupted. Check Save & Recovery.");
      }
      return false;
    }
    if(grant.coins){
      hunterCoins=value;
      document.querySelectorAll(".hunter-balance").forEach(el=>el.textContent=value+" HC");
    }else Object.assign(inventory,value);
    return true;
  }catch(error){console.warn("Moonwake reward unavailable",error);return false;}
}

function storyMaxHP(m,team){
  const balanced=team.length===3&&new Set(team.map(getBattleType)).size===3;
  const versatile=roleFormation(team)==="versatile";
  return Math.ceil(getMaxHP(m)*(balanced&&versatile?1.07:balanced||versatile?1.05:1));
}
function commitStoryHealth(battle){
  const state=battle?.arenaEncounter?.party;
  if(!state||!battle.arenaEncounter.finished)return;
  for(const [i,member] of battle.squad.entries()){
    const current=i===battle.activeSquadIndex?battle.playerHP:member.hp;
    state.hp.set(member.monster.barcode,Math.max(0,Math.min(member.maxHP,Math.floor(current))));
  }
  try{if(writeStoryState(state))return}catch(error){console.warn("Story health not saved",error)}
  saveNotice("Could not save story HP. Check Save & Recovery.");
}

function storyOpponentPlan(id){
  const encounters={
    riven:"Emberfang",dusk:"Riptalon",star:"Prismwing",deep:"Abyssalord",
    kiln:"Lavabastion",origin:"Solmystra",finale:"Krakenor",
    "duel:rivenReef":"Riptalon","duel:nella":"Voltrix","duel:sovereign":"Abyssalord",
    "duel:tyrant":"Infernodrake","duel:ranger":"Briarhorn","duel:oak":"Oaklord",
    "duel:sparSky":"Thundermaw","duel:raptor":"Thundoraptor",
    "duel:snowSpar":"Glacierfang","duel:titan":"Frosttitan",
    "duel:windSpar":"Zephyris","duel:tempest":"Tempestalon",
    "duel:ironSpar":"Ferravex","duel:archon":"Steelarchon",
    "duel:fenSpar":"Virofang","duel:scorpionyx":"Scorpionyx"
  };
  const wild=["Gustrel","Coralith","Razorfinn","Emberfang","Blazetail","Mossback","Briarhorn","Voltrix",
    "Thundermaw","Frosthorn","Glacierfang","Zephyris","Ferravex","Gearmantis","Virofang","Venomcoil"];
  // Match the 15 fixed, seeded squads shown in the road introductions.
  const routes=[
    "Gustrel Voltrix Ferravex","Razorfinn Blazetail Briarhorn","Blazetail Ferravex Frosthorn",
    "Briarhorn Frosthorn Razorfinn","Voltrix Razorfinn Zephyris","Frosthorn Ferravex Gustrel",
    "Zephyris Voltrix Frosthorn","Ferravex Razorfinn Gustrel","Virofang Zephyris Voltrix",
    "Razorfinn Voltrix Gustrel","Blazetail Razorfinn Frosthorn","Ferravex Zephyris Razorfinn",
    "Emberfang Voltrix Frosthorn","Prismwing Razorfinn Virofang","Solmystra Zephyris Voltrix"
  ];
  if(typeof id!=="string")return null;
  if(id==="pier:voltrix")return {id,title:"Barcode escape · Voltrix",names:["Voltrix"]};
  if(id==="pier:angler")return {id,title:"Route 1 · Angler Nori",trainer:"Angler Nori",
    names:["Tideclaw","Emberfang","Mossback"],maxLevel:20};
  if(id==="steps:coralith")return {id,title:"Barcode escape · Coralith",names:["Coralith"],maxLevel:21};
  if(id==="steps:diver")return {id,title:"Route 2 · Diver Oona",trainer:"Diver Oona",
    names:["Gustrel","Tideclaw","Mossback"],maxLevel:21};
  if(id==="steps:surfer")return {id,title:"Route 2 · Surfer Finnan",trainer:"Surfer Finnan",
    names:["Blazetail","Razorfinn","Voltrix"],maxLevel:21};
  if(id.startsWith("cut:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    if(id==="cut:blazetail")return {id,title:"Barcode escape · Blazetail",names:["Blazetail"],maxLevel:22};
    const rival={
      "cut:miner":["Miner Tova","Gravolith Ferravex Cragclaw"],
      "cut:stoker":["Stoker Bram","Cindercub Gearmantis Emberfang"],
      "cut:scout":["Scout Lyne","Gustrel Bouldrake Zephyris"]
    }[id];
    if(!rival)return null;
    const [trainer,squad]=rival;
    return {id,title:"Route 3 · "+trainer,trainer,names:squad.split(" "),maxLevel:22};
  }
  if(id.startsWith("copper:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    if(id==="copper:ferravex")return {id,title:"Barcode escape · Ferravex",names:["Ferravex"],maxLevel:47};
    const rival={
      "copper:pax":["Lineman Pax","Voltrix Gravolith Cindercub",44],
      "copper:kite":["Pilot Kite","Gustrel Zephyris Prismwing",45],
      "copper:brix":["Smith Brix","Blazetail Bouldrake Ferravex",46],
      "copper:pip":["Courier Pip","Luminala Terravex Gearmantis",47],
      "copper:sola":["Conductor Sola","Frosthorn Coralith Cragclaw",48]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 5 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("frost:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "frost:liv":["Skater Liv","Zephyris Razorfinn Frosthorn",51],
      "frost:bo":["Keeper Bo","Mossback Ferravex Luminala",52],
      "frost:jem":["Driller Jem","Cragclaw Gearmantis Bouldrake",53],
      "frost:nellie":["Pilot Nellie","Gustrel Prismwing Stormvex",54],
      "frost:sion":["Climber Sion","Terravex Blazetail Glacierfang",55],
      "frost:inga":["Warden Inga","Frosthorn Gearmantis Glacierfang",56]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Frostlock Pass · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("sky:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "sky:nia":["Postie Nia","Gustrel Mossback Emberfang",58,"Skyreach"],
      "sky:sol":["Kite Maker Sol","Prismwing Razorfinn Cragclaw",59,"Skyreach"],
      "sky:reed":["Pilot Reed","Zephyris Ferravex Stormvex",60,"Skyreach"],
      "sky:ora":["Glider Ora","Gustrel Luminala Blazetail",60,"Windway"],
      "sky:finn":["Navigator Finn","Riptalon Frosthorn Gearmantis",61,"Windway"],
      "sky:bea":["Engineer Bea","Voltrix Bouldrake Ferravex",61,"Windway"],
      "sky:lark":["Scout Lark","Zephyris Glacierfang Coralith",62,"Eye of the Storm"],
      "sky:vale":["Captain Vale","Stormvex Gearmantis Gustrel",63,"Eye of the Storm"]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel,area]=rival;
    return {id,title:area+" · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("bell:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "bell:esme":["Locksmith Esme","Ferravex Virofang Gearmantis","Emberdeep"],
      "bell:toby":["Porter Toby","Mossback Cragclaw Bouldrake","Emberdeep"],
      "bell:rafe":["Smith Rafe","Blazetail Gearmantis Steelarchon","Emberdeep"],
      "bell:gwen":["Diver Gwen","Riptalon Reefrazor Coralith","Emberdeep"],
      "bell:milo":["Courier Milo","Gustrel Zephyris Blazetail","Emberdeep"],
      "bell:vera":["Weaver Vera","Briarhorn Prismwing Elderbloom","Emberdeep"],
      "bell:jade":["Pilot Jade","Riptalon Gustrel Tempestalon","Emberdeep"],
      "bell:otto":["Potter Otto","Cindercub Cragclaw Gravolith","Emberdeep"],
      "bell:rae":["Welder Rae","Emberfang Ferravex Infernodrake","Emberdeep"],
      "bell:zed":["Keeper Zed","Frosthorn Glacierfang Frosttitan","Emberdeep"],
      "bell:dell":["Tuner Dell","Nebuloom Luminala Psionyx","Crucible"],
      "bell:otis":["Caster Otis","Bouldrake Terravex Tremormaw","Crucible"],
      "bell:ines":["Scribe Ines","Cindergeist Nebuloom Mourveil","Crucible"],
      "bell:fil":["Chimer Fil","Luminala Gearmantis Solmystra","Crucible"],
      "bell:quin":["Warden Quin","Cragclaw Scorpionyx Steelarchon","Crucible"],
      "bell:lux":["Ringer Lux","Emberfang Tideclaw Prismwing","Crucible"]
    }[id];
    if(!rival)return null;
    const [trainer,squad,area]=rival;
    return {id,title:area+" · "+trainer,trainer,names:squad.split(" "),maxLevel:100};
  }
  if(id.startsWith("quiet:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "quiet:faye":["Pilot Faye","Zephyris Riptalon Coralith",97,"The Undersea"],
      "quiet:brock":["Diver Brock","Cragclaw Razorfinn Glacierfang",97,"The Undersea"],
      "quiet:ada":["Rescuer Ada","Tideclaw Gustrel Mossback",97,"The Undersea"],
      "quiet:luke":["Engineer Luke","Gearmantis Cragclaw Steelarchon",98,"The Undersea"],
      "quiet:fern":["Medic Fern","Emberfang Luminala Elderbloom",98,"The Undersea"],
      "quiet:basil":["Collector Basil","Frosthorn Virofang Reefrazor",98,"The Undersea"],
      "quiet:ness":["Baker Ness","Cindercub Emberfang Infernodrake",99,"Old Genesis"],
      "quiet:rory":["Courier Rory","Riptalon Blazetail Tempestalon",99,"Old Genesis"],
      "quiet:cam":["Cadet Cam","Gravolith Ferravex Bouldrake",99,"Old Genesis"],
      "quiet:may":["Sailor May","Gustrel Coralith Riptalon",99,"Old Genesis"],
      "quiet:elio":["Archivist Elio","Cindergeist Psionyx Solmystra",100,"Signal Archive"],
      "quiet:nia":["Scribe Nia","Mourveil Mossback Nebuloom",100,"Signal Archive"],
      "quiet:lark":["Listener Lark","Terravex Zephyris Prismwing",100,"Signal Archive"],
      "quiet:ben":["Keeper Ben","Frosttitan Tideclaw Steelarchon",100,"Signal Archive"]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel,area]=rival;
    return {id,title:area+" · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("isles:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "isles:tavi":["Pilot Tavi","Zephyris Gearmantis Riptalon",95,"Starfall Isles"],
      "isles:elle":["Sailor Elle","Tideclaw Coralith Gustrel",95,"Starfall Isles"],
      "isles:koa":["Climber Koa","Gravolith Glacierfang Briarhorn",96,"Starfall Isles"],
      "isles:niah":["Baker Niah","Blazetail Mossback Cindergeist",96,"Starfall Isles"],
      "isles:obi":["Glider Obi","Gustrel Stormvex Tempestalon",97,"Starfall Isles"],
      "isles:ami":["Fisher Ami","Razorfinn Virofang Reefrazor",97,"Starfall Isles"],
      "isles:rue":["Painter Rue","Mourveil Emberfang Luminala",98,"Starfall Isles"],
      "isles:lynn":["Ranger Lynn","Terravex Frosthorn Elderbloom",98,"Starfall Isles"],
      "isles:nox":["Curator Nox","Cragclaw Psionyx Nebuloom",99,"Observatory"],
      "isles:iris":["Optician Iris","Luminala Ferravex Glacierfang",99,"Observatory"],
      "isles:otto":["Keeper Otto","Gearmantis Blazetail Steelarchon",100,"Observatory"],
      "isles:esme":["Scholar Esme","Nebuloom Bouldrake Frosttitan",100,"Observatory"]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel,area]=rival;
    return {id,title:area+" · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("port:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "port:bea":["Shipwright Bea","Ferravex Briarhorn Coralith",85,"Duskport"],
      "port:cato":["Diver Cato","Razorfinn Glacierfang Luminala",86,"Duskport"],
      "port:dell":["Sailor Dell","Gustrel Riptalon Terravex",87,"Duskport"],
      "port:mae":["Baker Mae","Cindercub Elderbloom Tremormaw",88,"Duskport"],
      "port:nico":["Lookout Nico","Zephyris Psionyx Stormvex",89,"Duskport"],
      "port:orin":["Pilot Orin","Voltrix Gearmantis Reefrazor",90,"Duskport"],
      "port:reva":["Keeper Reva","Prismwing Cindergeist Gravolith",91,"Clockworks"],
      "port:gus":["Fitter Gus","Bouldrake Steelarchon Blazetail",92,"Clockworks"],
      "port:lark":["Purser Lark","Mourveil Frosthorn Virofang",93,"Midnight Ferry"],
      "port:ves":["Captain Ves","Tideclaw Nebuloom Tempestalon",94,"Midnight Ferry"]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel,area]=rival;
    return {id,title:area+" · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("fen:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "fen:paz":["Boatwright Paz","Mossback Tideclaw Ferravex",78,"Glassfen"],
      "fen:lio":["Gardener Lio","Briarhorn Luminala Elderbloom",78,"Glassfen"],
      "fen:yara":["Diver Yara","Razorfinn Terravex Coralith",79,"Glassfen"],
      "fen:renn":["Reed Piper Renn","Zephyris Mourveil Gustrel",79,"Glassfen"],
      "fen:kiri":["Keeper Kiri","Virofang Blazetail Prismwing",80,"Glassfen"],
      "fen:teo":["Surveyor Teo","Voltrix Bouldrake Gearmantis",80,"Sunken Ruins"],
      "fen:marn":["Diver Marn","Riptalon Frosthorn Cindergeist",81,"Sunken Ruins"],
      "fen:jess":["Lensmaker Jess","Psionyx Prismwing Stormvex",81,"Sunken Ruins"],
      "fen:orin":["Archivist Orin","Nebuloom Smokewraith Gravolith",82,"Sunken Ruins"],
      "fen:vael":["Sentry Vael","Venomcoil Cragclaw Ferravex",82,"Glass Sanctum"],
      "fen:nell":["Miner Nell","Glacierfang Lavabastion Tremormaw",83,"Glass Sanctum"],
      "fen:iris":["Keeper Iris","Elderbloom Virofang Solmystra",83,"Glass Sanctum"]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel,area]=rival;
    return {id,title:area+" · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("rail:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "rail:wren":["Timekeeper Wren","Prismwing Gearmantis Luminala",68,"Ironveil"],
      "rail:ivo":["Driver Ivo","Bouldrake Blazetail Riptalon",68,"Ironveil"],
      "rail:pia":["Fitter Pia","Ferravex Cindercub Voltrix",69,"Ironveil"],
      "rail:orin":["Miner Orin","Cragclaw Gravolith Mossback",69,"Abandoned Railway"],
      "rail:jin":["Signalman Jin","Zephyris Mourveil Stormvex",70,"Abandoned Railway"],
      "rail:rosa":["Guard Rosa","Gearmantis Frosthorn Briarhorn",70,"Abandoned Railway"],
      "rail:zed":["Caster Zed","Cindergeist Ferravex Lavabastion",71,"Old Foundry"],
      "rail:uma":["Foreman Uma","Stormvex Cragclaw Gearmantis",71,"Old Foundry"]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel,area]=rival;
    return {id,title:area+" · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("vault:")){
    if(PUBLIC_BETA_CONTENT_LIMITS||!/^vault:(?:[0-9]|1[01])$/.test(id))return null;
    const n=Number(id.slice(6));
    const [trainer,squad]=[
      ["Roper Nell","Briarhorn Gearmantis Riptalon"],
      ["Bellmaker Pip","Frosthorn Voltrix Cragclaw"],
      ["Courier Ari","Gustrel Razorfinn Blazetail"],
      ["Diver Nia","Terravex Scorpionyx Aquavelle"],
      ["Keeper Bram","Mossback Steelarchon Glacierfang"],
      ["Pilot Sera","Virofang Stormvex Prismwing"],
      ["Watcher Hugo","Bouldrake Cindergeist Elderbloom"],
      ["Scribe Iris","Zephyris Pearlora Psionyx"],
      ["Warden Kai","Emberfang Venomcoil Frosttitan"],
      ["Lensmaker May","Monolithorn Thundermaw Mourveil"],
      ["Guard Len","Reefrazor Tempestalon Tremormaw"],
      ["Captain Etta","Tideclaw Luminala Infernodrake"]
    ][n];
    return {id,trainer,title:(n<8?"The Citadel":"Sky Vault")+" · "+trainer,names:squad.split(" "),maxLevel:100};
  }
  if(id.startsWith("dawn:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "dawn:lux":["Glider Lux","Gustrel Cindercub Virofang"],
      "dawn:kip":["Rigger Kip","Ferravex Cragclaw Razorfinn"],
      "dawn:raine":["Forecaster Raine","Frosttitan Aquavelle Thundermaw"],
      "dawn:sol":["Keeper Vale","Emberfang Psionyx Mossback"],
      "dawn:orin":["Diver Orin","Reefrazor Scorpionyx Volcanox"],
      "dawn:ness":["Navigator Ness","Pearlora Steelarchon Tempestalon"],
      // Riven reunites his partners from Genesis and the reef for the ascent.
      "dawn:riven":["Riven","Emberfang Riptalon Tempestalon"]
    }[id];
    if(!rival)return null;
    const [trainer,squad]=rival;
    return {id,title:"Route 15 · "+trainer,trainer,names:squad.split(" "),maxLevel:100};
  }
  if(id.startsWith("spring:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "spring:suki":["Keeper Suki","Briarhorn Gustrel Reefrazor"],
      "spring:jem":["Diver Jem","Bouldrake Voltrix Mossback"],
      "spring:enid":["Poet Enid","Nebuloom Luminala Cindercub"],
      "spring:teo":["Scout Teo","Terravex Emberfang Virofang"],
      "spring:remi":["Paddler Remi","Riptalon Zephyris Glacierfang"],
      "spring:bea":["Postie Bea","Gustrel Ferravex Stormvex"],
      "spring:kip":["Sorter Kip","Cragclaw Scorpionyx Blazetail"],
      "spring:faye":["Glazier Faye","Frosthorn Prismwing Cindergeist"],
      "spring:otso":["Polisher Otso","Monolithorn Razorfinn Psionyx"],
      "spring:lark":["Piper Lark","Virofang Gravolith Tempestalon"],
      "spring:dara":["Singer Dara","Smokewraith Coralith Elderbloom"],
      "spring:bo":["Locksmith Bo","Venomcoil Frosthorn Steelarchon"],
      "spring:oona":["Keeper Oona","Bouldrake Emberfang Mourveil"],
      "spring:seth":["Rigger Seth","Gearmantis Briarhorn Tremormaw"],
      "spring:june":["Pilot June","Glacierfang Stormvex Riptalon"],
      "spring:ash":["Mate Ash","Tideclaw Prismwing Monolithorn"]
    }[id];
    if(!rival)return null;
    const [trainer,squad]=rival;
    return {id,title:"The Wellspring · "+trainer,trainer,names:squad.split(" "),maxLevel:100};
  }
  if(id.startsWith("petal:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "petal:nellie":["Botanist Nellie","Mossback Virofang Luminala"],
      "petal:kit":["Lamplighter Kit","Cindercub Voltrix Smokewraith"],
      "petal:amari":["Boater Amari","Gustrel Cragclaw Razorfinn"],
      "petal:sylvie":["Florist Sylvie","Prismwing Frosthorn Elderbloom"],
      "petal:jiro":["Bellmaker Jiro","Ferravex Gravolith Blazetail"],
      "petal:maeve":["Archivist Maeve","Cindergeist Nebuloom Monolithorn"],
      "petal:jonas":["Keeper Jonas","Bouldrake Venomcoil Reefrazor"],
      "petal:isla":["Weaver Isla","Zephyris Coralith Gearmantis"],
      "petal:dev":["Observer Dev","Stormvex Mourveil Psionyx"],
      "petal:orla":["Pilot Orla","Terravex Riptalon Steelarchon"],
      "petal:hen":["Scribe Hen","Briarhorn Emberfang Glacierfang"],
      "petal:finn":["Ferryman Finn","Tideclaw Tremormaw Tempestalon"]
    }[id];
    if(!rival)return null;
    const [trainer,squad]=rival;
    return {id,title:"Route 14 · "+trainer,trainer,names:squad.split(" "),maxLevel:100};
  }
  if(id.startsWith("rift:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "rift:inez":["Diver Inez","Tideclaw Frosthorn Cindercub",98],
      "rift:moss":["Glazier Moss","Prismwing Cragclaw Luminala",98],
      "rift:wren":["Courier Wren","Gustrel Emberfang Briarhorn",98],
      "rift:ruy":["Driver Ruy","Gearmantis Bouldrake Cindergeist",99],
      "rift:lina":["Fitter Lina","Glacierfang Coralith Ferravex",99],
      "rift:bram":["Caster Bram","Blazetail Gravolith Steelarchon",99],
      "rift:ida":["Inspector Ida","Terravex Mourveil Psionyx",99],
      "rift:nell":["Rescuer Nell","Zephyris Mossback Riptalon",100],
      "rift:hal":["Keeper Hal","Virofang Stormvex Solmystra",100],
      "rift:roza":["Porter Roza","Razorfinn Tremormaw Nebuloom",100],
      "rift:cal":["Conductor Cal","Reefrazor Tempestalon Infernodrake",100]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 13 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("trench:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "trench:ada":["Diver Ada","Tideclaw Coralith Zephyris",96],
      "trench:beck":["Salvager Beck","Cragclaw Gearmantis Cindergeist",96],
      "trench:mira":["Medic Mira","Mossback Luminala Glacierfang",97],
      "trench:joss":["Pilot Joss","Gustrel Riptalon Stormvex",97],
      "trench:ren":["Engineer Ren","Voltrix Ferravex Blazetail",98],
      "trench:vera":["Biologist Vera","Virofang Elderbloom Razorfinn",98],
      "trench:sol":["Surveyor Sol","Gravolith Prismwing Terravex",99],
      "trench:tama":["Captain Tama","Reefrazor Emberfang Tempestalon",99],
      "trench:orin":["Keeper Orin","Frosthorn Bouldrake Steelarchon",100],
      "trench:lu":["Listener Lu","Mourveil Psionyx Nebuloom",100]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 12 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("shoals:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "shoals:nia":["Diver Nia","Coralith Zephyris Tideclaw",92],
      "shoals:bram":["Bellman Bram","Gearmantis Gravolith Gustrel",93],
      "shoals:liv":["Pilot Liv","Riptalon Frosthorn Stormvex",94],
      "shoals:orin":["Caller Orin","Luminala Mourveil Nebuloom",95],
      "shoals:suki":["Keeper Suki","Elderbloom Ferravex Solmystra",96],
      "shoals:pax":["Wickmaker Pax","Blazetail Cindergeist Voltrix",97],
      "shoals:vera":["Singer Vera","Razorfinn Glacierfang Psionyx",98],
      "shoals:sol":["Mapper Sol","Bouldrake Prismwing Tremormaw",99],
      "shoals:fin":["Courier Fin","Reefrazor Virofang Tempestalon",100]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 11 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("strait:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "strait:ada":["Purser Ada","Luminala Mossback Razorfinn",84],
      "strait:keel":["Diver Keel","Coralith Cragclaw Riptalon",85],
      "strait:faye":["Rigger Faye","Gearmantis Gustrel Ferravex",86],
      "strait:will":["Lookout Will","Prismwing Frosthorn Zephyris",87],
      "strait:pia":["Skipper Pia","Tideclaw Blazetail Stormvex",88],
      "strait:hugo":["Keeper Hugo","Emberfang Psionyx Solmystra",89],
      "strait:sera":["Pilot Sera","Voltrix Glacierfang Nebuloom",90],
      "strait:otto":["Ferryman Otto","Mourveil Cindergeist Reefrazor",91]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 10 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("marsh:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "marsh:lumi":["Lamplighter Lumi","Luminala Emberfang Voltrix",72],
      "marsh:nell":["Weaver Nell","Mossback Gearmantis Gustrel",73],
      "marsh:finn":["Frogwatcher Finn","Tideclaw Terravex Razorfinn",74],
      "marsh:bea":["Keeper Bea","Cindercub Virofang Prismwing",75],
      "marsh:luz":["Glazier Luz","Frosthorn Coralith Ferravex",76],
      "marsh:taro":["Bellringer Taro","Briarhorn Bouldrake Zephyris",77],
      "marsh:maia":["Warden Maia","Mourveil Venomcoil Stormvex",78]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 09 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("foundry:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "foundry:ada":["Spotter Ada","Zephyris Luminala Ferravex",63],
      "foundry:hugo":["Stoker Hugo","Cindercub Cindergeist Blazetail",64],
      "foundry:mei":["Welder Mei","Voltrix Gravolith Gearmantis",65],
      "foundry:kit":["Courier Kita","Gustrel Riptalon Prismwing",66],
      "foundry:otto":["Driver Otto","Bouldrake Cragclaw Lavabastion",67],
      "foundry:tess":["Inspector Tess","Stormvex Mourveil Ferravex",68]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 08 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("cloud:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "cloud:tavi":["Courier Tavi","Gustrel Emberfang Terravex",55],
      "cloud:zee":["Glider Zee","Zephyris Prismwing Frosthorn",56],
      "cloud:orris":["Observer Orris","Luminala Coralith Gearmantis",57],
      "cloud:veda":["Engineer Veda","Ferravex Cragclaw Voltrix",58],
      "cloud:bryn":["Captain Bryn","Glacierfang Blazetail Stormvex",59]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 07 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("aurora:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "aurora:fen":["Scout Fen","Gustrel Frosthorn Cindercub",49],
      "aurora:mari":["Medic Mari","Luminala Mossback Coralith",50],
      "aurora:kit":["Sledder Kito","Zephyris Cragclaw Blazetail",51],
      "aurora:orin":["Climber Orin","Gravolith Frosthorn Ferravex",52],
      "aurora:vale":["Archivist Vale","Terravex Emberfang Prismwing",53],
      "aurora:mask":["Masked Seeker","Prismwing Gearmantis Stormvex",54]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    const title=id==="aurora:mask"?"The Ghost Transmission":"Route 06";
    return {id,title:title+" · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("spire:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "spire:nia":["Gardener Nia","Mossback Luminala Briarhorn",46],
      "spire:otto":["Tram Guard Otto","Cragclaw Bouldrake Ferravex",47],
      "spire:lux":["Beacon Keeper Lux","Cindercub Prismwing Voltrix",48],
      "spire:din":["Mechanic Din","Terravex Gravolith Gearmantis",48],
      "spire:tesla":["Welder Tesla","Ferravex Blazetail Emberfang",49],
      "spire:ren":["Stargazer Ren","Luminala Frosthorn Prismwing",49],
      "spire:asha":["Pilot Asha","Gustrel Razorfinn Zephyris",50]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Stormspire · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("hollow:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "hollow:tess":["Nursery Hand Tess","Mossback Cindercub Coralith",40],
      "hollow:lev":["Tracker Lev","Terravex Gustrel Blazetail",41],
      "hollow:uma":["Herbalist Uma","Luminala Frosthorn Briarhorn",42],
      "hollow:elio":["Glider Elio","Zephyris Prismwing Emberfang",43],
      "hollow:nora":["Bellmaker Nora","Ferravex Gustrel Gearmantis",44],
      "hollow:aldan":["Warden Aldan","Gravolith Mossback Bouldrake",45]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Verdant Hollow · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("fern:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    if(id==="fern:briarhorn")return {id,title:"Barcode escape · Briarhorn",names:["Briarhorn"],maxLevel:36};
    const rival={
      "fern:lyle":["Forager Lyle","Mossback Gustrel Cindercub",34],
      "fern:hazel":["Ranger Hazel","Razorfinn Briarhorn Frosthorn",35],
      "fern:syl":["Keeper Syl","Luminala Prismwing Mossback",36],
      "fern:arlo":["Watcher Arlo","Gearmantis Zephyris Briarhorn",37]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Route 4 · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("fall:")){
    if(PUBLIC_BETA_CONTENT_LIMITS)return null;
    const rival={
      "fall:nix":["Courier Nix","Gustrel Cindercub Zephyris",30],
      "fall:orin":["Prospector Orin","Gravolith Terravex Cragclaw",30],
      "fall:mae":["Glassblower Mae","Emberfang Prismwing Blazetail",30],
      "fall:holt":["Driller Holt","Ferravex Bouldrake Gearmantis",34],
      "fall:iris":["Ranger Iris","Frosthorn Luminala Briarhorn",34]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Ember Crater · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  if(id.startsWith("moon:")){
    const rival={
      "moon:aya":["Angler Aya","Tideclaw Gustrel Blazetail",22],
      "moon:ivo":["Diver Ivo","Razorfinn Mossback Frosthorn",22],
      "moon:lux":["Warden Lux","Luminala Voltrix Gearmantis",24],
      "moon:sol":["Warden Solan","Ferravex Zephyris Riptalon",24]
    }[id];
    if(!rival)return null;
    const [trainer,squad,maxLevel]=rival;
    return {id,title:"Moonwake Reef · "+trainer,trainer,names:squad.split(" "),maxLevel};
  }
  const route=/^route:([0-9]|1[0-4])(?::([1-9]))?$/.exec(id);
  if(route){
    const i=Number(route[1]),slot=Number(route[2]||0);
    if((PUBLIC_BETA_CONTENT_LIMITS&&i>=2)||slot>=2+Math.round(8*i/14))return null;
    // Keep Flint's original team. With the six side trails, the sixteen
    // Dawn Ascent teams now feature every non-mythical species exactly once.
    if(i===14){
      const [trainer,squad]=[
        [rivalTrainerNames[2],routes[14]],
        ["Tactician Nova","Bouldrake Mourveil Stormvex"],
        ["Courier Ash","Luminala Terravex Tideclaw"],
        ["Sailor Kit","Gearmantis Blazetail Venomcoil"],
        ["Ranger Fern","Cindergeist Frosthorn Coralith"],
        ["Pilot Sol","Briarhorn Infernodrake Riptalon"],
        ["Miner Alba","Nebuloom Smokewraith Gravolith"],
        ["Guide Lark","Tidalume Glacierfang Tremormaw"],
        ["Scout Rowan","Prismwing Monolithorn Elderbloom"],
        ["Captain Mira","Abyssalord Lavabastion Astralume"]
      ][slot];
      return {id,title:"Route 15 · "+trainer,trainer,names:squad.split(" "),maxLevel:100};
    }
    const rivals=[...rivalTrainerNames,"Courier Ash","Sailor Kit","Ranger Fern","Pilot Sol","Miner Alba","Guide Lark"];
    const trainer=rivals[(i%4+slot)%rivals.length];
    const names=routes[(i+slot)%routes.length].split(" ");
    return {id,title:"Route "+(i+1)+" · "+trainer,trainer,names,maxLevel:20+i};
  }
  if(/^escape:(?:[0-9]|1[0-5])$/.test(id)){
    const i=Number(id.slice(7));
    if(PUBLIC_BETA_CONTENT_LIMITS&&i>=3)return null;
    const name=["Cindercub","Stormvex","Reefrazor","Cragclaw","Blazetail","Gearmantis","Tremormaw","Thundermaw",
      "Venomcoil","Mourveil","Smokewraith","Nebuloom","Riptalon","Bouldrake","Scorpionyx","Tempestalon"][i];
    return {id,title:"Barcode escape · "+name,names:[name]};
  }
  if(id.startsWith("wild:")){
    const name=id.slice(5);
    if(!wild.includes(name)||PUBLIC_BETA_CONTENT_LIMITS&&wild.indexOf(name)>=3)return null;
    return {id,title:"Sighting · "+name,names:[name]};
  }
  if(!Object.hasOwn(encounters,id))return null;
  if(PUBLIC_BETA_CONTENT_LIMITS&&!["riven","duel:rivenReef","duel:nella","duel:sovereign"].includes(id))return null;
  const boss=["duel:sovereign","duel:tyrant","duel:oak","duel:raptor","duel:titan","duel:tempest",
    "duel:archon","duel:scorpionyx","dusk","star","deep","kiln","origin","finale"].includes(id);
  const name=encounters[id];
  if(id==="duel:titan")return {id,title:"Guardian · "+name,names:[name],maxLevel:56,boss};
  if(id==="duel:tempest")return {id,title:"Guardian · "+name,names:[name],maxLevel:63,boss};
  if(id==="duel:scorpionyx")return {id,title:"Guardian · "+name,names:[name],maxLevel:84,boss};
  if(id==="star"||id==="deep"||id==="kiln"||id==="origin"||id==="finale")return {id,title:"Guardian · "+name,names:[name],maxLevel:100,boss};
  if(id==="dusk")return {id,title:"Guardian · "+name,names:[name],maxLevel:92,boss};
  if(id==="duel:archon")return {id,title:"Guardian · "+name,names:[name],maxLevel:72,boss};
  return {id,title:id==="riven"?"Riven · Emberfang":(boss?"Guardian · ":"Duel · ")+name,names:[name],boss};
}

function practicePartner({familyId="water",name="Tideclaw"}={}){
  const partner={barcode:"ARENA-PRACTICE",familyId,name,level:50,xp:0,rarity:"Common",attack:1,defence:1};
  updateMonsterForm(partner);
  return partner;
}

function startStoryBattle(id,finished,preview=false){
  const plan=storyOpponentPlan(id);
  if(!plan||typeof finished!=="function"||(!preview&&!collectionWritable)||onlineNativeActive||
     scannerRevealActive||scannerStarting||scannerBusy||secureWildPending()||
     pendingWildEncounter||expansion.pendingWildBarcode||
     (currentSection==="battleSection"&&currentBattle&&!battleFinished&&battleArena.style.display==="block"))return false;
  // A fainted lead still follows the player. Only healthy members enter combat.
  let team,party;
  if(preview){
    // A chapter preview can be played before First Hunt. No collection
    // member, item, XP or chapter checkpoint may be consumed or earned.
    team=[practicePartner()];
  }else{
    try{party=storyState()}catch{return false}
    team=party.team.filter(m=>storyHealth(party,m,getMaxHP(m))>0);
    plan.party=party;
    if(!team.length)return false;
  }
  return launchArenaEncounter(plan,team,finished,preview);
}

function canStartLegendaryTrial(monster){
  return collectionWritable&&collection.includes(monster)&&!monster.reserved&&!monsterBusy(monster)&&
    monster.rarity==="Epic"&&monster.level===100&&isMasterTrained(monster)&&
    masteryRank(monster).name==="Master"&&bondRank(monster)==="Inseparable"&&
    ordinaryFamilies.some(f=>f.id===monster.familyId&&f.forms.some(form=>form.name===monster.name))&&
    !onlineNativeActive&&!scannerRevealActive&&!scannerStarting&&!scannerBusy&&!secureWildPending()&&
    !pendingWildEncounter&&!expansion.pendingWildBarcode&&
    !(currentBattle&&!battleFinished&&battleArena.style.display==="block");
}
function startLegendaryTrial(monster,finished){
  if(typeof finished!=="function"||!canStartLegendaryTrial(monster))return false;
  // A fresh duel uses the actual partner and a separate mirror. Reuse the
  // sandboxed arena path so retries never spend items or grant side rewards.
  const legendaryTrial={
    finished,turns:[],radiant:monster.radiant===true,
    record(key){this.turns.at(-1).move=key;}
  };
  return launchArenaEncounter({
    id:"legendary",title:"Legendary Trial · "+monster.name,names:[monster.name],maxLevel:100,legendaryTrial
  },[monster],null,true);
}
function legendaryTrialResult(battle){
  const rounds=battle.arenaEncounter.legendaryTrial.turns;
  return {
    species:battle.player.name,turns:battle.turn,playerHP:battle.playerHP,enemyHP:battle.enemyHP,
    playerMaxHP:battle.playerMaxHP,enemyMaxHP:battle.enemyMaxHP,
    moves:rounds.map(r=>r.move),
    // Net change includes counterattacks, healing and residual condition damage.
    damage:rounds.map((round,i)=>round.hp-(rounds[i+1]?.hp??battle.enemyHP))
  };
}

function launchArenaEncounter(plan,team,finished,preview){
  const id=plan.id||"practice";
  // The original route levels and guardian level serve as ceilings.
  // A trained squad can outlevel them. Riven keeps the recorded Lv 1 foe.
  const level=id==="riven"?1:Math.min(team[0].level,plan.maxLevel??50);
  // Apply the regular duel adjustment to later route escapes.
  const soloDuel=team.length===1&&(id.startsWith("duel:")||id==="dusk"||id==="star"||id==="deep"||id==="kiln"||id==="origin"||id==="finale"||id==="steps:coralith"||id==="cut:blazetail"||
    id==="fern:briarhorn"||id==="copper:ferravex"||id==="escape:5");
  // A solo Tideclaw can face both early Thunder escapes before a second scan.
  const soloEscape=team.length===1&&(id==="pier:voltrix"||id==="escape:1");
  // Tideclaw takes extra Thunder damage and both of its basic attacks are resisted.
  const soloRaptor=soloDuel&&id==="duel:raptor"&&team[0].name==="Tideclaw";
  // Aqua counters Frosttitan's secondary Earth type in both directions.
  const soloTitan=soloDuel&&id==="duel:titan"&&team[0].name==="Tideclaw";
  const soloTempest=soloDuel&&id==="duel:tempest"&&team[0].name==="Tideclaw";
  const soloNella=soloDuel&&id==="duel:nella";
  // A lone Tideclaw still faces all three foes on roads with Thunder counters.
  let soloTrainer=id==="moon:lux" ? .59 : .65;
  if(team[0].name==="Tideclaw"){
    if(id==="route:2:2")soloTrainer=.56;
    if(id==="route:3:1"||id==="route:3:3")soloTrainer=.53;
  }
  const pressure=plan.trainer?[0,soloTrainer,.80,1][team.length]:soloEscape ? .40 : soloNella ? .50 : soloRaptor ? .46 : soloTitan ? .86 : soloTempest ? .58 : soloDuel ? .70 : 1;
  const relief=id==="riven" ? .18 : soloEscape ? .50 : soloNella ? .40 : soloRaptor ? .35 : soloDuel ? .20 : 0;
  // The optional summit rematch asks a little more of a full squad.
  // A lone starter still gets the normal solo trainer adjustment.
  const hpScale=(id==="dawn:riven"?[0,.30,.60,.95]:[0,.30,.55,.82])[team.length];
  const foes=plan.names.map((name,index)=>{
    const family=families.find(f=>f.forms.some(form=>form.name===name));
    if(!family)return null;
    const monster={familyId:family.id,name,level,rarity:family.id.startsWith("myth")?"Mythical":"Common",
      barcode:index?"BATTLE OPPONENT "+index:"BATTLE OPPONENT",xp:0};
    if(plan.legendaryTrial){
      monster.rarity="Legendary";
      monster.radiant=plan.legendaryTrial.radiant;
    }
    const stats=monsterStats(monster,0);
    monster.attack=stats.attack;monster.defence=stats.defence;
    updateMonsterForm(monster);
    // Preserve the full trainer lineup even for a player with only a starter.
    const maxHP=Math.ceil(getMaxHP(monster)*hpScale);
    return {monster,maxHP,hp:maxHP,signal:20,guard:false};
  });
  if(foes.some(m=>!m))return false;
  selectedStoryTrial=selectedRegion=null;
  towerSelected=championshipSelected=rivalModeSelected=developerPracticeSelected=false;
  window.showSection("battleSection");
  if(currentSection!=="battleSection")return false;
  const arenaEncounter={...plan,foes,finished,preview,pressure,relief};
  const previous=selectedSquad;
  try{
    selectedSquad=team;
    selectedBattleMonster=team[0];
    startArenaBattle(false,arenaEncounter);
    return currentBattle?.arenaEncounter===arenaEncounter;
  }finally{
    // A temporary battle must not change the player's prepared Arena squad.
    selectedSquad=previous;
    selectedBattleMonster=previous[0]||null;
  }
}

window.addEventListener?.("pagehide",()=>commitStoryHealth(currentBattle));

function settleArenaEncounter(battle,won){
  const encounter=battle?.arenaEncounter;
  if(encounter?.legendaryTrial&&battle!==currentBattle)delete battleArena.dataset.legendaryTrial;
  if(!encounter?.finished)return;
  commitStoryHealth(battle);
  const finished=encounter.finished;
  encounter.finished=null;
  try{finished(won);}catch(error){console.error("Story checkpoint failed",error);}
}

function startArenaBattle(tutorial = false, arenaEncounter = null) {
  if(!tutorial&&secureWildPending()){void startSecureWild();return;}
  if(!tutorial&&secureWild&&pendingWildEncounter&&!pendingWildEncounter.secret&&secureWildMode!=="disabled"){
    void refreshSecureWild().then(()=>{if(secureWildPending())window.showSection("battleSection");else if(secureWildMode==="disabled")startArenaBattle(false);else battleLog.textContent="Legacy encounter needs reconciliation before battle.";}).catch(()=>{battleLog.textContent="Reconnect to verify the wild encounter.";});
    return;
  }
  const wildEncounter = tutorial ? null : pendingWildEncounter;
  const developerPractice = !tutorial && !wildEncounter && authorizedDeveloperTest && developerPracticeSelected;
  if(towerSelected&&!pendingWildEncounter&&(PUBLIC_BETA_CONTENT_LIMITS||!championshipWins||!expansionWritable||selectedSquad.length!==3))return;
  if(!tutorial&&!wildEncounter&&selectedRegion!==null&&!campaignRegionAvailable(selectedRegion)){battleLog.textContent="This region is reserved for the full release.";return;}
  if(selectedSquad.some(monster => monster.reserved || onExpedition(monster))){renderBattleSelection();return;}
  if (championshipSelected && !pendingWildEncounter && (!championshipUnlocked() || selectedSquad.length !== 3)) return;
  if (!selectedBattleMonster) {
    battleLog.textContent = "Please select a Scanborn first!";
    return;
  }

  if(!tutorial&&!wildEncounter&&selectedStoryTrial!==null&&(!storyTrialUnlocked(selectedStoryTrial)||barcodeClaimed(storyTrialCode(selectedStoryTrial)))){selectedStoryTrial=null;renderBattleSelection();return;}
  stopEasyBattle(currentBattle,"");
  battleSetup.style.display = "none";
  battleArena.style.display = "block";
  globalThis.window?.scrollTo?.(0,0);
  document.getElementById("battleTypeLegend").hidden = false;
  document.getElementById("firstBattleTip").hidden = !tutorial;
  battleResult.style.display = "none";
  battleResultArtwork.replaceChildren();
  battleControls.style.display = "grid";
  document.getElementById("turnTactics").open=false;
  document.getElementById("overloadPanel").open=false;
  document.getElementById("fieldMenu").open=false;
  battleFinished = false;
  resetBattleEndPresentation();
  const startingTurnStatus=document.getElementById("battleTurnStatus");
  if(startingTurnStatus)startingTurnStatus.textContent="Your turn — choose a move";
  playerIsDefending = false;
  shieldCapsuleActive = false;
  battleItemsPanel.hidden = true;
  squadSwitchPanel.hidden = true;
  battleItemsButton.disabled = !!arenaEncounter?.preview || !inventoryWritable ||
    !["potion", "battery", "shield"].some(id => inventory[id] > 0);

  const specialUnlocked = selectedBattleMonster.level >= 50;
  specialButton.hidden = !specialUnlocked;
  specialHelp.hidden = false;
  if(!specialUnlocked)specialHelp.textContent="Special ability locked · Reach Level 50 ("+(50-selectedBattleMonster.level)+" levels remaining).";
  if (specialUnlocked) {
    const ability = specialAbilities[selectedBattleMonster.familyId];
    specialButton.textContent = "SPECIAL: " + ability.name.toUpperCase();
    specialHelp.textContent = "⭐ " + ability.description + " (once per battle)";
  }

  const practiceSquad=developerPractice?makeDeveloperPracticeSquad(selectedSquad):null;
  const enemy = arenaEncounter?.foes[0].monster || (practiceSquad?practiceSquad[0].monster:generateBattleOpponent(selectedBattleMonster));
  if (tutorial) {
    const matchingFamilies = ordinaryFamilies.filter(family =>
      family.id !== selectedBattleMonster.familyId && getBattleType(family.id) === getBattleType(selectedBattleMonster));
    enemy.familyId = matchingFamilies[Math.floor(Math.random()*matchingFamilies.length)]?.id ||
      ordinaryFamilies.find(f=>elementMultiplier(selectedBattleMonster.familyId,f.id)===2).id;
    enemy.level = selectedBattleMonster.level;
    enemy.rarity = "Common";
    updateMonsterForm(enemy);
  }
  // Wild barcode encounters always stay a single-monster battle.
  const regionIndex = !wildEncounter ? selectedRegion : null;
  const championship = !wildEncounter && championshipSelected;
  const towerFloor=!wildEncounter&&towerSelected?towerBest()+1:0;
  const storyTrial=!tutorial&&!wildEncounter&&selectedStoryTrial!==null?selectedStoryTrial:null;
  const trainerBattle = !wildEncounter &&
    (storyTrial!==null||developerPractice || towerFloor || championship || rivalModeSelected || regionIndex !== null);
  if (regionIndex !== null) {
    const region = regions[regionIndex];
    const match = ordinaryFamilies.filter(f => getBattleType(f.id) === region.id);
    // The region leader is always the matching combat type.
    enemy.familyId = match[Math.floor(Math.random() * match.length)].id;
    updateMonsterForm(enemy);
  }
  const standardBattle = !arenaEncounter && !tutorial && !wildEncounter && !trainerBattle;
  const standardNumber = standardBattle && standardCleared()<campaignLadderLimit ? standardCleared()+1 : 0;
  const standardReplay=standardBattle&&standardCleared()>=campaignLadderLimit?selectedReplayStage():0;
  if(standardBattle){
    const stage=standardStage(standardNumber||standardReplay||campaignLadderLimit);
    setLadderSpecies(enemy,stage.type,Math.floor((stage.number-1)/standardTypes.length));
    enemy.level=stage.level;
    enemy.rarity=standardNumber&&standardNumber%25===0?(standardNumber>=300?"Epic":standardNumber>=100?"Rare":"Uncommon"):"Common";
    const stats=monsterStats(enemy,0);
    enemy.attack=stats.attack;enemy.defence=stats.defence;
  }
  const rivalSquad = arenaEncounter?.trainer ? arenaEncounter.foes : practiceSquad || (trainerBattle
    ? makeRivalSquad(selectedBattleMonster, enemy) : null);
  if(storyTrial!==null){
    const trial=storyTrials[storyTrial];rivalSquad.length=trial.types.length;
    rivalSquad.forEach((member,i)=>{const m=member.monster;m.level=trial.level;m.rarity=storyTrial>=4?"Rare":"Common";setLadderSpecies(m,trial.types[i],storyTrial+i);const stats=monsterStats(m,0);m.attack=stats.attack;m.defence=stats.defence;member.hp=member.maxHP=Math.ceil(getMaxHP(m)*[.85,.85,.70,.84,.90,1.25][storyTrial]);if(storyTrial===5&&i===2){member.boss=true;member.bossTitle="VEYR’S FINAL GUARDIAN";member.bossMove="CONTROL NOVA";member.awakened=false;}});
  }
  const rivalLadder=!tutorial&&!wildEncounter&&rivalModeSelected&&!championship&&!towerFloor&&regionIndex===null;
  const rivalNumber=rivalLadder&&rivalCleared()<campaignLadderLimit?rivalCleared()+1:0;
  const rivalReplay=rivalLadder&&rivalCleared()>=campaignLadderLimit?selectedReplayStage():0;
  if(rivalLadder&&rivalSquad){
    const number=rivalNumber||rivalReplay||campaignLadderLimit;
    const stage=rivalStage(number);
    // Modest ladder-only relief retains the existing rising difficulty curve.
    // Encounter-specific relief for trainers 233 and 277: preserve their species,
    // levels, types and rewards while correcting spikes for basic strategies.
    const encounterRelief=number===277?.80:number===233?.90:1;
    const hpScale=.92*encounterRelief*(number<=25 ? .74+.08*(number-1)/24 : .82+.30*(number-25)/375);
    rivalSquad.forEach((member,i)=>{
      const m=member.monster;
      m.level=stage.level;
      m.rarity=stage.level>=75?"Rare":stage.level>=40?"Uncommon":"Common";
      setLadderSpecies(m,stage.types[i],number-1+i*5);
      const stats=monsterStats(m,0);
      m.attack=stats.attack;m.defence=stats.defence;
      member.hp=member.maxHP=Math.ceil(getMaxHP(m)*hpScale);
    });
  }
  if (regionIndex !== null) {
    const region = regions[regionIndex];
    const matches = ordinaryFamilies.filter(f => getBattleType(f.id) === region.id);
    // Two region-themed creatures, one off-type rival for tactical variety.
    const second = matches.find(f => f.id !== enemy.familyId) || matches[0];
    rivalSquad[1].monster.familyId = second.id;
    updateMonsterForm(rivalSquad[1].monster);
    rivalSquad[2].monster.familyId =
      families.find(f => getBattleType(f.id) !== region.id).id;
    updateMonsterForm(rivalSquad[2].monster);
    // Four small increments of difficulty; no impact on normal battles.
    const scale = 1 + regionIndex * 0.045;
    // The first region is the introduction to gauntlets. Offset the stronger
    // high-level AI gradually after its recommended level 25, capped at 7%.
    // Preserve the regional boss, attacks, levels and later regions.
    const openingRelief=regionIndex===0?1-.07*Math.min(1,Math.max(0,(selectedBattleMonster.level-25)/25)):1;
    rivalSquad.forEach(member => {
      member.monster.attack = Math.ceil(member.monster.attack * scale);
      member.maxHP = Math.ceil(getMaxHP(member.monster)*.82*scale*openingRelief);
      member.hp = member.maxHP;
    });
  }
  if (regionIndex !== null) {
    const region = regions[regionIndex];
    const boss = generateBattleOpponent(selectedBattleMonster);
    boss.familyId = region.bossFamily;
    boss.level = Math.max(25, boss.level);
    updateMonsterForm(boss);
    // Bigger than a regular rival, but never stronger than the
    // three-on-three battles players already know.
    boss.attack = Math.max(1, Math.round(boss.attack * 0.78));
    boss.defence = Math.max(1, Math.round(boss.defence * 0.90));
    const maxHP = Math.ceil(getMaxHP(boss) * (1.07 + regionIndex * 0.035));
    rivalSquad.push({monster:boss, hp:maxHP, maxHP, signal:25, guard:false,
      boss:true, bossTitle:region.bossTitle, bossMove:region.bossMove,
      awakened:false});
  }
  if (championship) {
    const types = ["water", "fire", "earth", "electric"];
    rivalSquad.forEach((member, index) => {
      member.monster.familyId = families.find(f => getBattleType(f.id) === types[index]).id;
      member.monster.attack = Math.ceil(member.monster.attack * 1.16);
      updateMonsterForm(member.monster);
      member.maxHP = Math.ceil(getMaxHP(member.monster) * 1.18);
      member.hp = member.maxHP;
    });
    const boss = generateBattleOpponent(selectedBattleMonster);
    boss.familyId = "electric";
    boss.level = Math.max(25, boss.level);
    boss.attack = Math.ceil(boss.attack * 1.05);
    updateMonsterForm(boss);
    const maxHP = Math.ceil(getMaxHP(boss) * 1.35);
    rivalSquad.push({monster:boss, hp:maxHP, maxHP, signal:25, guard:false,
      boss:true, bossTitle:"GRAND CHAMPION", bossMove:"CHAMPION NOVA", awakened:false});
  }
  if(towerFloor){
    // Introduce the switching compensation gradually over the first 25 floors.
    // Floor 1 retains its original HP scale; floors 25+ retain the 2% adjustment.
    const openingRamp=Math.min(1,Math.max(0,(towerFloor-1)/24));
    const scale=(1+Math.min(towerFloor,100)*.0055)*(1+(1.02-1)*openingRamp);
    rivalSquad.forEach((member,index)=>{
      const guardian=towerFloor%5===0&&index===2;
      member.hp=member.maxHP=Math.ceil(member.maxHP*scale*(guardian?1.15:1));
      if(guardian){
        member.boss=true;
        member.bossTitle="TOWER GUARDIAN";
        member.bossMove="TOWER NOVA";
        member.awakened=false;
      }
    });
  }
  const secretCode=wildEncounter?.secret ? wildEncounter.barcode : null;
  if (wildEncounter) {
    championshipSelected = false; towerSelected=false;
    // Keep normal battle difficulty, while preserving the identity of the
    // wild creature revealed by the scanned barcode.
    enemy.familyId = wildEncounter.enemy.familyId;
    enemy.rarity = wildEncounter.enemy.rarity;
    if(secretCode){enemy.level=Math.max(25,enemy.level);enemy.attack=Math.ceil(enemy.attack*1.15);enemy.defence=Math.ceil(enemy.defence*1.1);}
    updateMonsterForm(enemy);
    if(wildEncounter.secret) pendingWildEncounter = null;
  }
  const formation=roleFormation(selectedSquad);
  const bonusTypes = new Set(selectedSquad.map(getBattleType));
  const balanced = selectedSquad.length === 3 && bonusTypes.size === 3;
  const unified = selectedSquad.length === 3 && bonusTypes.size === 1;
  // Both formation bonuses share a 7% ceiling, applied before rounding.
  const roleBalance=formation==="versatile";
  const hpFactor=balanced&&roleBalance?1.07:balanced||roleBalance?1.05:1;
  const squad = selectedSquad.map(monster => {
    const maxHP = Math.ceil(getMaxHP(monster)*hpFactor);
    return {monster, maxHP, hp:maxHP, signal: (unified ? 30 : 20)+(formation==="mastery"?10:0)+Math.round(100*(gearFor(monster,"amplifier")+geneBonus(monster,"Focused"))),
      specialUsed:false};
  });
  const lead = squad[0];
  if(arenaEncounter?.party){
    for(const member of squad)member.hp=storyHealth(arenaEncounter.party,member.monster,member.maxHP);
  }
  if(arenaEncounter?.drill?.hp!=null)lead.hp=arenaEncounter.drill.hp;
  // Ease the opening stretch for players who have only their starter.
  // Practice battles after clearing the ladder have standardNumber zero.
  const starterRelief=arenaEncounter ? arenaEncounter.relief : standardNumber>0&&standardNumber<=25&&squad.length===1
    ? .18*Math.min(1,(26-standardNumber)/14) : 0;
  // Round Standard HP down so even the final starter-relief stage removes at least one HP.
  // Outside Standard, preserve the original encounter-specific HP multipliers.
  const enemyMaxHP = tutorial ? Math.ceil(Math.min(getMaxHP(enemy), lead.maxHP) * 0.9) :
    arenaEncounter?.legendaryTrial ? Math.ceil(getMaxHP(enemy)*1.15) :
    rivalSquad ? rivalSquad[0].maxHP :
    arenaEncounter?.id==="duel:tyrant" ? Math.ceil(getMaxHP(enemy)*1.5*(1-starterRelief)) :
    arenaEncounter?.id==="duel:titan" ? Math.ceil(getMaxHP(enemy)*2.20*(1-starterRelief)) :
    arenaEncounter?.id==="duel:tempest" ? Math.ceil(getMaxHP(enemy)*2*(1-starterRelief)) :
    arenaEncounter?.id==="duel:scorpionyx" ? Math.ceil(getMaxHP(enemy)*2.5*(1-starterRelief)) :
    arenaEncounter?.id==="kiln" ? Math.ceil(getMaxHP(enemy)*3*(1-starterRelief)) :
    arenaEncounter?.id==="finale" ? Math.ceil(getMaxHP(enemy)*3.5*(1-starterRelief)) :
    arenaEncounter?.id==="origin" ? Math.ceil(getMaxHP(enemy)*3.3*(1-starterRelief)) :
    arenaEncounter?.id==="deep" ? Math.ceil(getMaxHP(enemy)*2.8*(1-starterRelief)) :
    arenaEncounter?.id==="star" ? Math.ceil(getMaxHP(enemy)*2.6*(1-starterRelief)) :
    arenaEncounter?.id==="dusk" ? Math.ceil(getMaxHP(enemy)*2.5*(1-starterRelief)) :
    arenaEncounter?.id==="duel:archon" ? Math.ceil(getMaxHP(enemy)*2.3*(1-starterRelief)) :
    arenaEncounter?.id==="duel:raptor" ? Math.ceil(getMaxHP(enemy)*1.3*(1-starterRelief)) :
    arenaEncounter?.id==="duel:oak" ? Math.ceil(getMaxHP(enemy)*1.22*(1-starterRelief)) :
    standardBattle || arenaEncounter ? Math.max(1,Math.floor(getMaxHP(enemy)*(1-starterRelief))) :
    Math.ceil(getMaxHP(enemy)*(secretCode?1.5:1.08));
  currentBattle = {
    tutorial,
    arenaEncounter,
    storyTrial,
    developerPractice:developerPractice||!!arenaEncounter?.preview,
    wildEncounter:!!wildEncounter,
    mandatoryWildBarcode:wildEncounter&&!wildEncounter.secret?wildEncounter.barcode:null,
    standardNumber,
    rivalNumber,
    rivalLadder,
    replayStage:standardReplay||rivalReplay,
    player: lead.monster,
    overload:{charge:0,used:null},
    xpLedger:new Map(),
    masteryParticipants:new Set([lead.monster.barcode]),
    enemy,
    squad,
    rivalSquad,
    rivalName: arenaEncounter?.trainer || (trainerBattle
      ? storyTrial!==null ? storyTrials[storyTrial].name : developerPractice ? "Developer Test Opponent" : championship ? "Champion Astra" : regionIndex !== null ? regions[regionIndex].trainer :
        rivalTrainerNames[Math.floor(Math.random() * rivalTrainerNames.length)]
      : null),
    regionIndex,
    championship,
    towerFloor,
    secretCode,
    activeRivalIndex: 0,
    activeSquadIndex: 0,
    playerMaxHP:lead.maxHP,
    enemyMaxHP,
    playerHP: lead.hp,
    enemyHP: enemyMaxHP,
    playerSignal: lead.signal,
    enemySignal: tutorial ? 0 : 20,
    enemyGuard: false,
    specialUsed: false,
    turn: 1
  };

  if(arenaEncounter?.id==="duel:sovereign")currentBattle.moon={phase:1,turn:0};
  if(arenaEncounter?.id==="duel:tyrant")currentBattle.crater={phase:1,turn:0,next:2,last:0,surge:false,exposed:false};
  if(arenaEncounter?.id==="duel:titan")currentBattle.frost={phase:1,turn:0,next:2,last:0,shard:0};
  if(arenaEncounter?.id==="duel:tempest")currentBattle.tempest={phase:1,turn:0,state:null,dives:0,gusts:0,bonus:0};
  if(arenaEncounter?.id==="duel:scorpionyx")currentBattle.fen={phase:1,turn:0,state:null,petal:false,echo:false,split:false};
  if(arenaEncounter?.id==="kiln")currentBattle.caldera={turn:0,beat:0,opening:0,counter:0,bonus:0};
  if(arenaEncounter?.id==="finale")currentBattle.vault={turn:0,chains:2,beat:0,state:null,released:false,bonus:0};
  if(arenaEncounter?.id==="origin")currentBattle.solar={turn:0,phase:1,state:null,lastHit:0,reflected:0,broken:false,guarded:false,bonus:0};
  if(arenaEncounter?.id==="deep")currentBattle.quiet={turn:0,count:0,opening:0,bonus:0};
  if(arenaEncounter?.id==="star")currentBattle.prism={state:null,turn:0,lit:0,opening:0,bonus:0};
  if(arenaEncounter?.id==="dusk")currentBattle.port={phase:1,turn:0,state:null,caught:false,bonus:0};
  if(arenaEncounter?.id==="duel:archon")currentBattle.archon={phase:1,turn:0,state:null,cables:0,bonus:0};
  if(arenaEncounter?.id==="duel:raptor")currentBattle.spire={phase:1,turn:0,next:2,last:0,opening:0};
  if(arenaEncounter?.id==="duel:oak")currentBattle.roots={phase:1,turn:0,next:2,last:0,bind:false,cut:false};
  globalThis.window?.ScanbornMusic?.scene(globalThis.window?.ScanbornMusic?.battleTrack(currentBattle)||"arena",true);
  entryPassive(currentBattle,"player");
  entryPassive(currentBattle,"enemy");
  renderArenaMonster(enemyBattleMonster, currentBattle.enemy);
  syncActiveSquadUi();
  globalThis.window?.ScanbornTransitions?.begin(currentBattle,storyPortraits[currentBattle.rivalName]?.src);
  updateBattleSignals();
  if(arenaEncounter?.legendaryTrial){
    battleArena.dataset.legendaryTrial="true";
    bossVisual("LEGENDARY TRIAL");
    battleLog.textContent="Legendary Trial · Each hit can take up to 40% of your rival’s HP.";
    return;
  }
  battleLog.textContent = selectedBattleMonster.name + " enters the Signal Arena with a " +
    squad.length + "‑member squad against " + (arenaEncounter?.id==="riven"?"Riven’s "+enemy.name:trainerBattle||arenaEncounter?.trainer
      ? currentBattle.rivalName + "'s squad led by " + enemy.name : enemy.name) + "!" +
    (balanced ? " Elemental Balance active!" :
      unified ? " Type Unity active!" : "");
}

function applyPlayerAttack(damage, action, skipCounterattack = false,
                           bonus = "", charge = 0, breaker = false, secondaryMove = false,
                           motionStyle = secondaryMove || breaker ? "special" : "attack",
                           advantage=false,surgeEffect=null,critical=false,extraStrong=false,visualTitle=null,tacticalEffect=null,passiveTyped=false,passiveElemental=false,passiveApplied=true) {
  if (!currentBattle || battleFinished ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;

  let blockedMessage = "";
  if(currentBattle.overload?.amplify){
    globalThis.window?.ScanbornBattleFX?.event("player","amplify-hit");
    currentBattle.overload.amplify=false;
    damage=Math.round(damage*1.5);
    bonus="Amplified! "+bonus;
  }
  let effective = Math.max(1, Math.floor(damage));
  const heat=currentBattle.crater;
  if(breaker&&currentBattle.roots?.bind)currentBattle.roots.cut=true;
  if(currentBattle.spire?.grounded){
    effective=Math.ceil(effective*1.5);
    blockedMessage=" Grounded! +50% damage.";
  }
  if(heat?.exposed){
    // Only the next landed attack spends the opening, even after a switch.
    heat.exposed=false;
    effective=Math.ceil(effective*1.5);
    blockedMessage=" Cooled armour cracks! +50% damage.";
  }else if(heat&&!breaker){
    effective=Math.max(1,Math.floor(effective*.75));
    blockedMessage=" Obsidian armour absorbs 25%.";
  }
  if (currentBattle.enemyGuard) {
    effective = Math.max(1, Math.ceil(effective * (breaker ? 0.8 : 0.5)));
    currentBattle.enemyGuard = false;
    blockedMessage = breaker
      ? " The Breaker shattered most of the enemy's guard!"
      : " Enemy Guard absorbed part of the hit!";
  }

  const archon=currentBattle.archon;
  const fen=currentBattle.fen;
  if(currentBattle.solar?.bonus){
    effective+=currentBattle.solar.bonus;
    blockedMessage+=" Open mirror! +"+currentBattle.solar.bonus+" damage.";
    currentBattle.solar.bonus=0;
  }
  if(currentBattle.caldera?.bonus){
    effective+=currentBattle.caldera.bonus;
    blockedMessage+=" Exposed core! +"+currentBattle.caldera.bonus+" damage.";
    currentBattle.caldera.bonus=0;
  }
  if(currentBattle.quiet?.bonus){
    effective+=currentBattle.quiet.bonus;
    blockedMessage+=" Open armour! +"+currentBattle.quiet.bonus+" damage.";
    currentBattle.quiet.bonus=0;
  }
  if(currentBattle.prism?.bonus){
    effective+=currentBattle.prism.bonus;
    blockedMessage+=" Open wings! +"+currentBattle.prism.bonus+" damage.";
    currentBattle.prism.bonus=0;
  }
  if(currentBattle.port?.bonus){
    effective+=currentBattle.port.bonus;
    blockedMessage+=" Stagger counter! +"+currentBattle.port.bonus+" damage.";
    currentBattle.port.bonus=0;
  }
  if(fen?.state==="claw"&&breaker){
    fen.split=true;
    blockedMessage+=" Pierced the glass claw!";
  }else if(fen?.state==="bloom"&&fen.petal){
    fen.petal=false;
    const heal=Math.min(currentBattle.playerMaxHP-currentBattle.playerHP,Math.ceil(currentBattle.playerMaxHP*.07));
    const burst=Math.ceil(currentBattle.enemyMaxHP*.10);
    currentBattle.playerHP+=heal;
    effective+=burst;
    blockedMessage+=" Petal burst! +"+burst+" damage."+(heal?" +"+heal+" HP.":"");
  }
  if(archon?.state==="brace"&&breaker){
    effective=Math.ceil(effective*1.5);
    blockedMessage+=" Pierced the brace! +50% damage.";
  }else if(archon?.bonus){
    effective+=archon.bonus;
    blockedMessage+=" Lift assist! +"+archon.bonus+" damage.";
    archon.bonus=0;
  }
  const storm=currentBattle.tempest;
  if(storm?.state==="tailwind"){
    storm.gusts++;
    blockedMessage+=" Tailwind! You catch a gust.";
  }else if(storm?.bonus){
    effective+=storm.bonus;
    blockedMessage+=" Released "+storm.gusts+(storm.gusts===1?" gust":" gusts")+" for +"+storm.bonus+" damage!";
    storm.bonus=0;
  }
  if(currentBattle.frost?.shard){
    effective+=currentBattle.frost.shard;
    blockedMessage+=" Ice shard! +"+currentBattle.frost.shard+" damage.";
    currentBattle.frost.shard=0;
  }
  const vault=currentBattle.vault;
  if(vault){
    if(vault.bonus){
      effective+=vault.bonus;
      blockedMessage+=" Open tide! +"+vault.bonus+" damage.";
      vault.bonus=0;
    }
    // All attacks (including Signature Surge) share the chain limit.
    // Residual conditions can chip past a limit but never knock out a foe.
    if(vault.chains){
      const floor=Math.ceil(currentBattle.enemyMaxHP*(vault.chains===2 ? .50 : .15));
      const cap=Math.max(0,currentBattle.enemyHP-floor);
      if(effective>cap){
        effective=cap;
        blockedMessage+=" The chain holds. Guard on knock four!";
      }
    }
  }
  if(currentBattle.arenaEncounter?.legendaryTrial){
    const limit=Math.ceil(currentBattle.enemyMaxHP*.4);
    if(effective>limit){
      effective=limit;
      blockedMessage+=" The Legendary ward absorbs the excess damage.";
    }
  }
  if(passiveApplied)damagePassiveVisuals(currentBattle,currentBattle.player,currentBattle.enemy,passiveTyped,passiveElemental);
  const survival=surviveHit(currentBattle,"enemy",effective);
  const actualDamage = Math.min(currentBattle.enemyHP, survival.damage);
  if(currentBattle.solar)currentBattle.solar.lastHit=actualDamage;
  currentBattle.enemyHP = Math.max(0, currentBattle.enemyHP - actualDamage);
  if(actualDamage>0&&!surgeEffect)chargeOverload(currentBattle,10+(advantage?5:0)+(currentBattle.enemyHP===0?15:0));
  if(surgeEffect)bonus=applySurgeEffect(currentBattle,surgeEffect,actualDamage);
  if(tacticalEffect){const note=applyTacticalMoveEffect(currentBattle,tacticalEffect,actualDamage);if(note)bonus=[bonus,note].filter(Boolean).join(" ");}
  const activeRival = currentBattle.rivalSquad &&
    currentBattle.rivalSquad[currentBattle.activeRivalIndex];
  let bossAnnouncement = "";
  if (activeRival && activeRival.boss && !activeRival.awakened &&
      !activeRival.hasAwakened &&
      currentBattle.enemyHP > 0 &&
      currentBattle.enemyHP <= currentBattle.enemyMaxHP * 0.5) {
    activeRival.awakened = true;
    activeRival.hasAwakened = true;
    enemyBattleMonster.classList.add("arena-boss-awakened");
    bossVisual(activeRival.bossTitle,true);
    currentBattle.enemySignal = Math.min(MAX_SIGNAL,
      currentBattle.enemySignal + 35);
    bossAnnouncement = " 👑 " + activeRival.bossTitle +
      " awakens at half HP! Charged signature attack incoming!";
    // One-time phase effects, limited to campaign bosses; no permanent stat changes.
    const phase=currentBattle.regionIndex;
    if(phase===0){
      const heal=Math.min(currentBattle.enemyMaxHP-currentBattle.enemyHP,Math.ceil(currentBattle.enemyMaxHP*.10));
      currentBattle.enemyHP+=heal;
      bossAnnouncement+=" Tidal Renewal restores "+heal+" HP!";
    }else if(phase===1){
      currentBattle.enemySignal=Math.min(MAX_SIGNAL,currentBattle.enemySignal+15);
      bossAnnouncement+=" Magma Surge builds extra Signal!";
    }else if(phase===2){
      currentBattle.enemyGuard=true;
      bossAnnouncement+=" Ancient Bulwark raises a guard. Use Breaker!";
    }else if(phase===3){
      const drained=Math.min(15,currentBattle.playerSignal);
      currentBattle.playerSignal-=drained;
      bossAnnouncement+=" Storm Disruption drains "+drained+" Signal!";
    }else if(currentBattle.storyTrial===5){
      currentBattle.enemyGuard=true;
      currentBattle.enemySignal=Math.min(MAX_SIGNAL,currentBattle.enemySignal+15);
      bossAnnouncement+=" Control Protocol activates a guard and charges Control Nova!";
    }
  }
  battleEffect("enemy", actualDamage, "hit", motionStyle === "special",
    visualTitle||action.replace(/^(uses|unleashes) /i,""),critical,advantage||extraStrong,typeof bonus==="string"&&bonus.includes("Element resisted!"));
  gainSignal("player", charge);
  updateBattleHealth();
  updateBattleSignals();

  const secondaryNote=secondaryMove?inflictMoveCondition("player",actualDamage):"";
  if(secondaryNote)updateBattleHealth();
  const actionMessage = currentBattle.player.name + " " + action +
    " for " + actualDamage + " damage!" +
    (bonus ? " " + bonus : "") + blockedMessage + bossAnnouncement + secondaryNote + survival.note + (currentBattle.enemyHP===0?knockoutBonus(currentBattle.player):"");

  if (currentBattle.enemyHP <= 0) {
    const recipient=currentBattle.player;
    recordSquadBattleXP(currentBattle,recipient,Boolean(activeRival?.boss||currentBattle.arenaEncounter?.boss));
    if (currentBattle.rivalSquad) {
      saveActiveRivalState();
      const nextIndex = currentBattle.rivalSquad.findIndex((member, index) =>
        index !== currentBattle.activeRivalIndex && member.hp > 0);
      if (nextIndex >= 0) {
        const faintedName = currentBattle.enemy.name;
        const nextBoss = currentBattle.rivalSquad[nextIndex].boss;
        let recoveryNote="";
        if (nextBoss && currentBattle.squad) {
          storeActiveSquadState();
          recoveryNote=guardianRecovery(currentBattle);
        }
        const battle=currentBattle;
        battleLog.textContent=actionMessage+" "+faintedName+" was defeated!";
        queueForcedSwitch(battle,"enemy",()=>{
          activateRivalMember(nextIndex);
          const next = battle.rivalSquad[nextIndex];
          battleLog.textContent = actionMessage + " " + faintedName +
            " was defeated! " + battle.rivalName +
            " sends out " + (next.boss ? "👑 BOSS " + next.bossTitle +
            " — " : "") + battle.enemy.name + "!" +
            battle.enemyEntry+recoveryNote;
          battle.turn++;
          holdBattleAfterAction(battle);
          updateBattleSignals();
        });
        return;
      }
    }
    if(currentBattle.arenaEncounter?.legendaryTrial){
      battleLog.textContent=actionMessage;
      finishBattle(true,"Legendary Trial complete!");
      return;
    }
    if(currentBattle.developerPractice){
      const practice=currentBattle.arenaEncounter?.preview;
      battleLog.textContent=actionMessage+(practice?" Practice round won!":" Test battle won!");
      finishBattle(true,practice?"Round won!":"All test opponents defeated!");
      return;
    }
    if(currentBattle.mandatoryWildBarcode&&!settleWildEncounter(currentBattle)){finishBattle(false,"Encounter resolution could not be saved. No victory rewards granted.");return;}
    const xpResults=[];
    const multiplier=shopBattleMultiplier(currentBattle);
    for(const [monster,amount] of currentBattle.xpLedger){
      if(monster.level>=100)continue;
      const before={...monster};
      const trained=Math.ceil(amount*(1+gearFor(monster,"relic")+geneBonus(monster,"Adaptive")));
      const boosted=trained*multiplier;
      const applied=applyMonsterXP(monster,boosted);
      xpResults.push({monster,before,applied,base:amount,boosted,booster:boosted-trained,levelBefore:before.level,levelAfter:monster.level});
    }
    const xpSaved=!xpResults.length||saveCollection();
    currentBattle.rewardXP={
      saved:xpSaved,maxLevel:!xpResults.length,
      entries:xpSaved?xpResults.map(({monster,applied,base,boosted,booster,levelBefore,levelAfter})=>({
        name:monster.nickname||monster.name,amount:applied,base,boosted,...(booster?{booster}:{}),levelBefore,levelAfter,
        progress:levelAfter===100?"Max level":monster.xp+" / "+getXPRequired(monster)+" EXP towards Level "+(levelAfter+1)
      })):[]
    };
    if(xpSaved)xpResults.forEach(({monster,before})=>finishMonsterXP(before,monster));else xpResults.forEach(({monster,before})=>Object.assign(monster,before));
    const levelLabel=playerBattleMonster.querySelector("p");
    if(levelLabel)levelLabel.textContent=currentBattle.player.name+" • Level "+currentBattle.player.level;
    if(xpSaved&&xpResults.some(x=>x.monster.level>x.before.level)) globalThis.window?.ScanbornBattleFX?.event("player","level");

    battleLog.textContent = actionMessage + " " +
      currentBattle.enemy.name + " has been defeated!";
    const reward=!xpSaved?"XP could not be saved.":!xpResults.length?"MAX LEVEL — no additional XP.":xpResults.map(({monster,applied})=>monster.name+" +"+applied+" XP").join(" · ")+" earned!";
    const progress=xpSaved?xpResults.map(({monster,before})=>{
      if(monster.level<=before.level)return "";
      const learned=Object.keys(coreMoves).filter(key=>coreMoves[key].level>before.level&&coreMoves[key].level<=monster.level).map(key=>moveTitle(monster,key));
      return " "+monster.name+" LEVEL UP! Now Level "+monster.level+"!"+(learned.length?" Learned "+learned.join(", ")+"!":"");
    }).join(""):"";
    let regionMessage = "";
    if (currentBattle.championship) {
      try {
        gameStorage.setItem(championshipKey, JSON.stringify(championshipWins + 1));
        championshipWins++;
        if(championshipWins===1)globalThis.window?.ScanbornProgressionFX?.notify({kind:"champion",type:"light",color:"#ffc863",title:"GRAND CHAMPIONSHIP",label:"Champion trophy earned",duration:3.8});
        regionMessage = "🏆 GRAND CHAMPION! Trophy earned. ";
      } catch (error) { championshipWritable = false; regionMessage = "Championship won, but trophy could not be saved. "; }
    }
    if (currentBattle.regionIndex !== null) {
      const region = regions[currentBattle.regionIndex];
      saveRegionVictory(currentBattle.regionIndex);
      const earnedMedal = saveBossMedal(currentBattle.regionIndex);
      if(earnedMedal)globalThis.window?.ScanbornProgressionFX?.notify({kind:"medal",type:region.id,title:"BOSS MEDAL EARNED",label:region.medal,detail:region.name,duration:3.4});
      regionMessage = region.name + " cleared! " +
        (earnedMedal ? "🏅 " + region.medal + " earned! " :
          bossMedals.has(currentBattle.regionIndex) ?
            region.medal + " already earned. " : "Could not save boss medal. ") +
        (regionWritable ?  "Region progress: " + regionDisplayCount(regionClears) + "/"+campaignRegionLimit+". " :
        "Unable to save region progress. ");
    }
    finishBattle(true, (currentBattle.rivalSquad
      ? currentBattle.regionIndex !== null
        ? "Regional boss defeated! " : currentBattle.championship ? "All four elite opponents defeated! " : "All three rival Scanborn defeated! "
      : "") +
      regionMessage + currentBattle.player.name + " wins! " + reward + progress);
    return;
  }

  endPlayerTurn(actionMessage, skipCounterattack);
}

const roleMoveButton=document.getElementById("roleMoveButton");
if(roleMoveButton) roleMoveButton.addEventListener("click",()=>{
  if(!currentBattle||battleFinished||currentBattle.playerHP<=0||currentBattle.enemyHP<=0||currentBattle.playerSignal<40)return;
  const role=getRole(currentBattle.player);
  storeActiveSquadState();
  if(role==="support"&&!currentBattle.squad.some(m=>m.hp>0&&m.hp<m.maxHP)){battleLog.textContent="All surviving allies are already at full HP.";return;}
  if(!playerConditionAllowsAction(role==="attacker"||role==="disruptor"))return;
  currentBattle.arenaEncounter?.legendaryTrial?.record("role");
  currentBattle.playerSignal-=40;
  if(role==="attacker"){applyPlayerAttack(powerStrikeDamage(currentBattle.player,currentBattle.enemy),"uses Power Strike");return;}
  if(role==="tank"){playerIsDefending=true;gainSignal("player",15);battleEffect("player",null,"guard",false,"Fortify");endPlayerTurn("Fortify: guard and recover 15 Signal.");return;}
  if(role==="support"){
    storeActiveSquadState();
    const before = currentBattle.playerHP;
    currentBattle.squad.forEach(m=>{if(m.hp>0)m.hp=Math.min(m.maxHP,m.hp+Math.ceil(m.maxHP*(0.15+gearFor(currentBattle.player,"amulet"))));});
    currentBattle.playerHP=currentBattle.squad[currentBattle.activeSquadIndex].hp;
    battleEffect("player", currentBattle.playerHP - before, "heal",false,"Team Heal");
    updateBattleHealth();renderSquadRoster();endPlayerTurn("Team Heal restores up to "+Math.round(100*(0.15+gearFor(currentBattle.player,"amulet")))+"% HP to living allies.");return;
  }
  currentBattle.enemySignal=Math.max(0,currentBattle.enemySignal-35-Math.round(100*gearFor(currentBattle.player,"orb")));
  applyPlayerAttack(getMoveDamage(currentBattle.player,currentBattle.enemy,0.85),"uses Signal Jam",false,"Enemy loses up to "+(35+Math.round(100*gearFor(currentBattle.player,"orb")))+" Signal."+jamSpecial(currentBattle.enemy));
});
const collectionRoleFilter=document.getElementById("collectionRoleFilter");
if(collectionRoleFilter)collectionRoleFilter.addEventListener("change",collectionFiltersChanged);
for(const id of ["collectionTypeFilter","collectionRarityFilter","collectionLevelFilter"]){
  document.getElementById(id)?.addEventListener("change",collectionFiltersChanged);
}
document.getElementById("collectionClearFilters")?.addEventListener("click",()=>{
  for(const id of ["collectionRoleFilter","collectionTypeFilter","collectionRarityFilter","collectionLevelFilter"]){
    const select=document.getElementById(id);
    if(select)select.value="all";
  }
  const search=document.getElementById("collectionSearch");
  if(search)search.value="";
  pinnedOnly=false;
  collectionFiltersChanged();
});
const collectionSort=document.getElementById("collectionSort");
if(collectionSort)collectionSort.addEventListener("change",collectionFiltersChanged);
const collectionSearch=document.getElementById("collectionSearch");
if(collectionSearch)collectionSearch.addEventListener("input",collectionFiltersChanged);
// V115: resolve enemy initiative before standard offensive moves.
function enemyHasInitiative(player,enemy,key){
  if(key&&coreMoves[key]?.priority)return coreMoves[key].priority<0;
  return battleSpeed(enemy)>battleSpeed(player);
}
function resolveOffensiveTurn(action,key){
  const battle=currentBattle;
  if(!battle || pacedBattle===battle)return;
  const player=battle.player;
  const act=()=>{const c=conditionTurn("player",!coreMoves[key]?.energy);if(c.skip){endPlayerTurn(c.note);return;}action();if(c.note)battleLog.textContent=c.note+battleLog.textContent;};
  if(!coreMoves[key]?.priority){
    for(const m of [player,battle.enemy]){
      const p=statPassive(m,"speed",battle);
      if(p)passiveVisual(battle,m,p.id);
    }
  }
  // A piercing move can interrupt a charging bind even for slower partners.
  const fenOpening=battle.fen?.state==="bloom"||(battle.fen?.state==="claw"&&moveDefinition(player,key).pierce);
  if(fenOpening||battle.vault?.state==="open"||battle.solar?.state==="open"||battle.caldera?.opening||battle.quiet?.opening||battle.prism?.state==="open"||battle.port?.state==="stagger"||battle.spire?.grounded||battle.tempest?.state==="eye"||battle.archon?.state==="lift"||(battle.roots?.bind&&moveDefinition(player,key).pierce)||!enemyHasInitiative(player,battle.enemy,key)){act();return;}
  lockBattleTurn(battle);
  enemyAttack(battle.enemy.name+(coreMoves[key]?.priority<0?" acts first (heavy move charges).":" acts first (Speed)."));
  const firstAction=battleLog.textContent;
  updateBattleSignals();
  setTimeout(()=>{
    if(currentBattle!==battle||battleFinished){unlockBattleTurn(battle);return;}
    try{
      if(battle.player!==player||battle.playerHP<=0){
        if(battle.forcedSwitchPending)battle.advanceTurnAfterForcedSwitch=true;else battle.turn++;
        updateBattleSignals();return;
      }
      battle.initiativeLog=firstAction;
      try{act();}finally{delete battle.initiativeLog;}
    }finally{setTimeout(()=>unlockBattleTurn(battle),battleActionWait(battle));}
  },battleActionWait(battle));
}

// Roll only on committed moves. Damage previews and AI estimates stay deterministic.
const coreMoves={
  jab:{name:"Quick Jab",accuracy:100,crit:5,gain:5,power:.6,priority:1},
  physical:{level:1,accuracy:100,crit:5,gain:20,power:1},
  slam:{level:1,name:"Surge Slam",accuracy:80,crit:12,gain:10,power:1.5,priority:-1},
  energy:{level:1,accuracy:95,crit:5,cost:35,power:1,energy:true,effect:true},
  breaker:{level:1,name:"Rift Breaker",accuracy:90,crit:5,cost:55,power:1.55,pierce:true},
  spark:{level:5,name:"Signal Tap",accuracy:100,crit:5,gain:30,power:.65},
  wave:{level:10,name:"Energy Ripple",accuracy:95,crit:5,gain:10,power:.55,energy:true},
  cleave:{level:15,name:"Razor Arc",accuracy:95,crit:30,cost:15,power:1.15},
  dash:{level:20,name:"Flash Strike",accuracy:95,crit:5,cost:20,power:1.1,priority:1},
  breach:{level:30,name:"Guard Split",accuracy:100,crit:5,cost:25,power:1.05,pierce:true},
  rush:{level:40,name:"Pulse Rush",accuracy:90,crit:5,cost:40,power:.85,energy:true,priority:1},
  burst:{level:60,name:"Resonance Burst",accuracy:85,crit:10,cost:55,power:1.45,energy:true,effect:true},
  crash:{level:80,name:"Titan Crash",accuracy:80,crit:15,cost:65,power:2.4,priority:-1}
};
// Phase 10B.1: species-specific specializations of existing advanced move slots.
// Move IDs, unlock levels, damage categories and animation identities remain stable.
// Every variant trades a benefit for a cost; there are no free power upgrades.
const speciesMoveSpecializations=Object.freeze({
  Emberfang:Object.freeze({"key":"dash","name":"Cinderstep Strike","power":1,"cost":15}),
  Blazetail:Object.freeze({"key":"cleave","name":"Midnight Rake","power":1.2,"accuracy":100,"crit":20}),
  Infernodrake:Object.freeze({"key":"crash","name":"Obsidian Descent","power":2.15,"accuracy":90}),
  Cindercub:Object.freeze({"key":"spark","name":"Ember Pounce","power":0.55,"gain":35}),
  Lavabastion:Object.freeze({"key":"breach","name":"Molten Hammer","power":0.95,"cost":20}),
  Volcanox:Object.freeze({"key":"crash","name":"Caldera Collapse","power":2.15,"accuracy":90}),
  Tideclaw:Object.freeze({"key":"breach","name":"Tidal Pincer","power":0.95,"cost":20}),
  Riptalon:Object.freeze({"key":"wave","name":"Spiral Current","power":0.45,"gain":15}),
  Abyssalord:Object.freeze({"key":"breach","name":"Trench Rend","power":0.95,"cost":20}),
  Razorfinn:Object.freeze({"key":"dash","name":"Reef Flash","power":1,"cost":15}),
  Coralith:Object.freeze({"key":"cleave","name":"Coral Shear","power":1.2,"accuracy":100,"crit":20}),
  Reefrazor:Object.freeze({"key":"breach","name":"Armoured Undertow","power":0.95,"cost":20}),
  Aquavelle:Object.freeze({"key":"wave","name":"Dolphin Echo","power":0.45,"gain":15}),
  Pearlora:Object.freeze({"key":"burst","name":"Pearl Resonance","power":1.35,"cost":50}),
  Tidalume:Object.freeze({"key":"wave","name":"Luminous Current","power":0.45,"gain":15}),
  Voltrix:Object.freeze({"key":"dash","name":"Static Dash","power":1,"cost":15}),
  Stormvex:Object.freeze({"key":"rush","name":"Tempest Step","power":0.75,"cost":35}),
  Thundermaw:Object.freeze({"key":"cleave","name":"Thunder Rake","power":1.2,"accuracy":100,"crit":20}),
  Mossback:Object.freeze({"key":"breach","name":"Briar Ripper","power":0.95,"cost":20}),
  Briarhorn:Object.freeze({"key":"crash","name":"Rooted Stampede","power":2.15,"accuracy":90}),
  Elderbloom:Object.freeze({"key":"wave","name":"Sap Pulse","power":0.45,"gain":15}),
  Terravex:Object.freeze({"key":"dash","name":"Burrow Blitz","power":1,"cost":15}),
  Cragclaw:Object.freeze({"key":"cleave","name":"Fault Rend","power":1.2,"accuracy":100,"crit":20}),
  Tremormaw:Object.freeze({"key":"crash","name":"Seismic Collapse","power":2.15,"accuracy":90}),
  Gravolith:Object.freeze({"key":"breach","name":"Gravitic Break","power":0.95,"cost":20}),
  Bouldrake:Object.freeze({"key":"breach","name":"Bedrock Split","power":0.95,"cost":20}),
  Monolithorn:Object.freeze({"key":"crash","name":"Continental Crush","power":2.15,"accuracy":90}),
  Frosthorn:Object.freeze({"key":"breach","name":"Rime Break","power":0.95,"cost":20}),
  Glacierfang:Object.freeze({"key":"cleave","name":"Glacial Rake","power":1.2,"accuracy":100,"crit":20}),
  Frosttitan:Object.freeze({"key":"crash","name":"Permafrost Crush","power":2.15,"accuracy":90}),
  Zephyris:Object.freeze({"key":"dash","name":"Crosswind Flash","power":1,"cost":15}),
  Gustrel:Object.freeze({"key":"rush","name":"Gale Ambush","power":0.75,"cost":35}),
  Tempestalon:Object.freeze({"key":"rush","name":"Stormfront Rush","power":0.75,"cost":35}),
  Luminala:Object.freeze({"key":"rush","name":"Radiant Dash","power":0.75,"cost":35}),
  Prismwing:Object.freeze({"key":"burst","name":"Prismatic Flare","power":1.35,"cost":50}),
  Solmystra:Object.freeze({"key":"wave","name":"Solar Echo","power":0.45,"gain":15}),
  Ferravex:Object.freeze({"key":"cleave","name":"Alloy Cutter","power":1.2,"accuracy":100,"crit":20}),
  Gearmantis:Object.freeze({"key":"breach","name":"Ratchet Split","power":0.95,"cost":20}),
  Steelarchon:Object.freeze({"key":"crash","name":"Ironfall","power":2.15,"accuracy":90}),
  Virofang:Object.freeze({"key":"dash","name":"Toxin Blitz","power":1,"cost":15}),
  Venomcoil:Object.freeze({"key":"burst","name":"Venom Deluge","power":1.35,"cost":50}),
  Scorpionyx:Object.freeze({"key":"cleave","name":"Barbed Rend","power":1.2,"accuracy":100,"crit":20}),
  Psionyx:Object.freeze({"key":"rush","name":"Mindflash","power":0.75,"cost":35}),
  Nebuloom:Object.freeze({"key":"wave","name":"Nebula Echo","power":0.45,"gain":15}),
  Astralume:Object.freeze({"key":"wave","name":"Astral Harmonics","power":0.45,"gain":15}),
  Cindergeist:Object.freeze({"key":"rush","name":"Spectral Flicker","power":0.75,"cost":35}),
  Mourveil:Object.freeze({"key":"burst","name":"Veil Rupture","power":1.35,"cost":50}),
  Smokewraith:Object.freeze({"key":"spark","name":"Ash Siphon","power":0.55,"gain":35}),
  Lavathan:Object.freeze({"key":"crash","name":"Magma Cataclysm","power":2.15,"accuracy":90}),
  Krakenor:Object.freeze({"key":"burst","name":"Abyssal Resonance","power":1.35,"cost":50}),
  Oaklord:Object.freeze({"key":"wave","name":"Ancient Sap","power":0.45,"gain":15}),
  Thundoraptor:Object.freeze({"key":"dash","name":"Lightning Talon","power":1,"cost":15})
});
// Phase 10B.2: second species-specific move, with an on-hit tactical effect.
// Existing advanced slots retain their cost, unlock, type and priority; damage is reduced.
// Phase 10B.4: paired combat screening tunes seven power multipliers while preserving their effects.
const speciesTacticalMoves=Object.freeze({
  Emberfang:Object.freeze({"key":"cleave","name":"Ember Pursuit","power":0.92,"tactical":"speed"}),
  Blazetail:Object.freeze({"key":"dash","name":"Shadow Pounce","power":0.88,"tactical":"speed"}),
  Infernodrake:Object.freeze({"key":"breach","name":"Obsidian Fang","power":0.84,"tactical":"attack"}),
  Cindercub:Object.freeze({"key":"cleave","name":"Cinder Fury","power":0.92,"tactical":"attack"}),
  Lavabastion:Object.freeze({"key":"cleave","name":"Lava Rampart","power":0.92,"tactical":"defence"}),
  Volcanox:Object.freeze({"key":"breach","name":"Caldera Bulwark","power":0.84,"tactical":"defence"}),
  Tideclaw:Object.freeze({"key":"cleave","name":"Tidal Bastion","power":0.92,"tactical":"defence"}),
  Riptalon:Object.freeze({"key":"burst","name":"Current Barrier","power":1.16,"tactical":"defence"}),
  Abyssalord:Object.freeze({"key":"cleave","name":"Trench Armour","power":0.92,"tactical":"defence"}),
  Razorfinn:Object.freeze({"key":"cleave","name":"Reef Pursuit","power":0.92,"tactical":"speed"}),
  Coralith:Object.freeze({"key":"breach","name":"Coral Bastion","power":0.55,"tactical":"defence"}),
  Reefrazor:Object.freeze({"key":"cleave","name":"Reef Rampart","power":0.92,"tactical":"defence"}),
  Aquavelle:Object.freeze({"key":"rush","name":"Aqua Renewal","power":0.55,"tactical":"mend"}),
  Pearlora:Object.freeze({"key":"rush","name":"Pearl Barrier","power":0.54,"tactical":"defence"}),
  Tidalume:Object.freeze({"key":"burst","name":"Luminous Renewal","power":1.16,"tactical":"mend"}),
  Voltrix:Object.freeze({"key":"cleave","name":"Arc Pursuit","power":0.92,"tactical":"speed"}),
  Stormvex:Object.freeze({"key":"dash","name":"Storm Chase","power":0.88,"tactical":"speed"}),
  Thundermaw:Object.freeze({"key":"dash","name":"Thunder Pounce","power":0.88,"tactical":"attack"}),
  Mossback:Object.freeze({"key":"cleave","name":"Moss Armour","power":0.72,"tactical":"defence"}),
  Briarhorn:Object.freeze({"key":"breach","name":"Root Rampart","power":0.84,"tactical":"defence"}),
  Elderbloom:Object.freeze({"key":"burst","name":"Verdant Renewal","power":1.16,"tactical":"mend"}),
  Terravex:Object.freeze({"key":"cleave","name":"Sand Pursuit","power":0.92,"tactical":"speed"}),
  Cragclaw:Object.freeze({"key":"breach","name":"Crag Fury","power":0.84,"tactical":"attack"}),
  Tremormaw:Object.freeze({"key":"cleave","name":"Seismic Fury","power":0.92,"tactical":"attack"}),
  Gravolith:Object.freeze({"key":"cleave","name":"Stone Bulwark","power":0.92,"tactical":"defence"}),
  Bouldrake:Object.freeze({"key":"cleave","name":"Boulder Bastion","power":0.92,"tactical":"defence"}),
  Monolithorn:Object.freeze({"key":"breach","name":"Monolith Barrier","power":0.84,"tactical":"defence"}),
  Frosthorn:Object.freeze({"key":"cleave","name":"Frost Armour","power":0.72,"tactical":"defence"}),
  Glacierfang:Object.freeze({"key":"breach","name":"Ice Bastion","power":0.84,"tactical":"defence"}),
  Frosttitan:Object.freeze({"key":"breach","name":"Glacial Rampart","power":0.84,"tactical":"defence"}),
  Zephyris:Object.freeze({"key":"cleave","name":"Slipstream Cut","power":1.05,"tactical":"speed"}),
  Gustrel:Object.freeze({"key":"burst","name":"Gale Ascendant","power":1.16,"tactical":"speed"}),
  Tempestalon:Object.freeze({"key":"dash","name":"Tempest Pursuit","power":0.88,"tactical":"speed"}),
  Luminala:Object.freeze({"key":"burst","name":"Lightstream","power":1.16,"tactical":"speed"}),
  Prismwing:Object.freeze({"key":"rush","name":"Prism Disruption","power":0.79,"tactical":"drain"}),
  Solmystra:Object.freeze({"key":"burst","name":"Solar Renewal","power":1.16,"tactical":"mend"}),
  Ferravex:Object.freeze({"key":"breach","name":"Steel Fury","power":0.84,"tactical":"attack"}),
  Gearmantis:Object.freeze({"key":"cleave","name":"Gear Bulwark","power":0.92,"tactical":"defence"}),
  Steelarchon:Object.freeze({"key":"breach","name":"Steel Rampart","power":0.84,"tactical":"defence"}),
  Virofang:Object.freeze({"key":"rush","name":"Venom Pursuit","power":0.68,"tactical":"speed"}),
  Venomcoil:Object.freeze({"key":"rush","name":"Toxic Disruption","power":0.68,"tactical":"drain"}),
  Scorpionyx:Object.freeze({"key":"breach","name":"Barbed Disruption","power":0.84,"tactical":"drain"}),
  Psionyx:Object.freeze({"key":"burst","name":"Mindshift","power":1.16,"tactical":"speed"}),
  Nebuloom:Object.freeze({"key":"burst","name":"Nebular Shield","power":1.16,"tactical":"defence"}),
  Astralume:Object.freeze({"key":"burst","name":"Astral Renewal","power":1.16,"tactical":"mend"}),
  Cindergeist:Object.freeze({"key":"burst","name":"Phantom Pursuit","power":1.16,"tactical":"speed"}),
  Mourveil:Object.freeze({"key":"rush","name":"Veil Disruption","power":0.68,"tactical":"drain"}),
  Smokewraith:Object.freeze({"key":"rush","name":"Ash Disruption","power":0.68,"tactical":"drain"}),
  Lavathan:Object.freeze({"key":"breach","name":"Molten Wrath","power":0.84,"tactical":"attack"}),
  Krakenor:Object.freeze({"key":"rush","name":"Trench Disruption","power":0.68,"tactical":"drain"}),
  Oaklord:Object.freeze({"key":"burst","name":"Ancient Renewal Strike","power":1.16,"tactical":"mend"}),
  Thundoraptor:Object.freeze({"key":"rush","name":"Storm Ascendant","power":0.68,"tactical":"speed"})
});
function speciesSpecialties(monster){
  const name=monster?.name;
  return [Object.hasOwn(speciesMoveSpecializations,name)?speciesMoveSpecializations[name]:null,
    Object.hasOwn(speciesTacticalMoves,name)?speciesTacticalMoves[name]:null].filter(Boolean);
}
function tacticalMoveDescription(effect){
  if(effect==="speed")return "Raises user's Speed once per battle on a landed hit";
  if(effect==="attack")return "Raises user's Attack once per battle on a landed hit";
  if(effect==="defence")return "Raises user's Defence once per battle on a landed hit";
  if(effect==="mend")return "Heals the most wounded living ally (including self) by up to 8% max HP on hit";
  if(effect==="drain")return "Removes up to 12 Signal from the surviving opponent on hit";
  return "";
}
// Active HP is authoritative; reserve entries may contain stale active HP.
function tacticalHealTarget(b,side){
  const monster=b[side],hp=b[side+"HP"],maxHP=b[side+"MaxHP"];
  const roster=side==="enemy"?b.rivalSquad:b.squad;
  const index=side==="enemy"?b.activeRivalIndex:b.activeSquadIndex;
  const active={monster,hp,maxHP,active:true};
  return [active,...(roster||[]).filter((member,i)=>i!==index&&member.monster!==monster)]
    .filter(member=>member.hp>0&&member.hp<member.maxHP)
    .sort((a,d)=>a.hp/a.maxHP-d.hp/d.maxHP)[0];
}
function applyTacticalMoveEffect(b,effect,dealt,side="player"){
  const other=side==="enemy"?"player":"enemy",monster=b[side];
  if(!(dealt>0)||!monster||b[side+"HP"]<=0)return "";
  if(["speed","attack","defence"].includes(effect)){
    b.tacticalBoosted??=new Set();
    if(b.tacticalBoosted.has(monster))return "Tactical boost already used by this Scanborn.";
    if(!shiftStage(monster,effect,1))return "Stat stage limit reached.";
    b.tacticalBoosted.add(monster);
    return monster.name+"'s "+effect+" rose!";
  }
  if(effect==="drain"){
    if(b[other+"HP"]<=0)return "";
    const removed=Math.min(12,Math.max(0,b[other+"Signal"]));
    b[other+"Signal"]-=removed;
    return "Opponent lost "+removed+" Signal.";
  }
  if(effect==="mend"){
    const target=tacticalHealTarget(b,side);
    if(!target)return "All living allies have full HP.";
    const restored=Math.min(target.maxHP-target.hp,Math.ceil(target.maxHP*.08));
    if(target.active){b[side+"HP"]+=restored;battleEffect(side,restored,"heal");}
    else target.hp+=restored;
    return target.monster.name+" restored "+restored+" HP.";
  }
  return "";
}
// Score only available specialties with the same capped damage, hit odds and Signal costs
// used in battle. This does not consume RNG or mutate the battle while previewing choices.
function selectEnemySpecialty(b,guarded,shield,normalDamage,elementalDamage,conditionValue=0){
  if(!b||b.tutorial||b.overload?.firewall||b.turn<2||b.turn-(b.lastEnemySpecialtyTurn??-3)<3||
     !(b.developerPractice||b.rivalSquad||b.towerFloor||b.championship||b.regionIndex!=null||b.secretCode)||
     b.rivalSquad?.[b.activeRivalIndex]?.boss)return null;
  const enemy=b.enemy,player=b.player;
  if(!enemy||!player||b.enemyHP<=0||b.playerHP<=0||combatCondition(enemy)?.kind==="signal jam")return null;
  // Campaign rivals get one situational comeback specialty per battle. Developer practice
  // retains the more demanding three-turn cadence for testing all 104 moves.
  if(!b.developerPractice&&((b.enemySpecialtyAttempts||0)>=1||b.turn<5||b.turn%3!==2||b.enemyHP/b.enemyMaxHP>=b.playerHP/b.playerMaxHP))return null;
  const projected=(raw,pierce=false)=>enemyProjectedDamage(raw,b.playerMaxHP,guarded,shield,pierce,b.arenaEncounter?.pressure);
  if(projected(normalDamage)>=b.playerHP||(!guarded&&b.enemySignal>=35&&projected(elementalDamage)>=b.playerHP))return null;
  const signalValue=Math.max(.08,b.playerMaxHP*.001);
  function evaluate(key,move,raw,gain,utility=0){
    const hit=Math.max(0,moveAccuracy(key,enemy))/100,crit=moveCrit(key,enemy)/100;
    const average=hit*((1-crit)*Math.min(b.playerHP,projected(raw,!!move.pierce))+
      crit*Math.min(b.playerHP,projected(Math.round(raw*1.5),!!move.pierce)));
    const received=Math.min(gain||0,Math.max(0,100-b.enemySignal+(move.cost||0)));
    return average+hit*(received*signalValue+utility)-(move.cost||0)*signalValue;
  }
  let baseline=evaluate("physical",coreMoves.physical,normalDamage,25);
  if(!guarded&&b.enemySignal>=35)baseline=Math.max(baseline,evaluate("energy",coreMoves.energy,elementalDamage,0,conditionValue));
  if(guarded&&b.enemySignal>=55){
    const breaker=getMoveDamage(enemy,player,coreMoves.breaker.power,false,true);
    baseline=Math.max(baseline,evaluate("breaker",coreMoves.breaker,breaker,0));
  }
  let best=null;
  for(const specialty of speciesSpecialties(enemy)){
    const key=specialty.key,move=moveDefinition(enemy,key);
    if(enemy.level<move.level||b.enemySignal<(move.cost||0)||(guarded&&!move.pierce))continue;
    let utility=move.effect?conditionValue:0;
    if(move.tactical){
      const effect=move.tactical;
      if(["attack","defence","speed"].includes(effect)){
        if(b.tacticalBoosted?.has(enemy)||(b.stages?.get(enemy)?.[effect]||0)>=3)continue;
        if(effect==="speed"&&battleSpeed(enemy)>=battleSpeed(player))continue;
        utility+=b.enemyMaxHP*(effect==="speed"?.065:.08);
      }else if(effect==="mend"){
        const target=tacticalHealTarget(b,"enemy");
        if(!target)continue;
        utility+=Math.min(target.maxHP-target.hp,Math.ceil(target.maxHP*.08));
      }else if(effect==="drain"){
        if(b.playerSignal<12)continue;
        utility+=12*signalValue+([35,40,55].some(cost=>b.playerSignal>=cost&&b.playerSignal-12<cost)?b.playerMaxHP*.035:0);
      }
    }
    const raw=move.pierce?getMoveDamage(enemy,player,move.power,false,true):
      (move.energy?elementalDamage:normalDamage)*move.power;
    const damage=Math.max(1,Math.round(raw));
    const score=evaluate(key,move,damage,move.gain,utility);
    if(score>=baseline*(b.developerPractice?1.03:1.25)&&(!best||score>best.score))best={key,move,damage,score};
  }
  return best;
}
function moveDefinition(monster,key){
  const base=coreMoves[key];
  const specialty=speciesSpecialties(monster).find(move=>move.key===key);
  if(!base||!specialty)return base;
  const {key:slot,...variant}=specialty;
  return {...base,...variant};
}
const startingMoves=["physical","slam","energy","breaker"];
function validMoves(m,keys){
  return Array.isArray(keys)&&keys.length===4&&new Set(keys).size===4&&
    Array.from(keys).every(k=>typeof k==="string"&&Object.hasOwn(coreMoves,k)&&coreMoves[k].level<=m.level);
}
function validMovePresets(m,slots){
  return Array.isArray(slots)&&slots.length===3&&Array.from(slots).every(keys=>keys===null||validMoves(m,keys));
}
function equippedMoves(m){
  const keys=expansion.moves?.[m.barcode];
  return validMoves(m,keys)?keys:startingMoves;
}
function moveTitle(m,key){
  return moveDefinition(m,key).name||speciesMove(m,key==="energy");
}
function moveSignal(move){
  return (move.cost?"−"+move.cost:"+"+move.gain)+" Signal";
}
function moveAccuracy(key,monster){
  const blind=combatCondition(monster)?.kind==="blindness";
  return Math.min(100,moveDefinition(monster,key).accuracy+Math.round(100*gearFor(monster,"lens"))-(blind?20:0));
}
function moveCrit(key,monster){
  return Math.min(100,moveDefinition(monster,key).crit+Math.round(100*gearFor(monster,"scope")));
}
function rollCoreHit(key,damage,random=Math.random,monster=currentBattle.player){
  const accuracy=moveAccuracy(key,monster),crit=moveCrit(key,monster);
  if(accuracy<100 && random()*100>=accuracy)return {damage:0,critical:false};
  const critical=random()*100<crit;
  return {damage:critical?Math.round(damage*1.5):damage,critical};
}

function useCoreMove(key){
  const battle=currentBattle,move=moveDefinition(battle?.player,key);
  if(!battle||!move||battleFinished||battle.playerHP<=0||battle.enemyHP<=0)return;
  const cost=move.cost||0;
  if(battle.playerSignal<cost)return;
  resolveOffensiveTurn(()=>{
    const {player,enemy}=battle;
    if(battle.playerSignal<cost){endPlayerTurn("Not enough Signal after enemy action.");return;}
    battle.arenaEncounter?.legendaryTrial?.record("attack");
    battle.playerSignal-=cost;
    const name=moveTitle(player,key);
    const base=move.pierce?getMoveDamage(player,enemy,move.power,false,true):
      standardMoveDamage(player,enemy,!!move.energy)*move.power;
    const hit=rollCoreHit(key,Math.round(base));
    if(!hit.damage){globalThis.window?.ScanbornBattleFX?.event("enemy","miss");if(!battle.easySpeed||battle.easySpeed<=1)globalThis.window?.scanbornReactions?.notice?.(enemyBattleMonster,"MISS");endPlayerTurn(player.name+" missed with "+name+"!");return;}
    const multiplier=elementMultiplier(player,enemy,!!move.energy);
    if(key==="jab"&&battle.solar?.state==="echo")battle.solar.broken=true;
    const note=move.pierce?"Piercing attack!":multiplier>1?"Elemental advantage!":multiplier<1?"Element resisted!":"";
    applyPlayerAttack(hit.damage,"uses "+name,false,(hit.critical?"Critical hit! ":"")+note,
      move.gain||0,!!move.pierce,!!move.effect,move.pierce||move.energy?"special":"attack",!move.pierce&&multiplier>1,null,hit.critical,false,
      move!==coreMoves[key]?coreMoves[key].name:null,move.tactical||null,!!move.energy,!move.pierce);
  },key);
}
const plans={
  focus:["player","attack",1],brace:["player","defence",1],haste:["player","speed",1],
  expose:["enemy","defence",-1],slow:["enemy","speed",-1]
};
function atStageLimit([side,key,delta]){
  return currentBattle.stages?.get(currentBattle[side])?.[key]===3*delta;
}
// Overload belongs to the squad and lasts for this battle only.
// A surge uses the species name, never a nickname or level bracket.
const surgeBook=Object.freeze({
  Emberfang:["Cinderheart Rush","attack",2.1],
  Blazetail:["Midnight Howl","speed",2.2],
  Infernodrake:["Obsidian Eruption","pierce",2.4],
  Tideclaw:["Tidal Vice","drain",1.9],
  Riptalon:["Cyclone Dive","break",2.1],
  Abyssalord:["Trench Eclipse","siphon",2.2],
  Voltrix:["Static Spring","speed",1.9],
  Stormvex:["Skyline Blitz","pierce",2.2],
  Thundermaw:["Crown of Lightning","attack",2.3],
  Mossback:["Briar Pounce","drain",2],
  Briarhorn:["Faultline Charge","break",2.3],
  Elderbloom:["Daybreak Canopy","heal",1.8],
  Terravex:["Hollow Ambush","slow",2.2],
  Cragclaw:["Ravine Rend","break",2.2],
  Tremormaw:["Continental Rupture","pierce",2.5],
  Frosthorn:["Hoarfrost Stampede","guard",2],
  Glacierfang:["Whiteout Hunt","slow",2.3],
  Frosttitan:["Polar Citadel","guard",2.2],
  Gravolith:["Shale Barrage","defence",2],
  Bouldrake:["Avalanche Wheel","speed",2.3],
  Monolithorn:["Bedrock Bastion","guard",2.1],
  Zephyris:["Slipstream Spiral","speed",2],
  Gustrel:["Gale Talons","pierce",2.3],
  Tempestalon:["Thunderhead Dive","siphon",2.1],
  Luminala:["Dawn Dust","heal",1.7],
  Prismwing:["Mirage Cascade","slow",1.9],
  Solmystra:["Solar Thread","drain",2.1],
  Ferravex:["Magnetic Clamp","siphon",1.9],
  Gearmantis:["Flywheel Slash","pierce",2.35],
  Steelarchon:["Iron Dominion","defence",2.35],
  Virofang:["Venom Dart","slow",2],
  Venomcoil:["Viper Spiral","drain",2.2],
  Scorpionyx:["Blackthorn Sting","break",2.4],
  Psionyx:["Gravity Ripple","slow",2.1],
  Nebuloom:["Dream Current","heal",1.9],
  Astralume:["Constellation Fall","siphon",2.3],
  Cindercub:["Coalheart Roar","attack",2],
  Lavabastion:["Caldera Wall","guard",2.15],
  Volcanox:["Magma Fault","break",2.35],
  Cindergeist:["Ghost Lantern","drain",1.8],
  Mourveil:["Veil of Silence","siphon",2],
  Smokewraith:["Phantom Requiem","slow",2.4],
  Razorfinn:["Wake Cutter","speed",2.1],
  Coralith:["Reef Lancer","pierce",2.25],
  Reefrazor:["Sawtooth Surge","attack",2.2],
  Aquavelle:["Foam Fortress","defence",1.9],
  Pearlora:["Moonpool Pulse","heal",1.85],
  Tidalume:["Beacon of the Deep","drain",2.25],
  Lavathan:["Ashen Resurrection","drain",2.4],
  Krakenor:["Abyssal Undertow","siphon",2.45],
  Oaklord:["Ancient Sanctuary","heal",2.1],
  Thundoraptor:["Stormfront Rush","speed",2.5]
});
const surgeEffects={
  attack:"Raise both attacks one stage",speed:"Raise Speed one stage",
  defence:"Raise both defences one stage",break:"Lower both enemy defences one stage",
  slow:"Lower enemy Speed one stage",pierce:"Pierce most of Guard",
  drain:"Heal 35% of damage dealt",heal:"Restore 20% of maximum HP",
  guard:"Guard the next hit",siphon:"Steal up to 25 Signal"
};
function surgeFor(m){
  const [name,effect,power]=surgeBook[m.name]||["Signal Burst","attack",2];
  const energy=["heal","slow","drain","siphon","defence"].includes(effect);
  return {name,effect,power,energy};
}
function surgeDescription(m){
  const move=surgeFor(m);
  return battleTypeNames[moveElement(m,move.energy)]+(move.energy?" energy":" physical")+
    " ×"+move.power+" · "+surgeEffects[move.effect];
}
function chargeOverload(b,amount){
  if(!b.overload)return;
  const gain=b.overload.used==="surge"?Math.min(5,Math.floor(amount*0.3)):amount;
  b.overload.charge=Math.min(100,b.overload.charge+gain);
}
function rebootNeeded(b){
  return !!combatCondition(b.player)||Object.values(b.stages?.get(b.player)||{}).some(n=>n<0);
}
function overloadAvailable(b,key){
  if(!b?.overload||b.overload.charge!==100||b.playerHP<=0||b.enemyHP<=0)return false;
  switch(key){
    case "heal":return b.playerHP<b.playerMaxHP;
    case "reboot":return rebootNeeded(b);
    case "disrupt":return !!monsterPassive(b.enemy);
    case "amplify":case "firewall":return !b.overload[key];
    case "surge":return true;
    default:return false;
  }
}
function overloadHeal(b,points){
  const amount=Math.min(b.playerMaxHP-b.playerHP,Math.ceil(points));
  b.playerHP+=amount;
  if(amount>0)battleEffect("player",amount,"heal");
  return "Restored "+amount+" HP.";
}
function applySurgeEffect(b,effect,dealt){
  if(effect==="drain") globalThis.window?.ScanbornBattleFX?.event("player","drain");
  if(effect==="drain"||effect==="heal")return overloadHeal(b,effect==="drain"?dealt*.35:b.playerMaxHP*.2);
  if(effect==="pierce")return "";
  if(effect==="guard"){playerIsDefending=true;return "Guard ready.";}
  if(effect==="siphon"){
    const n=Math.min(b.enemySignal,25,100-b.playerSignal);
    b.enemySignal-=n;gainSignal("player",n);
    return "Stole "+n+" Signal.";
  }
  const debuff=effect==="break"||effect==="slow";
  if(debuff&&!b.enemyHP)return "";
  const stat=effect==="slow"?"speed":effect==="break"?"defence":effect;
  if(!shiftStage(debuff?b.enemy:b.player,stat,debuff?-1:1))return "Stage limit reached.";
  return (debuff?b.enemy.name:b.player.name)+"’s "+stat+(debuff?" fell!":" rose!");
}
function spendOverload(b,key){
  if(!overloadAvailable(b,key))return;
  const meter=b.overload;
  meter.used=key; // Only an ultimate slows the following refill.
  meter.activations=(meter.activations||0)+1;
  meter.charge=0;
  if(key==="surge"){
    b.arenaEncounter?.legendaryTrial?.record("surge");
    const move=surgeFor(b.player);
    const damage=getMoveDamage(b.player,b.enemy,move.power,move.energy,false,true);
    applyPlayerAttack(damage,"unleashes "+move.name,false,"",0,move.effect==="pierce",false,"special",false,move.effect,false,
      Boolean(globalThis.window?.scanbornReactions && elementMultiplier(b.player,b.enemy,move.energy,b)>1),null,null,!!move.energy,true);
    return;
  }
  let message="";
  if(key==="amplify"){meter.amplify=true;message="Amplify · Next hit deals 50% extra damage.";}
  if(key==="firewall"){meter.firewall=true;message="Phase Shield · Next incoming hit blocked.";}
  if(key==="heal"){globalThis.window?.ScanbornBattleFX?.event("player","reconstruct");message="Reconstruct · "+overloadHeal(b,b.playerMaxHP*.4);}
  if(key==="reboot"){
    globalThis.window?.ScanbornBattleFX?.event("player","reboot");
    if(combatCondition(b.player)||Object.values(b.stages?.get(b.player)||{}).some(v=>v<0)) globalThis.window?.ScanbornBattleFX?.event("player","cleanse");
    b.conditions?.delete(b.player);
    const stats=b.stages?.get(b.player)||{};
    for(const stat of Object.keys(stats))if(stats[stat]<0)stats[stat]=0;
    message="Reboot · Conditions and negative stages cleared.";
  }
  if(key==="disrupt"){
    meter.target=b.enemy;meter.until=b.turn+3;
    globalThis.window?.ScanbornBattleFX?.event("enemy","disrupt-pulse");
    message="Disrupt · "+b.enemy.name+" loses its passive for three turns.";
  }
  moveVisual(key==="disrupt"?"enemy":"player",key==="heal"?"Reconstruct":key,"player");
  battleLog.textContent=message+" Choose your action.";
  updateBattleSignals();
}
function renderOverload(b,active){
  const box=document.getElementById("overloadPanel");
  if(!box||!b.overload)return;
  const meter=b.overload;
  box.hidden=battleFinished;
  box.classList.toggle("ready",meter.charge===100);
  const status=meter.charge===100?"Ready":meter.charge+" / 100";
  document.getElementById("overloadValue").textContent=status;
  document.getElementById("overloadBar").value=meter.charge;
  document.getElementById("surgeName").textContent=surgeFor(b.player).name;
  document.getElementById("surgeDescription").textContent=surgeDescription(b.player);
  for(const button of box.querySelectorAll("[data-overload]")){
    button.disabled=!active||!overloadAvailable(b,button.dataset.overload);
  }
}
// Presentation only. The monster's signature starts after the command exits.
function commandAppearance(api,rival,opponentLook){
  const look=rival
    ? (opponentLook ? api.fromProfile(opponentLook) : {sex:1,jacket:3,hair:2})
    : api.fromProfile(expansion.profile||{});
  return {...look,wrist:"scanner"};
}
// Keep the trainer outside the creature rig so attacks, hit effects and
// replacements affect only the monster. No game state depends on artwork.
const fieldSeekers=new WeakMap();
function mountFieldSeeker(host,rival=false,profile=null){
  try{
    const api=window.ScanbornSeekerAvatar;
    if(!api?.renderCommand)return;
    const look=commandAppearance(api,rival,profile);
    const canvas=document.createElement("canvas");
    canvas.className="field-seeker";
    canvas.setAttribute("aria-hidden","true");
    const entry={canvas,look,pose:"stance",ready:false};
    fieldSeekers.set(host,entry);
    host.append(canvas);
    api.loadAssets(look).then(()=>{
      if(!canvas.isConnected)return;
      entry.ready=true;
      paintFieldSeeker(entry,entry.pose==="stance"?0:4);
    }).catch(()=>canvas.remove());
  }catch{/* A missing outfit cannot interrupt a battle. */}
}
function paintFieldSeeker(entry,frame){
  const {canvas,look,pose}=entry;
  if(!entry.ready||!canvas.isConnected)return;
  try{
    window.ScanbornSeekerAvatar.renderCommand(canvas,look,pose,frame);
    canvas.dataset.stance=pose;
    canvas.dataset.frame=String(frame);
  }catch{canvas.remove();}
}
function finishFieldSeekers(won){
  for(const host of [playerBattleMonster,enemyBattleMonster]){
    const entry=fieldSeekers.get(host);
    if(!entry?.canvas.isConnected||entry.pose!=="stance")continue;
    entry.pose=(host===playerBattleMonster)===won?"victory":"loss";
    if(document.hidden||reducedMotionRequested())paintFieldSeeker(entry,4);
    else [0,240,480,740,1120].forEach((ms,i)=>setTimeout(()=>paintFieldSeeker(entry,i),ms));
  }
}
function seekerCommand(key,actor,source,rival=false,title="",opponentLook=null){
  let banner;
  try{
    const stage=source?.closest?.(".battle-stage-3d");
    if(!stage?.isConnected||document.hidden||document.documentElement?.classList?.contains("scanborn-reduced-motion")||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return 0;
    const api=window.ScanbornSeekerAvatar;
    const powers={amplify:["Amplify","#ff615f"],heal:["Reconstruct","#51f5aa"],firewall:["Phase Shield","#56caff"],reboot:["Reboot","#edfbff"],disrupt:["Disrupt","#cf85ff"],surge:["Signature Surge","#ffd36b"]};
    const [label,color]=powers[key];
    const monster=actor.name||actor.species;
    const line=key==="surge"?monster+", use "+(title||surgeFor({...actor,name:monster}).name)+"!":label+"!";
    banner=document.createElement("div");
    banner.className="seeker-command"+(rival?" rival-command":"");
    banner.style.setProperty("--pulse",color);
    const speech=document.createElement("div"),tag=document.createElement("small");
    tag.textContent=rival?"RIVAL SEEKER":key==="surge"?"SIGNATURE SURGE":"SCANNER OVERLOAD";
    speech.append(tag,line);
    const surge=key==="surge",duration=surge?1800:1350;
    banner.style.setProperty("--command-time",duration+"ms");
    if(api?.renderCommand){
      const look=commandAppearance(api,rival,opponentLook);
      const canvas=document.createElement("canvas");
      canvas.setAttribute("aria-hidden","true");
      banner.append(canvas);
      // Draw only on pose changes. Never hold up a turn for network artwork.
      const start=performance.now();
      const cues=surge?[0,520,930,1055,1290]:[0,320,645,790,990];
      api.loadAssets(look).then(()=>{
        function paint(frame){
          if(!banner.isConnected||!canvas.isConnected)return;
          try{
            api.renderCommand(canvas,look,key,frame);
            canvas.dataset.pose=String(frame);
          }catch{canvas.remove();}
        }
        // Queue each drawing once. A busy frame must not drop the wind-up
        // or point by jumping straight to the current wall-clock pose.
        cues.forEach((cue,frame)=>{
          if(frame===0)paint(0);
          else setTimeout(()=>paint(frame),Math.max(0,cue-(performance.now()-start)));
        });
      }).catch(()=>canvas.remove());
    }
    banner.append(speech);
    stage.append(banner);
    setTimeout(()=>banner.remove(),duration);
    return duration;
  }catch{banner?.remove();return 0;}
}

document.getElementById("overloadPanel")?.addEventListener("click",async event=>{
  const key=event.target.closest("[data-overload]")?.dataset.overload;
  const b=currentBattle;
  if(!key||battleFinished||pacedBattle===b||!overloadAvailable(b,key))return;
  event.currentTarget.open=false;
  if(key==="surge"&&!playerConditionAllowsAction(!surgeFor(b.player).energy))return;
  const duration=seekerCommand(key,b.player,playerBattleMonster);
  if(duration){
    lockBattleTurn(b);
    await new Promise(resolve=>setTimeout(resolve,duration));
    if(pacedBattle!==b)return;
    unlockBattleTurn(b);
    if(currentBattle!==b||battleFinished)return;
  }
  if(key==="surge") globalThis.window?.ScanbornBattleFX?.event("player","surge-charge",moveElement(b.player,surgeFor(b.player).energy));
  if(key==="surge" && window.scanbornSurges){
    const player=b.player, enemy=b.enemy;
    const finish=()=>{
      if(pacedBattle!==b)return;
      unlockBattleTurn(b);
      if(currentBattle===b && !battleFinished && b.player===player && b.enemy===enemy)spendOverload(b,key);
    };
    lockBattleTurn(b);
    try{
      if(window.scanbornSurges.play(player.name,surgeFor(player).name,
        playerBattleMonster,enemyBattleMonster,soundEnabled?audioContext:null,finish))return;
    }catch{/* Artwork or canvas unavailable. Resolve the move immediately. */}
    unlockBattleTurn(b);
  }
  spendOverload(b,key);
});
function renderField(b,active){
  const panel=document.getElementById("fieldMenu");
  const status=document.getElementById("fieldStatus");
  if(!panel||!status)return;
  panel.hidden=battleFinished;
  const weather=activeWeather(b);
  globalThis.window?.ScanbornWeather?.sync(!battleFinished&&weather?b.weather.key:null);
  const messages=[];
  if(weather)messages.push(weatherText(weather)+" · "+(b.weather.until-b.turn+1)+" turns");
  for(const side of ["player","enemy"]){
    const key=b.hazards?.[side];
    if(key)messages.push((side==="player"?"Your side":"Enemy side")+" · "+hazardRules[key][0]);
  }
  status.hidden=!messages.length||battleFinished;
  status.textContent=messages.join("\n");
  const pick=document.getElementById("weatherChoice");
  const hazard=document.getElementById("hazardChoice");
  function populate(select,rules){
    const previous=select.value;
    select.replaceChildren();
    for(const [key,label] of rules){
      const option=document.createElement("option");
      option.value=key;option.textContent=label;select.append(option);
    }
    if(rules.some(([key])=>key===previous))select.value=previous;
  }
  const types=battleElements(b.player);
  populate(pick,Object.entries(weatherRules).filter(([,r])=>types.some(t=>r[1].includes(t))).map(([k,r])=>[k,r[0]]));
  if(!hazard.options.length)populate(hazard,Object.entries(hazardRules).map(([k,r])=>[k,r[0]]));
  function refresh(){
    document.getElementById("weatherHint").textContent=weatherText(weatherRules[pick.value]);
    const next=b.rivalSquad?.some(m=>m.monster!==b.enemy&&m.hp>0);
    document.getElementById("hazardHint").textContent=next?(hazardRules[hazard.value]||Object.values(hazardRules)[0])?.[1]||"Choose a trap.":"Traps require an opponent with a living reserve.";
    for(const button of panel.querySelectorAll("[data-field]")){
      const action=button.dataset.field;
      button.disabled=!active||!canPlayField(b,"player",action,action==="weather"?pick.value:hazard.value);
    }
  }
  pick.onchange=hazard.onchange=refresh;
  refresh();
}
document.getElementById("fieldMenu")?.addEventListener("click",event=>{
  const action=event.target.closest("[data-field]")?.dataset.field;
  const b=currentBattle;
  if(!action||!b||battleFinished||pacedBattle===b||b.playerHP<=0||b.enemyHP<=0)return;
  const key=document.getElementById(action==="weather"?"weatherChoice":"hazardChoice").value;
  if(!canPlayField(b,"player",action,key))return;
  event.currentTarget.open=false;
  if(!playerConditionAllowsAction())return;
  b.arenaEncounter?.legendaryTrial?.record("field");
  endPlayerTurn(playField(b,"player",action,key));
});
document.getElementById("turnTactics")?.addEventListener("click",event=>{
  const key=event.target.closest("button")?.dataset.plan,b=currentBattle;
  if(!key||!b||battleFinished||pacedBattle===b||b.playerHP<=0||b.enemyHP<=0)return;
  event.currentTarget.open=false;
  if(key==="jab"){useCoreMove(key);return;}
  const plan=plans[key];
  if(!plan||b.playerSignal<15||atStageLimit(plan)||!playerConditionAllowsAction())return;
  b.arenaEncounter?.legendaryTrial?.record("tactics");
  const [side,stat,delta]=plan;
  b.playerSignal-=15;
  moveVisual(side,({haste:"Accelerate",focus:"Focus",brace:"Brace",expose:"Expose",slow:"Slow"})[key],"player");
  shiftStage(b[side],stat,delta);
  endPlayerTurn(b[side].name+"’s "+stat+(delta>0?" rose!":" fell!"));
});
[attackButton,surgeButton,elementalButton,breakerButton].forEach((button,slot)=>{
  button.addEventListener("click",()=>{
    if(currentBattle)useCoreMove(equippedMoves(currentBattle.player)[slot]);
  });
});

function performBattleGuard(){
  if (!currentBattle || battleFinished || pacedBattle===currentBattle ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;
  if(!playerConditionAllowsAction())return;
  currentBattle.arenaEncounter?.legendaryTrial?.record("defend");
  playerIsDefending = true;
  battleEffect("player", null, "guard");
  gainSignal("player", 30);
  endPlayerTurn(currentBattle.player.name + " guards and gains 30 Signal.");
}
defendButton.addEventListener("click", performBattleGuard);

function applySignatureAttack(...args) {
  // Presentation metadata is independent of move text and damage calculations.
  args[7] = "special";
  // Lightning Surge uses its own fixed formula, not the shared passive damage multiplier.
  if(currentBattle.player.familyId==="electric")args[16]=false;
  if(globalThis.window?.scanbornReactions && currentBattle.player.familyId==="mythfire")
    args[11]=elementMultiplier(currentBattle.player,currentBattle.enemy,false,currentBattle)>1;
  return applyPlayerAttack(...args);
}

specialButton.addEventListener("click", () => {
  if (!currentBattle || battleFinished || combatCondition(currentBattle.player)?.kind==="signal jam" || currentBattle.specialUsed ||
      currentBattle.player.level < 50 ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;

  const player = currentBattle.player;
  const normalDamage = getMoveDamage(player, currentBattle.enemy);

  if (player.familyId === "water" &&
      currentBattle.playerHP >= currentBattle.playerMaxHP) {
    battleLog.textContent = "Your Scanborn is already at full health!";
    return;
  }

  if(!playerConditionAllowsAction())return;
  currentBattle.arenaEncounter?.legendaryTrial?.record("special");
  currentBattle.specialUsed = true;
  specialButton.disabled = true;

  switch (player.familyId) {
    case "mythfire": applySignatureAttack(Math.ceil(normalDamage*1.75*elementMultiplier(player,currentBattle.enemy,false,currentBattle)),"uses Solar Cataclysm");break;
    case "mythwater": {
      const before = currentBattle.playerHP;
      currentBattle.playerHP=Math.min(currentBattle.playerMaxHP,currentBattle.playerHP+Math.ceil(currentBattle.playerMaxHP*0.25));
      playerIsDefending=true;
      battleEffect("player", currentBattle.playerHP-before, "heal",false,specialAbilities[player.familyId]?.name);
      battleEffect("player", null, "guard",false,specialAbilities[player.familyId]?.name);
      updateBattleHealth();endPlayerTurn("Ocean Aegis restores HP and guards.");break;
    }
    case "mythearth": {
      const before = currentBattle.playerHP;
      storeActiveSquadState();currentBattle.squad.forEach(m=>{if(m.hp>0)m.hp=Math.min(m.maxHP,m.hp+Math.ceil(m.maxHP*0.35));});
      currentBattle.playerHP=currentBattle.squad[currentBattle.activeSquadIndex].hp;
      battleEffect("player", currentBattle.playerHP-before, "heal",false,specialAbilities[player.familyId]?.name);
      updateBattleHealth();endPlayerTurn("Ancient Renewal heals allies.");break;
    }
    case "mythelectric": currentBattle.enemySignal=Math.max(0,currentBattle.enemySignal-50);applySignatureAttack(normalDamage,"uses Storm Silence");break;
    case "magma":
      playerIsDefending=true;
      applySignatureAttack(normalDamage,"uses Volcanic Guard");
      break;
    case "smoke":
      currentBattle.enemySignal=Math.max(0,currentBattle.enemySignal-40);
      applySignatureAttack(normalDamage,"uses Ash Lock");
      break;
    case "reef":
      applySignatureAttack(Math.ceil(normalDamage*1.65),"uses Coral Rush");
      break;
    case "tide": {
      const before = currentBattle.playerHP;
      storeActiveSquadState();
      currentBattle.squad.forEach(m=>{if(m.hp>0)m.hp=Math.min(m.maxHP,m.hp+Math.ceil(m.maxHP*0.30));});
      currentBattle.playerHP=currentBattle.squad[currentBattle.activeSquadIndex].hp;
      battleEffect("player", currentBattle.playerHP-before, "heal",false,specialAbilities[player.familyId]?.name);
      updateBattleHealth();renderSquadRoster();
      endPlayerTurn("Pearl Renewal restores squad health.");
      break;
    }
    case "fire":
      applySignatureAttack(Math.ceil(normalDamage * 1.7), "uses Inferno Burst");
      break;

    case "water": {
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(currentBattle.playerMaxHP * 0.35)
      );
      battleEffect("player", currentBattle.playerHP - before, "heal",false,specialAbilities[player.familyId]?.name);
      updateBattleHealth();
      const message = player.name + " uses Healing Wave and restores " +
        (currentBattle.playerHP - before) + " HP!";
      endPlayerTurn(message);
      break;
    }

    case "electric":
      // Defence-piercing special with a battle-HP cap, so high-level
      // opponents cannot be knocked out by a single oversized strike.
      applySignatureAttack(
        Math.min(
          Math.ceil(currentBattle.enemyMaxHP * 0.30),
          Math.max(1, Math.round(player.attack * 1.02))
        ),
        "uses Lightning Surge"
      );
      break;

    case "nature": {
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(currentBattle.playerMaxHP * 0.2)
      );
      battleEffect("player", currentBattle.playerHP - before, "heal",false,specialAbilities[player.familyId]?.name);
      updateBattleHealth();
      playerIsDefending = true;
      const message = player.name + " uses Nature's Guard, restores " +
        (currentBattle.playerHP - before) + " HP and braces for impact!";
      endPlayerTurn(message);
      break;
    }

    case "shadow": {
      const dealt = Math.min(normalDamage, currentBattle.enemyHP);
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(dealt * 0.5)
      );
      updateBattleHealth();
      const healed = currentBattle.playerHP - before;
      battleEffect("player", healed, "heal");
      applySignatureAttack(normalDamage, "uses Soul Drain", false,
        "Restored " + healed + " HP.");
      break;
    }

    case "ice":
      applySignatureAttack(
        Math.max(1, Math.ceil(normalDamage * 0.9)),
        "uses Frozen Fang", true
      );
      break;

    case "stone":
      playerIsDefending = true;
      battleEffect("player", null, "guard");
      applySignatureAttack(
        Math.ceil(normalDamage * 1.15), "uses Fortress Slam"
      );
      break;

    case "wind":
      gainSignal("player", 20);
      applySignatureAttack(
        Math.ceil(normalDamage * 1.1), "uses Cyclone Feint",
        false, "Gained 20 Signal!"
      );
      break;

    case "light": {
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(currentBattle.playerMaxHP * 0.15)
      );
      battleEffect("player", currentBattle.playerHP - before, "heal",false,specialAbilities[player.familyId]?.name);
      updateBattleHealth();
      applySignatureAttack(
        Math.ceil(normalDamage * 1.12), "uses Solar Flare",
        false, "Recovered " + (currentBattle.playerHP - before) + " HP!"
      );
      break;
    }

    case "metal":
      applySignatureAttack(
        getMoveDamage(player, currentBattle.enemy, 1.4, false, true),
        "uses Magnetic Break", false, "Pierces enemy Guard!", 0, true
      );
      break;

    case "venom":
      currentBattle.enemySignal = Math.max(0, currentBattle.enemySignal - 30);
      applySignatureAttack(
        Math.ceil(normalDamage * 1.05), "uses Toxic Sting",
        false, "Drained 30 enemy Signal!"
      );
      break;

    case "cosmic": {
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(currentBattle.playerMaxHP * 0.15)
      );
      gainSignal("player", 40);
      battleEffect("player", currentBattle.playerHP - before, "heal",false,specialAbilities[player.familyId]?.name);
      updateBattleHealth();
      const message = player.name + " uses Starfall Shift, restoring " +
        (currentBattle.playerHP - before) + " HP and 40 Signal!";
      endPlayerTurn(message);
      break;
    }
  }
});

battleAgainButton.addEventListener("click", () => {
  if (!currentBattle?.tutorial) {pendingWildEncounter = null;restoreWildEncounter();}
  stopEasyBattle(currentBattle,"");
  currentBattle = null;
  globalThis.window?.ScanbornMusic?.scene(pendingWildEncounter?"wild":"home",true);
  globalThis.window?.ScanbornWeather?.sync(null);
  globalThis.window?.ScanbornTransitions?.reset();
  globalThis.window?.ScanbornBattleFX?.reset();
  developerPracticeSelected = false;
  championshipSelected = false; towerSelected=false;
  rivalModeSelected = false;
  selectedRegion = null;
  battleFinished = false;
  resetBattleEndPresentation();
  playerIsDefending = false;
  shieldCapsuleActive = false;
  specialButton.hidden = true;
  specialHelp.hidden = true;
  battleItemsPanel.hidden = true;
  squadSwitchPanel.hidden = true;
  squadRoster.replaceChildren();
  selectedSquad = [];
  battleResult.style.display = "none";
  battleArena.style.display = "none";
  pauseCreatureAnimations();
  battleSetup.style.display = "block";
  renderBattleSelection(Boolean(pendingWildEncounter));
  showBattleSetupStep(pendingWildEncounter ? "squad" : "modes", true);
});

const fullSaveKeys=["monsterCollection",bestiaryKey,inventoryKey,rewardLedgerKey,regionProgressKey,bossMedalsKey,championshipKey,economyKey,missionKey,expansionKey];
let lastCheckpoint=null,lastCheckpointRaw=null;
function checkedRecovery(raw){
  if(!raw)return null;
  try{
    const payload=JSON.parse(raw);
    if(payload?.format!=="monster-hunter"||payload.version!==45||!payload.data||
      !fullSaveKeys.every(k=>Object.hasOwn(payload.data,k)&&(payload.data[k]===null||typeof payload.data[k]==="string")))return null;
    for(const k of fullSaveKeys)if(payload.data[k]!==null)JSON.parse(payload.data[k]);
    if(payload.data.monsterCollection!==null)readableCollection(payload.data.monsterCollection);
    return payload;
  }catch{return null;}
}
function checkpointSave(){
  if(testMode){saveNotice("");return false;}
  if(!collectionWritable||!bestiaryWritable||!inventoryWritable||!regionWritable||!bossMedalsWritable||!championshipWritable||!economyWritable||!missionsWritable||!expansionWritable){saveNotice("Save warning • check storage or restore backup");return false;}
  try{
    const data=Object.fromEntries(fullSaveKeys.map(k=>[k,gameStorage.getItem(k)]));
    const previous=gameStorage.getItem("monsterHunterRecovery");
    // Verify the cached generation still exists before skipping unchanged work.
    if(lastCheckpoint&&previous===lastCheckpointRaw&&fullSaveKeys.every(k=>data[k]===lastCheckpoint[k])){
      saveNotice("Local checkpoint available");return true;
    }
    for(const k of fullSaveKeys)if(data[k]!==null)JSON.parse(data[k]);
    if(data.monsterCollection!==null)readableCollection(data.monsterCollection);
    const snapshot=JSON.stringify({format:"monster-hunter",version:45,data});
    if(previous===snapshot){lastCheckpoint=data;lastCheckpointRaw=snapshot;saveNotice("Local checkpoint available");return true;}
    // A corrupt latest generation must never displace a valid previous one.
    const rotate=previous&&(previous===lastCheckpointRaw||checkedRecovery(previous));
    const previousBackup=rotate?gameStorage.getItem("monsterHunterRecoveryPrevious"):null;
    if(rotate)gameStorage.setItem("monsterHunterRecoveryPrevious",previous);
    try{gameStorage.setItem("monsterHunterRecovery",snapshot);}
    catch(error){
      if(rotate){
        try{if(previousBackup===null)gameStorage.removeItem("monsterHunterRecoveryPrevious");else gameStorage.setItem("monsterHunterRecoveryPrevious",previousBackup);}catch{}
      }
      throw error;
    }
    lastCheckpoint=data;lastCheckpointRaw=snapshot;
    saveNotice("Local checkpoint saved • "+new Date().toLocaleTimeString());
    return true;
  }catch(e){saveNotice("Recovery checkpoint failed • export a backup");return false;}
}
function accountCheckpoint(){
 if(secureWildPending())return;
 checkpointSave();
 if(currentSection==="settingsSection")renderRecoveryPanel();
 if(accountAutosave&&collectionWritable&&bestiaryWritable&&inventoryWritable&&regionWritable&&bossMedalsWritable&&championshipWritable&&economyWritable&&missionsWritable&&expansionWritable){
   return accountAutosave.flush();
 }
}
// Keep explicit saves, visibility-hide, pagehide and reconnect checkpoints.
window.setInterval?.(()=>{if(!document.hidden)accountCheckpoint();},30000);
window.setInterval?.(() => void refreshGiftNotice(),60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { void refreshGiftNotice(); void tokenMarket?.refresh(); } });
window.setInterval?.(() => {
  if (!document.hidden && document.getElementById("communityHuntSection")?.style.display === "block") {
    void refreshCommunityHunt();
  }
  if (accountClubRequest && !document.hidden && document.getElementById("hunterClubsSection")?.style.display === "block") {
    void openHunterClubs();
  }
}, 30000);
window.addEventListener("pagehide",checkpointSave);
function renderConnectionNotice(){
 const banner=document.getElementById("connectionStatus");
 if(banner){
   banner.hidden=navigator.onLine!==false;
   banner.textContent="Offline • online features need a connection. Keep this tab open; local progress is saved on this device when storage is available.";
 }
 const retry=document.getElementById("retryCloudSave");
 if(retry&&!retry.dataset.retrying)retry.disabled=navigator.onLine===false||secureWildPending();
}
window.addEventListener("online",()=>{renderConnectionNotice();accountCheckpoint();});
window.addEventListener("offline",()=>{
 renderConnectionNotice();
 if(accountAutosave&&!secureWildPending())void accountAutosave.flush();
});
document.addEventListener("visibilitychange", () => { if (document.hidden) accountCheckpoint();else renderConnectionNotice(); });
function renderRecoveryPanel(){
 const local=document.getElementById("recoveryLocalStatus");
 if(local)local.textContent=document.getElementById("saveStatus")?.textContent||"Local save status unavailable.";
 const cloud=document.getElementById("recoveryCloudStatus");
 if(cloud)cloud.textContent=testMode?"Test mode does not sync progress.":accountAutosave?
   document.getElementById("accountSyncStatus")?.textContent||"Cloud status unavailable":
   "Guest progress is stored on this device only.";
 const retry=document.getElementById("retryCloudSave");
 if(retry)retry.hidden=!accountAutosave||testMode;
 const create=document.getElementById("createRecoveryCheckpoint");
 if(create)create.disabled=testMode;
 for(const [key,infoId,buttonId] of [["monsterHunterRecovery","latestRecoveryInfo","exportLatestRecoveryButton"],
   ["monsterHunterRecoveryPrevious","previousRecoveryInfo","exportRecoveryButton"]]){
   const info=document.getElementById(infoId),button=document.getElementById(buttonId);
   let raw=null,payload=null;
   if(!testMode){try{raw=gameStorage.getItem(key);payload=checkedRecovery(raw);}catch{}}
   if(info){
     const count=payload?JSON.parse(payload.data.monsterCollection||"[]").filter(m=>m.donated!==true).length:0;
     info.textContent=testMode?"Unavailable in test mode":payload?count+" Scanborn • checkpoint available":raw?"Invalid checkpoint • not exported":"No checkpoint available";
   }
   if(button)button.disabled=!payload;
 }
 renderConnectionNotice();
}
document.getElementById("createRecoveryCheckpoint")?.addEventListener("click",()=>{
 if(testMode)return;checkpointSave();renderRecoveryPanel();
});
const cloudRetry=document.getElementById("retryCloudSave");
if(cloudRetry)cloudRetry.onclick=async()=>{
 if(!accountAutosave||testMode||navigator.onLine===false||secureWildPending()||cloudRetry.dataset.retrying)return;
 cloudRetry.dataset.retrying="true";cloudRetry.disabled=true;
 try{await accountCheckpoint();}finally{delete cloudRetry.dataset.retrying;renderRecoveryPanel();}
};
async function exportRecovery(key,filename){
 if(testMode)return;
 try{
   const raw=gameStorage.getItem(key);
   if(!checkedRecovery(raw)){alert("This recovery checkpoint is unavailable or invalid. Export the current save or keep your other backup.");return;}
   const file=new File([raw],filename,{type:"application/json"});
   if(navigator.share&&navigator.canShare?.({files:[file]})){
     try{await navigator.share({files:[file]});return;}catch(error){if(error.name==="AbortError")return;}
   }
   const url=URL.createObjectURL(file),link=document.createElement("a");link.href=url;link.download=file.name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }catch(e){alert("Recovery export unavailable.");}
}
const recoveryButton=document.getElementById("exportRecoveryButton");
if(recoveryButton)recoveryButton.onclick=()=>exportRecovery("monsterHunterRecoveryPrevious","scanborn-recovery-previous.json");
const latestRecoveryButton=document.getElementById("exportLatestRecoveryButton");
if(latestRecoveryButton)latestRecoveryButton.onclick=()=>exportRecovery("monsterHunterRecovery","scanborn-recovery-latest.json");
renderConnectionNotice();
document.getElementById("backupCollectionButton")
  .addEventListener("click", async () => {
    if(testMode)return;
    const backupData = JSON.stringify({format:"monster-hunter",version:45,data:Object.fromEntries(fullSaveKeys.map(key=>[key,gameStorage.getItem(key)]))},null,2);

    const file = new File(
      [backupData],
      "scanborn-backup.json",
      { type: "application/json" }
    );

    if (navigator.share && navigator.canShare &&
        navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file]
        });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "scanborn-backup.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
const restoreInput = document.getElementById(
  "restoreCollectionInput"
);

document.getElementById("restoreCollectionButton")
  .addEventListener("click", () => {
    if(testMode)return;
    restoreInput.value = "";
    restoreInput.click();
  });
restoreInput.addEventListener("change", async () => {
  if(testMode)return;
  const file = restoreInput.files[0];

  if (!file) return;

  const saveTarget = accountAutosave ? "your signed-in account save" : "your guest save on this device";
  const syncNotice = accountAutosave ? " Cloud sync checks the latest revision and may require a conflict choice before uploading." : "";

  try {
    const text = await file.text();
    const parsed=JSON.parse(text);
    const full=!Array.isArray(parsed)&&parsed?.format==="monster-hunter"&&[38,45].includes(parsed.version);
    if(full){
      if(!parsed.data||!fullSaveKeys.every(k=>Object.prototype.hasOwnProperty.call(parsed.data,k)&&(parsed.data[k]===null||typeof parsed.data[k]==="string")))throw Error("Invalid full backup");
      for(const k of fullSaveKeys)if(parsed.data[k]!==null)JSON.parse(parsed.data[k]);
    }
    const restoredCollection=full?JSON.parse(parsed.data.monsterCollection||"[]"):parsed;

    if (!Array.isArray(restoredCollection)) {
      throw new Error("Invalid backup format");
    }

    const valid = restoredCollection.every(monster =>
      monster &&
      families.some(f => f.id === monster.familyId) &&
      typeof monster.barcode === "string" &&
      (monster.radiant===undefined || typeof monster.radiant==="boolean") &&
      (monster.reserved === undefined || typeof monster.reserved === "boolean") &&
      (monster.donated === undefined || typeof monster.donated === "boolean") &&
      (monster.capsuleXP === undefined || (monster.donated === true && Number.isInteger(monster.capsuleXP)
        && monster.capsuleXP >= 0 && monster.capsuleXP <= (monster.extractedEssence?itemCatalog[monster.extractedEssence]?.xp||0:100))) &&
      (monster.extractedEssence===undefined||(monster.donated===true&&extractionTiers.includes(monster.extractedEssence))) &&
      (monster.geneticTrait===undefined||["Fierce","Resilient","Gifted","Adaptable","Energetic","Mutated"].includes(monster.geneticTrait)) &&
      (monster.masteryWins===undefined||(Number.isSafeInteger(monster.masteryWins)&&monster.masteryWins>=0)) &&
      Number.isInteger(monster.level) &&
      monster.level >= 1 &&
      monster.level <= 100 &&
      Number.isFinite(monster.xp) &&
      monster.xp >= 0 &&
      Number.isFinite(monster.attack) &&
      monster.attack > 0 &&
      Number.isFinite(monster.defence) &&
      monster.defence > 0 &&
      Object.prototype.hasOwnProperty.call(
        rarityXP, monster.rarity
      )
    );

    if (!valid || new Set(restoredCollection.map(m=>m.barcode)).size!==restoredCollection.length) {
      throw new Error("Invalid Scanborn data");
    }
    if(accountAutosave){
      // Restore the latest account-bound rarity before validating Radiants.
      const known=new Map([...collection,...donatedMonsters].filter(m=>m.originalRarity).map(m=>[m.barcode,m]));
      let refreshed=false;
      for(const m of restoredCollection){
        const live=known.get(m.barcode);
        if(!live && (m.originalRarity || m.ascendedAt)) throw Error("This backup contains an unverified Ascension.");
        if(!live)continue;
        if(live.familyId!==m.familyId || canonicalForm(live.name)!==canonicalForm(m.name))throw Error("Ascension identity mismatch.");
        Object.assign(m,{rarity:live.rarity,originalRarity:live.originalRarity,ascendedAt:live.ascendedAt});
        if(live.radiant)m.radiant=true;
        refreshed=true;
      }
      if(refreshed&&full)parsed.data.monsterCollection=JSON.stringify(restoredCollection);
    }
    if(accountAutosave && restoredCollection.some(m=>m.radiant===true)){
      const forms=restoredCollection.filter(m=>m.radiant===true).map(({barcode,familyId,name,rarity})=>({barcode,familyId,name,rarity}));
      await verifyRadiantBackup(forms);
    }

  if(full){
    const d=parsed.data;
    const read=(k,f)=>d[k]===null?f:JSON.parse(d[k]);
    const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
    const nat=v=>Number.isSafeInteger(v)&&v>=0;
    const strings=v=>Array.isArray(v)&&v.every(x=>typeof x==="string");
    const inv=read(inventoryKey,{}),ledger=read(rewardLedgerKey,[]),ex=read(expansionKey,{claims:{},equipped:{},eggs:{},skins:{}});
    const ms=read(missionKey,null);
    if(ms&&((ms.scanStreak!==undefined&&!nat(ms.scanStreak))||(ms.bestScanStreak!==undefined&&!nat(ms.bestScanStreak))||(ms.streakDay!==undefined&&(typeof ms.streakDay!=="string"||!/^\\d{4}-\\d{2}-\\d{2}$/.test(ms.streakDay)))))throw Error("Invalid streak data");
    if(!obj(inv)||Object.entries(inv).some(([k,v])=>!itemIDs.includes(k)||!nat(v)||v>9999)||!strings(ledger)||ledger.length>50000||ledger.some(c=>!/^\d{13}$/.test(c))||!strings(read(bestiaryKey,[]))||read(bestiaryKey,[]).some(n=>!knownForms.has(canonicalForm(n)))||!Array.isArray(read(bossMedalsKey,[]))||read(bossMedalsKey,[]).some(n=>!Number.isInteger(n)||n<0||n>=regions.length)||new Set(read(bossMedalsKey,[])).size!==read(bossMedalsKey,[]).length||!nat(read(regionProgressKey,0))||read(regionProgressKey,0)>4||!nat(read(championshipKey,0))||!nat(read(economyKey,0))||!obj(ex)||!["claims","equipped","eggs","skins"].every(k=>obj(ex[k]))||Object.values(ex.claims).some(r=>!obj(r)||!["equipment","essence","egg","secret","fragment","key","skin"].includes(r.kind)||(r.kind==="equipment"&&(!Object.hasOwn(gearNames,r.gear)||!nat(r.tier)||r.tier>4))||(["essence","secret","skin"].includes(r.kind)&&!families.some(f=>f.id===r.family))||(r.kind==="egg"&&!nat(r.baseline))||(["fragment","key"].includes(r.kind)&&(!nat(r.element)||r.element>3))||(r.kind==="skin"&&(!nat(r.variant)||r.variant>2)))||(ms!==null&&(!obj(ms)||!/^\d{4}-\d{2}-\d{2}$/.test(ms.day)||!["scans","wins","evolutions","lifetimeWins"].every(k=>nat(ms[k]))||!strings(ms.claimed)||!strings(ms.achievements))))throw Error("Invalid progress data");
    if(ms!==null&&!validSeekerProgress(ms))throw Error("Invalid Seeker rank progress");
    if(ex.habitats!==undefined&&(!obj(ex.habitats)||Object.entries(ex.habitats).some(([k,v])=>!standardTypes.includes(k)||!nat(v)||v<1||v>5)))throw Error("Invalid sanctuary levels");
    if(ex.rivalCleared!==undefined&&(!nat(ex.rivalCleared)||ex.rivalCleared>400))throw Error("Invalid rival arena record");
    if(ex.standardCleared!==undefined&&(!nat(ex.standardCleared)||ex.standardCleared>400))throw Error("Invalid standard arena record");
    if(ex.towerBest!==undefined&&!nat(ex.towerBest))throw Error("Invalid tower record");
    if(ex.research!==undefined&&(!strings(ex.research)||new Set(ex.research).size!==ex.research.length||ex.research.some(id=>!researchIDs.includes(id))))throw Error("Invalid research progress");
    if(ex.breeding!=null&&(!obj(ex.breeding)||typeof ex.breeding.id!=="string"||!/^BREED-\d+-\d+$/.test(ex.breeding.id)||(ex.breeding.geneticTrait!==undefined&&!["Fierce","Resilient","Gifted","Adaptable","Energetic","Mutated"].includes(ex.breeding.geneticTrait))||!nat(ex.breeding.baseline)||!ordinaryFamilies.some(f=>f.id===ex.breeding.family)||!["Common","Uncommon","Rare","Epic"].includes(ex.breeding.rarity)||!nat(ex.breeding.attack)||ex.breeding.attack<10||ex.breeding.attack>24||!nat(ex.breeding.defence)||ex.breeding.defence<10||ex.breeding.defence>24))throw Error("Invalid breeding egg");
    const owned=new Map(restoredCollection.map(m=>[m.barcode,m]));
    if (ex.profile !== undefined) {
      const profile = ex.profile;
      const setupDismissed = obj(profile) && profile.welcomeDismissed === true &&
        Object.keys(profile).length === 1;
      const namedProfile = obj(profile) && typeof profile.name === "string" && profile.name.trim() &&
        profile.name.length <= 24 && typeof profile.favourite === "string" &&
        (profile.favourite === "" || owned.has(profile.favourite));
      if (!setupDismissed && !namedProfile) throw Error("Invalid seeker profile");
    }
    if(ex.expedition!=null&&(!obj(ex.expedition)||!nat(ex.expedition.route)||ex.expedition.route>=expeditionRoutes.length||!nat(ex.expedition.baseline)||!owned.has(ex.expedition.barcode)))throw Error("Invalid expedition data");
    if(ex.moves!==undefined&&(!obj(ex.moves)||Object.entries(ex.moves).some(([code,keys])=>
      !owned.has(code)||!validMoves(owned.get(code),keys))))throw Error("Invalid move selection");
    if(ex.movePresets!==undefined&&(!obj(ex.movePresets)||Object.entries(ex.movePresets).some(([code,slots])=>
      !owned.has(code)||owned.get(code).donated===true||!validMovePresets(owned.get(code),slots))))throw Error("Invalid move presets");
    const equipped=Object.values(ex.equipped);
    if(new Set(equipped).size!==equipped.length||Object.entries(ex.equipped).some(([m,c])=>!owned.has(m)||!Object.hasOwn(ex.claims,c)||ex.claims[c].kind!=="equipment")||Object.entries(ex.skins).some(([m,c])=>!owned.has(m)||!Object.hasOwn(ex.claims,c)||ex.claims[c].kind!=="skin"||ex.claims[c].family!==owned.get(m).familyId))throw Error("Invalid equipment or cosmetic links");
    if (!confirm("Restore this backup? It will replace the collection, inventory and progress in " +
      saveTarget + "." + syncNotice)) return;
    const previous=Object.fromEntries(fullSaveKeys.map(k=>[k,gameStorage.getItem(k)]));
    try{
      gameStorage.setItem("monsterFullSavePrevious",JSON.stringify(previous));
      for(const k of fullSaveKeys){if(d[k]===null)gameStorage.removeItem(k);else gameStorage.setItem(k,d[k]);}
    }catch(e){
      let rollbackFailed=false;
      for(const k of fullSaveKeys){try{if(previous[k]===null)gameStorage.removeItem(k);else gameStorage.setItem(k,previous[k]);}catch(err){rollbackFailed=true;}}
      if(rollbackFailed){alert("Restore interrupted and automatic recovery incomplete. Keep your backup file and do not continue playing until restored.");return;}
      throw Error("Storage write failed; previous save recovered.");
    }
    alert("Full game restored. Reloading.");location.reload();return;
  }
  const confirmed = confirm(
  "Restore " + restoredCollection.filter(monster => monster.donated !== true).length +
  " Scanborn? This will replace the collection in " + saveTarget + "." + syncNotice
);

if (!confirmed) return;

gameStorage.setItem("monsterCollectionPrevious", JSON.stringify([...collection, ...donatedMonsters].map(savedMonster)));
const donatedByCode = new Map(donatedMonsters.map(monster => [monster.barcode, monster]));
for (const monster of restoredCollection) {
  if (monster.donated !== true) continue;
  const prior = donatedByCode.get(monster.barcode);
  donatedByCode.set(monster.barcode, prior
    ? {...prior, capsuleXP: Math.min(prior.capsuleXP ?? 0, monster.capsuleXP ?? 0)}
    : monster);
}
const nextCollection = restoredCollection.filter(monster => !donatedByCode.has(monster.barcode));
const nextDonated = [...donatedByCode.values()];
gameStorage.setItem("monsterCollection", JSON.stringify([...nextCollection, ...nextDonated].map(savedMonster)));

// Record the previously owned forms before replacing the collection.
rememberBestiaryProgress();
collection = nextCollection;
donatedMonsters = nextDonated;
clearDonatedAssignments(donatedMonsters);
// Collection-only imports may replace owners; do not retain orphaned presets.
if(expansion.movePresets&&typeof expansion.movePresets==="object"){
  const movePresets=Object.fromEntries(Object.entries(expansion.movePresets).filter(([code,slots])=>{
    const owner=collection.find(m=>m.barcode===code);return !!owner&&validMovePresets(owner,slots);
  }));
  if(Object.keys(movePresets).length!==Object.keys(expansion.movePresets).length)saveExpansion({...expansion,movePresets});
}
collectionWritable=true;
rememberBestiaryProgress();
renderCollection();
checkpointSave();

alert("Collection restored successfully!");

  } catch (error) {
    alert("Restore failed: "+(error.message||"Invalid backup file")+". Keep your original backup.");
  }
});
document.getElementById("activeMonstersButton").onclick = () => showReserveTab(false);
document.getElementById("reserveMonstersButton").onclick = () => showReserveTab(true);
    scannerControls();
    startButton.addEventListener("click", startScanner);
stopButton.addEventListener("click", () => {
  if (scannerStarting && scannerBusy) suspendScannerCamera();
  else void stopScanner();
});

if(authorizedDeveloperTest){
  const button=document.createElement("button");
  button.id="developerPracticeButton";
  button.type="button";button.className="battle-mode-card";
  const title=document.createElement("strong");title.textContent="Developer Test Battle";
  const note=document.createElement("span");note.textContent="Matched levels & rarity · 1–3 opponents · No rewards";
  button.append(title,note);
  document.getElementById("arenaModeButton").before(button);
  button.onclick=()=>selectBattleMode("developer-practice");
  const shortcut=document.createElement("button");
  shortcut.type="button";shortcut.textContent="OPEN TEST BATTLE";
  shortcut.onclick=()=>selectBattleMode("developer-practice");
  document.getElementById("testDiscover").after(shortcut);
}
if(testMode){
  const chooser=document.getElementById("testReward");
  const kinds=["monster","item","material","equipment","fragment","key","essence","egg","secret","skin","encounter"];
  kinds.forEach(kind=>{const o=document.createElement("option");o.value=kind;o.textContent=kind;chooser.append(o);});
  document.getElementById("testDiscover").onclick=()=>{
    const kind=chooser.value;
    for(let i=0;i<100000;i++){
      const p="99"+String(i).padStart(10,"0");
      const sum=[...p].reduce((a,d,j)=>a+Number(d)*(j%2?3:1),0);
      const code=p+((10-sum%10)%10);
      if(!barcodeClaimed(code)&&rewardForBarcode(code).kind===kind){window.showSection("scannerSection");discoverMonster(code);return;}
    }
    statusText.textContent="No unused matching test barcode found.";
  };
}
globalThis.window?.ScanbornInterfaceFX?.inventorySnapshot(Object.fromEntries([...itemIDs.map(id=>[id,ownedSupplyCount(id)]),["legacy_capsule",legacyCapsules().length]]));
initializeSeekerProgress();
loadPremiumSelections();
renderCollection();

if (pendingClubCode) {
  document.getElementById("seekerAccountLink").href = accountPage();
  const signIn = document.querySelector("#hunterClubSignIn a");
  signIn.href = accountPage();
  signIn.textContent = "Sign in for your club invite and Epic reward barcode";
  const invite = document.getElementById("hunterClubInvite");
  invite.value = pendingClubCode;
  const joinForm = document.getElementById("hunterClubJoinForm");
  document.getElementById("hunterClubCreateForm").before(joinForm);
  globalThis.window?.ScanbornInterfaceFX?.invitation(joinForm);
  document.getElementById("continueClubInvite").onclick = openGameStart;
}
async function refreshSecureWild(){
  if(!secureWild)return;
  const result=await secureWild.refresh();
  if(result.reason==="rollout_disabled"){secureWildMode="disabled";return;}
  if(!result.allowed)throw Error(result.reason||"Encounter unavailable");
  secureWildMode="enabled";
  if(secureWildPending()){
    const encounter=secureWild.view().encounter;
    pendingWildEncounter={barcode:encounter.barcode,enemy:generateWildEncounter(encounter.barcode)};
    accountAutosave?.stop();
  }
}
function renderSecureWild({deferFinish=false}={}){
  let panel=document.getElementById("secureWildBattlePanel");
  if(!secureWildPending()){
    secureWildVisuals?.restore();
    delete battleArena.dataset.secureWild;
    if(panel){panel.hidden=true;battleArena.after(panel);}
    return;
  }
  if(!panel){panel=document.createElement("div");panel.id="secureWildBattlePanel";battleArena.after(panel);}
  const view=secureWildPresentation?{...secureWildPresentation.view,busy:true}:secureWild.view();
  const enteringCombat=!!view.battle&&panel.dataset.combat!=="true";
  panel.dataset.combat=String(!!view.battle);
  if(view.receipt)globalThis.window?.ScanbornMusic?.cue(view.receipt.outcome==="won"?"victory":"defeat",view.encounter?.id||view.encounter?.barcode,"home");
  else globalThis.window?.ScanbornMusic?.scene("wild");
  globalThis.window?.ScanbornWeather?.sync(view.battle?.state?.weather?.until>=view.battle?.turn_number?view.battle.state.weather.key:null);
  // Keep the real stage inside the native arena so animation and layout
  // selectors behave identically to Standard, Rival and online battles.
  if(view.battle?.state){
    battleArena.dataset.secureWild="true";
    if(panel.parentNode!==battleArena)battleArena.append(panel);
    battleArena.style.display="block";
  }else{
    secureWildVisuals?.restore();
    delete battleArena.dataset.secureWild;
    if(panel.parentNode===battleArena)battleArena.after(panel);
    battleArena.style.display="none";
  }
  battleSetup.style.display=view.battle?"none":"block";
  panel.hidden=false;
  const normalize=combat=>({...combat,name:(combat.name||combat.species)==="Luminox"?"Luminala":combat.name||combat.species});
  const moveLabel=(combat,key)=>moveTitle(normalize(combat),key);
  secureWildVisuals ||= secureWildVisualFactory?.({
    document,win:window,command:seekerCommand,mountFieldSeeker,finishFieldSeekers,
    artwork:(combat,side)=>createBattleArtwork(normalize(combat),side),
    identity:combat=>createTypeIdentity(normalize(combat)),
    moveLabel,signatureLabel:combat=>surgeFor(normalize(combat)).name,
    types:combat=>battleElements(normalize(combat)),
    loadMotion:(name,radiant)=>window.ScanbornArtwork?.loadMotion(name,radiant),
    finishMotion:(winner,loser)=>finishNativeBattleMotion(winner,loser),
    mountMotion:(host,monster,art)=>mountCreatureAnimation(host,normalize(monster),art),
    sound:kind=>playGameSound(kind),
    surge:(name,title,source,target,done)=>window.scanbornSurges?.play(name,title,source,target,soundEnabled?audioContext:null,done)
  });
  const execute=async (fn,visual)=>{
    if(secureWildPresentation||secureWild.view().busy)return;
    secureWildError="";
    const before=secureWild.view();
    const presentation=visual?{view:before}:null;
    if(presentation){
      secureWildPresentation=presentation;
      secureWildVisuals?.cancel();
    }
    try{
      const task=fn();
      renderSecureWild({deferFinish:true});
      const result=await task;
      if(result?.allowed===false)secureWildError=result.reason.replaceAll("_"," ");
      if(presentation&&result?.allowed){
        const after=secureWild.view();
        // A voluntary switch must show the incoming fighter before its confirmed counterattack.
        if(visual.kind==="switch"&&after.battle?.state){
          presentation.view={...after,receipt:null,battle:{...after.battle,status:"active"}};
          renderSecureWild({deferFinish:true});
        }
        // The server has already committed the action. Only its presentation is paced.
        const forced=await secureWildVisuals?.play(before.battle?.state,after.battle?.state,result,visual);
        if(forced&&after.battle?.state){
          presentation.view=after;
          renderSecureWild({deferFinish:true});
          await secureWildVisuals?.enter("player");
        }
      }
    }catch{secureWildError="Connection interrupted. Refresh battle before retrying.";}
    finally{
      if(secureWildPresentation===presentation)secureWildPresentation=null;
      renderSecureWild();
    }
  };
  secureWildPanelRenderer({
    root:panel,client:secureWild,view,execute,moveLabel,renderMetrics:renderBattleMetrics,ultimateLabel:m=>surgeFor(normalize(m)).name,
    specialLabel:combat=>specialAbilities[combat.familyId]?.name||"Ability",
    rolePreview:state=>{
      const a=state.playerCombat;
      if(a.role==="disruptor")return "SIGNAL JAM −"+Math.min(state.enemySignal,35+(a.gear==="orb"?gearBonus("orb",a.gearTier):0))+" • 40 SIGNAL";
      if(a.role==="support"){
        const healed=(state.squad||state.playerSquad||[]).reduce((total,m,i)=>{
          const hp=i===state.activeSquadIndex?state.playerHP:m.hp,max=i===state.activeSquadIndex?state.playerMaxHP:m.maxHP;
          return total+(hp>0?Math.min(max-hp,Math.ceil(max*(.15+(a.gear==="amulet"?gearBonus("amulet",a.gearTier)/100:0)))):0);
        },0);
        return healed?"TEAM HEAL +"+healed+" HP • 40 SIGNAL":"TEAM HEAL · FULL HP";
      }
      return a.role==="tank"?"FORTIFY • 40 SIGNAL":"POWER STRIKE • 40 SIGNAL";
    },
    movePreview:(state,key,turn)=>{
      const a=normalize(state.playerCombat),d=normalize(state.enemyCombat);
      const move=moveDefinition(a,key),cost=move.cost||0,missing=Math.max(0,cost-state.playerSignal);
      const blind=state.playerCondition?.kind==="blindness"&&(state.playerCondition.remaining>0||state.playerCondition.expiresOn===turn);
      const accuracy=Math.min(100,move.accuracy+(a.gear==="lens"?gearBonus("lens",a.gearTier):0)-(blind?20:0));
      const crit=Math.min(100,move.crit+(a.gear==="scope"?gearBonus("scope",a.gearTier):0));
      const element=moveElement(a,move.energy);
      const factor=move.pierce?1:typeFactor(element,d.elements||battleElements(d))*weatherFactor(element,{weather:state.weather,turn});
      const affinity=move.pierce?"Guard pierce":(factor>1?"Advantage":factor<1?"Resisted":"Neutral")+" ×"+Math.round(factor*100)/100;
      const title=moveLabel(a,key).toUpperCase();
      const label=(move.pierce?"":battleTypeSymbols[element]+" ")+title+"\n"+moveSignal(move)+(missing?" · Need "+missing:"")+"\n"+accuracy+"% hit · "+crit+"% crit\n"+affinity;
      return {cost,label,compact:title+"\n"+(cost?"−"+cost:"+"+move.gain)+(missing?" · Need "+missing:" Sig")+"\n"+(move.pierce?"Pierce guard":"×"+Math.round(factor*100)/100)};
    },
    speciesType:species=>speciesProfiles[normalize({species}).name]?.type||"",
    artwork:(combat,side)=>createBattleArtwork(normalize(combat),side),
    presentation:secureWildVisuals,
    onReload:receipt=>secureWildReload(receipt)
  });
  if(enteringCombat)globalThis.window?.scrollTo?.(0,0);
  if(!deferFinish&&!secureWildPresentation)secureWildVisuals?.finish(view);
  if(!view.battle&&!view.receipt&&view.encounter&&pendingWildEncounter?.enemy)globalThis.window?.ScanbornWorldFX?.encounter(panel,{name:pendingWildEncounter.enemy.name,type:getBattleType(pendingWildEncounter.enemy)},view.encounter.barcode,false,()=>createArtwork(pendingWildEncounter.enemy,true));
  if(secureWildError){const message=document.createElement("p");message.setAttribute("role","alert");message.textContent=secureWildError;panel.append(message);}
}
async function startSecureWild(){
  if(!secureWildPending()||secureWild.view().busy)return;
  if(secureWild.view().battle){renderSecureWild();return;}
  if(!selectedSquad.length)return;
  const squad=selectedSquad.map(m=>m.barcode);
  startBattleButton.disabled=true;
  try{
    const remote=await secureWildRead();
    if(!remote)throw Error("Save unavailable");
    const result=await secureWild.start(squad,remote.revision);
    if(!result.allowed)secureWildError=result.reason.replaceAll("_"," ");
  }catch{secureWildError="Could not start battle. Refresh encounter before retrying.";}
  finally{startBattleButton.disabled=false;renderSecureWild();}
}
// The online arena uses the actual solo battle nodes and the same artwork/FX
// functions. Only presentation is shared; the server owns all combat state.
const onlineVisualMembers=new Map();
let onlineVisualBattle=null,onlineVisualSeat='a',onlineResultShown=false;
function onlineWithVisual(fn){
  // No local attack, AI, inventory, reward or progression function is called.
  const prior=currentBattle,guard=playerIsDefending,shield=shieldCapsuleActive;
  currentBattle=onlineVisualBattle;
  playerIsDefending=Boolean(onlineVisualBattle?.playerGuard);
  shieldCapsuleActive=Boolean(onlineVisualBattle?.playerShield);
  try{return fn();}finally{currentBattle=prior;playerIsDefending=guard;shieldCapsuleActive=shield;}
}
function onlineVisualMonster(row,side,index){
  const key=side+':'+index;
  let m=onlineVisualMembers.get(key);
  if(!m||m.name!==row.name||m.familyId!==row.familyId||m.radiant!==(row.radiant===true)){
    m={name:row.name,radiant:row.radiant===true,familyId:row.familyId,level:row.level,rarity:row.rarity||'Common',barcode:'BATTLE OPPONENT ONLINE '+key,onlineIdentity:row};
    onlineVisualMembers.set(key,m);
  }
  m.level=row.level;m.onlineIdentity=row;return m;
}
function onlineNativeFrame(frame,match){
  if(!onlineNativeActive||onlineResultShown||!frame?.a?.name||!frame?.b?.name)return;
  const own=onlineVisualSeat==='a',left=own?frame.a:frame.b,right=own?frame.b:frame.a;
  const li=own?frame.ia:frame.ib,ri=own?frame.ib:frame.ia;
  const old=onlineVisualBattle,beforeHazards=old?.hazards||{},player=onlineVisualMonster(left,'player',li),enemy=onlineVisualMonster(right,'enemy',ri);
  const b=old||{online:true,turn:match.turn,easySpeed:1,conditions:new Map(),stages:new Map(),passiveEntryFX:new Set()};
  const changedPlayer=b.player!==player,changedEnemy=b.enemy!==enemy;
  const transitions=globalThis.window?.ScanbornTransitions;
  const playerToken=old&&changedPlayer?transitions?.capture(b,'player',b.playerHP<=0):null;
  const enemyToken=old&&changedEnemy?transitions?.capture(b,'enemy',b.enemyHP<=0):null;
  Object.assign(b,{player,enemy,opponentLook:match.opponentLook,playerHP:left.hp,enemyHP:right.hp,playerMaxHP:left.maxHp,enemyMaxHP:right.maxHp,playerSignal:left.signal||0,enemySignal:right.signal||0,playerGuard:left.guard,playerShield:left.shield,enemyGuard:right.guard,turn:frame.turn||match.turn,
    weather:frame.field?.weather,hazards:{player:frame.field?.hazards?.[onlineVisualSeat],enemy:frame.field?.hazards?.[own?'b':'a']},overload:(own?frame.oa:frame.ob)||{charge:0,used:false}});
  b.conditions.clear();b.stages.clear();
  for(const [m,row] of [[player,left],[enemy,right]]){
    if(row.condition?.kind)b.conditions.set(m,row.condition);
    b.stages.set(m,row.stages||{});
  }
  onlineVisualBattle=b;
  onlineWithVisual(()=>{
    if(changedPlayer)renderArenaMonster(playerBattleMonster,player);
    if(changedEnemy)renderArenaMonster(enemyBattleMonster,enemy);
    if(!old){
      globalThis.window?.ScanbornTransitions?.begin(b);
    }else{
      if(changedPlayer)transitions?.switched(b,'player',playerToken);
      if(changedEnemy)transitions?.switched(b,'enemy',enemyToken);
    }
    updateBattleHealth();
    // PvE's aura API defaults to the player; online has two independent meters.
    const opponentMeter=(own?frame.ob:frame.oa)||{},fx=window.ScanbornBattleFX;
    fx?.fieldSync(b,{hazards:b.hazards,amplify:b.overload?.amplify,firewall:b.overload?.firewall,
      enemyAmplify:opponentMeter.amplify,enemyFirewall:opponentMeter.firewall,
      disrupt:{player:left.hp>0&&Number(left.disruptedUntil)>b.turn,enemy:right.hp>0&&Number(right.disruptedUntil)>b.turn}});
    for(const [side,changed] of [['player',changedPlayer],['enemy',changedEnemy]]){
      if(old&&beforeHazards[side]&&!b.hazards[side])fx?.event(side,changed?'hazard-trigger':'hazard-clear',beforeHazards[side]);
    }
    playerSignalText.textContent=b.playerSignal+' / 100';enemySignalText.textContent=b.enemySignal+' / 100';
    playerSignalBar.style.width=b.playerSignal+'%';enemySignalBar.style.width=b.enemySignal+'%';
    battleTurnText.textContent='TURN '+b.turn;
    battleMatchup.textContent='You · '+matchupPreview(player,enemy,b)+' | Rival · '+matchupPreview(enemy,player,b);
    globalThis.window?.ScanbornWeather?.sync(activeWeather(b)?b.weather.key:null);
    transitions?.sync(b,MAX_SIGNAL,'locked');
  });
}
async function onlineNativeAnimate(event,next,match){
  if(!onlineNativeActive||!onlineVisualBattle)return Promise.resolve();
  const own=event.side===match.seat,side=own?'player':'enemy',target=own?'enemy':'player';
  const b=onlineVisualBattle;
  const source=own?playerBattleMonster:enemyBattleMonster,dest=own?enemyBattleMonster:playerBattleMonster;
  const record=event.frame?.[event.side],newHp=Number(record?.hp)||0;
  const priorHp=b[side+'HP'];
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const visual=()=>onlineWithVisual(()=>{
    const fx=window.ScanbornBattleFX;
    if(event.switched||event.move==='Replacement'||event.performed===false)return;
    if(event.amplified)fx?.event(side,'amplify-hit');
    if(event.firewallBlocked)fx?.event(target,'firewall-block');
    if(event.hit===false)fx?.event(target,'miss');
    if(event.move==='Overload:heal')fx?.event(side,'reconstruct');
    if(event.move==='Overload:reboot'){fx?.event(side,'reboot');fx?.event(side,'cleanse');}
    if(event.move==='Overload:disrupt')fx?.event(target,'disrupt-pulse');
    if(event.damage>0)battleEffect(target,event.damage,'hit',event.typed,event.name,event.critical);
    else if(newHp>priorHp)battleEffect(side,newHp-priorHp,'heal',false,event.name);
    else if(event.move==='Guard'||event.move==='Item:shield'||event.name==='Fortify')battleEffect(side,null,'guard',false,event.name);
    else moveVisual(event.targeted||event.hit===false||event.move==='Overload:disrupt'||event.move?.startsWith('Field:trap:')?target:side,event.name,side);
  });
  if(event.performed!==false&&(event.move==="Surge"||event.move?.startsWith("Overload:"))){
    const key=event.move==="Surge"?"surge":event.move.slice(9);
    const duration=seekerCommand(key,b[side],source,!own,event.name,match.opponentLook);
    if(duration)await delay(duration);
    if(!onlineNativeActive||onlineVisualBattle!==b)return;
  }
  const announce=document.getElementById('battleAnnouncement');
  if(announce)announce.textContent=event.note||event.name;
  battleLog.textContent=event.note||event.name;
  if(event.move==='Surge'&&event.performed!==false&&globalThis.window?.scanbornSurges?.play){
    return new Promise(resolve=>{
      let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timeout);resolve();};
      const timeout=setTimeout(finish,8500);
      try{globalThis.window?.ScanbornBattleFX?.event(side,'surge-charge',source.dataset.element);
        if(!window.scanbornSurges.play(b[side].name,event.name,source,dest,soundEnabled?audioContext:null,finish))finish();
      }catch{finish();}
    }).then(()=>{if(onlineNativeActive)visual();return delay(480);});
  }
  visual();return delay(event.switched||event.move==='Replacement'?80:500);
}
window.ScanbornNativePvP={
  mount(match){
    if(onlineNativeActive)return true;
    // A confirmed wild encounter owns its own battle screen.
    if(secureWildPending()||pendingWildEncounter||scannerRevealActive)return false;
    if(currentSection==='battleSection'&&battleArena.style.display==='block'&&!battleFinished)return false;
    stopEasyBattle(currentBattle,'');window.showSection('battleSection');
    currentBattle=null; // abandoned/finished local encounters never become online state
    // Warm the opponent's layers without delaying controls or turn resolution.
    const avatarApi=window.ScanbornSeekerAvatar;
    if(avatarApi&&match.opponentLook){
      try{void avatarApi.loadAssets(commandAppearance(avatarApi,true,match.opponentLook)).catch(()=>{});}catch{}
    }
    onlineNativeActive=true;onlineVisualSeat=match.seat;onlineVisualBattle=null;onlineResultShown=false;onlineVisualMembers.clear();
    battleFinished=false;resetBattleEndPresentation();playerIsDefending=false;shieldCapsuleActive=false;
    battleSetup.style.display='none';battleArena.style.display='block';battleArena.dataset.onlinePvp='true';
    battleAgainButton.hidden=false;
    battleControls.style.display='grid';battleResult.style.display='none';battleResultArtwork.replaceChildren();
    document.getElementById('firstBattleTip').hidden=true;document.getElementById('battleTypeLegend').hidden=false;
    document.getElementById('easyBattleControls').hidden=true;document.getElementById('specialHelp').hidden=true;
    document.getElementById('rivalRoster').hidden=true;document.getElementById('rivalTrainerName').hidden=true;
    for(const id of ['fieldMenu','turnTactics','overloadPanel']){const panel=document.getElementById(id);panel.hidden=false;panel.open=false;}
    battleItemsPanel.hidden=true;squadSwitchPanel.hidden=true;squadRoster.replaceChildren();
    document.getElementById('battleRewardSummary').hidden=true;document.getElementById('battleNextSteps').hidden=true;
    globalThis.window?.ScanbornBattleFX?.reset();globalThis.window?.ScanbornWeather?.sync(null);
    globalThis.window?.ScanbornMusic?.scene('arena',true);window.scrollTo?.(0,0);return true;
  },
  frame:onlineNativeFrame,
  animate:onlineNativeAnimate,
  defeat(side,name){if(onlineNativeActive)window.ScanbornTransitions?.defeat(side,name);},
  result(match){
    if(!onlineNativeActive||onlineResultShown)return;onlineResultShown=true;
    const won=match.result==='Victory',draw=match.result==='Draw';
    document.getElementById('battleUtility').inert=true;
    battleControls.inert=true;
    window.ScanbornWeather?.sync(null);window.ScanbornBattleFX?.finish();
    if(!draw&&onlineVisualBattle){
      if(typeof finishFieldSeekers==="function")finishFieldSeekers(won);
      const winner=(won?playerBattleMonster:enemyBattleMonster).querySelector('.creature-artwork'),loser=(won?enemyBattleMonster:playerBattleMonster).querySelector('.creature-artwork');
      let finished=false;try{if(!window.EmberfangRig?.active(winner)&&!window.EmberfangRig?.active(loser))finished=window.ScanbornMotion?.finish(winner,loser)===true;}catch{}
      if(!finished)try{finished=finishNativeBattleMotion(winner,loser);}catch{}
      if(!finished)window.scanbornReactions?.finish(winner,loser);
      battleResultArtwork.replaceChildren(createArtwork(won?onlineVisualBattle.player:onlineVisualBattle.enemy,true,(won?onlineVisualBattle.player:onlineVisualBattle.enemy).name==="Nebuloom"));
      if(won)battleResultArtwork.appendChild(celebrationArt());
    }
    const finishedBattle=onlineVisualBattle;
    const reveal=()=>{
      if(!onlineNativeActive||!onlineResultShown||onlineVisualBattle!==finishedBattle)return;
      document.getElementById('battleResultTitle').textContent=match.result;
      document.getElementById('battleResultContext').textContent=(match.mode==='casual'?'Casual':'Competitive')+' · '+(match.channel==='friend'?'Friend battle':'Online battle');
      window.ScanbornOnlineBattleView?.renderResult?.(document,match,renderBattleMetrics);
      document.getElementById('battleResultMessage').textContent=match.note||'Battle complete.';
      document.getElementById('storyBattleVictory').hidden=true;document.getElementById('continueClubInvite').hidden=true;
      battleAgainButton.textContent='RETURN TO ONLINE ARENA';
      battleResult.style.display='block';
      if(!draw&&finishedBattle){
        playGameSound(won?'victory':'defeat');
        window.ScanbornMusic?.cue(won?'victory':'defeat','pvp-'+match.id,'home');
        window.ScanbornTransitions?.result(finishedBattle,won,0);
      }
    };
    if(draw||reducedMotionRequested()||document.hidden){reveal();return;}
    // The controller awaits the existing final pose window before updating
    // the header, enabling dismissal or announcing the result.
    return new Promise(resolve=>setTimeout(resolve,3600)).then(reveal);
  },
  unmount(){
    if(!onlineNativeActive)return;
    onlineNativeActive=false;onlineVisualBattle=null;onlineVisualMembers.clear();
    window.ScanbornBattleFX?.reset();window.ScanbornWeather?.sync(null);window.ScanbornTransitions?.reset?.();
    delete battleArena.dataset.onlinePvp;currentBattle=null;battleFinished=false;resetBattleEndPresentation();
    battleAgainButton.textContent='CHOOSE ANOTHER SCANBORN';window.showSection('battleSection');
  }
};

function openGameStart() {
  restoreWildEncounter();
  if(secureWildPending()||pendingWildEncounter){window.showSection("battleSection");return;}
  // Resolve the real guest/account and mandatory encounters before choosing the landing screen.
  const storyEntry=!testMode&&!pendingClubCode&&!["clubs","reserve","hunt","dashboard"].some(k=>launchParams.get(k)==="1");
  if (firstHuntAvailable()) {
    window.showSection("firstHuntSection");
  } else if (pendingClubCode) {
    window.showSection("hunterClubsSection");
  } else if (!testMode && launchParams.get("reserve") === "1") {
    window.openMonsterReserve();
  } else {
    window.showSection(testMode ? "scannerSection" : launchParams.get("clubs") === "1" ? "hunterClubsSection" :
      launchParams.get("hunt") === "1" ? "communityHuntSection" : "homeSection");
  }
  if(storyEntry&&window.ScanbornLostChart){
    prepareStory();
    lostChart.start();
  }
}
if(secureWild){
  try{await refreshSecureWild();}catch{secureWildError="Unable to verify server encounter status. Reconnect before scanning.";}
}
openGameStart();
if(!testMode&&expansionWritable&&!expansion.profile?.name&&!expansion.profile?.welcomeDismissed&&document.getElementById("homeSection")){
  const home=document.getElementById("homeSection"),welcome=document.createElement("article");welcome.className="inventory-card";welcome.id="hunterWelcome";
  const title=document.createElement("h2");title.textContent=collection.length?"CUSTOMISE YOUR SEEKER":"WELCOME, SEEKER!";
  const intro=document.createElement("p");intro.textContent="Choose your name and customise your character. Your adventure awaits!";
  const create=document.createElement("button");create.textContent="CREATE YOUR SEEKER";create.onclick=()=>{window.showSection("profileSection");};
  const later=document.createElement("button");later.textContent="MAYBE LATER";later.onclick=()=>{if(saveExpansion({...expansion,profile:{...expansion.profile,welcomeDismissed:true}}))welcome.remove();};
  welcome.append(title,intro,create,later);home.insertBefore(welcome,document.getElementById("newSeekerGuide"));
}
recoveryReady=true;
accountCheckpoint();
void refreshGiftNotice();
});
