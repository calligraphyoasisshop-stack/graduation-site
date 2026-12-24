// ---------------------------------------------------------------------------
// Central <head> HTML block.
//
// Every page renders its SEO metadata through this helper so title/
// description/Open Graph stay consistent and DRY.
//
// IMPORTANT: `head()` returns an HTML *string* of tags. It is NOT safe to
// interpolate it directly into an Astro template as `{head(meta)}` — Astro
// escapes every string expression at runtime (escapeHTML), which would render
// the whole block as visible `&lt;meta ...&gt;` text. It is also NOT safe to
// put it on the <head> element itself via `set:html`/`dangerouslySetHtml`,
// because Astro 7's compiler silently drops those attributes on <head> and
// renders nothing. The one verified working pattern is to wrap it in
// `<Fragment set:html={...} />` inside <head> in Layout.astro. See the bug
// history and regression tests in tests/head.test.ts.
//
// Internal links are never emitted here; only absolute SEO URLs are.
// ---------------------------------------------------------------------------

import { site, SITE_ORIGIN } from '../config/site.js';
import { normalizeOrigin } from './paths.js';

export interface PageMeta {
  /** Human-readable page title. Falls back to `site.seo.title`. */
  title: string;
  /** Meta description (<= ~160 chars). Falls back to `site.seo.description`. */
  description: string;
  /** Canonical path for this page, root-relative (e.g. "/products/slug"). */
  path: string;
}

/** Build the absolute canonical URL for a page path, or `null` if the origin is invalid. */
export function absoluteUrl(path: string): string | null {
  const origin = normalizeOrigin(SITE_ORIGIN);
  if (!origin) return null;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${origin}${clean}`;
}

/**
 * Resolve a page's metadata into a block of raw HTML head tags (charset,
 * viewport, title, description, theme-color, favicon, canonical, Open Graph
 * and Twitter cards).
 *
 * Must be injected into <head> via `<Fragment set:html={...} />` — see the
 * file-header note for why direct interpolation or set:html on <head> don't
 * work.
 *
 * @param meta  Page metadata (title, description, canonical path).
 */
export function head(meta: PageMeta): string {
  const title = meta.title || site.seo.title;
  const description = meta.description || site.seo.description;
  const url = absoluteUrl(meta.path);

  const tags: string[] = [
    `<meta charset="utf-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="theme-color" content="#801835" />`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
  ];
  if (url) {
    tags.push(`<link rel="canonical" href="${url}" />`);
  }
  if (url) {
    tags.push(`<meta property="og:url" content="${url}" />`);
  }
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${site.name}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta name="twitter:card" content="summary" />`,
  );

  return tags.join('\n');
}
