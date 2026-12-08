# Monster Hunter — Release candidate (Phases 1–5)

**Status:** Development only. The current public GitHub Pages game remains on `main`. Do not merge until real-device testing is completed and the owner approves publication.

## Latest development improvements

- Search and sort the collected monsters by name, element, barcode, rarity and level without altering save data.
- Scanner start/stop button states, clear camera hints and EAN-13 checksum validation.
- Training now shows XP rewards, level-ups and evolution messages in the Collection tab. Battle victories announce evolutions.
- **47 dependency-free regression tests** have passed in GitHub Actions.
- A downloadable `monster-hunter-iphone-preview` artifact can be deployed to a separate free HTTPS test site using the instructions in [PREVIEW.md](PREVIEW.md).
- Your evening test checklist is in [HOME_TEST_PLAN.md](HOME_TEST_PLAN.md). Always back up your live collection first.

## Included work

- Phase 1: safer scanner start/stop, duplicate scan protection, backups, restore validation, saved-data warnings and navigation.
- Phase 2: battle victory/defeat, return to monster selection, readable turns and consistent XP display.
- Phase 3: rarity-balanced discoveries, attack/defence differences for **new** monsters, level-scaled HP, and improved opponent generation.
- Phase 4: centralized artwork paths, navigation highlighting, responsive styling and developer documentation.
- Phase 5: six original elemental abilities unlocked at level 50, CSS-only idle movement and victory entrance effects.
- Recovery improvement: recover the collection saved immediately before the most recent import, with confirmation and a separate safety snapshot.

## Compatibility commitments

- Existing `monsterCollection` localStorage data is preserved; previously collected monsters keep their levels, XP and attack/defence values.
- Backup files remain JSON arrays compatible with existing exports.
- Emberfang remains `emberfang.png` and Blazetail remains `Blazetail.png.png`. All remaining forms use optimized AVIF artwork sheets under `artwork/`; no legacy illustration is overwritten.
- No paid APIs, subscription services, databases or accounts are required.

## What still needs real-device verification

1. Export a fresh collection JSON backup on each device before changing anything.
2. Use a safe **HTTPS development preview** to test on iPhone before merging if one is available. GitHub Pages currently serves `main` only; viewing a GitHub source file is not a valid camera/scanner preview.
3. Check Safari scanning, barcode rewards, camera shutdown on navigation/visibility change, and retry after stopping.
4. Check all navigation, collection details, training, backups, restores and previous-collection recovery.
5. Check all six level-50 special moves and battle victory/defeat/replay on an iPhone.
6. Confirm monster artwork loads and the page layout does not overflow on a narrow phone screen.
7. With **Reduce Motion** enabled in iPhone accessibility settings, verify that idle/victory motion is suppressed.
8. Confirm progress persists across refresh and after leaving/reopening Safari.
9. Review GitHub Actions results and failures before approving the draft release pull request.

If no safe preview environment is available, arrange an owner-supervised release with a rollback plan rather than publishing changes unattended.

## Known limits

- Scanner and battle tests are simulated automated checks, **not** a real iPhone camera or full browser test.
- Collection saves are local browser storage, not cloud sync.
- All 18 current forms have their own artwork in the development version; real-device preview verification is still pending.
- Actual frame-by-frame creature animation is not yet implemented; motion is CSS-only.
- Game balance and special-ability strengths are preliminary and should be playtested.

## Automated checks

Run `node --check script.js` and `node --test tests/smoke.test.cjs`. GitHub Actions runs both on development branch changes.

Do not delete old backup JSON files or clear iPhone website data before the release is verified.
