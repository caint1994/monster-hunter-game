# V129 — Stable gameplay baseline

Verified source: 0fe9f602f2ac28ce6eacf286c3ce2c68bab285aa
GitHub Actions: https://github.com/caint1994/monster-hunter-game/actions/runs/48372498034

171 tests passed, zero failures. 2,920 simulated battles across arena, controlled matchups, progression, prestige, AI and team composition; zero timeouts.

## Balance observations
- Level 10 vs 25, same-family Rare: 0/48 wins; reverse 48/48.
- Common vs Legendary, equal level: 0/48; reverse 48/48.
- Equal-level Rare: 20/48.
- Prestige baseline 26/80, trained 77/80, mastery 48/80, perfected 80/80.
- Standard AI player wins 37/120; advanced AI 26/120.
- Water specialist team 40/40 wins in the tested strategy.

## Guardrails
Preserve existing artwork, collection, training, progression and save compatibility. Trial balance changes in simulations before modifying production stats. Treat the above results as strategy-dependent, not proof of universal balance. Prioritize tactical diversity and content expansion. Live iPhone smoke testing remains outstanding.

This milestone changes documentation only, not runtime gameplay.
