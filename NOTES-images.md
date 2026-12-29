# Stole product photos — RESOLVED (2026-12-26)

## What was done
The parked "regenerate standardized photos" effort is **no longer needed**.
Instead of regenerating, we:

1. **Pointed `src/data/products.ts` back at the original photos** in
   `public/images/products/` (velvet-black/burgandy/darkblue, satin-blue/
   green/pink/white, crepe-black/darkblue/pink/sage/dusty-pink). These are
   better compositions than the "standardized" versions (stole centered on
   the mat, tassels at the bottom).
2. **Switched the card + detail frames to portrait + `object-fit: contain`**
   for stoles (the cap/landscape products keep the 4:3 `cover` frame):
   - `src/components/ProductCard.astro` — default `mediaFit` is now `contain`
     (3:4 portrait frame); pass `mediaFit="cover"` only where cropping is safe.
   - `src/components/ProductPage.astro` — `isStoleProduct` gets the portrait
     `contain` main image + portrait gallery thumbnails.
   - `src/components/ShopPage.astro` — stoles use the `contain` default; caps
     pass `cover`.
3. **Deleted the dead image folders** (7.3 MB) — nothing referenced them:
   - `public/images/products/standardized/`
   - `public/images/products/standardized-backup/`

## Why this works
Stole photos are portrait (≈3:4). A portrait 3:4 frame + `object-fit: contain`
keeps the whole stole (including tassels) visible with no cropping, on the
white card background. The "standardized" 1600×1200 landscape versions cropped
the stole and left empty mat padding, so they are gone.

## Verified
- `npm run build` — 36 pages, no `standardized/` assets in output.
- `npm test` — 164/164 pass.
- Dev server (`:4321`) serves the new originals (200) and the old
  `standardized/*` now 404 (intentionally removed).

## If you ever regenerate stole photos again
- Keep them portrait (≈3:4) so the `contain` frame stays letterbox-free.
- Overwrite the same 13 filenames in `public/images/products/` (the names
  `products.ts` maps by), or update the `image` / `gallery` paths.
- No test pins these exact image paths (only the `stole-velvet-black` slug), so
  swapping files under the same names is safe.
