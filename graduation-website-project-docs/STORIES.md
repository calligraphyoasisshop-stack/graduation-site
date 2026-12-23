# User stories

## MVP-001 — Repository assessment and project foundation

**Priority:** Must

As a developer, I want the existing repository and Cloudflare configuration assessed before changes so that the implementation preserves working setup.

Acceptance criteria:
- Existing framework, package manager, scripts, and Cloudflare build configuration are documented.
- Existing working configuration is preserved.
- If the repo is empty, a minimal static site foundation is created.
- Local development and production build commands work.
- No unnecessary backend or database is introduced.

## MVP-002 — Shared visual system and site shell

**Priority:** Must

As a visitor, I want a consistent, attractive graduation-themed website so that the business feels credible and products are easy to explore.

Acceptance criteria:
- Consistent typography, colors, spacing, buttons, cards, and responsive breakpoints.
- Header navigation and footer are shared across pages.
- Navigation is usable by keyboard and on mobile.
- Focus states and adequate contrast are present.
- Business identity is configurable.

## MVP-003 — Homepage

**Priority:** Must

As a visitor, I want to understand the graduation product offering immediately so that I can find the products I need.

Acceptance criteria:
- Graduation-focused hero with headline, supporting text, and clear CTA.
- Links to Stoles, Caps, and Robes.
- Featured products are driven by product data.
- WhatsApp contact CTA is present.
- No invented claims, testimonials, or ratings.
- Layout is polished at mobile, tablet, and desktop widths.

## MVP-004 — Centralized product and color catalogue

**Priority:** Must

As a site maintainer, I want products and colors defined in structured data so that I can update the catalogue without changing UI components.

Acceptance criteria:
- Product and color types are defined.
- Product data is separate from presentation components.
- Each product has a stable unique slug.
- Categories are limited to Stoles, Caps, and Robes for MVP.
- Products reference only valid color IDs.
- Optional fields such as price and gallery are supported.
- Demonstration data is clearly marked as sample content.

## MVP-005 — Category catalogue pages

**Priority:** Must

As a visitor, I want to browse stoles, caps, and robes separately so that I can focus on a product category.

Acceptance criteria:
- Each category is accessible from navigation/homepage.
- Products render from centralized data.
- Cards show product image, name, type, description, and available color preview.
- Product cards link to the relevant detail view.
- Empty categories have a helpful state.
- Grid adapts to screen width.

## MVP-006 — Product detail and color selection

**Priority:** Must

As a visitor, I want to inspect a product and its available colors so that I can decide what to enquire about.

Acceptance criteria:
- Detail view shows name, category/type, description, and main image.
- Optional gallery images are supported.
- Available colors are shown as labeled swatches.
- Selecting a color visibly updates selected state.
- Swatches are keyboard accessible and expose accessible names.
- Color is not communicated by appearance alone.
- Optional price is displayed only when supplied.
- Missing product routes show a not-found page.

## MVP-007 — WhatsApp enquiry links

**Priority:** Must

As a visitor, I want to enquire about a specific product through WhatsApp so that I can contact the business easily.

Acceptance criteria:
- General WhatsApp contact CTA is available.
- Each product has an Order Now CTA.
- Prefilled message includes product name.
- Selected color is included when selected.
- Message is URL-encoded correctly.
- Phone number comes from central configuration.
- No fake phone number is shipped as a real contact.
- Link opens WhatsApp/web handoff in a new tab safely where appropriate.
- No order is claimed to have been placed.

## MVP-008 — Social links and contact information

**Priority:** Must

As a visitor, I want to find the business on social media and access its contact details.

Acceptance criteria:
- Instagram and Facebook links are configurable.
- WhatsApp is configurable.
- Optional email/location fields are supported.
- Unconfigured links are hidden or clearly marked in development; no dead `#` links.
- External links use safe link attributes where needed.

## MVP-009 — SEO, accessibility, and performance

**Priority:** Must

As a visitor arriving from search or social media, I want pages that load quickly and communicate their content clearly.

Acceptance criteria:
- Unique page title and description where appropriate.
- Open Graph defaults.
- Semantic landmarks and heading order.
- Images have meaningful alt text.
- Images are appropriately sized and non-critical images lazy-load.
- Keyboard focus is visible.
- No unnecessary client-side JavaScript.
- Sitemap and robots support are included if compatible with the chosen stack.

## MVP-010 — Test, build, and Cloudflare deployment verification

**Priority:** Must

As the site owner, I want a verified production build so that the website can be deployed reliably.

Acceptance criteria:
- Product data validation tests pass.
- WhatsApp utility tests pass.
- Existing tests remain intact and pass.
- Type checking/linting pass where configured.
- Production build succeeds.
- Cloudflare Pages build command and output directory match actual project configuration.
- No broken internal links or missing local images are found in available checks.
- README documents local development and deployment.
