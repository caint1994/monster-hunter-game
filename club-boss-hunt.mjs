export function createClubBossHunt({request, find, onVisual, onTurn}) {
  const arena = find("clubBossArena");
  const status = find("clubBossStatus");
  const start = find("clubBossStart");
  const moves = {
    attack: find("clubBossAttack"),
    guard: find("clubBossGuard"),
    burst: find("clubBossBurst")
  };
  const date = value => new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium", timeStyle: "short"
  }).format(new Date(value));

  let current = null;
  let member = false;
  let busy = false;
  let membershipVersion = 0;
  const shell = find("hunterClubsSection");
  let score = "";

  function active() {
    const attempt = current?.attempt;
    return !!attempt && current.bossHealth > 0 && attempt.health > 0 && attempt.turns < 6;
  }

  // A roster refresh can read the hunt from any tab, even behind a raid.
  // Only the visible, playable hunt owns the music.
  function syncMusic(confirmedTurn = false) {
    try {
      const visible = member && !shell.hasAttribute("data-club-raid") && arena.getClientRects().length > 0;
      if (visible && confirmedTurn && !document.hidden && !document.querySelector("dialog[open]") &&
          (current.bossHealth === 0 || current.attempt.health === 0)) {
        score = "result";
        window.ScanbornMusic?.cue?.(current.bossHealth === 0 ? "victory" : "defeat", "hunt-" + current.attempt.id, "home");
        return;
      }
      if (visible && active()) {
        if (score !== "boss") window.ScanbornMusic?.scene?.("boss", true);
        score = "boss";
      } else if (score && (!visible || score !== "result")) {
        score = "";
        // A section change already selected the destination's track.
        if (shell.getClientRects().length) window.ScanbornMusic?.scene?.("home", true);
      }
    } catch { /* Audio is optional. */ }
  }
  const musicObserver = new MutationObserver(() => syncMusic());

  function controls() {
    const playable = active();
    start.hidden = !current || !!current.attempt || current.bossHealth === 0;
    start.disabled = busy;
    for (const [move, button] of Object.entries(moves)) {
      button.disabled = busy || !playable || (move === "burst" && current.attempt.charge < 2);
    }
  }

  function render(state) {
    current = state;
    if (!state) {
      arena.hidden = true;
      try{onVisual?.(null);}catch{}
      return;
    }

    arena.hidden = false;
    const bossHealth = find("clubBossHealth");
    bossHealth.max = state.bossMaxHealth;
    bossHealth.value = state.bossHealth;
    find("clubBossHealthLabel").textContent = "Shared boss health: " + state.bossHealth + " / " + state.bossMaxHealth;
    find("clubBossDeadline").textContent = "Hunt ends " + date(state.endsAt);
    find("clubBossContribution").textContent = "Your damage this week: " + state.yourDamage;
    const attempt = state.attempt;
    find("clubBossBattle").hidden = !attempt;
    find("clubBossHunterArtwork").hidden = !attempt;
    find("clubBossMoves").hidden = !active();

    if (attempt) {
      find("clubBossHunterHealth").value = attempt.health;
      find("clubBossHunterHealthLabel").textContent = "Blazetail health: " + attempt.health + " / 100";
      const turn = attempt.turns + 1;
      const heavy = turn % 3 === 0 ? "A heavy attack is coming." : "A standard attack is coming.";
      find("clubBossTurn").textContent = active()
        ? "Turn " + turn + " / 6 · Charge " + attempt.charge + " / 2. " + heavy
        : "Today’s battle dealt " + attempt.damage + " damage in " + attempt.turns + " turns.";
    }

    const defeated = state.bossHealth === 0;
    const earnedBadge = defeated && state.yourDamage > 0;
    find("clubBossBadgeHint").hidden = defeated;
    find("clubBossViewBadge").hidden = !earnedBadge;
    if (defeated) {
      status.textContent = earnedBadge
        ? "Your club defeated Abyssalord! Abyssalord Vanquisher badge earned."
        : "Your club defeated Abyssalord!";
    } else if (attempt && !active()) {
      status.textContent = "Today’s battle is complete. Next attempt from " + date(state.nextAttemptAt) + ".";
    } else {
      status.textContent = attempt?.turns ? "Your last move dealt " + attempt.lastDamage + " damage." : "";
    }
    controls();
    try{onVisual?.(state);}catch{}
  }

  async function act(action, move) {
    if (busy || !member || (action === "move" && (!active() || moves[move].disabled))) return;
    const version = membershipVersion;
    busy = true;
    controls();
    try {
      const state = await request(action, move, action === "move" ? current.attempt : undefined);
      const isCurrent = () => member && version === membershipVersion;
      // A read, a stale move or a new daily attempt must not replay the
      // previous battle's result. Only animate a newly confirmed turn.
      const confirmedTurn = action === "move" && isCurrent() && state?.attempt?.id === current.attempt?.id &&
          state?.attempt?.turns === current.attempt.turns + 1;
      if (confirmedTurn) {
        try { await onTurn?.(move, current.attempt, state, isCurrent); }
        catch { /* The server's committed turn is still authoritative. */ }
      }
      if (isCurrent()) {
        const entering = action === "start" && state?.attempt?.id !== current?.attempt?.id;
        render(state);
        syncMusic(confirmedTurn);
        if (entering && active()) {
          try {
            if (!document.hidden && arena.getClientRects().length && !document.querySelector("dialog[open]")) {
              window.ScanbornCries?.entrance?.("Blazetail", "Abyssalord");
            }
          } catch { /* Audio is optional. */ }
        }
      }
    } catch {
      if (member && version === membershipVersion) status.textContent = "Connection interrupted. Refresh the hunt to check your last turn.";
    } finally {
      busy = false;
      controls();
      if (member && version !== membershipVersion) void act("read");
    }
  }

  start.onclick = () => void act("start");
  find("clubBossRefresh").onclick = () => void act("read");
  for (const [move, button] of Object.entries(moves)) {
    button.onclick = () => void act("move", move);
  }

  return {
    showForClub(inClub) {
      if (member !== inClub) {
        membershipVersion++;
        if (inClub) musicObserver.observe(shell, {
          attributes: true, attributeFilter: ["data-club-tab", "data-club-raid", "style", "hidden"]
        });
        else musicObserver.disconnect();
      }
      member = inClub;
      if (!member) {
        render(null);
        syncMusic();
        return;
      }
      arena.hidden = false;
      if (!current) status.textContent = "Loading boss hunt…";
      return act("read");
    }
  };
}
