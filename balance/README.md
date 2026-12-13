## Phase 9H

[All 52 solo results](phase9h/README.md) · [Squad screen](phase9h/teams.csv) · [Fresh opponents](phase9h/validation.csv) · [Campaign](phase9h/campaign.csv)

Offline basic and energy move adjustments for eight species taper to zero by level 10. Six species have a separate adjustment that ramps from zero at level 25 to full strength at 100. Gearmantis and Rivetick receive both. Base stats, type multipliers, online arena rules and rewards are unchanged.

Across six solo levels the number of species-level results within 45–55% rose from 285 to 300 of 312. At levels 50 and 75 all 52 qualified. Individual counters remain strong. Counting both directions together, 646 of 1,326 level 100 pairings still gave one species at least 90% wins, down from 650. These results use the same seeds and scripted decisions used for tuning. They cannot predict human win rates.

Three types or three roles give 5% HP each when earned alone. Earning both gives 7% total. Pebblit, Mossback and Lavathan won 730 of 1,000 validation fights, down from 763. The screen leader Voltbit, Blazetail and Reefrazor won 681 of 1,000 in validation. Reproduce with `node balance/squads.cjs` and compare the four output files to phase9h. In Standard, beginner squads won 96.15% and tactical squads 99.53% across 400 stages. A lone beginner won 27.46%.

[Phase 9F.1 campaign retest](phase9f1/README.md) · [Phase 9F campaign results](phase9f/README.md)

[Phase 9E squad simulation results](phase9e/README.md)

# Phase 9A and 9B • Solo battle simulator

[Read the baseline and download the six matchup tables](baseline/README.md)

This is a controlled comparison of 52 permanent species on the Phase 8 combat rules ([0e9850d](https://github.com/caint1994/monster-hunter-game/commit/0e9850d00044ec2986bb4f7cf4abb719d931d51e)). It runs on Node.js, outside the browser. No account, game save, reward, database or network access is needed.

## Phase 9D

[Phase 9D solo results](phase9d/README.md) · [Unlimited mixed](phase9d/unlimited.csv) · [Unlimited Quick Strike-heavy](phase9d/unlimited-quick.csv) · [Level and rarity](phase9d/progression.csv)

All 52 species have permanent six-stat profiles, move identities and move powers. The two old evolution thresholds no longer change them. Stats still scale with level. Early HP has a gradual adjustment through level 14. Rarity contributes 0.8% per tier before flooring. Existing prestige bonuses, training, gear, saves and rewards are preserved. Balanced Arena keeps its standardised rules.

The six-level solo analysis uses the same settings as Phase 9B. The 45–55% target applies to the overall rate across levels and sides. Individual matchups, levels and control sides vary. For example Oaklord went from 78.49% to 48.95%, and Prismwing went from 20.93% to 49.94%. First movers won 53.06%, within the initial 48–55% planning range.

Unlimited uses its own four affinity groups, priority rules and species power adjustments. One point of power changes the base damage multiplier by 1/300. The local benchmark reads actual PostgreSQL snapshots and damage values, then simulates turn order and the 12-turn limit. It uses level 50 Common scaling, no individual bonuses, 100 games per ordered pair and two random policies. Both sides use 40% Quick Strike, 20% Guard and 40% Elemental Strike in the mixed benchmark. The second uses 50%, 20% and 30%. Both policies informed tuning. These are controlled comparisons, not predictions of human play.

Run the following commands from the repository root to check the extra tables. The PostgreSQL test uses a disposable local database and requires the dependencies in tests/gifting.

```sh
node balance/progression.cjs > /tmp/progression.csv
UNLIMITED_CSV=/tmp/unlimited.csv node --test tests/arena-stats-parity.test.mjs
```

Progression rotates through every distinct opponent twice per side per scenario against a level 50 Common. It isolates level and rarity multipliers without adding prestige. An extra five levels won 71.42%, above the original 60% estimate. The equal-level rarity benchmark ranges from 49.98% for Common to 60.14% for Mythical. Different gear, builds or strategies can change those results.

The baseline and diagnostics folders retain the original Phase 9B and 9C reports. To reproduce those historical results use commit 1aef854. Current simulations use the updated game rules.

## Reproduce the run

From the repository root with Node.js 22 or newer, run the following commands. No npm packages are required.

```sh
node --test tests/simulation.test.cjs
node balance/run.cjs
for file in simulation-output/*; do cmp "$file" "balance/phase9h/$(basename "$file")" || exit 1; done
```

The default uses six workers, seed 9001 and 100 trials per direction. The report and CSV files go to simulation-output. A directory argument changes the destination. Use a fresh directory when changing settings. To record individual battle results too, use the following small example in a POSIX shell. A full raw run writes hundreds of MB.

```sh
TRIALS=2 SEED=9002 RAW=1 node balance/run.cjs /tmp/scanborn-trial
```

## What is being compared

- 52 × 51 ordered matchups × 100 trials × six levels. Both combatants are level 1, 10, 25, 50, 75 or 100. No mirror matches. Level 50 supplies the main 265,200-battle benchmark and the other five levels add 1,326,000 battles.
- Both sides start with full base HP and 20 Signal. All builds use Common scaling, even for normally Mythical species. No prestige, training, gear, enemy HP bonus or squad bonus. Synthetic opponent IDs remove personality, genetic traits and potential. The game rolls species passives for each trial. Builds and starting random seeds are paired across sides.
- The original Phase 9B game selected base stat rows and ordinary attack names by family and level stage. Species keep individual identities, secondary types, passive options and Signature Surges. Inspect the stage lookup before deciding whether a species needs a stat change.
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

Run `node balance/analyse.cjs` to generate diagnostics-output, then `diff -ru balance/diagnostics diagnostics-output` to check reproducibility. Seven workers each run all 2,652 ordered pairs with 100 trials and seed 9001. The reference run must reproduce all 2,652 current Phase 9H level 50 rows before any reports are written. Future rule changes need a separately reviewed new reference.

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

## Phase 9F

[Campaign results and stage tables](phase9f/README.md)

Run both commands from the repository root on Node 22 or newer. The first creates the main CSV. The second selects large changes, runs follow-up and recovery comparisons and writes the report. Both run offline. No game account or save is needed.

```sh
node balance/campaign.cjs
node balance/campaign-report.cjs
diff balance/phase9h/campaign.csv campaign-output/campaign.csv
```

### What was tested

The simulator loads the game's encounter generator, turn logic, replacements, field effects and boss mechanics from script.js. It stops before XP or rewards. It tests each stage independently with a fresh squad, bypassing unlock requirements. These are conditional win rates per attempt. They do not measure how long a player would take to progress.

Each of the 48 ordinary species leads twice per setting. Teammates are sampled without duplicates. All three policies see the same starting teams and random streams. Player builds use Common scaling and deterministic passives without prestige, personality, training, gear, items, custom moves or level 50 specials. Opponent levels, rarities, HP and team composition come from the encounter generator. The [Phase 9E policies](phase9e/README.md) represent random beginner choices, tactical switching and competitive play. Human players may choose counters, build stronger squads and use more actions than these policies.

- Tutorial uses one level 1 creature. Standard tests one and three. Both ladder tests match the enemy level, from 1 through 100 across 400 stages. Rival uses three players.
- Regional and Championship tests use three creatures at levels 10, 25, 50 and 100. The bosses have a level 25 minimum. The level 10 Championship test deliberately ignores normal medal prerequisites.
- Tower tests a level 50 squad on floors 1–100, covering all increases before scaling caps. Guardian floors occur every five floors. Control runs disable only the 10% Tower recovery on Guardian entry in the simulator.
- The screen selects up to three adjacent tactical declines of at least 10 wins in 96 per series. Each selected pair gets a fresh set of 480 trials per policy and stage. The same leads recur with new teammates, passive rolls and battle seeds. Small differences may reflect sampling. The controls compare matched attempts, including those that never reach a Guardian.

### Phase 9F.1 changes and remaining challenges

The [new results](phase9f1/README.md) use the original seeds, policies and stage sizes. The retest includes both the original and current large declines so earlier spikes can be compared on the same builds. Use commit 7312c89 for the original game rules and report generator.

1. **Standard Arena** remains an easy route to rewards. The ladder keeps one enemy and all existing reward formulas. Both ladders rotate through all 48 ordinary species. A solo starter faces 90% enemy base HP through battle 12, gradually returning to the usual 108% at battle 26. Larger squads keep the original multiplier. In battles 1–25 the tactical solo win rate rose from 48.1% to 60.0%. The beginner bot still struggled alone at 33.7%, but won 95.8% with three creatures.
2. **Rival Trainer** keeps the existing level and counter progression. Enemy HP starts at 74% of base, reaches 82% at trainer 25 and climbs to 112% at trainer 400. Tactical win rates now fall from 74.3% over the opening 25 to 55.9% in the last 100. Some individual transitions still vary, particularly trainers 22, 163 and 379.
3. **Regions** now calculate each regular opponent’s HP after assignment to its final species. The region cards recommend level 25 or higher. Regional and Championship recovery is unchanged.
4. **Tower** adds 0.6% per floor through floor 100. Guardians have 15% more HP than a regular opponent at that floor. Only surviving allies recover up to 10% of maximum HP before the Guardian. On the original floor 25–26 comparison the tactical win-rate drop fell from 45 to 9.6 percentage points.

## Phase 9G battle dashboard

Sign in with a verified developer account and open **Battle Balance** from the account area.
The dashboard checks developer access before fetching reports. The source CSV files are public static files. Keep private data out of them.

Monsters and Type matchups compare Phase 9H solo results with Phase 9D. Each fight contributes one observation per side, including two for a same-type matchup. Unlimited experiments use level 50. Squads shows Phase 9H experiments. Campaign compares Phase 9H against Phase 9F.1. These are saved simulations, independent of live player stats. Export respects the current filters.

Run `node --test tests/dashboard.test.mjs` from the repository root.

## Phase 9I automated balance checks

Run `node balance/check.mjs` from the repository root with Node 24. The command recreates 2,146,648 offline battles in a temporary directory, compares them with the fixed Phase 9H reports, prints a summary and exits nonzero for regressions or invalid results. No accounts, database, npm packages or game saves are needed. It never rewrites the reference files. Use `node --test tests/balance-check.test.mjs` for quick checks of the detector.

The Battle balance workflow runs on main pushes and pull requests affecting script.js, balance files, the detector tests or the workflow itself. It can also be started manually from Actions. Review the job summary for changes. A failed check does not automatically roll back a deployment.

- Solo checks use both positions. Every species must stay within 45–55% overall. A new level-specific breach or an existing outlier moving more than two percentage points further from 50% is flagged. A mean duration shift over one turn also fails.
- Squads flag a screen above 80%, a gain over ten points for the same lineup, or a validation or lead-order result above 75%. Strategy changes over five points also fail. The first ordering shares its 1,000 battles with validation.
- Campaign checks compare each strategy and squad size separately. Standard squad wins must stay at or above 95%. A drop over one point in Standard or three points in other modes fails. The checks also flag drops over five points in a 25-stage block or over 15 points at one encounter. Block 1 covers stages 1–25.
- These thresholds are review triggers for seeded offline simulations. Online arena modes and actual player win rates are outside their scope. Review intentional changes before adopting any new reference.
