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

## Artwork already in the repository

- `emberfang.png` — Emberfang illustration.
- `Blazetail.png.png` — Blazetail illustration (the double extension and uppercase **B** are the actual uploaded filename).
- Infernodrake temporarily reuses Blazetail's image until its own art is created.
- Other forms currently use emoji placeholders. Missing image files automatically fall back to the monster's emoji.

## Adding a monster image

1. Make an original illustration with a full-body creature that fits the established fire-line style or the visual identity of its own element.
2. Export as PNG with a simple, consistent framing. Use the same aspect ratio for all forms and keep the creature fully visible.
3. Upload the image to the repository root.
4. Add the exact filename to the `artworkFiles` object inside `script.js`. Example:

```js
const artworkFiles = {
  Emberfang: "emberfang.png",
  Blazetail: "Blazetail.png.png",
  Infernodrake: "infernodrake.png",
  Tideclaw: "tideclaw.png"
};
```

5. Update the `script.js?v=...` cache version in `index.html`, commit to a development branch and test on a phone before releasing.

The artwork renderer is shared by discovery, collection, monster details, battle selection and battle results. Do not name new characters after existing copyrighted franchises.

## Motion and eventual animation

The current prototype has lightweight CSS-only idle movement for creatures in battle and a short victory entrance animation. They work with existing PNG artwork and emoji placeholders and respect the device's reduced-motion setting.

These are **not** frame-by-frame creature animations. For future walking, attacking and evolving sequences, keep each creature's proportions consistent across poses and preserve clean layers or sprite frames while creating new original art.
