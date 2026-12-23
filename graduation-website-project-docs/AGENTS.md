# AGENTS.md — Graduation Products Showcase

## Mission

Build and maintain a polished, responsive, graduation-focused product catalogue for stoles, caps, and robes. This is a showcase/lead-generation website, not an online store.

## Product principles

1. **Show products beautifully.** Visual quality and clear product presentation are the primary goals.
2. **Keep it simple.** No accounts, cart, checkout, payments, order database, admin CMS, or backend in the MVP.
3. **Make content easy to change.** Products, colors, business details, and social links must be data/configuration-driven, not scattered through components.
4. **Mobile first.** Many visitors will arrive from Instagram or WhatsApp on a phone.
5. **Be honest.** Placeholder images and sample products must not be presented as confirmed real inventory.
6. **Static by default.** Prefer static pages and minimal client-side JavaScript.

## Required workflow

For every story:

1. Read the relevant documentation and inspect the existing implementation.
2. Identify the smallest coherent change.
3. Write or update tests for testable behavior before implementation (RED).
4. Implement the minimum required behavior (GREEN).
5. Refactor without changing behavior.
6. Run relevant tests, type checks, lint, and production build where available.
7. Review the diff for scope creep, accessibility, responsiveness, and regressions.
8. Summarize changed files, checks run, results, and remaining issues.

Do not claim a test passed unless it was actually run.

## Agent responsibilities

### Architect / Planner

- Own requirements clarification, architecture, dependency decisions, and ADRs.
- Inspect the repository before proposing changes.
- Produce implementation plans and identify risks.
- Do not edit application source code or tests unless explicitly asked.
- Keep architecture proportional to this small static website.

### Implementer

- Implement only the approved story or stage.
- Follow RED → GREEN → REFACTOR for testable logic.
- Keep components focused and reusable where reuse is real.
- Do not introduce backend services or unnecessary dependencies.
- Do not hardcode product content in UI components.

### QA / Reviewer

- Review implementation against story acceptance criteria.
- Run tests and production build.
- Check links, responsive behavior, keyboard navigation, color contrast, image alt text, and browser console errors when browser tooling is available.
- Do not modify tests merely to make implementation pass.
- Report findings with severity and file references.

If OpenCode supports named agents, use these responsibilities. If not, follow them as explicit phases in the same agent.

## Architecture constraints

- Preserve the repository's existing framework and working Cloudflare setup unless there is a demonstrated reason to change them.
- Preferred target is Astro + TypeScript + static generation, but inspect first.
- Use Tailwind only if already present or if adding it is justified and straightforward.
- Keep product data in a central typed data module.
- Keep site-wide business/contact/social settings in one config module.
- Keep images in local public assets or an existing asset pipeline.
- Use stable slugs for product URLs.
- Use semantic HTML and accessible controls.
- Avoid unnecessary client-side state. A color selection may use a small accessible control.
- Use a small, consistent design system: spacing, typography, colors, buttons, cards, and breakpoints.

## Product data expectations

A product should support:
- `slug`, `name`, `category`, `type`
- `shortDescription` and optional `description`
- `image` and optional `gallery`
- `colorIds`
- optional `price` and `currency`
- optional `featured` and `availabilityLabel`

Categories: `stoles`, `caps`, `robes`.

Colors should be a shared catalogue with `id`, `name`, and `hex`. A product references only colors available for that product.

Validate that:
- Slugs are unique.
- Every product category is valid.
- Every referenced color exists.
- Required display fields are non-empty.
- Local image paths are valid where validation can be implemented reliably.

## WhatsApp requirements

- Build WhatsApp links through one reusable utility.
- Use a configurable international phone number containing digits only (no `+`, spaces, or punctuation).
- URL-encode the message.
- Include product name and selected color when applicable.
- Include a safe fallback if no color is selected.
- Never fabricate the business number.
- WhatsApp is a contact handoff, not order processing.

## Quality requirements

- Responsive layouts at common mobile, tablet, and desktop widths.
- Visible keyboard focus.
- Controls have accessible names.
- Color swatches expose color names to assistive technology; do not rely on color alone.
- Images have useful alt text; decorative images use empty alt text where appropriate.
- Adequate text/background contrast.
- No broken internal links or missing local assets.
- SEO title and description per page where practical.
- Open Graph metadata and sitemap/robots support if compatible with the existing setup.
- Production build succeeds.

## Scope guardrails — explicitly out of scope

Do not implement:
- Shopping cart or checkout
- Payment processing
- Customer accounts or authentication
- Order management or order tracking
- Inventory management
- Database or API backend
- Admin dashboard
- Complex search/filter engine
- Multi-language support unless requested later
- Reviews/testimonials that are not supplied by the business

## Completion report

At the end of each story, report:
1. What changed
2. Files changed
3. Tests/checks run and actual results
4. Build result
5. Known limitations or placeholder values
6. Recommended next story
