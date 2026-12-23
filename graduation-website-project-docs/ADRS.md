# Architecture Decision Records

## ADR-001 — Static catalogue instead of e-commerce

**Status:** Accepted

**Context:** The website only needs to showcase graduation stoles, caps, and robes and direct visitors to WhatsApp. There is no requirement for online order processing.

**Decision:** Build a static product catalogue with WhatsApp enquiry links. Do not add cart, checkout, payment, accounts, order storage, or a backend.

**Consequences:**
- Low operational complexity and hosting cost.
- No database or server maintenance.
- Product updates are made in source-controlled data.
- Orders and follow-up happen outside the website in WhatsApp.

## ADR-002 — Astro/static site generation as preferred implementation

**Status:** Accepted, subject to repository inspection

**Context:** The website is content-led, mostly static, and needs only small interactive elements such as color selection.

**Decision:** Prefer Astro with TypeScript and static generation if the existing repository does not already use an appropriate framework. Preserve a working existing stack rather than migrating without reason.

**Consequences:**
- Fast page loads and low client-side JavaScript.
- Static output suits Cloudflare Pages.
- Small interactive behavior can use native HTML/JavaScript or Astro islands only when needed.

## ADR-003 — Centralized product and color data

**Status:** Accepted

**Context:** Each product has a category/type and its own set of available colors. Catalogue content will change over time.

**Decision:** Store products and shared color definitions in typed data modules separate from UI components. Products reference color IDs.

**Consequences:**
- Adding products does not require editing components.
- Color names and hex values remain consistent.
- Data validation can catch missing references and duplicate slugs.
- A future CMS migration remains possible without redesigning the UI.

## ADR-004 — Centralized site configuration

**Status:** Accepted

**Context:** Business name, WhatsApp number, and social links must be easy to replace.

**Decision:** Keep all site-wide business/contact/social settings in one configuration module.

**Consequences:**
- No scattered contact details.
- Placeholders are easy to find and replace.
- No secrets or private credentials are required for this static site.

## ADR-005 — WhatsApp as the enquiry handoff

**Status:** Accepted

**Context:** Visitors need to ask about products; the website does not process orders.

**Decision:** Use WhatsApp `wa.me` links with URL-encoded prefilled messages. Include product name and selected color when applicable.

**Consequences:**
- No backend integration is needed.
- Business phone number must be supplied before launch.
- Website must describe this as an enquiry/contact action, not a completed order.

## ADR-006 — Local product images and replaceable placeholders

**Status:** Accepted

**Context:** The initial site needs demonstration visuals, but actual product photography may be added later.

**Decision:** Keep core product imagery local and referenced from product data. Use clearly identified placeholders until authentic images are provided.

**Consequences:**
- Deployment does not depend on third-party image URLs.
- Replacing product photos is a data/path change.
- Placeholder images must not misrepresent actual stock or finished work.
