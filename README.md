# Scanborn

**Discover the unseen.**

Scan everyday barcodes to discover, collect, train and evolve Scanborn. [Play Scanborn](https://caint1994.github.io/monster-hunter-game/).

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
