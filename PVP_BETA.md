# Squad PvP beta gate

This branch adds a new RPC and private room/player tables. It does not modify player saves, invent fake online opponents, overwrite legacy duels, or consume inventory. The old RPC remains compatible for cached versions of the game.

## Four modes
- Friend Casual: invitation code, 1–3 owned monsters with battle-only level 50, no equipment or battle consumables, no Elo.
- Friend Competitive: invitation code, 1–3 distinct owned monsters at saved levels/training/equipment, any rarity or species, no Elo.
- Online Casual: real players, same-sized teams, level 50, no gear, no Elo.
- Online Competitive: real players, full saved builds, rating matching within 250 points, Elo settled once.
- The team size remains the game's existing 1–3 slots; distinct ownership and availability are required. Casual retains species stats, training/genetics and rarity; it only normalises level and removes equipment. Competitive ranking is seeded from the prior Unlimited Arena ranking.

## Required before beta
- The current engine uses Quick Strike / Guard / Elemental Strike and switching. Competitive consumable items, full Signal battle mechanics, current 13-element chart, individual signature moves, and full monster battle presentation/animations are **not yet ported**. Saved equipment is supported; competitive is not yet full parity with the single-player engine. Do not market it as unrestricted full combat until those are integrated and validated.
- Player-supplied RPC combat stats are ignored. Existing cloud saves can be client-writable, so ownership/build checks alone are not complete anti-cheat for ranked play. Server-verified progression and inventory validation remain ranked-release gates.
- Resolve any CI failures; test on two genuine verified accounts and physical iPhones before beta. Do not use real accounts to fabricate results in automated tests.
- Migration must deploy before the client, after approval. Verify private-table RLS and grants, then smoke test all four paths. Do not remove old tables or RPC. Confirm saved levels, equipment, inventory, energy, and XP are unchanged before/after the match. Roll back the client if necessary; leave the additive database objects to preserve match records.

## Local test
`node --test live-arena.test.mjs`

Install the pinned dependencies in tests/gifting, and use a *fresh disposable* PostgreSQL 17 database only:
`SCANBORN_DISPOSABLE_PG_URL=postgresql://postgres:local-password@127.0.0.1:55439/postgres node tests/pvp/squad-pvp-db.mjs`
This creates synthetic accounts and fixture schema and is not intended for a live project or a populated database.

## iPhone acceptance
1. Sign in to two verified accounts, save eligible monsters, open Battle > Live Seeker Arena. Collection loads automatically. Select different leads and reserves; duplicate member IDs are rejected.
2. Create Casual invitation; verify copy and join, all displayed levels 50, no equipment. Test move locking, switching, knockout, conceding, result and reconnect.
3. Repeat for Competitive with different real levels and equipped gear. Confirm friend battles do not change Elo.
4. Queue both accounts in each online format. Confirm private invitation rooms cannot be matched, Casual leaves Elo untouched, Competitive settles exactly once. Verify cancellation, expired codes, wrong format, reconnect and missing/invalid collection cases.
5. Confirm safe saves and verify no unexpected charges or item changes.
