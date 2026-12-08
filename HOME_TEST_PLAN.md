# Monster Hunter — When you're home: iPhone test checklist

**Important:** The current public GitHub Pages site still uses the original `main` branch. The new search, battles, abilities and animations are in **development branches**, not live yet. Do not expect to see those features on the public site until we have a safe HTTPS preview or an owner-approved release.

## Part A — Baseline checks on your existing live iPhone game

1. [ ] **Back up your collection first.** Open the game on your iPhone in Safari, choose COLLECTION → BACKUP COLLECTION → Save to Files. Check that a `.json` file appears in Files. **Do not clear Safari website data.**
2. [ ] Write down your monster count and the level/XP of one monster. Refresh Safari and confirm that those values stay the same.
3. [ ] Open SCANNER and scan a real product EAN-13 barcode. Confirm a monster appears or an already-collected monster gets +10 XP.
4. [ ] Scan a second, different barcode. Confirm the scanner can be restarted after the first scan.
5. [ ] Open COLLECTION, tap VIEW DETAILS, then CLOSE DETAILS. Tell me if either button is broken.
6. [ ] Train a monster (+20 XP), refresh Safari and check XP was saved.
7. [ ] Battle with a collected monster. Try both ATTACK and DEFEND, then win if possible and check +50 XP.

If an item fails, write down **what you tapped, what you expected, and what appeared instead**. A screenshot can help.

## Part B — New development features (test only once we have a separate HTTPS preview)

**We have not published these changes to your live website.** Follow [PREVIEW.md](PREVIEW.md) to publish a test-only ZIP from the green GitHub Actions run to a separate Netlify Drop HTTPS link. Use a test collection and a fresh backup; do not clear browser data.

8. [ ] COLLECTION: search by monster name and element. Filter by rarity and sort by level. Monster counts and XP must not change.
9. [ ] SCANNER: stop/restart the camera and switch tabs while scanning. The camera should shut down.
10. [ ] COLLECTION: export, restore and then RECOVER PREVIOUS COLLECTION; check original levels and XP are back.
11. [ ] BATTLE: follow [BATTLE_SYSTEM.md](BATTLE_SYSTEM.md) to check Quick Strike, Signal Charge, elemental attacks, Rift Breaker, Guard, opponent decisions, victory/defeat screens and CHOOSE ANOTHER MONSTER.
12. [ ] SPECIAL: monsters below level 50 must not have a Special button; level 50+ monsters should be able to use an elemental special **once per battle**.
13. [ ] ARTWORK: check the full Fire, Water, Electric, Nature, Shadow and Ice evolution families. All 18 forms have their own illustration, including Infernodrake, Nightreaper and Frosttitan. Test the level 10 and level 25 artwork changes.
14. [ ] ANIMATION: battle monsters should gently move; with **Reduce Motion** enabled on iPhone, the motion should stop.
15. [ ] LEVEL-UP FEEDBACK: train a monster that is close to evolving and check the collection notice. Win a battle that causes an evolution and check the victory message.
16. [ ] RELOAD: refresh the preview, check navigation, monster totals, levels and XP remain accurate.

## Before any live release

- [ ] Confirm the automated GitHub Actions smoke tests are green.
- [ ] Finish testing with a safe HTTPS preview, or explicitly approve a staged release with a rollback plan.
- [ ] Keep a downloaded JSON collection backup in Files or on your laptop.
- [ ] Never treat a source-code ZIP as a collection save.
- [ ] Only merge the consolidated PR to `main` after you are satisfied.

## Quick bug report template

**Device/browser:** iPhone / Safari  
**Screen:** Scanner / Collection / Battle  
**Steps:** What you tapped  
**Expected:** What should happen  
**Actual:** What happened  
**Screenshot:** If available

The detailed release checklist is in `TESTING.md`.
