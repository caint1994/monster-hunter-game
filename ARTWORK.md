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

The mobile version uses **two optimized AVIF artwork sheets**: a 5-by-2 sheet for ten Fire/Water/Electric/Nature forms, and a 3-by-2 sheet for the six Shadow/Ice forms. Emberfang and Blazetail retain their own files.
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

The Shadow and Ice families now also have their own artwork: Shadowmote, Duskstalker, Nightreaper, Frosthorn, Glacierfang and Frosttitan. The 3-by-2 optimized sheet is stored at `artwork/shadow-ice-sprite.avif`.

Higher-resolution original images are retained in the ChatGPT artwork packages for future animation production. The optimized AVIF sheets are intended for the current mobile layout.

## Adding future artwork

1. Create an original full-body illustration with a background matching the monster's element.
2. For the current renderer, add the filename to `artworkFiles` for a standalone file, or add its position to the appropriate sprite-position map (`artworkSpritePositions` or `shadowIceSpritePositions`) if using a sheet.
3. Upload the image to the development branch and update `script.js?v=...` in `index.html` to invalidate old iPhone browser caches.
4. Test all evolution stages, the scanner and battle cards before merging into `main`.

The same `createArtwork` renderer serves discovery, collection, details and battles. Missing images are designed to fall back to the corresponding emoji.

## Motion and eventual animation

The current prototype has lightweight CSS-only idle movement for creatures in battle and a short victory entrance animation. They work with existing PNG artwork and emoji placeholders and respect the device's reduced-motion setting.

These are **not** frame-by-frame creature animations. For future walking, attacking and evolving sequences, keep each creature's proportions consistent across poses and preserve clean layers or sprite frames while creating new original art.
