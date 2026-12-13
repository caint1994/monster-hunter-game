# Phase 9A and 9B • Solo battle simulator

[Read the baseline and download the six matchup tables](baseline/README.md)

This is a controlled comparison of 52 permanent species on the Phase 8 combat rules ([0e9850d](https://github.com/caint1994/monster-hunter-game/commit/0e9850d00044ec2986bb4f7cf4abb719d931d51e)). It runs on Node.js, outside the browser. No account, game save, reward, database or network access is needed.

## Reproduce the run

From the repository root with Node.js 22 or newer, run the following commands. No npm packages are required.

```sh
node --test tests/simulation.test.cjs
node balance/run.cjs
diff -ru balance/baseline simulation-output
```

The default uses six workers, seed 9001 and 100 trials per direction. The report and CSV files go to simulation-output. A directory argument changes the destination. Use a fresh directory when changing settings. To record individual battle results too, use the following small example in a POSIX shell. A full raw run writes hundreds of MB.

```sh
TRIALS=2 SEED=9002 RAW=1 node balance/run.cjs /tmp/scanborn-trial
```

## What is being compared

- 52 × 51 ordered matchups × 100 trials × six levels. Both combatants are level 1, 10, 25, 50, 75 or 100. No mirror matches. Level 50 supplies the main 265,200-battle benchmark and the other five levels add 1,326,000 battles.
- Both sides start with full base HP and 20 Signal. All builds use Common scaling, even for normally Mythical species. No prestige, training, gear, enemy HP bonus or squad bonus. Synthetic opponent IDs remove personality, genetic traits and potential. The game rolls species passives for each trial. Builds and starting random seeds are paired across sides.
- The current game selects base stat rows and ordinary attack names by family and level stage. Species keep individual identities, secondary types, passive options and Signature Surges. Inspect the stage lookup before deciding whether a species needs a stat change.
- The scripted player uses a charged Signature Surge, otherwise Rift Breaker against Guard when affordable, energy when affordable and at least as strong as physical, then an affordable Breaker or physical attack. The opponent uses the standard solo enemy AI including role moves. No switches, items, deliberate field setup, custom move sets or level 50 specials. Neither side receives a ranked rating.
- The adapter loads combat sections from script.js, keeps the game's asymmetric enemy damage cap, executes timers immediately and stops at knockout before saving or awarding XP. A 60-turn limit records a draw. A stalled turn or invalid HP or Signal fails the run. Check the extraction markers when moving functions in script.js.
- Each win rate counts wins divided by all appearances, including draws. Compare the player and enemy columns before interpreting the combined figure. Faster species may differ in other stats. First-mover wins describe an association, not the effect of changing speed. Results apply to this policy and these settings only.

## Reading matchup files

Each CSV row groups one ordered matchup at one level. Numeric counters are totals across trials. Divide by trials for averages. PlayerFirst counts opening initiative, firstWins counts victories by the opening side, and turnOneKOs counts first-turn knockouts. Damage is total HP lost including residual and self damage, calculated from the other side's HP change plus actual healing. Conditions counts successful status applications on both sides. Abilities counts enemy role actions and surge counts player Signature Surges. Optional JSONL records also include each trial's seed, passive IDs, winner, opening side and turn count.

Use the exported engine to replay an individual JSONL row with zero-based trial and roster indices.

```js
const e = require("./balance/engine.cjs")();
const row = JSON.parse(require("node:fs").readFileSync("/tmp/scanborn-trial/level-50.jsonl","utf8").split("\n")[0]);
const build = name => e.build(e.roster.findIndex(m => m.name === name),row.level,row.trial);
console.log(e.fight(build(row.player),build(row.enemy),row.initial));
```

## Phase 9C

[Level 50 findings, matchup matrix and ability breakdown](diagnostics/README.md)

Run `node balance/analyse.cjs` to generate diagnostics-output, then `diff -ru balance/diagnostics diagnostics-output` to check reproducibility. Seven workers each run all 2,652 ordered pairs with 100 trials and seed 9001. The reference run must reproduce all 2,652 saved level 50 rows before any reports are written. Future rule changes need a separately reviewed new reference.

### Reading the experiments

Each comparison changes one rule from the reference. The starting random streams match. Decisions and later rolls can diverge as the battle changes. The reports describe the Phase 9B solo policy at level 50. They cannot predict squad or ranked outcomes. Changes in percentage points should be read separately, since effects can overlap.

- **Neutral** sets elemental damage multipliers to one for both sides, including secondary elements. Conditions and other move properties stay intact.
- **Equal stats** assigns each combatant the same six rounded level 50 roster-average base values, weighting every species equally. Roles still modify HP and damage. This tests the collective influence of stat differences. It cannot identify the best individual stat edit.
- **Charged** opens with 35 Signal for both sides. It tests immediate access to energy attacks, including any resulting changes to AI decisions.
- **Speed** raises player effective speed by 20% after modifiers, rounded to the nearest integer. Initiative gain counts the change in first actions and speed gain counts the change in player wins.
- **Passives** disables only the player's rolled passive. Passive gain compares player wins with the passive enabled against the same builds without it. Each passive's sample depends on its eligible species and roll frequency. Knockout bonuses cannot help after the only opponent falls. Full-HP survival effects have little opportunity under the enemy damage cap.
- **Surges** disables the player's Signature Surge and lets the normal core move policy continue. Surge gain measures the effect across all player appearances, including battles that end before charge fills. Surge use is the percentage of those appearances with an activation.

Species CSV stat columns are the game's level 50 base values before scaling. The family and level still select the stat row. Primary-type matchup totals count appearances on both sides, including two appearances per same-type fight. Same-type rows therefore do not supply independent evidence of balance.

### Priorities for the next experiment

1. Test individual stat redistributions for Light, Undead and Wind while holding each species' total constant. Compare Earth, Aqua and Pyro under the same policy. Removing affinity made Light and Undead weaker, so start with stats.
2. Test a strategy that saves Signal for energy moves against the current scripted player. Extra opening Signal alone left Light and Undead below 30%.
3. Check Nebuloom's Dream Current in longer battles and squad formats before adjusting it. Its observed benefit includes both move strength and how often the player reaches full charge.
