# Monster Hunter artwork — new creature backgrounds

This folder holds the optimized artwork sheet used by ten monster forms.

## One image upload is still needed

The game code has been connected to `artwork/monster-sprite.avif`, but **the image itself must still be uploaded here**. The GitHub connector in this chat can edit source code but cannot transmit binary image files.

Use the `monster-sprite.avif` file supplied in the chat with this change (not the ZIP). On GitHub:

1. Choose the `development/monster-artwork` branch.
2. Open this `artwork` folder.
3. Choose **Add file → Upload files**, select `monster-sprite.avif`.
4. Commit to the **development/monster-artwork** branch, not `main`.
5. Wait for GitHub Actions to report a green check before merging changes.

The game uses one square crop per character from a 5-by-2 sheet. That means all ten artworks load with a single small image request.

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
