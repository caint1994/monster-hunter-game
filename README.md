# Monster Hunter — Barcode Creature Game

A free, browser-based monster-collecting prototype. Scan an EAN-13 barcode using a phone camera to discover a creature, collect it, train it and battle with it.

**Live prototype:** https://caint1994.github.io/monster-hunter-game/

## How to play

1. Open the game in Safari on iPhone or a compatible desktop browser.
2. Choose **SCANNER → START SCANNER**, then scan an EAN-13 product barcode.
3. Collect newly discovered monsters or get +10 XP for duplicate scans.
4. In **COLLECTION**, search by monster name/element/barcode, filter by rarity, sort the collection, inspect monster details, train for +20 XP or download a backup. Training announces level-ups and evolutions.
5. In the development version, **BATTLE** uses the original **Signal Arena** system: choose Quick Strike or Guard to build energy, spend it on an elemental attack or Rift Breaker, or use a level-50 special move. Victories give +50 XP (unless already level 100).

Monster evolution happens at level 10 and again at level 25. At level 50, monsters unlock an elemental special move usable once per battle. The maximum level is 100.

## IMPORTANT: Saving your collection

Monster data is saved locally in each browser using the `monsterCollection` localStorage key.

- Use **BACKUP COLLECTION** to export a JSON file; on iPhone choose **Save to Files** from the share sheet.
- Use **RESTORE COLLECTION** to import a backup after checking the confirmation.
- If you restore the wrong file, use **RECOVER PREVIOUS COLLECTION** to recover the collection saved before your most recent restore. This becomes available only after a restore. Export a fresh backup first if you also want to keep the new collection.
- Your progress does **not** automatically sync between devices.
- Do **not** clear Safari website data without saving a collection backup first.
- A GitHub source-code ZIP does **not** contain your collection or XP.

## Files

- `index.html` — page markup and navigation
- `style.css` — responsive game styling
- `script.js` — scanning, collection, evolution and battle logic
- `emberfang.png` and `Blazetail.png.png` — original Fire artwork
- `artwork/monster-sprite.avif` and `artwork/shadow-ice-sprite.avif` — art for the other 16 forms
- `ARTWORK.md` — guidance for adding future artwork
- `BATTLE_SYSTEM.md` — Signal Arena rules, elemental matchups and iPhone battle testing
- `tests/smoke.test.cjs` — dependency-free Node.js regression tests
- `TESTING.md` — release checklist, including iPhone testing

## Development

The live GitHub Pages site uses the `main` branch. Features are developed in separate branches and reviewed as draft pull requests before merging.

Run tests with Node.js 22 or newer:

```sh
node --check script.js
node --test tests/smoke.test.cjs
```

GitHub Actions runs these checks automatically on development branch pushes and pull requests. Successful runs also provide a downloadable `monster-hunter-iphone-preview` website ZIP.

To test on iPhone **without modifying the live game**, follow [PREVIEW.md](PREVIEW.md) and use the checklist in [HOME_TEST_PLAN.md](HOME_TEST_PLAN.md).

This is a prototype, not yet a production-ready app. Real-device scanning, data recovery and gameplay balance should be checked before shipping.
