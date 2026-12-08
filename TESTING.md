# Monster Hunter — Release testing checklist

For the simplest steps on your iPhone, start with [HOME_TEST_PLAN.md](HOME_TEST_PLAN.md). The separate HTTPS preview setup is explained in [PREVIEW.md](PREVIEW.md).

This repository's `main` branch powers the public game. **Do not merge a development pull request until its smoke checks and iPhone testing pass.**

## Before testing

1. In the live game, choose **COLLECTION → BACKUP COLLECTION** and save the JSON file to Files or your computer.
2. Keep that JSON backup safe. A code ZIP **does not** include browser `localStorage` monsters.
3. Never clear Safari website data while trying to solve a game issue.

## Browser and iPhone checks

- [ ] Open the game in Safari on iPhone. Check navigation between Scanner, Collection and Battle.
- [ ] Start the scanner; scan an EAN-13 barcode. Verify discovery or duplicate XP exactly once.
- [ ] Start the camera again and switch to Collection. Verify camera stops and can be restarted later.
- [ ] Change apps or hide Safari while scanning. Verify camera stops.
- [ ] On Collection, open **VIEW DETAILS**, then **CLOSE DETAILS**. The profile should appear and close correctly.
- [ ] Train a collected monster. Record XP, reload, and confirm it was saved.
- [ ] Back up collection to Files on iPhone and download it on desktop.
- [ ] Restore the backup; accept the replacement prompt and confirm levels/rarities/XP.
- [ ] Choose **RECOVER PREVIOUS COLLECTION** and verify that the collection from before restoration returns.
- [ ] Level 49: confirm the Special button is hidden. Level 50+: confirm the elemental special is available only once per battle.
- [ ] Try all six special moves: Fire, Water, Electric, Nature, Shadow and Ice. Confirm their effects, ability lockout and reset in a fresh battle.
- [ ] Cancel a restore and verify no monsters changed.
- [ ] Try a clearly invalid .json file. It must be rejected without changing the saved monsters.
- [ ] Start a battle and verify Attack, Defend, health bars, win and loss.
- [ ] Win one battle; confirm **+50 XP only once**, even if Attack is tapped again.
- [ ] Verify all 18 monster illustrations: baby at level 1, teen at level 10, adult at level 25. Check Emberfang/Blazetail, both AVIF sheets, and that Shadow and Ice forms have distinct non-dragon silhouettes.

## Automated checks

`node --check script.js`

`node --test tests/smoke.test.cjs`

These are dependency-free checks. GitHub Actions also runs them on development branch pushes and pull requests.

## Limits

- The automated scanner uses a camera mock, not a real camera. iPhone checks are still mandatory.
- Saving is local to each device/browser unless a player explicitly uses the backup/restore feature.
- The development branch doesn't change the GitHub Pages site until it is merged into `main`.
