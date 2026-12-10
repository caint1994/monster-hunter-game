# Living creature animation

`animation-preview.html` is an account-free preview of all 60 current monster
forms. Serve the repository with a static HTTP server, open the preview, choose a
form, and try its movements. The preview uses the same profiles and runtime as
the game. It does not load account, inventory, reward, or cloud code.

## Artwork and movement

`creature-motion-profiles.js` maps each existing name to its actual image-sheet
crop and visible facial anatomy. Coordinates are measured against the original
1448 × 1086 PNGs. Eyes and a visible mouth are mapped individually; a hidden or
absent mouth remains absent. Ground, floating, and winged creatures have different
idle rhythms. No monster identities, evolution thresholds, or source PNGs change.

`creature-motion.js` draws the original artwork into a Canvas. A small strip mesh
expands the chest while the feet stay anchored. Local eye patches close for a
blink; supported jaw patches open during attacks. Combat adds anticipation,
lunging, recoil, guarding, healing, celebration, and a held defeat pose.

This is procedural animation of the existing paintings, not newly illustrated
frame sequences or a full articulated skeleton. Limbs do not gain new unseen
poses. Some mythical source sheets have labels painted over the creature; those
12 forms retain a framed portrait and its illustrated nameplate. Elderbloom also
uses an upper-body portrait because the next row of its source sheet overlaps
its legs. The visible face and body animate while a painted nameplate stays fixed. This avoids cutting holes
in covered body parts or inventing missing artwork. Separate, clean artwork
would be required for complete silhouettes and independent limb animation.

## Integration and isolation

The `createArtwork` wrapper mounts motion wherever the game renders a monster.
The original DOM artwork remains the layout and accessible fallback. It is
hidden only after the replacement is ready. Missing profiles, failed images, or
unsupported Canvas preserve the original view and the legacy battle effects.

Battle effects call `exchange(attacker, target, options)` with the actual
participating artwork elements. A visual queue preserves an attack and its
immediate counterattack even when game logic resolves both synchronously.
Victory and defeat finish that visual sequence. Captured elements prevent an
old hit from transferring to a new squad member after a switch.

Animation does not delay damage, turns, saving, rewards, or controls. The motion
runtime does not access player storage, account services, Supabase, or gameplay
randomness. Its local name hash gives each form a stable independent rhythm.

## Performance and accessibility

All visible creatures share one animation scheduler. Drawing is capped at 24
frames per second, or 20 when more than 12 creatures are visible. Source images
and cutouts are reused, texture sizes are capped, and Canvas pixel density is
bounded. Off-screen and hidden-page animations pause; detached artwork releases
its controller. A settled defeated creature stops redrawing.

The system respects `prefers-reduced-motion`, including a change while the game
is open. Original image descriptions remain available to assistive technology;
the animated Canvas is decorative and does not announce individual frames.

## Verification

```sh
node --test tests/creature-motion.test.mjs
npm ci --ignore-scripts --prefix tests/gifting
node --test tests/creature-motion-browser.mjs
node --test tests/current-rules.test.cjs tests/battle-smoke.test.cjs
node --test tests/account-session.test.mjs tests/account-session-browser.mjs
```

The browser suite uses an isolated localhost server and pinned Chromium. It
blocks external requests. It checks all 60 rendered forms, source bounds,
same-turn exchanges, terminal states, lifecycle cleanup, reduced motion,
fallbacks, game integration, and the absence of runtime save/RNG access.
The existing battle and account suites guard game rules and save behavior.

The dedicated `creature-motion.yml` workflow repeats motion and battle checks
for pushes and pull requests. Final device review should include an iPhone with
several collection cards visible and a full attack/counterattack turn.
