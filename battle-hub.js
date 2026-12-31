// Presentation-only Battle Centre controls. Existing battle-mode buttons retain their handlers.
(() => {
  "use strict";
  const root = document.getElementById("battleModePicker");
  if (!root) return;
  const groups = {
    solo: ["battleHubSolo", ["arenaModeButton", "rivalModeButton", "openDrills"]],
    competitive: ["battleHubCompetitive", ["liveSeekerArenaButton"]],
    special: ["battleHubSpecial", ["signalTrialsButton", "regionModeButton", "battleChampionshipButton", "battleTowerButton", "battleClubBossButton", "battleExpeditionButton"]]
  };
  const nav = document.getElementById("battleHubCategories");
  const resume = document.getElementById("battleHubResume");
  const buttons = Array.from(nav.querySelectorAll("[data-battle-category]"));
  const byId = id => document.getElementById(id);
  const modeGroup = Object.fromEntries(Object.entries(groups).flatMap(([group, [, ids]]) => ids.map(id => [id, group])));
  const categoryKey = "scanbornBattleHubCategoryV1";
  const modeKey = "scanbornBattleHubModeV1";
  function read(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* navigation still works without storage */ }
  }
  let category = Object.hasOwn(groups, read(categoryKey)) ? read(categoryKey) : "solo";
  let lastMode = Object.hasOwn(modeGroup, read(modeKey)) ? read(modeKey) : null;
  function showCategory(next, persist = true) {
    if (!Object.hasOwn(groups, next)) return;
    category = next;
    for (const [name, [panel]] of Object.entries(groups)) byId(panel).hidden = name !== next;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.battleCategory === next));
    if (persist) write(categoryKey, next);
  }
  function syncResume() {
    const card = lastMode && byId(lastMode);
    const title = card?.querySelector("strong")?.textContent;
    resume.hidden = !title || card.disabled;
    if (!resume.hidden) {
      const label = "Return to " + title;
      if (resume.textContent !== label) resume.textContent = label;
    }
  }
  function count(id) {
    const value = byId(id)?.getAttribute("data-reward-ready")?.match(/^\d+/)?.[0];
    return Number(value) || 0;
  }
  function badge(button, value, label) {
    const marker = button.querySelector(".battle-hub-tab-reward");
    marker.hidden = value === 0;
    marker.textContent = value > 99 ? "99+" : String(value);
    button.setAttribute("aria-label", label + (value ? " · " + value + " reward alerts" : ""));
  }
  function syncRewards() {
    badge(byId("battleHubSoloTab"), count("arenaModeButton") + count("rivalModeButton"), "Solo");
    const expeditions = count("adventureExpeditionsButton");
    badge(byId("battleHubSpecialTab"), expeditions, "Special");
    const shortcut = byId("battleExpeditionButton");
    let marker = shortcut.querySelector(".reward-notification-badge");
    if (expeditions) {
      if (!marker) {
        marker = document.createElement("span");
        marker.className = "reward-notification-badge";
        marker.setAttribute("aria-hidden", "true");
        shortcut.append(marker);
      }
      marker.textContent = expeditions > 99 ? "99+" : String(expeditions);
      shortcut.setAttribute("aria-description", expeditions + " reward alerts");
    } else {
      marker?.remove();
      shortcut.removeAttribute("aria-description");
    }
  }
  for (const button of buttons) button.addEventListener("click", () => showCategory(button.dataset.battleCategory));
  for (const [id, group] of Object.entries(modeGroup)) {
    const card = byId(id);
    card.addEventListener("click", () => {
      if (card.disabled) return;
      showCategory(group);
      lastMode = id;
      write(modeKey, id);
      syncResume();
    }, true);
  }
  // Home reward links must show the Solo panel before the existing claim/focus handler runs.
  for (const id of ["homeStandardRewardsButton", "homeRivalRewardsButton"]) {
    byId(id)?.addEventListener("click", () => showCategory("solo"), true);
  }
  resume.addEventListener("click", () => {
    if (!lastMode || !Object.hasOwn(modeGroup, lastMode)) return;
    const card = byId(lastMode);
    if (!card || card.disabled) { syncResume(); return; }
    showCategory(modeGroup[lastMode]);
    card.click(); // use existing unlock checks, pending-encounter rules and setup flows
  });
  // Reflect the real notification counts and disabled states without duplicating reward logic.
  const observer = new MutationObserver(() => { syncResume(); syncRewards(); });
  for (const id of [...Object.keys(modeGroup), "adventureExpeditionsButton"]) {
    const card = byId(id);
    if (card) observer.observe(card, {attributes:true, attributeFilter:["data-reward-ready","disabled"]});
  }
  showCategory(category, false);
  syncResume();
  syncRewards();
  nav.hidden = false;
})();
