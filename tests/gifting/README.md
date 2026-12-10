# Isolated gifting checks

Run from the repository root with Node.js 22 or later:

```sh
npm ci --prefix tests/gifting
node --test tests/gifting-client.test.mjs tests/gifting-transport.test.mjs
node --test tests/developer-gifting-db.test.mjs
node --test tests/gifting-game.test.mjs tests/gifting-ui-browser.mjs
```

The database suite starts PostgreSQL 17.6 in a temporary directory, creates synthetic Auth users, applies the repository migrations, and removes its database afterward. It exercises real PostgreSQL roles, RLS, transactions, row locks and concurrent requests. It never reads a linked project's connection settings or accepts an external database URL.

The browser suite starts a local HTTP server and uses a fake gift session. Requests to other origins are blocked. Chromium, Playwright, PostgreSQL and the PostgreSQL client are pinned by this directory's package and lock files.

`auth-fixture.sql` supplies the minimum Supabase Auth contract needed by the migration. `legacy-schema.sql` reproduces the existing gifting foundation so an isolated upgrade check can confirm that saves, developer membership and gift history survive the completion migration. These fixtures contain test data only and must never be applied to a live Supabase project.

The full pre-existing regression suite remains separate:

```sh
node --test account-entry.test.mjs cloud-security.test.mjs live-arena.test.mjs tests/current-rules.test.cjs tests/battle-smoke.test.cjs
```
