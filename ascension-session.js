// Link the current account and the local battle engine. The cloud transaction
// decides eligibility, debits the account and returns the new save revision.
(() => {
  "use strict";
  const syncError = "Sync your account, then reopen Ascension to check your progress.";
  const needs = {
    requirements:"Finish the level, battle and training requirements first.",
    insufficient:"You need more Ascension Shards for this upgrade.",
    trial_required:"This trial could not be verified. Start a new trial for free."
  };
  function connect({transport,userId,storage,prepare,readCloud,install,isCurrent}) {
    let busy = false;
    function check() {
      if (!isCurrent()) throw Error("Account changed. Sign in again.");
    }
    async function wallet() {
      check();
      const value = await transport.shopWallet(userId);
      check();
      return value;
    }
    async function sync() {
      check();
      const state = await prepare();
      check();
      if (state?.status !== "ready") throw Error(syncError);
      return state.remote;
    }
    async function read() {
      // The Championship and Tower records come from the synced save.
      await sync();
      return wallet();
    }
    async function claim(item) {
      const value = await read();
      const result = await transport.shopAction(userId,"claim",item,crypto.randomUUID(),value.version);
      check();
      if (!["claimed","replayed"].includes(result.status)) throw Error("Refresh to check your rewards.");
      return result;
    }
    async function request(monster,from,canUse,action,attempt) {
      if (busy) throw Error("Wait for your last upgrade to finish.");
      busy = true;
      try {
        const before = await sync();
        if (!canUse() || monster.rarity !== from) throw Error("Reopen this monster’s details and try again.");
        const selection = JSON.parse(before.payload.data.monsterCollection || "[]")
          .filter(m => m.barcode === monster.barcode);
        const same = entry => entry && entry.familyId === monster.familyId &&
          (entry.name === monster.name || (entry.name === "Luminox" && monster.name === "Luminala")) &&
          !!entry.radiant === !!monster.radiant;
        if (selection.length !== 1 || !same(selection[0]) || selection[0].rarity !== from) throw Error(syncError);
        const original = [...Object.keys(before.payload.data),"scanbornLostChartV1","scanbornStoryPartyV1","scanbornImportedFinaleV1"].map(k => [k,storage.getItem(k)]);
        let result;
        try {
          result = await transport.ascend(userId,{
            barcode:monster.barcode, from, action, revision:before.revision,
            id:attempt?.id || crypto.randomUUID(),ticket:attempt?.ticket,proof:attempt?.proof
          });
        } catch {
          // A lost reply may follow a committed upgrade. Recover by reading the
          // next revision, never by silently submitting a second order.
          if (action === "begin") throw Error("Could not start the trial. Check your connection and try again.");
        }
        check();
        if (needs[result?.status]) throw Error(needs[result.status]);
        if (action === "begin") return result.ticket;
        const remote = await readCloud().catch(()=>null);
        check();
        if (remote?.revision !== before.revision+1 || !original.every(([k,v])=>storage.getItem(k)===v)) throw Error(syncError);
        const expected = {Common:"Uncommon",Uncommon:"Rare",Rare:"Epic",Epic:"Legendary"}[from];
        const promoted = JSON.parse(remote.payload.data.monsterCollection || "[]").find(m=>m.barcode===monster.barcode);
        if (!same(promoted) || promoted.rarity!==expected ||
            promoted.originalRarity!==(monster.originalRarity || from) || !promoted.ascendedAt) throw Error(syncError);
        try { install(remote); } catch { throw Error(syncError); }
        // Preserve references held by squads, favourites and the open profile.
        Object.assign(monster, {rarity:expected,originalRarity:promoted.originalRarity,ascendedAt:promoted.ascendedAt});
        return true;
      } finally { busy = false; }
    }
    // Progression needs just a balance. Never trigger a save sync from a tab switch.
    return {read,claim,request,isCurrent,shardBalance:async()=> (await wallet()).shards};
  }
  window.ScanbornAscensionSession = Object.freeze({connect});
})();
