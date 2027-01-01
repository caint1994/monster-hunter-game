// The Sky Vault awards one account stone. Only the server ledger can issue or spend it.
(() => {
  "use strict";
  const slot = "scanbornLostChartV1";
  // Only send progress flags. Never include local names, collection data or barcodes.
  function proof(storage) {
    try {
      if (storage?.getItem("scanbornImportedFinaleV1") === "1") return null;
      const p = JSON.parse(storage?.getItem(slot) || "null");
      if (p?.finale?.won !== true || p.stage !== 4 || !p.origin?.done ||
          "preview" in p || "previewMode" in p || "finalePreview" in p) return null;
      const select = (obj,keys) => Object.fromEntries(keys.split(" ").map(key=>[key,obj?.[key]]));
      const story = select(p,"stage forged rang shell visited wins advice crest message");
      const fields = {
        fire:"won crown",wood:"victory read",storm:"won reply",ice:"won decoded",wind:"won read",
        iron:"won home",fen:"won plant",dusk:"won done",star:"won reply",deep:"won done",
        kiln:"won done call",origin:"won lit bridge knocks answer done",roads:"won",
        finale:"arrived met seals open won knockVersion echoes"
      };
      for (const [key,keys] of Object.entries(fields)) story[key] = select(p[key],keys);
      return story;
    } catch { return null; }
  }

  function connect({transport,userId,storage,guestStorage,isCurrent,prepare,read,install}) {
    let pending = null, state = "waiting", lastRead, guestTaken = false;
    const settled = ()=>["issued","available","spent"].includes(state);
    function checkStory(guest=false, retry=false) {
      if (!isCurrent() || settled() || pending) return pending;
      const source = guest ? guestStorage : storage;
      if (!guest && !retry) {
        try {
          const raw = source.getItem(slot);
          if (raw === lastRead) return;
          lastRead = raw;
        } catch { return; }
      }
      const story = proof(source);
      if (!story) return;
      state = "checking";
      pending = (async()=>{
        try {
          if (guest) {
            // Reuse the same device ticket on every retry and account switch.
            const key = "scanbornKrakenorGuestTicketV1";
            if (!guestStorage.getItem(key)) guestStorage.setItem(key,window.crypto.randomUUID());
            story.guest_ticket = guestStorage.getItem(key);
            if (!story.guest_ticket) throw Error("Ticket unavailable");
          }
          const receipt = await transport.krakenorStone(userId,story);
          if (!isCurrent()) return;
          if (receipt.status === "ineligible") { state = "retry"; return; }
          if (guest && receipt.status === "issued") {
            guestTaken = true;
            try { guestStorage.setItem("scanbornKrakenorRedeemedV1","1"); } catch {}
          }
          state = receipt.status === "issued" ? "issued" : receipt.available ? "available" : "spent";
        } catch { state = "retry"; }
      })().finally(()=>{pending=null;});
      return pending;
    }
    // Recover on login, including earlier clears and interrupted victory screens.
    checkStory();
    window.addEventListener?.("online",()=>checkStory(false,true));
    function canImport() {
      try {
        return !guestTaken && !settled() && guestStorage && guestStorage!==storage &&
          !guestStorage.getItem("scanbornKrakenorRedeemedV1") && !!proof(guestStorage) && !proof(storage);
      } catch { return false; }
    }
    let usingStone = false;
    // A guest claim belongs to the account. It can be collected now and spent
    // later even when the roster has no eligible Standard Scanborn.
    function mount(actions,monster,canUse,onClaim) {
      if (monster?.radiant || monster?.donated) return;
      const fold = document.createElement("details");
      fold.className = "collection-detail-foldout radiant-stone-panel";
      const heading = document.createElement("summary");
      heading.textContent = "Radiant Stones";
      const info = document.createElement("p");
      info.textContent = monster ?
        "Beat Krakenor in the Sky Vault for one stone per account, or exchange Seeker Tokens in Market → Special. Eligible scans also have a 1 in 250 chance of a Radiant discovery." :
        "You can keep a stone for later. When you own a Standard Scanborn, open its Progression tab to use it.";
      const effect = "Permanent Radiant form · +3% to all stats and at least +5% Potential per stat. Higher Potential and all progress are kept.";
      const preview = document.createElement("p");
      preview.textContent = "Applies to Standard Scanborn, including Mythicals. " + effect;
      const status = document.createElement("p");
      status.setAttribute("role","status");
      const use = document.createElement("button");
      use.type = "button";
      use.textContent = "Use 1 Radiant Stone";
      use.hidden = true;
      use.disabled = true;
      fold.append(heading,info);
      if (monster) fold.append(preview);
      fold.append(status);
      if (monster) fold.append(use);
      actions.append(fold);
      const claim = document.createElement("button");
      claim.type = "button";
      claim.hidden = true;
      claim.textContent = "Claim guest Krakenor reward";
      fold.append(claim);

      let request = 0;
      async function refresh() {
        if (!fold.open || usingStone || !isCurrent()) return;
        const id = ++request;
        use.hidden = use.disabled = true;
        status.textContent = "Checking your stones…";
        try {
          const retrying = state === "retry";
          await checkStory(false,true);
          if (id !== request || !isCurrent()) return;
          claim.hidden = !canImport();
          if (retrying && settled()) onClaim?.();
          const balance = await transport.radiantStones(userId);
          if (id !== request || !isCurrent()) return;
          status.textContent = balance === 1 ? "1 stone available" : balance + " stones available";
          if (state === "retry") status.textContent += claim.hidden ?
            ". Sync your collection and reopen to retry." :
            ". Claim unconfirmed. Retry with the same account. A guest victory can only be claimed once.";
          if (state === "spent") status.textContent += " Krakenor’s stone has been used.";
          if (monster && balance > 0) {
            if (canUse()) use.hidden = use.disabled = false;
            else status.textContent += ". This Scanborn is currently unavailable.";
          }
        } catch {
          if (id === request) status.textContent = "Reconnect and reopen this panel to check your balance.";
        }
      }
      fold.addEventListener("toggle",refresh);
      claim.addEventListener("click",async()=>{
        if (!fold.isConnected || !fold.open || claim.hidden || claim.disabled || pending || usingStone || !canImport() || !isCurrent()) return;
        if (!window.confirm("Claim this device’s guest victory for the signed-in account? The guest reward can only be claimed once. This will not replace either story save.")) return;
        claim.disabled = true;
        use.disabled = true;
        ++request;
        status.textContent = "Checking the guest victory…";
        await checkStory(true);
        if (!isCurrent()) return;
        claim.disabled = false;
        claim.hidden = !canImport();
        onClaim?.();
        await refresh();
      });
      use.addEventListener("click",async () => {
        if (!monster || !fold.isConnected || !fold.open || use.disabled || usingStone || !isCurrent() || !canUse() || monster.radiant) return;
        const name = monster.nickname || monster.name;
        if (!window.confirm("Use 1 Radiant Stone on " + name + "? " + effect)) return;
        usingStone = true;
        use.disabled = true;
        status.textContent = "Syncing your collection…";
        try {
          const checked = await prepare();
          if (checked?.status !== "ready" || !isCurrent() || !canUse() || !fold.isConnected) {
            status.textContent = "Sync your collection and reopen this panel before using a stone.";
            return;
          }
          const {revision,payload} = checked.remote;
          // Preserve unsynced edits if anything changes while the request is in flight.
          const before = [...Object.keys(payload.data),slot,"scanbornStoryPartyV1","scanbornImportedFinaleV1"].map(key => [key,storage.getItem(key)]);
          const receipt = await transport.useRadiantStone(userId,monster.barcode,revision);
          if (!isCurrent()) return;
          if (receipt.status === "no_stones") {
            status.textContent = "No stones available.";
            use.hidden = true;
            return;
          }
          const remote = await read();
          const members = JSON.parse(remote?.payload.data.monsterCollection || "[]");
          if (!isCurrent() || !remote || remote.revision < receipt.revision ||
              !members.some(m => m.barcode === monster.barcode && m.radiant === true) ||
              !before.every(([key,value]) => storage.getItem(key) === value)) throw Error("Refresh required");
          status.textContent = name + " is Radiant! Loading your collection…";
          await install(remote);
        } catch {
          status.textContent = "Conversion could not be confirmed here. Sync your account before trying again.";
        } finally {
          usingStone = false;
        }
      });
      return fold;
    }
    return {mount,checkStory:()=>checkStory(),status:()=>state,canImport};
  }
  window.ScanbornStones = Object.freeze({connect,guestEarned:storage=>!!proof(storage)});
})();
