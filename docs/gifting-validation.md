# Developer gifting validation — 10 December 2026

Base repository commit: `1e51bd46580e073c1185406245abb15b2b2186dd`.
Release asset version: `137.8.36`.

## Results

| Check | Passed | Failed / skipped |
| --- | ---: | ---: |
| Existing account, cloud-save, arena and battle regressions | 233 | 0 / 0 |
| Isolated PostgreSQL permissions, transactions, concurrency and upgrade | 27 | 0 / 0 |
| Gift session and save synchronization | 28 | 0 / 0 |
| Verified gift RPC transport | 8 | 0 / 0 |
| Game integration, gift potential and browser-back handling | 4 | 0 / 0 |
| Isolated Chromium dashboard and inbox interactions | 9 | 0 / 0 |
| **Total distinct checks** | **309** | **0 / 0** |

The combined regression run passed 303 checks. After the final browser-back and
retry regressions were added, the complete client/transport/game/browser group
passed 49 checks; the unchanged 233 existing regressions and 27 PostgreSQL
checks make 309 distinct passing checks. JavaScript syntax and `git diff
--check` also passed.

Database checks run real PostgreSQL 17.6 in a temporary isolated process. They
include eight concurrent claims of one gift, six duplicate sends, a competing
normal save, competing gift claims, current-save responses after retries,
inventory and 2 MB overflow rollback, malformed reward rejection, privilege
revocation, metadata spoofing, recipient privacy and upgrades preserving the
pre-existing gifting foundation.

Browser checks use synthetic sessions and block external requests. They verify
developer gating, safe text rendering, review before send, persistent retry IDs,
recovery from rejected sends, custom rewards, claim controls, account changes,
cached-page restoration and mobile-width layout. Desktop and 390-pixel mobile
screenshots were visually inspected. This is not a real iPhone/Safari test.

## Live-system status at preparation

A read-only preflight found one verified developer, two cloud saves and zero
gift records. The new claim RPC was absent. The migration preserves the
developer allowlist and saves and creates no gifts.

No real player gift or live authenticated player claim was used for testing.
No live data mutation is part of the isolated tests. Production deployment is
separate from these test results and must be verified after approval.

See [developer-gifting.md](developer-gifting.md) for behavior and permissions,
and [the test instructions](../tests/gifting/README.md) for repeatable commands.
