// Paid stones are account-only entitlements. This release has no storefront.
(() => {
  "use strict";
  function connect({transport,userId,storage,isCurrent,prepare,read,install}) {
    let usingStone = false;
    function mount(actions,monster,canUse) {
      if (monster.radiant || monster.donated) return;
      const fold = document.createElement("details");
      fold.className = "collection-detail-foldout";
      const heading = document.createElement("summary");
      heading.textContent = "Radiant Stones";
      const info = document.createElement("p");
      info.textContent = "One stone turns this Scanborn Radiant and keeps all its progress. Stones aren’t for sale yet. Each eligible scan has a 1 in 250 chance of finding a Radiant form.";
      const status = document.createElement("p");
      status.setAttribute("role","status");
      const use = document.createElement("button");
      use.type = "button";
      use.textContent = "Use 1 Radiant Stone";
      use.hidden = true;
      use.disabled = true;
      fold.append(heading,info,status,use);
      actions.append(fold);

      let request = 0;
      fold.addEventListener("toggle",async () => {
        if (!fold.open || usingStone || !isCurrent()) return;
        const id = ++request;
        use.hidden = use.disabled = true;
        status.textContent = "Checking your stones…";
        try {
          const balance = await transport.radiantStones(userId);
          if (id !== request || !isCurrent()) return;
          status.textContent = balance === 1 ? "1 stone available" : balance + " stones available";
          if (balance > 0) {
            if (canUse()) use.hidden = use.disabled = false;
            else status.textContent += ". This Scanborn is currently unavailable.";
          }
        } catch {
          if (id === request) status.textContent = "Reconnect and reopen this panel to check your balance.";
        }
      });
      use.addEventListener("click",async () => {
        if (use.disabled || usingStone || !isCurrent() || !canUse() || monster.radiant) return;
        const name = monster.nickname || monster.name;
        if (!window.confirm("Use 1 Radiant Stone on " + name + "? This is permanent. All progress stays with your Scanborn.")) return;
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
          const before = Object.keys(payload.data).map(key => [key,storage.getItem(key)]);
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
    }
    return {mount};
  }
  window.ScanbornStones = Object.freeze({connect});
})();
