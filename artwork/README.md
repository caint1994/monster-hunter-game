# Monster Hunter — all 18 original monster illustrations

All **18 monster forms now have their own original artwork** on the `development/monster-artwork` branch. The art uses backgrounds related to each element and more distinctive silhouettes across the Shadow and Ice families.

## Files

- `emberfang.png`: original Fire baby artwork
- `Blazetail.png.png`: original Fire teen artwork (existing filename and uppercase B retained)
- `artwork/monster-sprite.avif`: ten Fire, Water, Electric and Nature artworks (5 columns × 2 rows)
- `artwork/shadow-ice-sprite.avif`: all six Shadow and Ice artworks (3 columns × 2 rows)

Both optimized sheets are tracked in GitHub and packaged with the downloadable development preview.

## First sheet — monster-sprite.avif

| Grid cell | Monster |
|---|---|
| Row 1, column 1 | Infernodrake |
| Row 1, column 2 | Tideclaw |
| Row 1, column 3 | Riptalon |
| Row 1, column 4 | Abyssalord |
| Row 1, column 5 | Voltbit |
| Row 2, column 1 | Sparkstrike |
| Row 2, column 2 | Thundermaw |
| Row 2, column 3 | Mossback |
| Row 2, column 4 | Thornhorn |
| Row 2, column 5 | Elderbloom |

## Second sheet — shadow-ice-sprite.avif

| Grid cell | Monster | Creature concept |
|---|---|---|
| Row 1, column 1 | Shadowmote | Cute floating shadow spirit |
| Row 1, column 2 | Duskstalker | Agile shadow feline |
| Row 1, column 3 | Nightreaper | Hooded spectral reaper |
| Row 2, column 1 | Frosthorn | Small horned snow creature |
| Row 2, column 2 | Glacierfang | Crystal-fanged ice wolf |
| Row 2, column 3 | Frosttitan | Enormous upright ice guardian |

## Testing and release

Run GitHub Actions and follow [PREVIEW.md](../PREVIEW.md) to test the game at a separate HTTPS address before merging. Verify each monster's art at levels 1, 10 and 25 in Collection and Battle, on a narrow mobile screen.

The original higher-resolution artwork is retained in the ChatGPT artwork archives for future animation and detailed views. The game currently uses lightweight AVIF sheets for faster loading.

**Do not merge this draft artwork work into the live `main` branch without the owner's iPhone testing and approval.**
