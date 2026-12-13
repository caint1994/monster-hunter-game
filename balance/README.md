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
