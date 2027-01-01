// Category names in device preferences predate the Arena and Challenges labels.
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const nav = byId("battleHubCategories");
  if (!nav) return;
  const resume = byId("battleHubResume");
  const buttons = Array.from(nav.querySelectorAll("[data-battle-category]"));
  const panels = new Map(buttons.map(tab => [
    tab.dataset.battleCategory, byId(tab.getAttribute("aria-controls"))
  ]));
  // Only original mode buttons are resumable. Links and the suggested Arena
  // match forward to them, so neither becomes a second saved destination.
  const modes = new Map();
  for (const [category, panel] of panels) {
    for (const card of panel.querySelectorAll(".battle-mode-card")) {
      if (card.id !== "developerPracticeButton") modes.set(card.id, category);
    }
  }
  const categoryKey = "scanbornBattleHubCategoryV2";
  const modeKey = "scanbornBattleHubModeV1";
  function read(key) {
    try { return window.localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try { window.localStorage.setItem(key, value); } catch { /* device preferences are optional */ }
  }
  const previous = read(modeKey);
  let lastMode = modes.has(previous) ? previous : null;
  function showCategory(next, persist = true) {
    if (!panels.has(next)) return;
    for (const [name, panel] of panels) panel.hidden = name !== next;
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
  function syncRewards() {
    const value = count("arenaModeButton") + count("rivalModeButton");
    const button = byId("battleHubSoloTab");
    const marker = button.querySelector(".battle-hub-tab-reward");
    marker.hidden = !value;
    marker.textContent = value > 99 ? "99+" : String(value);
    button.setAttribute("aria-label", value ? "Arena · " + value + " rewards ready" : "Arena");
  }
  for (const button of buttons) button.addEventListener("click", () => showCategory(button.dataset.battleCategory));
  for (const [id, group] of modes) {
    const card = byId(id);
    card.addEventListener("click", () => {
      if (card.disabled) return;
      showCategory(group);
      lastMode = id;
      write(modeKey, id);
      syncResume();
    }, true);
  }
  resume.addEventListener("click", () => {
    const card = lastMode && byId(lastMode);
    if (!card || card.disabled) { syncResume(); return; }
    card.click();
  });
  byId("challengeEndgameButton").addEventListener("click", () => {
    showCategory("endgame");
    byId("battleHubEndgameTab").focus();
  });
  byId("endgameRegionsButton").addEventListener("click", () => byId("regionModeButton").click());
  const observer = new MutationObserver(() => { syncResume(); syncRewards(); });
  for (const id of modes.keys()) {
    observer.observe(byId(id), {attributes:true, attributeFilter:["data-reward-ready","disabled"]});
  }
  const oldCategory = read("scanbornBattleHubCategoryV1");
  // The old Special group included the Championship, Tower and club hunt.
  const migrated = oldCategory === "special" && ["battleChampionshipButton","battleTowerButton","battleClubBossButton"].includes(lastMode)
    ? modes.get(lastMode) : oldCategory;
  const initial = read(categoryKey) ?? migrated;
  showCategory(panels.has(initial) ? initial : "solo", false);
  syncResume();
  syncRewards();
  nav.hidden = false;
  window.ScanbornBattleHub = Object.freeze({showCategory});
})();
