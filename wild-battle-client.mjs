// Browser coordinator for the server-authoritative wild encounter API.
// No local damage, rewards, or retries of ambiguous mutating requests.
export function createWildBattleClient({request, onState = () => {}}) {
  let encounter = null, battle = null, receipt = null, busy = false, uncertain = false;
  let generation = 0, capabilities=[];
  const view = () => ({encounter, battle, receipt, busy, uncertain, capabilities});
  const emit = () => onState(view());
  function accept(result) {
    if (!result || typeof result.allowed !== "boolean") throw Error("Invalid battle response");
    if (!result.allowed) return result;
    if(Array.isArray(result.capabilities))capabilities=result.capabilities;
    if (Object.hasOwn(result, "encounter")) {
      if (result.encounter?.id !== encounter?.id) { battle = null; receipt = null; }
      encounter = result.encounter;
    }
    if (Object.hasOwn(result, "battle")) battle = result.battle;
    if (result.state && Number.isInteger(result.turn) && battle) {
      battle = {...battle, state: result.state, turn_number: result.turn, status: result.status};
    }
    const settled = result.settlement?.allowed ? result.settlement.receipt : result.receipt;
    if (settled) receipt = settled;
    if (battle?.state?.settlementReceipt) receipt = battle.state.settlementReceipt;
    if (receipt && encounter) encounter = {...encounter, status: receipt.outcome};
    return result;
  }
  async function run(body) {
    if (busy) return {allowed:false, reason:"request_in_progress"};
    if (uncertain && body.operation !== "status") return {allowed:false, reason:"refresh_required"};
    const epoch = generation;
    busy = true; emit();
    try {
      const result = await request(body);
      if (epoch !== generation) return {allowed:false, reason:"account_changed"};
      if(body.operation==="flee" && result?.allowed &&
         (result.fled!==true || !Number.isSafeInteger(result.revision) || result.revision<1))
        throw Error("Invalid escape confirmation");
      accept(result);
      if(body.operation==="flee" && result.allowed) encounter={...encounter,status:"fled"};
      if (body.operation === "status" && result.allowed) uncertain = false;
      if (body.operation === "action" && result.reason === "battle_unavailable") uncertain = true;
      return result;
    } catch (error) {
      if (epoch === generation) uncertain = true;
      throw error;
    } finally {
      if (epoch === generation) { busy = false; emit(); }
    }
  }
  return {
    view,
    reset() { generation++; encounter = battle = receipt = null; busy = uncertain = false; capabilities=[]; emit(); },
    refresh() { return run({operation:"status", ...(encounter ? {encounterId:encounter.id} : {})}); },
    start(squad, revision) {
      if (!encounter || encounter.status !== "pending") return Promise.resolve({allowed:false,reason:"no_encounter"});
      if (battle) return Promise.resolve({allowed:false,reason:"battle_already_started"});
      return run({operation:"start",encounterId:encounter.id,squad,revision});
    },
    flee() {
      if (battle) return Promise.resolve({allowed:false,reason:"battle_already_started"});
      if (encounter?.status !== "pending") return Promise.resolve({allowed:false,reason:"no_encounter"});
      return run({operation:"flee",encounterId:encounter.id});
    },
    action(action, key, target) {
      if (!encounter || !battle || battle.status !== "active") return Promise.resolve({allowed:false,reason:"no_active_battle"});
      return run({operation:"action",encounterId:encounter.id,turn:battle.turn_number,action,...(key === undefined ? {} : {key}),...(target === undefined ? {} : {target})});
    },
    settle() {
      if (!encounter || !battle || !["won","lost"].includes(battle.status)) return Promise.resolve({allowed:false,reason:"not_completed"});
      if (receipt) return Promise.resolve({allowed:false,reason:"already_settled"});
      return run({operation:"settle",encounterId:encounter.id});
    }
  };
}

