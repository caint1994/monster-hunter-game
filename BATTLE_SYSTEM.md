# Signal Arena — Monster Hunter's original tactical battle system

**Development status:** Experimental, not yet published on the live GitHub Pages site.

Signal Arena is a turn-based battle system designed around the game's barcode-scanning identity. It borrows the general idea of taking turns and choosing moves from classic monster-collecting games, but uses its own action economy, move names, graphics and elemental interaction rules.

## Your choices each turn

| Action | Cost / gain | Description |
|---|---|---|
| **Quick Strike** | +20 Signal | Dependable neutral attack used to charge stronger moves |
| **Guard** | +30 Signal | Halves the next incoming hit; builds energy instead of attacking |
| **Elemental move** | −35 Signal | Stronger attack with a type advantage or resistance bonus |
| **Rift Breaker** | −55 Signal | Powerful, neutral guard-breaking attack; ignores most defence |
| **Level-50 special ability** | Once per battle | Keeps the original family-specific special move |

Signal Charge starts at **20/100** for the player and **0/100** for the opponent. Signal can't exceed 100. An action that costs Signal cannot be used until the meter is sufficiently full; failed attempts don't forfeit a turn.

Elemental moves currently cost 35 Signal, while Rift Breaker costs 55. These are balancing defaults subject to playtesting.

## Six elemental moves

| Family | Elemental attack |
|---|---|
| Fire | Cinder Lash |
| Water | Tidal Crash |
| Electric | Volt Pulse |
| Nature | Root Strike |
| Shadow | Twilight Cut |
| Ice | Crystal Shard |

### Elemental advantages

There are two small circuits so every family has exactly one direct strength and weakness.

- Fire is strong against Ice.
- Ice is strong against Water.
- Water is strong against Fire.
- Electric is strong against Shadow.
- Shadow is strong against Nature.
- Nature is strong against Electric.

A matching advantage deals **1.30×** elemental damage. A weakness deals **0.75×** damage. All other matchups are neutral.

The battle screen shows the matchup before the first action. Quick Strike and Rift Breaker are neutral, so they're useful even when an element is disadvantaged.

## Smart but understandable enemies

The opponent generates Signal with quick attacks, can spend it on elemental moves and sometimes uses Guard when low on HP. Its first response is always a straightforward quick attack so players can learn the new mechanics before seeing advanced behaviour.

When an opponent Guards, the next incoming hit is reduced. Rift Breaker pierces most of that guard. When your monster Guards, the next enemy attack is halved (and the guard carries over if the enemy also chooses to defend).

## Progress, balance and compatibility

- The maximum level remains 100. Evolution remains at levels 10 and 25.
- Existing level-50 elemental special abilities remain usable once per battle.
- Victories award +50 XP, and no additional XP at level 100.
- HP still scales with level and rarity in the development build.
- **Signal Charge is temporary for each battle.** No new properties are saved to `monsterCollection`, and player data does not need migration.
- Existing monster artwork, scanner behaviour and backup/restore features remain unchanged.
- The live `main` branch remains unchanged until user-led iPhone testing is completed.

## At-home iPhone test plan

1. Back up the live collection first. Use a separate HTTPS development preview before publishing new battle code to the live game.
2. Open Battle and choose a collected monster. Confirm its name, level, rarity and element appear.
3. Start a battle. Confirm both HP bars, the match-up label, **20 player Signal** and **0 enemy Signal**.
4. Quick Strike once. Player Signal should become **40** and the 35-cost elemental move should unlock.
5. Use the elemental move. Signal should drop by **35**, and the battle log should name the move.
6. Guard. Signal should rise by **30**, and the next enemy attack should be reduced.
7. Build at least 55 Signal, then use Rift Breaker. Check the damage and the reduced Signal.
8. Test a strong and a weak matchup with Fire, Ice or Water monsters. Check the advantage hint.
9. Test a level-50 monster's special ability, then ensure it cannot be used twice.
10. Win and lose battles; verify the result screens and ensure victory awards XP exactly once.
11. Select another monster after a battle. HP, Signal, turn counter and guard states should reset.
12. Refresh the game. Your collection, monster levels and XP should remain unchanged except for legitimate victory rewards.

## Planned later additions

Possible further depth includes a three-monster battle squad, status conditions, opponent difficulty tiers, rarer boss encounters and battle animations. Those features are **not** part of this first tactical update; they'll be considered after testing so battle complexity grows without destabilising the game.
