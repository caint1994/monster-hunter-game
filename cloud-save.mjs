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

export function connectCloud(createClient, {anonymous = false} = {}) {
  const url = "https://wvzymlcvfnvntwvjknra.supabase.co";
  const key = "sb_publishable_ENHLuTWWLnFA0Y3eLYNMvg_2K1SzSFr";
  const client = createClient(url, key, anonymous ? {accessToken: async () => null} : {
    auth: {storageKey: "mh-account-auth-v1", flowType: "pkce"}
  });
  return {
    client,
    transport: cloudTransport(client, token => createClient(url, key, {accessToken: async () => token}))
  };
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

  return {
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
    async registerDailyScan(userId, barcode, requestId) {
      const request = await verify(userId);
      const {data, error} = await request.rpc("register_daily_barcode_scan", {
        p_barcode: barcode, p_request_id: requestId
      });
      if (error) throw error;
      if (typeof data !== "boolean") throw Error("Daily scan could not be checked");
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
