# Squad PvP beta gate

This branch adds a new RPC and private room/player tables. It does not modify player saves, invent fake online opponents, overwrite legacy duels, or consume persistent inventory. Competitive items are copied into a per-match stock and consumed only in that match. The old RPC remains compatible for cached versions of the game.

## Four modes
- Friend Casual: invitation code, 1–3 owned monsters with battle-only level 50, no equipment or battle consumables, no Elo.
- Friend Competitive: invitation code, 1–3 distinct owned monsters at saved levels/training/equipment, any rarity or species, no Elo.
- Online Casual: real players, same-sized teams, level 50, no gear, no Elo.
- Online Competitive: real players, full saved builds, unranked beta. No Elo, rating-based matching or battle rewards until server-verified progression and inventory are complete. The server-owned rollout record is disabled by default and inaccessible to players.
- The team size remains the game's existing 1–3 slots; distinct ownership and availability are required. Casual retains species stats, training/genetics and rarity; it only normalises level and removes equipment. Existing competitive ratings are retained but hidden and never updated while beta ranking is disabled.

## Required before beta
- The combat extension reuses the existing server catalogue (138.10.1) for 52 species, normalized/saved stats, learned moves, the 13-element type chart, accuracy, crits, Signal, equipment, signatures, surges, overload, team roles, selected passives and conditions, switching, and match-local healing/Signal/shield items. The native Signal Arena controls and artwork are reused on mobile; server-approved frames replay the real attack, signature, Surge, weather, hazard, knockout and replacement presentation in order. Weather (8 types), hazards (4 types), boosts and forced replacement have database regression coverage. Mobile viewport tests exercise the original battle UI against a simulated RPC and two independent game sessions against the actual local database RPC, including all four modes, real action locks and synchronized switches, reload recovery, results, Elo and unchanged saves. A roster smoke test mounts all 52 existing artwork/rig pairs on both sides of the online arena and invokes the native animation hooks. Physical iPhones, visual review of bespoke motions, exact passive/condition edge case parity and production Supabase smoke tests remain public beta acceptance gates. Publish only the unranked test build after automated checks pass; public beta promotion stays paused until physical testing. The temporary-item policy avoids unsafe cross-device save writes; decide whether permanent consumable deductions are wanted before release.
- Player-supplied RPC combat stats are ignored. Existing cloud saves can be client-writable, so ownership/build checks alone are not complete anti-cheat for ranked play. Server-verified progression and inventory validation remain ranked-release gates. The user approved unranked Competitive for beta; the server prevents Elo writes, rating-based matchmaking and leaderboard access during this period.
- Resolve any CI failures; test on two genuine verified accounts and physical iPhones before beta. Do not use real accounts to fabricate results in automated tests.
- Migration must deploy before the client, after the approved release gates pass. Verify private-table RLS and grants, then smoke test all four paths. Do not remove old tables or RPC. Confirm saved levels, equipment, inventory, energy, and XP are unchanged before/after the match. Roll back the client if necessary; leave the additive database objects to preserve match records.

## Local test
`node --test live-arena.test.mjs tests/arena-ui-browser.mjs tests/native-pvp-browser.mjs`

The disposable DB test uses a catalogue-only fixture (no player data) and exercises all 52 species, four paths, both formats, action validation and 416 individual combat action executions, then opens two isolated mobile browser sessions backed by the real local SQL RPC.

Install the pinned dependencies in tests/gifting, and use a *fresh disposable* PostgreSQL 17 database only:
`SCANBORN_DISPOSABLE_PG_URL=postgresql://postgres:local-password@127.0.0.1:55439/postgres node tests/pvp/squad-pvp-db.mjs`
This creates synthetic accounts and fixture schema and is not intended for a live project or a populated database.

## iPhone acceptance
1. Sign in to two verified accounts, save eligible monsters, open Battle > Live Seeker Arena. Collection loads automatically. Select different leads and reserves; duplicate member IDs are rejected.
2. Create Casual invitation; verify copy and join, all displayed levels 50, no equipment or consumable action controls. Test Signal and move locking, switching, knockout, conceding, result and reconnect.
3. Repeat for Competitive with different real levels and equipped gear. Test a saved learned move, signature, surge, items and switching. Confirm friend battles do not change Elo.
4. Queue both accounts in each online format. Confirm private invitation rooms cannot be matched, Casual leaves Elo untouched, Competitive stays unranked during beta; only a separately enabled, verified ranked release may settle Elo. Verify cancellation, expired codes, wrong format, reconnect and missing/invalid collection cases.
5. Confirm safe saves and verify no unexpected charges or item changes.
