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

Open **Battles → Live Seeker Arena** with a verified Seeker account, load the cloud collection and choose a mode and monster. Both modes offer ranked matchmaking and private invitation codes, with one online battle at a time.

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
