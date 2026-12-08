# Monster Hunter artwork — new creature backgrounds

This folder holds the optimized artwork sheet used by ten monster forms.

## Upload complete — ready for iPhone testing

The artwork file `artwork/monster-sprite.avif` was uploaded to the **development/monster-artwork** branch on 8 December 2026, and GitHub confirmed that the image file is present.

The game now requests this single lightweight image for ten original monsters. Existing Emberfang and Blazetail PNGs remain unchanged. The automated preview bundle also includes the artwork folder.

**Do not merge this branch into the live website until we have tested the artwork on an iPhone.** Follow [PREVIEW.md](../PREVIEW.md) to create a separate HTTPS test website; this preserves the live game's local save.

## Artwork positions (left to right, then top to bottom)

| Position | Character | Element | Stage |
|---|---|---|---|
| Row 1, column 1 | Infernodrake | Fire | Adult |
| Row 1, column 2 | Tideclaw | Water | Baby |
| Row 1, column 3 | Riptalon | Water | Teen |
| Row 1, column 4 | Abyssalord | Water | Adult |
| Row 1, column 5 | Voltbit | Electric | Baby |
| Row 2, column 1 | Sparkstrike | Electric | Teen |
| Row 2, column 2 | Thundermaw | Electric | Adult |
| Row 2, column 3 | Mossback | Nature | Baby |
| Row 2, column 4 | Thornhorn | Nature | Teen |
| Row 2, column 5 | Elderbloom | Nature | Adult |

Emberfang and Blazetail retain their original artwork. The Shadow and Ice monsters still use emoji placeholders until their original illustrations are ready.

The individual high-resolution images are also preserved in the ChatGPT artwork ZIP, for future animation work and better-quality full-screen illustrations. The optimized AVIF sheet is designed specifically for the current mobile-friendly game UI.

This work is on a development branch. Do not publish it to the live game until the image is uploaded, the tests pass, and the iPhone preview is checked.
