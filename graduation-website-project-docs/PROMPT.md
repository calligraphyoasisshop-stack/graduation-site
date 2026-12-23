# OpenCode implementation prompt

Read `AGENTS.md`, `EPICS.md`, `STORIES.md`, `ADRS.md`, `TEST_STRATEGY.md`, and `ACCEPTANCE_CRITERIA.md` before implementation.

## Objective

Implement the MVP graduation products showcase website in this repository. It showcases graduation stoles, caps, and robes. Visitors browse products, see product types and available colors, and contact the business through WhatsApp. It is not an e-commerce application.

## First: inspect, do not assume

1. Inspect the current repository, package manager, framework, scripts, dependencies, and Cloudflare Pages configuration.
2. Identify what already works and preserve it.
3. If the repo is empty, initialize a minimal Astro + TypeScript static site.
4. Do not blindly overwrite configuration or change the framework if a suitable setup already exists.
5. Before coding, provide a concise plan and identify any decisions that cannot be safely inferred. Use clearly marked placeholders rather than blocking on missing business details.

## Design direction

Create a distinctive, polished graduation-themed visual identity:
- Elegant editorial layout, not a generic SaaS or marketplace template.
- Warm ivory/off-white backgrounds, deep navy/charcoal text, and restrained gold accents.
- Strong typography hierarchy and generous whitespace.
- High-quality product presentation and clear category navigation.
- Subtle transitions only; avoid excessive animation.
- Mobile-first, especially for visitors coming from social media.

Do not use invented testimonials, ratings, customer counts, awards, or business claims. Do not represent placeholder product images as actual products. Prefer local SVG/CSS placeholders or clearly marked local sample imagery. Do not rely on remote image URLs for core content.

## Required pages and functionality

### Homepage
- Header with configurable business name/logo placeholder and navigation.
- Hero section with graduation-centric headline, short supporting copy, and clear CTAs.
- Category links/cards for Stoles, Caps, and Robes.
- Featured products from data.
- Short value/intro section without unsupported claims.
- WhatsApp contact CTA.
- Footer with configurable social/contact links.

### Category catalogue
- A browsable catalogue for each of the three categories.
- Responsive product grid.
- Product cards with image, name, type, short description, color preview, and detail link.
- A simple category navigation. Do not build a complex filtering system.

### Product details
- Stable, shareable product URL/slug where practical.
- Product images and optional gallery.
- Product name, category/type, description, optional price.
- Available color swatches with names.
- Color selection visibly updates selected state.
- Order Now CTA opens WhatsApp with product name and selected color.
- If no color is selected, produce a sensible generic inquiry message.

### Contact and footer
- WhatsApp, Instagram, Facebook, and optional email/location.
- Hide or clearly mark unset optional links; do not leave dead `#` links.
- All values come from one site configuration file.

## Data model

Create typed, centralized product and color data. Suggested files:
- `src/data/products.ts`
- `src/data/colors.ts`
- `src/config/site.ts`
- `src/utils/whatsapp.ts`

Adjust naming to fit the existing project.

Use three categories: `stoles`, `caps`, `robes`.

Each product supports:
- slug, name, category, type
- short description and optional full description
- main image and optional gallery
- available color IDs
- optional price/currency
- optional featured flag
- optional availability label

Each color supports:
- stable ID
- display name
- hex value

Create a small set of clearly identified sample products and colors. Do not imply these are confirmed inventory. Keep sample content easy to replace.

## WhatsApp

- One reusable function creates a `wa.me` URL.
- Phone number is configured centrally, digits only, and must remain an obvious placeholder until supplied.
- Message is URL-encoded.
- Include product name and selected color when applicable.
- Do not implement order submission, persistence, checkout, or payment.

## Technical quality

- Preserve existing tooling and scripts where possible.
- Keep JavaScript minimal.
- Use semantic HTML, accessible labels, keyboard focus, and adequate contrast.
- Color swatches must have accessible names and must not communicate information by color alone.
- Add page metadata and Open Graph defaults.
- Add sitemap/robots support if appropriate for the current stack.
- Optimize local images and lazy-load non-critical images.
- Avoid unnecessary dependencies.

## Testing

Add tests for the data model/validation and WhatsApp URL generation. Test:
- valid category handling
- unique slugs
- valid color references
- selected color included in WhatsApp message
- URL encoding of spaces and punctuation
- missing/unconfigured phone number behavior

Run existing tests, new tests, type checks, lint (if configured), and production build. Do not weaken or delete existing tests.

If browser testing is available, verify:
- homepage and category navigation
- product details
- color selection
- WhatsApp links
- mobile and desktop layouts
- no broken assets or console errors

## Execution order

Implement in these stages, keeping each stage small and verifiable:

1. Repository assessment and project foundation.
2. Design tokens, shared layout, header, and footer.
3. Central site configuration and typed product/color data.
4. Homepage.
5. Category catalogue views.
6. Product detail view and accessible color selection.
7. WhatsApp utility and social/contact links.
8. SEO, accessibility, responsive polish, and deployment verification.
9. Documentation update.

Do not stop after a wireframe. Deliver a complete, usable MVP with demonstration content and replaceable placeholders.

## Final report

Provide:
- Summary of implementation
- Final project structure
- Tests/checks actually run and results
- Production build result
- Cloudflare Pages build/output settings verified
- Placeholder business values still requiring replacement
- Exact instructions for adding products, colors, and images
- Any known limitations
