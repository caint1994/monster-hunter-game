// Wallet state is account-scoped and ephemeral. The server prices the exchange,
// applies its reward and records the debit in one transaction.
(() => {
  "use strict";
  const offers = {
    energy: {name:"Scanner refill", price:50},
    stone: {name:"Radiant Stone", price:1000}
  };
  const tokens = n => n.toLocaleString("en-GB") + " ST";
  const date = new Intl.DateTimeFormat("en-GB", {day:"numeric", month:"short", year:"numeric"});
  function mount() {
    const el = suffix => document.getElementById("st" + suffix);
    const toggle = el("Switch");
    if (!toggle) return;
    const supplies = document.getElementById("marketSupplies");
    const dialog = el("Confirm");
    let account = null, wallet = null, draft = null, order = null;
    let active = false, busy = false, generation = 0, reviewId = 0;

    function controls() {
      const locked = !account || busy || !wallet || order !== null || navigator.onLine === false;
      el("Refresh").hidden = !account;
      el("Refresh").disabled = busy || navigator.onLine === false;
      el("Retry").hidden = !order || busy;
      el("Retry").disabled = navigator.onLine === false;
      el("BuyEnergy").disabled = locked || wallet.balance < offers.energy.price;
      el("BuyStone").disabled = locked || wallet.balance < offers.stone.price;
      el("SignIn").hidden = !!account;
    }
    function report(message) {
      el("Message").textContent = message;
      controls();
    }
    function display(value) {
      wallet = value;
      el("Balance").textContent = value ? tokens(value.balance) : "— ST";
      el("History").hidden = !value;
      el("Empty").hidden = !!value?.history.length;
      const rows = el("Rows");
      rows.replaceChildren();
      for (const {kind,amount,at} of value?.history || []) {
        const row = document.createElement("li"), label = document.createElement("span");
        const time = document.createElement("time"), delta = document.createElement("b");
        label.textContent = kind === "credit" ? "Tokens added" : offers[kind].name;
        time.dateTime = at;
        time.textContent = date.format(new Date(at));
        label.append(time);
        delta.textContent = (amount > 0 ? "+" : "") + tokens(amount);
        if (amount > 0) delta.className = "st-credit";
        row.append(label,delta);
        rows.append(row);
      }
      controls();
    }
    function dismiss() {
      reviewId++;
      draft = null;
      if (dialog.open) dialog.close();
      el("Explanation").textContent = "";
      el("Remaining").textContent = "";
    }
    function showTokens(on) {
      if (!on) dismiss();
      supplies.hidden = on;
      el("Panel").hidden = !on;
      el("ShowTokens").setAttribute("aria-pressed", String(on));
      el("ShowSupplies").setAttribute("aria-pressed", String(!on));
      if (on && account && !order) void refresh();
    }
    function disconnect() {
      generation++;
      account = wallet = order = null;
      busy = false;
      dismiss();
      el("History").open = el("Packs").open = false;
      display(null);
      report("Sign in to view your account wallet.");
    }
    function summary() {
      if (order) return "Exchange unconfirmed. Retry the same exchange or refresh your balance first.";
      if (!wallet) return "Balance unavailable. Refresh to try again.";
      if (wallet.balance < offers.energy.price) return "Token sales are off. You can still spend Honour Coins on supplies.";
      return "Choose an item to review the cost before spending.";
    }
    async function refresh() {
      if (!account || busy || dialog.open) return;
      if (navigator.onLine === false) return report("Reconnect to check your balance.");
      const current = ++generation;
      busy = true;
      report("Checking your balance…");
      try {
        const value = await account.read();
        if (current !== generation) return;
        // A completed or superseded order can no longer debit this version.
        if (order && value.version > order.version) {
          if (order.item === "energy") void account.refreshEnergy();
          order = null;
        }
        display(value);
      } catch {
        if (current === generation) display(null);
      } finally {
        if (current === generation) {
          busy = false;
          report(summary());
        }
      }
    }
    async function review(item) {
      const {name,price} = offers[item];
      if (!active || !account || busy || order || !wallet || wallet.balance < price ||
          el("Panel").hidden || dialog.open || navigator.onLine === false) return;
      let detail = "Add one stone to your account. Choose which monster to transform later in your collection.";
      if (item === "energy") {
        const current = ++generation;
        const review = ++reviewId;
        busy = true;
        report("Checking scanner energy…");
        try {
          const state = await account.energy();
          if (current !== generation) return;
          busy = false;
          if (navigator.onLine === false) return report("Reconnect to check your balance.");
          if (review !== reviewId || el("Panel").hidden || !active) return report(summary());
          if (state.developer || state.energy >= state.capacity)
            return report("Your scanner is already full. No tokens spent.");
          if (!Number.isInteger(state.capacity) || !Number.isInteger(state.energy) || state.energy < 0)
            throw Error("Invalid energy");
          detail = "Refill from " + state.energy + " to " + state.capacity + " energy. Energy also recharges for free.";
        } catch {
          if (current === generation) {
            busy = false;
            report("Couldn’t check scanner energy. No tokens spent.");
          }
          return;
        }
        report(summary());
      }
      draft = {item,version:wallet.version};
      el("Prompt").textContent = name;
      el("Explanation").textContent = detail;
      el("Remaining").textContent = tokens(wallet.balance) + " → " + tokens(wallet.balance - price);
      el("Accept").textContent = "Spend " + tokens(price);
      dialog.showModal();
    }
    async function exchange() {
      if (!account || !order || busy || navigator.onLine === false) return;
      const current = ++generation;
      const {item,id,version} = order;
      busy = true;
      report("Confirming exchange…");
      try {
        const result = await account.spend(item,id,version);
        if (current !== generation) return;
        order = null;
        display(result);
        const success = result.status === "spent" || result.status === "replayed";
        if (success && item === "energy") void account.refreshEnergy();
        const message = {
          insufficient:"You need more Seeker Tokens. No tokens spent.",
          changed:"Your balance changed. Review it before trying again.",
          full:"Your scanner is already full. No tokens spent."
        }[result.status];
        report(message || (item === "energy" ? "Scanner refilled." :
          "Radiant Stone added. Choose a monster in your collection to use it."));
      } catch {
        if (current === generation) {
          display(null);
          report(summary());
        }
      } finally {
        if (current === generation) {
          busy = false;
          controls();
        }
      }
    }
    el("ShowSupplies").onclick = () => showTokens(false);
    el("ShowTokens").onclick = () => showTokens(true);
    el("Refresh").onclick = refresh;
    el("BuyStone").onclick = () => review("stone");
    el("BuyEnergy").onclick = () => review("energy");
    el("Cancel").onclick = dismiss;
    dialog.oncancel = dismiss;
    el("Accept").onclick = () => {
      if (!draft || !dialog.open || !account || order || busy) return;
      if (!window.crypto?.randomUUID || navigator.onLine === false) {
        dismiss();
        return report("A secure connection is needed. No tokens spent.");
      }
      order = {...draft, id:window.crypto.randomUUID()};
      dismiss();
      void exchange();
    };
    // Only a confirmed order is retried. Keep its original ID and wallet version.
    el("Retry").onclick = exchange;
    window.addEventListener("offline", () => {
      if (!account) return;
      dismiss();
      report("Reconnect to check your balance.");
    });
    window.addEventListener("online", () => {
      controls();
      if (account && active && !el("Panel").hidden) void refresh();
    });
    toggle.hidden = false;
    disconnect();
    return {
      connect(api) { disconnect(); account = api; report("Open Seeker Tokens to check your balance."); },
      disconnect,
      open(tab) { active = true; showTokens(tab === "tokens"); },
      leave() { if (active) { active = false; dismiss(); } }
    };
  }
  window.ScanbornTokens = Object.freeze({mount});
})();
