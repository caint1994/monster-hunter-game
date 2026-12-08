# Monster Hunter — Artwork guide

The game uses original, colourful creature illustrations, designed to be visually consistent across evolution stages.

## Evolution families

| Element | Baby (level 1–9) | Teen (level 10–24) | Adult (level 25+) |
|---|---|---|---|
| Fire | Emberfang | Blazetail | Infernodrake |
| Water | Tideclaw | Riptalon | Abyssalord |
| Electric | Voltbit | Sparkstrike | Thundermaw |
| Nature | Mossback | Thornhorn | Elderbloom |
| Shadow | Shadowmote | Duskstalker | Nightreaper |
| Ice | Frosthorn | Glacierfang | Frosttitan |

## New artwork package — December 2026

Ten new illustrations have been generated with type-matched backgrounds:
volcanoes for Infernodrake, reefs/waves for the Water family,
lightning storms for the Electric family and enchanted forests for the Nature family.

The mobile version uses **one small 5-by-2 AVIF artwork sheet** instead of ten separate downloads.
The binary sheet has now been uploaded to this development branch at `artwork/monster-sprite.avif` and is included in the downloadable iPhone preview bundle. See [artwork/README.md](artwork/README.md).

| Original artwork | File or sprite position |
|---|---|
| Emberfang | `emberfang.png` (existing) |
| Blazetail | `Blazetail.png.png` (existing, exact case) |
| Infernodrake | Sheet position 1 |
| Tideclaw | Sheet position 2 |
| Riptalon | Sheet position 3 |
| Abyssalord | Sheet position 4 |
| Voltbit | Sheet position 5 |
| Sparkstrike | Sheet position 6 |
| Thundermaw | Sheet position 7 |
| Mossback | Sheet position 8 |
| Thornhorn | Sheet position 9 |
| Elderbloom | Sheet position 10 |

Shadowmote, Duskstalker, Nightreaper, Frosthorn, Glacierfang and Frosttitan still use their emoji placeholders because their individual artwork has not yet been created.

The ten original 1254px PNG images and optimized individual WebP files are retained in the artwork package from ChatGPT. The 256px square cells in the optimized AVIF sheet are intended for the current mobile layout; use the higher-resolution source files for future animation production.

## Adding future artwork

1. Create an original full-body illustration with a background matching the monster's element.
2. For the current renderer, add the filename to `artworkFiles` for a standalone file, or extend `artworkSpritePositions` if adding it to a new sprite sheet.
3. Upload the image to the development branch and update `script.js?v=...` in `index.html` to invalidate old iPhone browser caches.
4. Test all evolution stages, the scanner and battle cards before merging into `main`.

The same `createArtwork` renderer serves discovery, collection, details and battles. Missing images are designed to fall back to the corresponding emoji.

## Motion and eventual animation

The current prototype has lightweight CSS-only idle movement for creatures in battle and a short victory entrance animation. They work with existing PNG artwork and emoji placeholders and respect the device's reduced-motion setting.

These are **not** frame-by-frame creature animations. For future walking, attacking and evolving sequences, keep each creature's proportions consistent across poses and preserve clean layers or sprite frames while creating new original art.
