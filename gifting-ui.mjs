const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function rewardDescription(reward, catalog) {
  if (reward.type === "bundle") return "2 random Epic Scanborn + 1 Legendary, three different families, level 1";
  if (reward.type === "item") {
    const item = catalog.items.find(entry => entry.id === reward.itemId);
    return `${reward.quantity} × ${item?.name ?? reward.itemId}`;
  }
  const family = catalog.families.find(entry => entry.id === reward.familyId);
  const stage = reward.level >= 25 ? 2 : reward.level >= 10 ? 1 : 0;
  const form = reward.species ?? (family?.mythical ? family?.species?.[0] : family?.species?.[stage]) ?? family?.forms?.[stage];
  return `${form ? form + " · " : ""}${family?.name ?? reward.familyId} family · ${reward.rarity} · level ${reward.level}`;
}

// The verified server catalogue supplies the canonical standalone species IDs.
export function giftSpeciesOptions(catalog) {
  return catalog.families.flatMap(family => (family.species ?? []).map(species => ({
    id: species, name: species, familyId: family.id, mythical: family.mythical
  }))).sort((a,b) => a.name.localeCompare(b.name));
}

function readableError(error) {
  if (error?.code === "40001") return "Your cloud progress changed. Return to the game to check your save, then retry the gift.";
  if (error?.code === "42501") return "This action requires the correct verified account. Reconnect to check your access.";
  const message = typeof error?.message === "string" ? error.message : "";
  return message && message.length < 350 ? message : "The gift service could not be reached. Please try again.";
}

// The session owns authentication and save synchronization. This view never awards rewards locally.
export function mountGiftPage({document, connect, draftStorage, randomUUID = () => crypto.randomUUID()}) {
  const find = id => document.getElementById(id);
  const node = (tag, text, className) => {
    const result = document.createElement(tag);
    if (text !== undefined) result.textContent = text;
    if (className) result.className = className;
    return result;
  };
  let session;
  let alive = true;
  let busy = false;
  let customRewards = [];
  let speciesOptions = [];
  let draft = null;
  let historyCursor = null;
  let historyLoaded = false;
  const historyIds = new Set();
  const pages = ["Inbox", "History", "Developer"];

  function report(message, tone = "") {
    find("giftStatus").textContent = message;
    find("giftStatus").dataset.tone = tone;
  }

  function setBusy(value) {
    busy = value;
    for (const button of document.querySelectorAll("#giftWorkspace button")) button.disabled = value;
    find("giftComposerFields").disabled = value || !!draft;
    find("giftEdit").hidden = !!draft?.attempted;
    find("giftConfirmSend").disabled = value;
    find("giftWorkspace").setAttribute("aria-busy", String(value));
    const back = find("giftBackToGame");
    back.setAttribute("aria-disabled", String(value));
  }

  function ended(reason) {
    if (!alive) return;
    alive = false;
    session?.stop();
    find("giftWorkspace").hidden = true;
    find("giftReconnect").hidden = false;
    find("giftSignIn").hidden = false;
    report(typeof reason === "string" && reason ? reason : "Your account session changed. Reconnect before using gifts.", "error");
  }

  function showPage(name) {
    if (busy || !session || (name === "Developer" && !session.access)) return;
    for (const page of pages) {
      find(`gift${page}Panel`).hidden = page !== name;
      find(`gift${page}Tab`).setAttribute("aria-current", page === name ? "page" : "false");
    }
    if (name === "History" && !historyLoaded) void run(() => refreshHistory(true));
  }

  async function run(operation, success) {
    if (busy || !alive || !session) return;
    setBusy(true);
    try {
      await operation();
      if (alive && success) report(success, "success");
    } catch (error) {
      if (alive) report(readableError(error), "error");
    } finally {
      if (alive) setBusy(false);
    }
  }

  function rewardsList(rewards) {
    const list = node("ul", undefined, "reward-list");
    for (const reward of rewards) list.append(node("li", rewardDescription(reward, session.catalog)));
    return list;
  }

  function giftCard(gift, claimable) {
    const card = node("article", undefined, "gift-card");
    const heading = node("div", undefined, "gift-card-heading");
    const title = gift.direction === "sent" ? `To ${gift.recipient_email || "player"}` : "A gift from the developer";
    heading.append(node("h3", title));
    const claimed = !!gift.claimed_at;
    heading.append(node("span", claimed ? "Claimed" : "Waiting to be claimed", `gift-state ${claimed ? "claimed" : "pending"}`));
    card.append(heading, rewardsList(gift.rewards));
    if (gift.message) card.append(node("p", gift.message, "gift-message"));
    const created = node("time", "Sent " + formatDate(gift.created_at));
    created.dateTime = gift.created_at;
    card.append(created);
    if (claimed) {
      const claimedTime = node("time", "Claimed " + formatDate(gift.claimed_at));
      claimedTime.dateTime = gift.claimed_at;
      card.append(claimedTime);
    }
    if (claimable && !claimed) {
      const claim = node("button", "Claim gift");
      claim.type = "button";
      claim.addEventListener("click", () => void run(async () => {
        report("Saving your progress and claiming your gift…");
        await session.claim(gift.id);
        if (!alive) return;
        // Confirmed claim is authoritative; a later inbox refresh failure must not undo its receipt.
        claim.remove();
        heading.lastChild.textContent = "Claimed";
        heading.lastChild.className = "gift-state claimed";
        report("Gift claimed. Your rewards are saved to your account. Return to the game to use them.", "success");
        historyLoaded = false;
        try { await refreshPending(); }
        catch { /* The confirmed receipt remains visible if this read fails. */ }
      }));
      card.append(claim);
    }
    card.append(node("p", "Gift reference: " + gift.id, "gift-transaction"));
    return card;
  }

  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString(undefined, {dateStyle: "medium", timeStyle: "short"});
  }

  async function refreshPending() {
    const gifts = await session.pending();
    if (!alive) return;
    const list = find("giftInboxList");
    list.replaceChildren(...gifts.map(gift => giftCard(gift, true)));
    find("giftCount").textContent = String(gifts.length);
    find("giftInboxEmpty").hidden = gifts.length !== 0;
  }

  async function refreshHistory(reset) {
    const result = await session.history({
      before: reset ? null : historyCursor?.created_at,
      beforeId: reset ? null : historyCursor?.id,
      limit: 25
    });
    if (!alive) return;
    const list = find("giftHistoryList");
    if (reset) {
      historyIds.clear();
      list.replaceChildren();
      historyCursor = null;
    }
    for (const gift of result.gifts) {
      if (!historyIds.has(gift.id)) {
        list.append(giftCard(gift, false));
        historyIds.add(gift.id);
      }
      historyCursor = {created_at: gift.created_at, id: gift.id};
    }
    historyLoaded = true;
    find("giftHistoryEmpty").hidden = historyIds.size !== 0;
    find("giftHistoryMore").hidden = !result.has_more;
  }

  function options(select, entries, selected) {
    select.replaceChildren(...entries.map(entry => {
      const option = node("option", entry.name);
      option.value = entry.id;
      return option;
    }));
    if (entries.some(entry => entry.id === selected)) select.value = selected;
  }

  function updateRarities() {
    const mythical = speciesOptions.find(species => species.id === find("giftSpecies").value)?.mythical;
    const previous = find("giftRarity").value;
    const rarities = mythical ? ["Mythical"] : session.catalog.rarities;
    options(find("giftRarity"), rarities.map(rarity => ({id: rarity, name: rarity})), previous || "Epic");
  }

  function updateEditor() {
    const custom = document.querySelector('input[name="giftMode"]:checked')?.value === "custom";
    find("giftCustomEditor").hidden = !custom;
    find("giftCustomEditor").disabled = !custom;
    const isItem = find("giftRewardType").value === "item";
    find("giftMonsterFields").hidden = isItem;
    find("giftItemFields").hidden = !isItem;
    for (const id of ["giftSpecies", "giftRarity", "giftLevel"]) find(id).disabled = isItem;
    for (const id of ["giftItem", "giftQuantity"]) find(id).disabled = !isItem;
  }

  function renderCustomRewards() {
    find("giftDraftRewards").replaceChildren(...customRewards.map((reward, index) => {
      const entry = node("li");
      const remove = node("button", "Remove", "secondary");
      remove.type = "button";
      remove.setAttribute("aria-label", "Remove " + rewardDescription(reward, session.catalog));
      remove.addEventListener("click", () => {
        if (draft || busy) return;
        customRewards.splice(index, 1);
        renderCustomRewards();
      });
      entry.append(node("span", rewardDescription(reward, session.catalog)), remove);
      return entry;
    }));
    find("giftDraftEmpty").hidden = customRewards.length !== 0;
  }

  function draftKey() { return "scanborn-gift-draft:" + session.user.id; }

  function saveDraft() {
    try {
      draftStorage.setItem(draftKey(), JSON.stringify(draft));
      return true;
    } catch {
      report("Browser storage is unavailable. Enable it before sending a gift so interrupted delivery can be safely retried.", "error");
      return false;
    }
  }

  function renderPreview() {
    find("giftPreview").hidden = !draft;
    find("giftComposer").hidden = !!draft;
    find("giftComposerFields").disabled = !!draft;
    if (!draft) return;
    find("giftPreviewRecipient").textContent = "Recipient: " + draft.email;
    find("giftPreviewRewards").replaceChildren(...draft.rewards.map(reward => node("li", rewardDescription(reward, session.catalog))));
    find("giftPreviewMessage").hidden = !draft.message;
    find("giftPreviewMessage").textContent = draft.message;
    find("giftRetryNotice").hidden = !draft.attempted;
    find("giftConfirmSend").textContent = draft.attempted ? "Retry this gift" : "Send this gift";
    find("giftEdit").hidden = !!draft.attempted;
  }

  for (const page of pages) find(`gift${page}Tab`).addEventListener("click", () => showPage(page));
  find("giftRefresh").addEventListener("click", () => void run(refreshPending, "Gift inbox refreshed."));
  find("giftHistoryRefresh").addEventListener("click", () => void run(() => refreshHistory(true), "Gift history refreshed."));
  find("giftHistoryMore").addEventListener("click", () => void run(() => refreshHistory(false)));
  find("giftReconnect").addEventListener("click", () => document.defaultView.location.reload());
  find("giftBackToGame").addEventListener("click", event => {
    if (busy) {
      event.preventDefault();
      report("Wait for the current gift action to finish before returning to the game.");
    }
  });

  for (const radio of document.querySelectorAll('input[name="giftMode"]')) radio.addEventListener("change", updateEditor);
  find("giftRewardType").addEventListener("change", updateEditor);
  find("giftSpecies").addEventListener("change", updateRarities);
  find("giftAddReward").addEventListener("click", () => {
    if (busy || draft || !session?.access) return;
    if (customRewards.length >= 50) { report("A gift can contain up to 50 reward entries.", "error"); return; }
    let reward;
    if (find("giftRewardType").value === "item") {
      if (!find("giftQuantity").reportValidity()) return;
      reward = {type: "item", itemId: find("giftItem").value, quantity: Number(find("giftQuantity").value)};
    } else {
      if (!find("giftLevel").reportValidity()) return;
      const selected = speciesOptions.find(species => species.id === find("giftSpecies").value);
      if (!selected) { report("Choose a monster from the species list.", "error"); return; }
      reward = {type: "monster", familyId: selected.familyId, species: selected.id, rarity: find("giftRarity").value, level: Number(find("giftLevel").value)};
    }
    customRewards.push(reward);
    renderCustomRewards();
    report("Reward added to your draft.");
  });

  find("giftComposer").addEventListener("submit", event => {
    event.preventDefault();
    if (busy || draft || !session?.access || !find("giftComposer").reportValidity()) return;
    const isBundle = document.querySelector('input[name="giftMode"]:checked')?.value === "bundle";
    if (!isBundle && !customRewards.length) { report("Add at least one monster or item before reviewing.", "error"); return; }
    draft = {
      owner: session.user.id,
      requestId: randomUUID(),
      email: find("giftRecipient").value.trim(),
      rewards: isBundle ? [{type: "bundle", id: session.catalog.bundleId}] : customRewards.map(reward => ({...reward})),
      message: find("giftMessage").value.trim(),
      attempted: false
    };
    if (!saveDraft()) { draft = null; return; }
    find("giftSentReceipt").hidden = true;
    renderPreview();
    find("giftPreview").focus();
    report("Review the recipient and rewards, then choose Send this gift.");
  });

  find("giftEdit").addEventListener("click", () => {
    if (busy || !draft || draft.attempted) return;
    draft = null;
    try { draftStorage.removeItem(draftKey()); } catch { /* An unattempted draft is safe to replace. */ }
    renderPreview();
    find("giftRecipient").focus();
  });

  find("giftConfirmSend").addEventListener("click", () => void run(async () => {
    if (!session.access || !draft) return;
    const attemptedBefore = draft.attempted;
    draft.attempted = true;
    if (!saveDraft()) { draft.attempted = attemptedBefore; renderPreview(); return; }
    renderPreview();
    report("Sending your gift…");
    const sent = {...draft};
    let id;
    try {
      id = await session.send({email: sent.email, rewards: sent.rewards, message: sent.message, requestId: sent.requestId});
    } catch (error) {
      // A server rejection rolls its transaction back. Network failures remain frozen for idempotent retry.
      if (alive && ["22023", "42501", "P0001", "P0002"].includes(error?.code)) {
        draft.attempted = false;
        saveDraft();
        renderPreview();
      }
      throw error;
    }
    if (!alive) return;
    if (typeof id !== "string" || !UUID.test(id)) throw Error("The gift response could not be confirmed. Retry this same gift.");
    try { draftStorage.removeItem(draftKey()); } catch { /* Retrying this request ID still resolves to the same gift. */ }
    draft = null;
    customRewards = [];
    find("giftComposer").reset();
    updateEditor();
    updateRarities();
    renderCustomRewards();
    renderPreview();
    const receipt = find("giftSentReceipt");
    receipt.replaceChildren(node("h3", "Gift sent"), node("p", "Delivered to " + sent.email + ". The player can claim it from their gift inbox."), node("p", "Gift reference: " + id, "gift-transaction"));
    receipt.hidden = false;
    historyLoaded = false;
    report("Gift sent successfully. Its delivery and claim status are available in History.", "success");
    try { await refreshPending(); } catch { /* Sending remains confirmed if inbox refresh fails. */ }
  }));

  const pagehide = () => { alive = false; session?.stop(); };
  const pageshow = event => {
    // A restored document has released its account lock. Reconnect before reuse.
    if (event.persisted) document.defaultView.location.reload();
  };
  const beforeunload = event => {
    if (!busy) return;
    event.preventDefault();
    event.returnValue = "";
  };
  document.defaultView?.addEventListener("pagehide", pagehide);
  document.defaultView?.addEventListener("pageshow", pageshow);
  document.defaultView?.addEventListener("beforeunload", beforeunload);

  const ready = (async () => {
    try {
      session = await connect(ended);
      if (!alive) { session.stop(); return; }
      find("giftAccount").textContent = "Signed in as " + session.user.email;
      find("giftWorkspace").hidden = false;
      find("giftDeveloperTab").hidden = !session.access;
      if (session.access) {
        find("giftHistoryHelp").textContent = "Gift deliveries and player claims, including the gifts you send.";
        speciesOptions = giftSpeciesOptions(session.catalog);
        options(find("giftSpecies"), [{id:"",name:"Choose a monster"}, ...speciesOptions]);
        options(find("giftItem"), session.catalog.items);
        updateRarities();
        updateEditor();
        try {
          const saved = JSON.parse(draftStorage.getItem(draftKey()) || "null");
          if (saved?.owner === session.user.id && UUID.test(saved.requestId) && typeof saved.email === "string" &&
              Array.isArray(saved.rewards) && saved.rewards.length > 0 && saved.rewards.length <= 50 &&
              saved.rewards.every(reward => reward && typeof reward === "object" && ["bundle", "monster", "item"].includes(reward.type)) &&
              typeof saved.message === "string") {
            draft = saved;
            find("giftRecipient").value = saved.email;
            find("giftMessage").value = saved.message;
            if (saved.rewards[0].type !== "bundle") {
              document.querySelector('input[name="giftMode"][value="custom"]').checked = true;
              customRewards = saved.rewards.map(reward => ({...reward}));
              updateEditor();
              renderCustomRewards();
            } else {
              document.querySelector('input[name="giftMode"][value="bundle"]').checked = true;
              updateEditor();
            }
            renderPreview();
            showPage("Developer");
          }
        } catch { /* A malformed local draft is never sent automatically. */ }
      }
      await refreshPending();
      if (!alive) return;
      report(draft?.attempted ? "An interrupted gift is ready to retry. Retry checks its original reference and prevents duplicates." : "Your gift inbox is ready.");
    } catch (error) {
      session?.stop();
      find("giftWorkspace").hidden = true;
      find("giftSignIn").hidden = false;
      find("giftReconnect").hidden = false;
      report(readableError(error), "error");
    }
  })();

  return {
    ready,
    stop() {
      alive = false;
      session?.stop();
      document.defaultView?.removeEventListener("pagehide", pagehide);
      document.defaultView?.removeEventListener("pageshow", pageshow);
      document.defaultView?.removeEventListener("beforeunload", beforeunload);
    }
  };
}
