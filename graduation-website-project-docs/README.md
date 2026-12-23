# Graduation Products Showcase Website

Project documentation pack for a lightweight graduation-focused product catalogue showcasing stoles, caps, and robes.

## Product goal

Build a polished, mobile-first catalogue website. Visitors browse products, see product types and available colors, and contact the business through WhatsApp. This is **not** an e-commerce application.

## MVP scope

- Homepage with graduation-focused hero, category entry points, featured products, and contact CTA.
- Product catalogue for stoles, caps, and robes.
- Product detail pages or equivalent detail views.
- Product-specific color swatches and optional additional photos.
- WhatsApp links with prefilled messages, including selected product and color.
- Configurable social/contact information.
- Responsive design, basic SEO, accessible navigation, and Cloudflare Pages deployment.
- Local product data; no database or backend.

## Suggested stack

- Astro + TypeScript
- Tailwind CSS, if already configured or if it can be added cleanly
- Static site generation
- Cloudflare Pages
- GitHub
- Vitest or the project's existing test framework for unit tests
- Playwright only if browser-level testing is practical within the repository

Do not replace an existing working stack without first assessing it. The repository and Cloudflare configuration already exist.

## Quick start

Open the repository in OpenCode and give it `PROMPT.md`. OpenCode must inspect the existing project before changing configuration.

Typical Astro commands (adjust to the repository's package manager and scripts):

```bash
npm install
npm run dev
npm run test
npm run build
```

## Content configuration

Keep business details in one central configuration module, e.g. `src/config/site.ts`:

- Business/display name
- Short description
- WhatsApp number in international digits-only format
- Instagram and Facebook URLs
- Email and location (optional)
- Logo path
- Default SEO title and description

Do not commit real credentials, API keys, or private customer data.

## Adding products

Product content should live outside UI components, e.g. `src/data/products.ts`.

Each product should have:
- Stable slug
- Name
- Category (`stoles`, `caps`, or `robes`)
- Product type
- Short and optional long description
- Main image and optional gallery
- Available color IDs
- Optional price and currency
- Featured flag
- Optional availability label

Colors should be defined centrally with a human-readable name and hex value. A product references only the colors actually available for that product.

## Replacing placeholder images

Store product images locally under a predictable folder such as `public/images/products/`. Use descriptive filenames and meaningful alt text. Replace placeholder paths in the product data; do not need to change UI components.

Use authentic product photography when available. Do not imply that placeholder imagery depicts actual inventory.

## WhatsApp behavior

The order CTA opens `https://wa.me/<international-number>?text=<url-encoded-message>`.

The phone number must be configurable and must not be invented. If the number is still a placeholder, make the CTA clearly configurable and avoid presenting it as a working real contact.

A product message should identify the product and, when selected, the chosen color. Do not claim that an order has been placed; WhatsApp is only a contact handoff.

## Deployment

Cloudflare Pages should build from the existing GitHub repository. Confirm the framework preset, build command, and output directory against the actual project. For a standard Astro static build, the usual output directory is `dist`, but verify the repository's adapter and configuration before changing Cloudflare settings.

## Definition of done

See `EPICS.md`, `STORIES.md`, `ACCEPTANCE_CRITERIA.md`, and `TEST_STRATEGY.md`.
