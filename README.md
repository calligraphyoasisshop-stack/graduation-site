# Graduation Collection

A static showcase site for graduation products — **stoles, caps, and robes** — built with [Astro](https://astro.build), TypeScript, and plain CSS.

Browse products by category, view available colors, and reach out on **WhatsApp** to enquire. There is **no cart, no checkout, no payments, and no backend**. The site is fully static and works with JavaScript disabled (the WhatsApp CTA always has a server-rendered href).

> **Sample content.** All products, colors, images, and the phone number are **demonstration placeholders**. Replace them with the real catalogue before launch (see *Configuring the site* below).

---

## Features

- **Astro + TypeScript** — static generation, minimal JS shipped by default
- **Three product categories** — stoles, caps, robes
- **Color swatches** — each product shows its available colors as accessible radio buttons (name + swatch, keyboard-focusable)
- **WhatsApp enquiry CTA** — opens a prefilled `wa.me` message naming the product and (optionally) the selected color; falls back to a general message when no color is chosen; hides the button entirely when no valid number is configured
- **Mobile-first** — pure-CSS hamburger nav, no framework
- **SEO** — per-page title/description, Open Graph tags, sitemap, robots.txt, 404 page
- **Accessibility** — skip-link, semantic HTML, keyboard-navigable, color choices labelled by name (not color alone)
- **Type-safe data** — products validated at build time (unique slugs, valid categories, known color references, non-empty required fields, root-relative image paths)

---

## Tech stack

| Concern        | Choice                          |
| -------------- | ------------------------------- |
| Framework      | Astro 7 (static output)         |
| Language       | TypeScript (strictest config)   |
| Styling        | Plain CSS design tokens (no framework) |
| Tests          | Vitest                          |
| Type checking  | `@astrojs/check`                |

---

## Getting started

Requires **Node.js ≥ 20** (tested with Node 26).

```bash
npm install        # install dependencies
npm run dev        # start the dev server at http://localhost:4321
```

### Scripts

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Start the local dev server                    |
| `npm run build`     | Build a production static site into `dist/`   |
| `npm run preview`   | Preview the production build locally          |
| `npm run check`     | Run `astro check` (type + syntax diagnostics) |
| `npm test`          | Run all Vitest tests once                     |
| `npm run test:watch`| Run tests in watch mode                       |

---

## Project structure

```
├── astro.config.mjs          # Static build config (Cloudflare Pages)
├── tsconfig.json             # Extends astro/tsconfigs/strictest
├── vitest.config.ts          # Points Vitest at tests/
├── public/                   # Static assets copied verbatim to dist/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── images/products/placeholder.svg
├── src/
│   ├── index.ts              # Barrel re-export of the public API
│   ├── config/site.ts        # Central site config (name, WhatsApp, socials, SEO)
│   ├── data/
│   │   ├── types.ts          # Category, Color, Product types + CATEGORIES
│   │   ├── colors.ts         # Color catalogue + getColor / colorsForProduct
│   │   └── products.ts       # Sample products + validation + URL helpers
│   ├── utils/
│   │   ├── paths.ts          # assetPath(), normalizeOrigin()
│   │   ├── whatsapp.ts       # buildWhatsAppLink(), productMessage(), baseUrl()
│   │   ├── head.ts           # Central <head> renderer (SEO/OG)
│   │   ├── social.ts         # isConfiguredSocial(), socialName()
│   │   └── sitemap.ts        # buildSitemapXml(), buildRobotsTxt()
│   ├── components/
│   │   ├── Layout.astro      # Shared shell (skip-link + Header + main + Footer)
│   │   ├── Header.astro      # Sticky nav + WhatsApp CTA
│   │   ├── Footer.astro      # Contact, social links, sample note
│   │   ├── ProductCard.astro # Grid card (image, name, colors, CTA)
│   │   └── ColorSwatches.astro # Accessible radio-group color picker
│   └── pages/
│       ├── index.astro       # Home: hero, categories, featured products
│       ├── shop/[category].astro # Category listing (stoles, caps, robes)
│       ├── products/[slug].astro # Product detail + color picker + CTA
│       └── 404.astro         # 404 page
└── tests/
    ├── whatsapp.test.ts
    ├── data.test.ts
    ├── social.test.ts
    └── sitemap.test.ts
```

---

## Configuring the site

All business values live in **`src/config/site.ts`**. Update these before launch:

| Field             | Description                                              |
| ----------------- | -------------------------------------------------------- |
| `SITE_ORIGIN`     | Absolute origin (no trailing slash) used for SEO/OG/sitemap URLs |
| `site.name`       | Business name shown in the header and page titles        |
| `site.whatsapp`   | International phone number, **digits only** (e.g. `967733123456`). If unset or invalid, the WhatsApp CTA is hidden rather than pointing at a fake number |
| `site.instagram`  | Instagram profile URL (set to `undefined` to hide)       |
| `site.facebook`   | Facebook page URL (set to `undefined` to hide)           |
| `site.email`      | Email address (optional)                                 |
| `site.location`   | Free-text location (optional)                            |
| `site.sampleContentNote` | Disclaimer text shown where sample data is rendered |

### Replacing sample products

Edit `src/data/products.ts`. Each product must:
- have a unique `slug`
- belong to one of the three categories (`stoles`, `caps`, `robes`)
- reference only known color ids from `src/data/colors.ts`
- use a **root-relative** image path (e.g. `/images/products/my-product.svg`)

Run `npm run check` and `npm test` after editing — the validators will surface any invalid data.

### Regenerating `sitemap.xml` and `robots.txt`

These live in `public/` and are copied verbatim into `dist/`. If you change `SITE_ORIGIN` or add/remove products, regenerate them via the `buildSitemapXml` / `buildRobotsTxt` helpers in `src/utils/sitemap.ts`:

```ts
import { buildSitemapXml, buildRobotsTxt } from './src/utils/sitemap.js';
import { SITE_ORIGIN } from './src/config/site.js';

const entries = [
  { loc: '/', priority: '1.0' },
  { loc: '/shop/stoles', priority: '0.8' },
  // … add remaining categories and products
];

console.log(buildSitemapXml(SITE_ORIGIN, entries));
console.log(buildRobotsTxt(SITE_ORIGIN));
```

Write the output to `public/sitemap.xml` and `public/robots.txt`.

---

## Testing

The test suite covers the pure-logic utilities:

```bash
npm test          # 57 tests across 4 files
```

| File                    | Covers                                              |
| ----------------------- | --------------------------------------------------- |
| `tests/whatsapp.test.ts`| Link building, safe-fallback, phone validation, encoding |
| `tests/data.test.ts`    | Product validation, color resolution, head/SEO helpers |
| `tests/social.test.ts`  | Social-configuration checks                         |
| `tests/sitemap.test.ts` | Sitemap/robots string builders                      |

---

## Deployment — Cloudflare Workers

The site is fully static. It is built with the `@astrojs/cloudflare` adapter
(v15), which produces a **Cloudflare Build Output** (`.cloudflare/output/`)
that the `cf` CLI deploys directly to Cloudflare Workers.

> **Note:** `@astrojs/cloudflare` v15 dropped `wrangler` in favor of the new
> `cf` CLI, and removed Cloudflare Pages support. The deploy command is now
> `cf deploy` (not `wrangler deploy`). No `wrangler.jsonc` is required.

| Setting        | Value                 |
| -------------- | --------------------- |
| Build command  | `npm run build`       |
| Deploy command | `npm run deploy`      |
| Output         | `.cloudflare/output/` |

1. Push this repository to GitHub.
2. In the Cloudflare dashboard → **Workers & Pages** → **Create application** → **Workers**.
3. Connect the repository.
4. Set:
   - **Build command:** `npm run build`
   - **Deploy command:** `npm run deploy` (or `npx cf deploy`)
   - **Node version:** ≥ 20 (or the latest LTS)
5. Deploy.

Or deploy locally after a build:

```bash
npm run deploy        # = astro build && cf deploy
# or, if the build output already exists:
npx cf deploy
```

> **Sub-path deploys.** If you deploy under a sub-path (e.g. `https://example.com/graduation/`), internal links are currently root-relative (`/shop/stoles`, `/products/velvet-stole`). For a sub-path you would need to make those links path-aware. For a root-domain deploy (the typical case) the current setup works as-is.

---

## Design tokens

Colors are defined as CSS custom properties in `src/styles/global.css`. The palette is intentionally calm: ivory background, navy text, gold accents. Adjust the tokens at the top of that file to re-skin the site.

---

## License

© 2026 Graduation Collection. All rights reserved.
