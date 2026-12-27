# Scanborn

**Discover the unseen.**

Scan everyday barcodes to discover, collect, train and evolve Scanborn. [Play Scanborn](https://caint1994.github.io/monster-hunter-game/).

## Rival Trainer rewards

Rival Trainers use the same eleven milestone positions as Standard Arena, with stronger overall rewards for defeating teams of three. Open **Battles → Rival Trainer rewards** to see progress and claim earned milestones. Existing cleared-trainer progress counts immediately. Each milestone can be claimed once; outfits and titles unlock automatically.

| Trainer cleared | Rival reward |
| --- | --- |
| 10 | Refined Essence — 300 XP |
| 25 | Superior Essence — 750 XP |
| 50 | Epic Scanborn, level 10 |
| 75 | Primal Essence — 2,000 XP |
| 100 | Legendary Scanborn, level 20 |
| 150 | Legendary Power Fang |
| 200 | Legendary Scanborn, level 40 |
| 250 | Rival Vanguard outfit |
| 300 | Legendary Elemental Charm and Legendary Vitality Core |
| 350 | Rival Elite title |
| 400 | Two Legendary Scanborn from different families, both level 75, and the Rival Champion title |

Rival victories pay **50 HC** for trainers 1–100, **60 HC** for 101–200, **70 HC** for 201–300 and **80 HC** for 301–400 and level-100 practice. Standard victories still pay 20 HC. Battle XP continues to depend on each defeated opponent's level, rarity and strength relative to the player, retaining the existing 20% Rival multiplier. Milestone Essence grants its listed XP separately.

Reward contents and their claim identifiers persist in one collection or expansion save. Consumed Essence and dismissed reward monsters retain their identifiers, preventing a second claim. Multi-item equipment packages and the final two-monster reward save together. Failed writes leave the milestone available to retry. No targeted stat crystals are added to the ladder; those remain rare discovery rewards.

## Online Arena

Open **Battles → Live Seeker Arena** with a verified Seeker account. Choose a squad and **Casual Online** to search for a human opponent with the same squad size. Everyone battles at level 50 with no equipment or battle items.

- The search starts within one skill tier and widens after 10 seconds.
- After 20 seconds you can preview an **AI Seeker** and choose **Battle AI Seeker** or **Keep searching**. The prompt at 30 seconds never starts practice automatically. A human pairing takes priority until you accept.
- Each of the 100 AI Seekers has a stable look, style and squad. Practice uses the online battle screen, scanner powers, switching and turn timer. You can see your own record against that Seeker.
- Your last eight Casual Online results, including practice, guide future matching and AI decisions across five skill tiers. This private history leaves battle stats, ratings, rewards and collection saves unchanged. Friend invitations are always unranked and human-only.

The squad client calls `seeker_squad_arena`. Install `20261227220501_ai_seekers.sql` followed by `20261227220502_ai_matchmaking.sql` before serving the new client. The disposable PostgreSQL suite in `tests/pvp/squad-pvp-db.mjs` checks both migrations and the existing human battle paths.

### Competitive Founders Season

Choose **Competitive → Find ranked battle** in the Live Seeker Arena to play for rating. Use your own levels, training, gear and a battle-local copy of your items. No online match gives collection XP, Seeker XP, coins, tokens, items or mission credit. Friend invitations and Casual practice stay outside the standings.

Everyone starts at 1,000. The global board lists the 50 highest-rated eligible human players with a counted result. Ties share a position. Your own rank remains visible outside the top 50. Rating floors are Bronze 0, Silver 800, Gold 1,000, Platinum 1,200, Diamond 1,400, Master 1,600, Grandmaster 1,800 and Scanborn Champion 2,000.

- Human searches match the same squad size within 100 rating points, expanding to 350 after 10 seconds. The closest rating and then closest lead level take priority. An eligible human match takes precedence until you accept an AI offer.
- The default AI wait is 20 seconds. After at least 50 searches by at least 10 different queue hosts in the last 24 hours, the share paired with a human within 20 seconds sets the wait for new searches. It rises to 35 seconds at 50%, 60 seconds at 75%, and human-only above 90%. The window excludes closed searches and young pending searches. If traffic drops the shorter wait returns automatically.
- A win or loss normally changes rating by 15–35 against a person and 10–20 against an AI, adjusted by rating difference. Draws leave it unchanged. Within 24 hours the second win against one rival gives half credit, rounded down. Further wins give no rating or win credit. A player who concedes before the first turn loses points and their opponent earns no win. Mutual inactivity gives no points.
- The server verifies the account, rebuilds the chosen team and stock, validates available receipts, freezes both builds, checks actions and records one result per participant under a room lock. A server-only results table records starting score, opponent strength, change and any restriction. Legacy cloud data lacks a complete earning history for levels, items and gear. The checks cannot prove the origin of every otherwise legal build.

Apply `20261227223501_founders_squads.sql` then `20261227223502_founders_season.sql` after the Casual migrations. The second migration activates the existing server-only ranked switch. Turning it off pauses rating writes. A queue spanning a switch change closes so an old client cannot enter ranked play inadvertently. Active unranked matches stay unranked.

### Legacy single-monster Arena

Older clients use the following modes through the original Arena protocol.

| Mode | Combat | Ranking |
| --- | --- | --- |
| Balanced Arena | Existing 100 HP and three-move tactical rules. Collection level, training and equipment do not affect damage. | Preserves the original Arena Elo and played count. |
| Unlimited Arena | Actual level, species stats, rarity, individual potential, training, prestige, genetic traits and applicable equipment. The server freezes the selected cloud-saved build on entry. | Separate Elo, leaderboard and matchmaking queue, starting at 1,000. |

Both modes are free. Ranked matchmaking uses a 250-point rating window within the chosen mode. Friends must select the same mode when using an invitation code. Keep the lobby open during a search or battle; turns allow 90 seconds. Cancelling a search does not affect rankings. Conceding an active ranked battle counts as a loss. A turn where neither player submits a move closes without awarding Elo or increasing played counts.

Unlimited retains **Quick Strike**, **Guard** and **Elemental Strike**. Quick Strike has priority; otherwise speed decides who attacks first. Equal speeds alternate priority by turn, and a knocked-out monster cannot retaliate. Elemental Strike uses special attack and special defence; physical moves use attack and defence. Fang, Armour, Vitality Core and Elemental Charm bonuses apply to the corresponding stats/actions. Equipment tied to healing, Signal abilities or XP does not create an additional action in this Arena. After 12 turns, remaining HP percentage decides the result.

### Database and verification

The `dual_arena` migration bootstraps a fresh Arena installation or upgrades existing private Arena tables without replacing saves, ratings or active Balanced matches. The public RPC remains `seeker_arena(p_action, p_arg)`; `p_arg.mode` accepts `balanced` or `unlimited` and defaults to Balanced for older clients. Existing matches always retain their stored mode. Per-account locks, match row locks and an atomic settlement flag prevent duplicate matches or Elo from retries and concurrent requests.

The server derives combat stats from the caller's saved monster and supported game rules, ignoring combat values supplied in RPC arguments. **Cloud progression is still client-originated:** validating its bounds and freezing it for a battle does not prove that a legal level, genetic trait or equipment item was earned. Unlimited is therefore suitable for the current prototype; prize-bearing competition would need server-authoritative progression records.

See [isolated Arena tests](tests/arena/README.md) for the PostgreSQL, browser and game-stat parity checks. The tests use synthetic accounts and local databases.


## Mobile performance benchmark

Install the pinned isolated browser dependencies once with `npm ci --prefix tests/gifting`. Run `node tests/mobile-performance-benchmark.mjs` for three cold synthetic guest sessions with a 300-monster BornDex, a 390×844 mobile viewport, 3× device pixel ratio and 4× Chromium CPU throttle. Add `--slow-network` for simulated 100 ms latency and 1.6 Mbps downloads, or pass another checked-out game directory to compare a previous release.

The output reports startup to Home avatar readiness, initial scanner SDK requests, collection entry and sort JavaScript duration, reused card count, duplicate collection writes and browser errors. The external decoder is mocked, and all fixtures are synthetic; this is not a Safari/iPhone or live Supabase timing measurement. Browser regressions assert request counts, card reuse, camera cancellation and data integrity instead of brittle absolute timing thresholds.
