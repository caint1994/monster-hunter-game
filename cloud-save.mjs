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
    if (key === "monsterCollection" && !Array.isArray(parsed)) throw Error("Invalid collection");
  }
  return payload;
}

export function snapshot(storage) {
  const data = Object.fromEntries(SAVE_KEYS.map(key => [key, storage.getItem(key)]));
  return validateSnapshot({format: "monster-hunter", version: 45, data});
}

export function sameSnapshot(left, right) {
  return !!left && !!right && SAVE_KEYS.every(key => left.data[key] === right.data[key]);
}

const url = "https://wvzymlcvfnvntwvjknra.supabase.co";
const key = "sb_publishable_ENHLuTWWLnFA0Y3eLYNMvg_2K1SzSFr";

// Guest odds are verified without sending the barcode, camera data or account session.
export async function requestGuestRoll(requestId) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url + "/rest/v1/rpc/scanborn_guest_roll", {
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

// ST lives outside the cloud save. Only receipts from the account RPCs may
// update the displayed balance. Never interpret a missing response as zero.
function tokenWallet(data) {
  if (!Number.isSafeInteger(data?.balance) || data.balance < 0 ||
      !Number.isSafeInteger(data.version) || data.version < 0 ||
      !Array.isArray(data.history) || data.history.length > 10) throw Error("Wallet unavailable");
  const history = data.history.map(entry => {
    const {kind, amount, at} = entry ?? {};
    if (!Number.isSafeInteger(amount) || typeof at !== "string" || !Number.isFinite(Date.parse(at)) ||
        !(kind === "credit" && amount > 0 || kind === "stone" && amount === -1000 ||
          kind === "energy" && amount === -50)) throw Error("Invalid token receipt");
    return {kind, amount, at};
  });
  return {balance:data.balance, version:data.version, history};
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
