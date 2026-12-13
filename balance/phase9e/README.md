# Phase 9E • 3v3 simulations

**Pebblit, Mossback and Lavathan** won 152 of 200 initial battles and 763 of 1,000 follow-up battles. Their follow-up wins were 372/500 in the player position and 391/500 as rivals. All six orders won 65.5–76.3%. Both Pebblit leads exceeded 75% across positions. The advantage mainly came from the rival side. In the player position, Lavathan, Mossback and Pebblit performed best at 76.8%.

## How the seven strategies performed

Each bot played the same 6,250 pairs in both directions against Scanborn's existing rival AI. The bot always controlled the player position. Both squads received formation bonuses with full HP. The last row repeats the competitive policy using the campaign rival's reduced starting resources.

| Player policy | Decisions | Player wins | Mean turns |
|---|---|---:|---:|
| Beginner | Random affordable attacks or guard, no Overload | 16.48% | 32.3 |
| Aggressive | Highest immediate damage adjusted for accuracy | 57.07% | 25.7 |
| Defensive | Guard to charge Signal and heal injured allies | 49.97% | 33.2 |
| Tactical | Switch for a clear physical type advantage | 63.21% | 27.0 |
| Disruptor | Poison incoming reserves and jam charged enemies | 43.02% | 31.1 |
| Adaptive | React to repeated guards or consecutive HP losses | 62.62% | 28.2 |
| Competitive | Consider switch costs, priority finishes, healing and Signal denial | 65.22% | 28.0 |
| Competitive with campaign settings | Rival has 82% HP, no formation bonuses and 20 Signal | 89.97% | 22.5 |

Six defensive battles reached the 100-turn draw limit. All other random battles ended by knockout. The two competitive rows differ by 24.75 percentage points. This comparison changes several starting conditions together and does not recreate the entire campaign. The player and rival still have different actions, damage rules and access to Overload.

## Squad combinations

We screened 250 trios, with 50 in each category and all 52 species represented. Each fought the same 100 reference opponents twice, swapping AI controllers and positions. The competitive policy controlled the player side, while the game's rival AI controlled the other side. The rates count the candidate's wins from both positions.

| Lineup | Win rate |
|---|---:|
| Three attackers | 57.13% |
| Three roles and three primary types | 56.25% |
| Other combinations | 49.58% |
| Support and disruptor roles only, both present | 48.31% |
| Three tanks | 43.46% |

The ten strongest and ten weakest lineups from the screen then faced the same 500 new opponent draws in both positions with fresh passive rolls. All ten leaders remained above 60%. Seven of the bottom ten were all-tank squads. Tank performance is worth testing with other policies before changing any species. The competitive bot does not choose Fortify.

## Reproduce the analysis

Run `node balance/squads.cjs` from the repository root using Node 22 or newer. Output goes to squad-output or a directory supplied as the first argument. The simulator reads production combat functions, uses synchronous turns and stops before XP, save or account operations. It does not modify the browser game.

All squads contain three unique species and at most one Mythical family. Builds have level 50 Common scaling and deterministic passives, without training, equipment, prestige or personality. The player uses starter moves, Quick Jab, role moves, switches, Guard, Toxic Mist and Signature Surge according to policy. Level 50 specials, items, alternative Overloads and custom loadouts are excluded. Random pairs share no species. The reference opponents are sampled with replacement and may share species with the candidate, with independent battle state. These are solo-engine tests. Online Arena remains 1v1.

The random strategy comparison contains 100,000 battles, the candidate screen 50,000 and the fresh validation 20,000. Testing five additional orders adds 5,000. The original order reuses its validation result.

- [Strategy totals](strategies.csv)
- [All 250 candidate squads](teams.csv)
- [Fresh opponent results](validation.csv)
- [All six orders of the leading squad](orders.csv)

In strategy totals, wins are always the player bot's. In squad tables, playerWins and rivalWins are candidate wins by position. Turns and action counters are totals across both legs. Switches exclude forced replacements. Guards, role moves and adaptations count choices on the player side, including attempts stopped by a condition. Traps and Surges count activations.
