# Test the Monster Hunter development version on iPhone — without changing the live game

This is a **separate HTTPS preview** for the unmerged development game. The live website on `caint1994.github.io` remains unchanged.

The preview uses a different website address, so it has **different browser storage**. Your original monsters **will not automatically appear**. We recommend using a fresh test collection instead of importing your real collection.

## On your laptop

1. Open **[GitHub Actions — Monster Hunter smoke checks](https://github.com/caint1994/monster-hunter-game/actions/workflows/smoke.yml)**.
2. Find a recent **successful (green)** run on the latest development branch. Open it.
3. Scroll to **Artifacts** and download **`monster-hunter-iphone-preview`**.
4. Unzip the downloaded file into a folder. Make sure that `index.html`, `script.js`, `style.css`, `emberfang.png`, and `Blazetail.png.png` are all **directly inside that folder**, with an `artwork` subfolder containing both `monster-sprite.avif` and `shadow-ice-sprite.avif`.
5. Open **[Netlify Drop](https://app.netlify.com/drop/)** on your laptop and drop **the extracted folder** on the upload area. Follow any on-screen prompts. Netlify provides a unique **`.netlify.app`** HTTPS address for the temporary test website. It currently offers a free option.
6. Open that preview link in Safari on your iPhone. You can send yourself the link via Messages, email, or AirDrop.

**Important safety details:** Netlify Drop preview links are **public by default**. Do not upload your collection backup JSON to the website or share private data in the preview URL. The site files themselves do not include your saved monsters. Do not clear Safari data or overwrite the original live site's collection.

## On your iPhone

Follow **[HOME_TEST_PLAN.md](HOME_TEST_PLAN.md)**, Part B. Start with scanning a harmless everyday product barcode. Then test the collection, battles and new abilities. If the camera asks for access, allow it for the preview site only while testing.

If the site looks blank or a button fails, note the exact step and share a screenshot. If Netlify Drop has changed its interface, the [official Netlify quickstart](https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/) explains the latest upload flow.

## Why not test on GitHub Pages immediately?

GitHub Pages currently serves our `main` branch, not the development branch. Publishing the unfinished game there could affect your live experience and saved collection. A **separate `.netlify.app` preview origin** lets us test the new game without using the live site's local storage.

## Preview limitations

- Netlify Drop creates a manually managed preview. This is not yet an automatic deployment.
- A new preview domain may start with an empty collection. Do not interpret that as lost live progress.
- The barcode scanner library still loads from the internet.
- Back up any test monsters that you want to keep in the preview; browser data is not automatically synced.
- This preview is for testing, not the commercial release of the game.
