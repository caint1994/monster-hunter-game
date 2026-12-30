import {packStory, validateStory} from "./story-save.mjs?v=20261229-save1";

export const SAVE_KEYS = Object.freeze([
  "monsterCollection", "monsterBestiary", "monsterInventory", "monsterRewardBarcodes",
  "monsterRegionProgress", "monsterRegionBossMedals", "monsterChampionshipWins",
  "monsterHunterEconomy", "monsterHunterMissions", "monsterDiscoveryExpansion"
]);

export function validateSnapshot(payload) {
  if (payload?.format !== "monster-hunter" || payload.version !== 45 || !payload.data ||
      Object.keys(payload.data).length !== SAVE_KEYS.length) throw Error("Invalid snapshot");
  for (const key of SAVE_KEYS) {
    if (!Object.hasOwn(payload.data, key)) throw Error("Missing save key");
    const value = payload.data[key];
    if (value === null) continue;
    if (typeof value !== "string") throw Error("Invalid save value");
    const parsed = JSON.parse(value);
    if (key === "monsterDiscoveryExpansion") validateStory(parsed);
    if (key === "monsterCollection" && !Array.isArray(parsed)) throw Error("Invalid collection");
  }
  return payload;
}

export function snapshot(storage, {importingGuest=false}={}) {
  const data = Object.fromEntries(SAVE_KEYS.map(key => [key, storage.getItem(key)]));
  return validateSnapshot({format: "monster-hunter", version: 45, data:packStory(data,storage,importingGuest)});
}

export function sameSnapshot(left, right) {
  return !!left && !!right && SAVE_KEYS.every(key => left.data[key] === right.data[key]);
}

const url = "https://wvzymlcvfnvntwvjknra.supabase.co";
const key = "sb_publishable_ENHLuTWWLnFA0Y3eLYNMvg_2K1SzSFr";

// Guest odds are verified without sending the barcode, camera data or account session.
export const requestGuestRoll = requestId => guestDraw("/rest/v1/rpc/scanborn_guest_roll", requestId);
export const requestGuestFirstHunt = requestId => guestDraw("/rest/v1/rpc/scanborn_first_hunt_v2", requestId);
async function guestDraw(path, requestId) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url + path, {
      method:"POST", credentials:"omit", referrerPolicy:"no-referrer", signal:controller.signal,
      headers:{apikey:key,"Content-Type":"application/json"},
      body:JSON.stringify({p_request:requestId})
    });
    if (!response.ok) throw Error("Guest roll unavailable");
    return await response.json();
  } finally { clearTimeout(timer); }
}

export function connectCloud(createClient, {anonymous = false} = {}) {
  const client = createClient(url, key, anonymous ? {accessToken: async () => null} : {
    auth: {
      storageKey: "mh-account-auth-v1",
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: true
    }
  });
  return {
    client,
    transport: cloudTransport(client, token => createClient(url, key, {accessToken: async () => token}))
  };
}

const shardGoals = new Map([
  ["shard_daily",2],["shard_weekly",10],["shard_monthly",20],["shard_elite",2],
  ["shard_tower",5],["shard_club",10],["shard_community",15]
]);
const shopPrices = new Map([
  ["shard10",100], ["shard30",250], ["shard60",450],
  ["energy",50], ["stone",1000], ["boost30m",60], ["boost",100], ["boost3h",250], ["boost24h",500],
  ["scanner_aurora",200], ["scanner_solar",200], ["border_tide",250], ["border_ember",250],
  ["arena_sky",400], ["arena_reef",400], ["banner_dawn",300], ["banner_night",300]
]);
// These orders have a separate RPC. A receipt in wallet history must never
// make a pack eligible for the older spend route.
const bundlePrices = new Map(Object.entries({
  sovereign_feather:2500,
  rare3:25, rare6:50, rare12:90, rare24:170, rare45:300, rare75:450,
  stat3:50, stat10:150, stat30:400, xp3000:25, xp10000:75, xp25000:160, xp50000:300,
  shard25:225, shard75:550, shard150:1000, shard260:1650,
  relic5:100, relic10:180, relic20:400, stone3:2700, stone6:5000
}));
const bundleStats = ["hp","attack","defence","specialAttack","specialDefence","speed"];
function validBundleOptions(item, options) {
  if (!bundlePrices.has(item) || !options || Array.isArray(options) || typeof options !== "object") return false;
  const count = Object.keys(options).length;
  if (item.startsWith("stat")) {
    return count === bundleStats.length && bundleStats.every(key => Object.hasOwn(options,key) &&
      Number.isSafeInteger(options[key]) && options[key] >= 0) &&
      bundleStats.reduce((n,key) => n + options[key],0) === Number(item.slice(4));
  }
  if (item.startsWith("relic")) return count === 1 && Object.hasOwn(options,"element") &&
    Number.isInteger(options.element) && options.element >= 0 && options.element <= 3;
  return count === 0;
}
const shopRewards = new Map([["streak",10],["weekly",25],["monthly",50],["club",50],["community",25]]);
const shopUUID = value => typeof value === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value);
const isStyle = item => shopPrices.has(item) && item.includes("_");
const banner = item => item === "default_banner" || (isStyle(item) && item.startsWith("banner_"));
const personal = item => isStyle(item) && !banner(item);

// ST lives outside the cloud save. Only receipts from the account RPCs may
// update the displayed balance. Never interpret a missing response as zero.
function tokenWallet(data) {
  if (!Number.isSafeInteger(data?.balance) || data.balance < 0 ||
      !Number.isSafeInteger(data.version) || data.version < 0 ||
      !Array.isArray(data.history) || data.history.length > 10) throw Error("Wallet unavailable");
  const history = data.history.map(entry => {
    const {kind, amount, at} = entry ?? {};
    if (!Number.isSafeInteger(amount) || typeof at !== "string" || !Number.isFinite(Date.parse(at)) ||
        !(kind === "credit" && amount > 0 || kind === "reward" && [10,25,50].includes(amount) ||
          kind === "energy" && amount >= -50 && amount <= -1 ||
          shopPrices.get(kind) === -amount || bundlePrices.get(kind) === -amount)) throw Error("Invalid token receipt");
    return {kind, amount, at};
  });
  return {balance:data.balance, version:data.version, history};
}

function shopSnapshot(data) {
  // Older tabs accept a one-hour timer and only the original receipt kinds.
  // Updated servers send the full expiry and history alongside those fields.
  const history = data?.featherHistory !== undefined ? data.featherHistory :
    data?.bundleHistory !== undefined ? data.bundleHistory :
    data?.fullHistory !== undefined ? data.fullHistory : data?.history;
  const wallet = tokenWallet({...data,history});
  const feathers = data.feathers === undefined ? 0 : data.feathers;
  if (!Number.isSafeInteger(feathers) || feathers < 0) throw Error("Invalid Sovereign Feather count");
  if (data.feathers !== undefined) wallet.feathers = feathers;
  const {owned, equipped, club, serverTime, rewards, shards, shardRewards} = data;
  const boostUntil = data.boostExpiresAt === undefined ? data.boostUntil : data.boostExpiresAt;
  const validGoals = (rows, catalog) => Array.isArray(rows) && rows.every(r =>
    catalog.has(r?.id) && catalog.get(r.id) === r.amount &&
    typeof r.title === "string" && typeof r.description === "string" && typeof r.claimed === "boolean" &&
    Number.isSafeInteger(r.progress) && Number.isSafeInteger(r.goal) && r.goal > 0 &&
    r.progress >= 0 && r.progress <= r.goal);
  const validTime = date => typeof date === "string" && Number.isFinite(Date.parse(date));
  if (!validTime(serverTime) || (boostUntil !== null &&
      (!validTime(boostUntil) || Date.parse(boostUntil) - Date.parse(serverTime) > (data.boostExpiresAt === undefined ? 3600000 : 86400000))) ||
      !Array.isArray(owned) || !owned.every(personal) ||
      !equipped || typeof equipped !== "object" || Array.isArray(equipped) ||
      !Object.entries(equipped).every(([slot,item]) => owned.includes(item) && item.split("_")[0] === slot) ||
      (club !== null && (!shopUUID(club?.id) || typeof club.leader !== "boolean" ||
        !Array.isArray(club.owned) || !club.owned.every(item => isStyle(item) && banner(item)) ||
        (club.banner !== null && !club.owned.includes(club.banner)))) ||
      !Number.isSafeInteger(shards) || shards < 0 ||
      !validGoals(shardRewards,shardGoals) || !validGoals(rewards,shopRewards)) throw Error("Invalid shop data");
  return {...wallet, owned, equipped, club, serverTime, boostUntil, rewards, shards, shardRewards};
}

export function cloudTransport(client, bindToken) {
  async function verify(expectedUser) {
    const session = await client.auth.getSession();
    const token = session.data?.session?.access_token;
    if (session.error || !token) throw Error("Verified account required");
    const {data, error} = await client.auth.getUser(token);
    if (error || data?.user?.id !== expectedUser || !data.user.email_confirmed_at) {
      throw Error("Verified account required");
    }
    // Keep the verified token attached even if the browser switches accounts mid-request.
    return bindToken(token);
  }

  // Short-lived club updates are bound to the active session. The RPC
  // independently checks auth.uid(), membership and safety on every call.
  async function clubSession(userId) {
    const {data, error} = await client.auth.getSession();
    const session = data?.session;
    if (error || !session?.access_token || session.user?.id !== userId) {
      throw Object.assign(Error("Account changed"), {code:"42501"});
    }
    return bindToken(session.access_token);
  }

  async function readBattleProgress(request) {
    const {data, error} = await request.rpc("verified_battle_weekly_progress");
    if (error) throw error;
    return data;
  }
  async function readWeeklyChallenge(request, claim = false) {
    const {data, error} = await request.rpc("scanner_weekly_challenge", {p_claim: claim});
    if (error) throw error;
    return data;
  }
  async function readEnergy(request) {
    const {data, error} = await request.rpc("get_scanner_energy");
    if (error) throw error;
    if (!data || !Number.isInteger(data.energy)) throw Error("Scanner energy unavailable");
    return data;
  }

  return {
    async safetyContexts(userId) {
      const request = await verify(userId);
      const {data,error}=await request.rpc("scanborn_safety_contexts");
      if(error)throw error;
      if(!Array.isArray(data))throw Error("Safety options unavailable");
      return data;
    },
    async submitSafetyReport(userId,{kind,context,category}) {
      const request=await verify(userId);
      const {data,error}=await request.rpc("scanborn_safety_report",{p_kind:kind,p_context:context,p_category:category});
      if(error)throw error;
      if(typeof data!=="string")throw Error("Report unconfirmed");
      return data;
    },
    async giftAccess(userId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_gift_access");
      if (error) throw error;
      if (typeof data !== "boolean") throw Error("Gift access could not be checked");
      return data;
    },
    async giftCatalog(userId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_gift_catalog");
      if (error) throw error;
      if (!Array.isArray(data?.families) || !Array.isArray(data?.items) || !Array.isArray(data?.rarities)) {
        throw Error("Gift catalogue unavailable");
      }
      return data;
    },
    async pendingGifts(userId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_pending_gifts");
      if (error) throw error;
      if (!Array.isArray(data)) throw Error("Gift inbox unavailable");
      return data;
    },
    async giftHistory(userId, {before = null, beforeId = null, limit = 25} = {}) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_gift_history", {
        p_before: before, p_before_id: beforeId, p_limit: limit
      });
      if (error) throw error;
      if (!Array.isArray(data?.gifts) || typeof data.has_more !== "boolean") throw Error("Gift history unavailable");
      return data;
    },
    async sendGift(userId, {email, rewards, message, requestId}) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_send_gift", {
        p_email: email, p_rewards: rewards, p_message: message, p_request_id: requestId
      });
      if (error) throw error;
      if (typeof data !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(data)) {
        throw Error("Gift delivery could not be confirmed. Retry the same request.");
      }
      return data;
    },
    async markGiftSeen(userId, giftId) {
      const request = await verify(userId);
      const {error} = await request.rpc("scanborn_mark_gift_seen", {p_gift_id: giftId});
      if (error) throw error;
    },
    async claimGift(userId, giftId, expectedRevision) {
      if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw Error("Invalid save revision");
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_claim_gift", {
        p_gift_id: giftId, p_expected_revision: expectedRevision
      });
      if (error) throw error;
      if (data?.gift_id !== giftId || typeof data.already_claimed !== "boolean" ||
          !Number.isSafeInteger(data.revision) || data.revision < expectedRevision || data.schema_version !== 45 ||
          (!data.already_claimed && data.revision !== expectedRevision + 1)) {
        throw Error("Gift claim could not be confirmed. Refresh your inbox before retrying.");
      }
      validateSnapshot(data.payload);
      return data;
    },
    // No client-supplied buyer, balance or delivery action. Pin every request
    // to the verified account, including lookups after returning from Checkout.
    purchaseAccess(userId) {
      return Object.freeze({
        async ageCheck(body) {
          const action=body?.action, start=action==="start";
          if (location.origin!=="https://scanbornmonsters.com" || window.top!==window.self ||
              !["status","start","cancel"].includes(action) || !Object.hasOwn(body,"action") ||
              Object.keys(body).length!==(start?2:1) ||
              (start && (!Object.hasOwn(body,"consent") ||
                (body.consent!==true && body.consent!=="kws-gb-id-v1"))))
            throw Error("Age check unavailable");
          // The provider session and age result never come from the browser.
          const request=await verify(userId);
          const input={action,expectedUser:userId};
          if (start) input.consent=body.consent;
          const {data,error}=await request.functions.invoke("scanborn-age-check",{body:input});
          if (error || !data || typeof data!=="object") throw Error("Age check unavailable");
          // Do not display a private link if the account changed during the call.
          await verify(userId);
          return data;
        },
        async limits() {
          const request = await verify(userId);
          const {data,error} = await request.rpc("scanborn_purchase_limits",{p_expected_user:userId});
          if (error) throw error;
          return data;
        },
        async saveLimits({dailyPence,monthlyPence,hourlyOrders,version}) {
          if (!Number.isSafeInteger(version) || version < 0 ||
              ![dailyPence,monthlyPence,hourlyOrders].every(n =>
                n === null || (Number.isInteger(n) && n > 0 && n <= 2147483647)))
            throw Error("Invalid personal limits");
          const request = await verify(userId);
          const {data,error} = await request.rpc("scanborn_set_purchase_limits",
            {p_expected_user:userId,p_version:version,p_daily_pence:dailyPence,
              p_monthly_pence:monthlyPence,p_hourly_orders:hourlyOrders});
          if (error) throw error;
          return data;
        },
        async history(before=null,order=null) {
          const request = await verify(userId);
          const {data,error} = await request.rpc("scanborn_purchase_history",
            {p_expected_user:userId,p_before:before,p_order:order});
          if (error) throw error;
          // Do not expose private documents if the account changed in flight.
          await verify(userId);
          return data;
        },
        async request(order) {
          if (!shopUUID(order)) throw Error("Invalid receipt");
          const request = await verify(userId);
          const {data,error} = await request.rpc("scanborn_request_payment_check",
            {p_expected_user:userId,p_order:order});
          if (error || typeof data !== "boolean") throw Error("Request unavailable");
          return data;
        },
        async requestRefund(order,reason) {
          if (location.origin!=="https://scanbornmonsters.com" || window.top!==window.self ||
              !shopUUID(order) || !["cancel","duplicate","unauthorised","faulty","other"].includes(reason))
            throw Error("Invalid refund request");
          const request=await verify(userId);
          const {data,error}=await request.rpc("scanborn_request_refund",
            {p_expected_user:userId,p_order:order,p_reason:reason});
          if (error) throw Error("Refund request unavailable");
          await verify(userId);
          return data;
        },
        async purchase(body) {
          if (location.origin !== "https://scanbornmonsters.com" || window.top !== window.self ||
              !["availability","quote","checkout","status","cancel"].includes(body?.action))
            throw Error("Checkout unavailable");
          const request = await verify(userId);
          const {data,error} = await request.functions.invoke("scanborn-checkout",
            {body:{...body,expectedUser:userId}});
          if (error || !data || typeof data !== "object" || data.error) {
            const code = !error && ["disabled","limit","declined"].includes(data?.error)
              ? data.error : "unavailable";
            throw Object.assign(Error("Checkout unavailable"),{code});
          }
          await verify(userId);
          return data;
        },
        async sandbox(body) {
          if (location.origin !== "https://scanbornmonsters.com" || window.top !== window.self ||
              !["wallet","checkout","cancel"].includes(body.action)) throw Error("Test checkout unavailable");
          const request = await verify(userId);
          const {data,error} = await request.functions.invoke("scanborn-stripe-test",{body});
          if (error) throw error;
          return data;
        }
      });
    },
    async shopWallet(userId) {
      const request = await verify(userId);
      const {data,error} = await request.rpc("scanborn_ascension_wallet",{p_expected_user:userId});
      if (error) throw error;
      return shopSnapshot(data);
    },
    async shopBundle(userId, item, options, requestId, version, revision = null) {
      const saveOrder = /^(rare|stat|xp|relic)/.test(item);
      if (!validBundleOptions(item,options) || !shopUUID(requestId) ||
          !Number.isSafeInteger(version) || version < 0 ||
          (saveOrder ? !Number.isSafeInteger(revision) || revision < 1 : revision !== null))
        throw Error("Invalid bundle request");
      const request = await verify(userId);
      const {data,error} = await request.rpc("scanborn_upgrade_bundle",{
        p_expected_user:userId, p_item:item, p_options:options, p_request_id:requestId,
        p_expected_version:version, p_expected_revision:revision
      });
      if (error) throw error;
      if (!["spent","replayed","changed","insufficient","save_conflict","storage_full","busy",...(item==="sovereign_feather"?["already_owned"]:[])].includes(data?.status) ||
          (data.status === "spent" && data.version !== version + 1) ||
          (data.status === "replayed" && data.version <= version) ||
          (["spent","replayed"].includes(data.status) &&
           (saveOrder ? data.revision !== revision + 1 : data.revision != null)))
        throw Error("Unconfirmed bundle exchange");
      return {...shopSnapshot(data), status:data.status, revision:data.revision ?? null};
    },
    async shopAction(userId, action, item, requestId, version, clubId = null, maxPrice = null) {
      if (!(action === "spend" && shopPrices.has(item) ||
            action === "claim" && (shopRewards.has(item) || shardGoals.has(item)) ||
            action === "equip" && (isStyle(item) || ["default_scanner","default_border","default_arena","default_banner"].includes(item))) ||
          !shopUUID(requestId) || !Number.isSafeInteger(version) || version < 0 ||
          (item === "energy" ? !Number.isInteger(maxPrice) || maxPrice < 1 || maxPrice > 50 : maxPrice !== null) ||
          (banner(item) ? !shopUUID(clubId) : clubId !== null)) throw Error("Invalid shop request");
      const request = await verify(userId);
      const {data,error} = item === "energy" ? await request.rpc("scanborn_refill_scanner",{
        p_expected_user:userId, p_request_id:requestId, p_expected_version:version, p_max_price:maxPrice
      }) : await request.rpc("scanborn_ascension_shop",{
        p_expected_user:userId, p_action:action, p_item:item, p_request_id:requestId,
        p_expected_version:version, p_club:clubId
      });
      if (error) throw error;
      const valid = action === "spend" ? ["spent","replayed","insufficient","owned","full","active"] :
                    action === "claim" ? ["claimed","replayed"] : ["equipped"];
      if (![...valid,"changed","unavailable"].includes(data?.status) ||
          (["spent","claimed","replayed"].includes(data.status) &&
           (shardGoals.has(item) ? data.version < version : data.version <= version)))
        throw Error("Unconfirmed shop action");
      return {...shopSnapshot(data), status:data.status};
    },
    async ascend(userId, {barcode,from,revision,id,action,ticket=null,proof=null}) {
      const tiers = ["Common","Uncommon","Rare","Epic","Legendary"];
      const rank = tiers.indexOf(from);
      if (typeof barcode !== "string" || !barcode.trim() || barcode.length > 256 ||
          !Number.isSafeInteger(revision) || revision < 1 || !shopUUID(id) || rank < 0 || rank > 3 ||
          !(action === "promote" && rank < 3 && !ticket && !proof ||
            action === "begin" && rank === 3 && !ticket && !proof ||
            action === "finish" && rank === 3 && shopUUID(ticket) && proof && Array.isArray(proof.moves)))
        throw Error("Invalid Ascension request");
      const request = await verify(userId);
      const {data,error} = await request.rpc("scanborn_ascend", {
        p_expected_user:userId,p_barcode:barcode,p_from:from,p_expected_revision:revision,
        p_request_id:id,p_action:action,p_ticket:ticket,p_proof:proof
      });
      if (error) throw error;
      if (["requirements","insufficient","trial_required"].includes(data?.status)) return data;
      if (action === "begin" ? data?.status !== "trial" || !shopUUID(data.ticket) :
          !["promoted","replayed"].includes(data?.status) || data.rarity !== tiers[rank+1] ||
            !Number.isSafeInteger(data.revision) || data.revision !== revision+1)
        throw Error("Unconfirmed Ascension");
      return data;
    },
    async seekerWallet(userId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_seeker_wallet", {p_expected_user:userId});
      if (error) throw error;
      return tokenWallet(data);
    },
    async spendTokens(userId, item, requestId, version) {
      if (!["energy","stone"].includes(item) || typeof requestId !== "string" ||
          !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(requestId) ||
          !Number.isSafeInteger(version) || version < 0) throw Error("Invalid token request");
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_spend_tokens", {
        p_expected_user:userId, p_item:item, p_request_id:requestId, p_expected_version:version
      });
      if (error) throw error;
      if (!["spent","replayed","insufficient","changed","full"].includes(data?.status) ||
          (["spent","replayed"].includes(data.status) && data.version <= version))
        throw Error("Unconfirmed token spend");
      return {...tokenWallet(data), status:data.status};
    },
    async krakenorStone(userId, story) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_claim_krakenor_stone", {
        p_expected_user: userId, p_story: story
      });
      if (error) throw error;
      if (!["issued","already_claimed","ineligible"].includes(data?.status) ||
          typeof data.available !== "boolean" || (data.status === "issued" && !data.available) ||
          (data.status === "ineligible" && data.available)) throw Error("Cannot confirm the Sky Vault reward");
      return data;
    },
    async sovereignFeathers(userId) {
      const request = await verify(userId);
      const {data,error} = await request.rpc("scanborn_sovereign_feathers",{p_expected_user:userId});
      if (error) throw error;
      if (!Number.isSafeInteger(data) || data < 0) throw Error("Sovereign Feather balance unavailable");
      return data;
    },
    async useSovereignFeather(userId,revision) {
      if (!Number.isSafeInteger(revision) || revision < 1) throw Error("Invalid save revision");
      const request = await verify(userId);
      const {data,error} = await request.rpc("scanborn_use_sovereign_feather",{
        p_expected_user:userId,p_expected_revision:revision
      });
      if (error) throw error;
      if (!["awakened","already_owned","no_feathers"].includes(data?.status) ||
          !Number.isSafeInteger(data.feathers) || data.feathers < 0 ||
          !Number.isSafeInteger(data.revision) || data.revision < revision ||
          data.status === "awakened" && data.revision !== revision + 1)
        throw Error("Aureign's awakening could not be confirmed");
      return data;
    },
    async radiantStones(userId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_radiant_stones", {p_expected_user: userId});
      if (error) throw error;
      if (!Number.isSafeInteger(data) || data < 0) throw Error("Radiant Stone balance unavailable");
      return data;
    },
    async useRadiantStone(userId, barcode, revision) {
      if (typeof barcode !== "string" || !barcode.trim() || barcode.length > 256 ||
          !Number.isSafeInteger(revision) || revision < 1) throw Error("Invalid Radiant Stone selection");
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_use_radiant_stone", {
        p_expected_user: userId, p_barcode: barcode, p_expected_revision: revision
      });
      if (error) throw error;
      if (data?.status === "no_stones") return data;
      if (!Number.isSafeInteger(data?.revision) ||
          !(data.status === "converted" && data.revision === revision + 1 ||
            data.status === "already_radiant" && data.revision >= revision)) {
        throw Error("Radiant Stone use could not be confirmed");
      }
      return data;
    },
    async communityHunt(userId, barcode) {
      const request = await verify(userId);
      const {data, error} = barcode === undefined
        ? await request.rpc("get_community_hunt")
        : await request.rpc("contribute_community_hunt", {p_barcode: barcode});
      if (error) throw error;
      return data;
    },
    async inviteReward(userId, action, value) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("club_invite_reward", {p_action: action, p_value: value ?? null});
      if (error) throw error;
      return data;
    },
    async hunterClub(userId, action, value, name) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("hunter_club", {
        p_action: action, p_value: value ?? null, p_name: name ?? null
      });
      if (error) throw error;
      return data;
    },
    async clubHub(userId, action, payload = {}) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_club_hub", {
        p_expected: userId, p_action: action, p_payload: payload
      });
      if (error) throw error;
      if (!data || (data.club === null ? !Array.isArray(data.directory) :
          !data.club?.id || !Array.isArray(data.members) || !Array.isArray(data.messages) ||
          !Array.isArray(data.requests) || data.members.filter(member => member.you).length !== 1)) {
        throw Error("Club data unavailable");
      }
      return data;
    },
    async clubWar(userId, club, event, signal) {
      const request = await clubSession(userId);
      const {action, week, day, ids, opponent, slot, id, seq, move} = event;
      const args = action === "enter" ? {week, ids} :
        action === "attack" ? {week, day, opponent, slot} :
        action === "move" ? {week, id, seq, move} : {};
      const query = request.rpc("scanborn_club_war", {
        p_expected:userId, p_club:club, p_action:action, p_arg:args
      });
      const {data, error} = await (signal ? query.abortSignal(signal) : query);
      if (error) throw error;
      return data;
    },
    async clubCup(userId, club, event, signal) {
      const request = await clubSession(userId);
      const {action, week, ids, opponent, ranked, round, id, seq, move} = event;
      // Only send the selection or current command. Nothing in the browser
      // can report a winner, submit a team snapshot or award a trophy.
      const args = action === "enter" ? {week, ids} :
        action === "challenge" ? {week, opponent, ranked, round} :
        action === "move" ? {week, id, seq, move} : {};
      const query = request.rpc("scanborn_club_cup", {
        p_expected:userId, p_club:club, p_action:action, p_arg:args
      });
      const {data, error} = await (signal ? query.abortSignal(signal) : query);
      if (error) throw error;
      return data;
    },
    async clubRaid(userId, club, event, signal) {
      const request = await clubSession(userId);
      const query = request.rpc("scanborn_club_raid", {
        p_expected:userId, p_club:club, p_action:event.action,
        p_event:event.event ?? null, p_step:event.step ?? null, p_move:event.move ?? null
      });
      const {data, error} = await (signal ? query.abortSignal(signal) : query);
      if (error) throw error;
      return data;
    },
    async clubHQ(userId, club, event) {
      // Recheck the account on entry. For short-lived movement requests
      // bind the current access token, which the RPC checks against both
      // the expected user and current membership on every call.
      const request = event.action === "enter" ? await verify(userId) : await clubSession(userId);
      const {data, error} = await request.rpc("scanborn_club_hq", {
        p_expected:userId, p_club:club, p_session:event.session, p_action:event.action,
        p_seq:event.seq, p_x:event.x, p_y:event.y, p_facing:event.facing, p_emote:event.emote ?? null
      });
      if (error) throw error;
      if (!Array.isArray(data?.players) || data.players.length > 30 ||
          (event.action !== "leave" && data.players.filter(m=>m?.you === true).length !== 1)) {
        throw Error("Invalid club visit");
      }
      return data;
    },
    async clubBossHunt(userId, action, move, attempt) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("club_boss_hunt", {
        p_action: action,
        p_move: move ?? null,
        p_expected_turn: attempt?.turns ?? null,
        p_expected_attempt: attempt?.id ?? null
      });
      if (error) throw error;
      return data;
    },
    async readClubBossBadge(userId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("get_club_boss_badge");
      if (error) throw error;
      return data;
    },
    async wildBattle(userId, body) {
      const request = await verify(userId);
      const {data, error} = await request.functions.invoke("scanborn-wild-battle", {body});
      if (error) throw Error("Wild battle service unavailable");
      if (!data || typeof data.allowed !== "boolean") throw Error("Invalid wild battle response");
      return data;
    },
    async developerBattleSmokeTest(userId) {
      const request = await verify(userId);
      const {data:developer, error:accessError} = await request.rpc("scanborn_gift_access");
      if (accessError || developer !== true) throw Error("Developer access required");
      const call = async body => {
        const {data, error} = await request.functions.invoke("scanborn-battle-verification", {body});
        if (error) {
          let detail = "";
          try {
            const response = error.context;
            const body = await response?.clone?.().json?.();
            detail = body?.error || body?.message || "";
            if (!detail && response?.status) detail = "HTTP " + response.status;
          } catch { /* A network failure may have no readable response. */ }
          throw Error(detail ? "Battle service: " + detail : error.message);
        }
        if (data?.error) throw Error(data.error);
        return data;
      };
      let sessionId = null;
      let testError = null;
      let result = null;
      try {
        const reset = await call({action:"reset_tests",test_mode:true});
        if (reset?.status !== "tests_reset") throw Error("Unable to clear previous test sessions");
        const started = await call({action:"start",test_mode:true,battle_type:"standard"});
        if (typeof started?.session_id !== "string") throw Error("Test battle failed to start");
        sessionId = started.session_id;
        if (started.status !== "active") throw Error("Test battle did not activate");
        const turn = await call({action:"turn",test_mode:true,session_id:sessionId,move:"defend",expected_turn:1});
        if (turn?.turn !== 1 || !Number.isInteger(turn.player_hp)) throw Error("Test battle turn failed");
        let replayRejected = false;
        try {
          await call({action:"turn",test_mode:true,session_id:sessionId,move:"defend",expected_turn:1});
        } catch { replayRejected = true; }
        if (!replayRejected) throw Error("Repeated turn was not rejected");
        result = {passed:true,first_turn:turn.turn,replay_rejected:true,rewards_active:false};
      } catch (error) {
        testError = error;
      }
      if (sessionId) {
        try {
          const cleanup = await call({action:"cancel",test_mode:true,session_id:sessionId});
          if (cleanup?.status !== "test_cancelled" || cleanup.cancelled !== true) {
            throw Error("Test session cleanup was not confirmed");
          }
        } catch (error) {
          throw Error("Battle test cleanup failed: " + (error?.message || "Unknown error"));
        }
      }
      if (testError) throw testError;
      return {...result,session_cleaned:true};
    },
    // One fresh, token-bound verification for a single read-only scanner refresh.
    // Each panel settles independently; no session or permission is cached.
    scannerPanelReads(userId, includeBattleProgress = false) {
      const request = verify(userId);
      return {
        energy: request.then(readEnergy),
        weekly: request.then(client => readWeeklyChallenge(client, false)),
        battle: includeBattleProgress ? request.then(readBattleProgress) : null
      };
    },
    async verifiedBattleWeeklyProgress(userId) {
      return readBattleProgress(await verify(userId));
    },
    async scannerWeeklyChallenge(userId, claim = false) {
      return readWeeklyChallenge(await verify(userId), claim);
    },
    async scannerEnergy(userId) {
      return readEnergy(await verify(userId));
    },
    async firstHunt(userId, requestId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_first_hunt_v2", {p_request:requestId});
      if (error) throw error;
      return data;
    },
    async registerDailyScan(userId, barcode, requestId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("register_daily_barcode_scan", {
        p_barcode: barcode, p_request_id: requestId
      });
      if (error) throw error;
      if (typeof data !== "boolean") throw Error("Daily scan could not be checked");
      return data;
    },
    async registerDailyScanResult(userId, barcode, requestId, locallyClaimed = false) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("register_daily_barcode_scan_v2", {
        p_barcode: barcode, p_request_id: requestId, p_local_claimed: locallyClaimed === true
      });
      if (error) throw error;
      if (!data || !["accepted","already_scanned_today","already_claimed","insufficient_energy"].includes(data.status) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(data.day) || typeof data.replayed !== "boolean" ||
          (data.replayed && data.status !== "accepted")) throw Error("Daily scan could not be checked");
      return data;
    },
    async checkRadiantBackup(userId, monsters) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("scanborn_check_radiant_backup", {p_monsters:monsters});
      return !error && data === true;
    },
    async registerRandomScanResult(userId, barcode, requestId, locallyClaimed = false) {
      const request=await verify(userId);
      const {data,error}=await request.rpc("register_daily_barcode_scan_v3",{
        p_barcode:barcode,p_request_id:requestId,p_local_claimed:locallyClaimed===true
      });
      if(error)throw error;
      if(!data||!["accepted","already_scanned_today","already_claimed","insufficient_energy"].includes(data.status)||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.day)||typeof data.replayed!=="boolean"||
        (data.status==="accepted"?!/^029977\d{7}$/.test(data.rewardCode||""):data.replayed||data.rewardCode!=null))
        throw Error("Random scan could not be checked");
      return data;
    },
    async read(userId) {
      const request = await verify(userId);
      const {data, error} = await request.from("player_saves")
        .select("payload,revision,schema_version,updated_at").eq("user_id", userId).maybeSingle();
      if (error) throw error;
      if (data && (!Number.isSafeInteger(data.revision) || data.revision < 1 || data.schema_version !== 45)) {
        throw Error("Unsupported cloud save");
      }
      if (data) validateSnapshot(data.payload);
      return data;
    },
    async write(userId, payload, revision, signal) {
      if (!Number.isSafeInteger(revision) || revision < 0) throw Error("Invalid revision");
      validateSnapshot(payload);
      const request = await verify(userId);
      signal?.throwIfAborted();
      const write = request.rpc("write_player_save", {
        p_payload: payload, p_schema_version: 45, p_expected_revision: revision
      });
      const {data, error} = await (signal ? write.abortSignal(signal) : write);
      if (error) throw error;
      if (data !== revision + 1) throw Error("Cloud save could not be confirmed");
      return data;
    }
  };
}
