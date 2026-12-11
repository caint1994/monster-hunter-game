# Isolated Dual Arena checks

Run from the repository root with Node.js 22 or later:

```sh
npm ci --prefix tests/gifting
node --test live-arena.test.mjs tests/arena-ui-browser.mjs tests/arena/dual-arena-db.test.mjs tests/arena-stats-parity.test.mjs
```

The database suite reuses the repository's pinned PostgreSQL 17.6 and `pg` dependencies. It starts a disposable local cluster, creates synthetic accounts, and upgrades the previous Arena schema using the checked-in Dual Arena migration. It checks real PostgreSQL role permissions, queue isolation, immutable cloud-save snapshots, the existing Balanced damage matrix, Unlimited combat, independent ratings, timeout handling, replay protection and concurrent matchmaking/settlement requests.

The harness never reads project credentials, accepts a live database URL or connects to the hosted Supabase project. `legacy-schema.sql` is a test fixture and must never be applied to a live project.

The stat parity suite compares the server calculation against the game source across all families, stages and rarities, with training, potential, prestige and equipment. Both database harnesses initialise UTF-8 clusters so text hashing matches the hosted database.
