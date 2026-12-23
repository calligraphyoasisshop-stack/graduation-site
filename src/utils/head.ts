// ---------------------------------------------------------------------------
// Central <head> renderer.
//
// Every page renders its SEO metadata through this helper so title/description/
// Open Graph stay consistent and DRY. Pages pass a `PageMeta` and get back a
// complete, valid <head> block with:
//   - charset + viewport
//   - <title> and meta description
//   - canonical + Open Graph + Twitter card (absolute URLs via SITE_ORIGIN)
//   - theme color + favicon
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
 * Render the <head> block for a page.
 *
 * @param meta  Page metadata (title, description, canonical path).
 */
export function head(meta: PageMeta): string {
  const title = meta.title || site.seo.title;
  const description = meta.description || site.seo.description;
  const url = absoluteUrl(meta.path);

  const og: string[] = [
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${site.name}" />`,
    `    <meta property="og:title" content="${title}" />`,
    `    <meta property="og:description" content="${description}" />`,
    `    <meta name="twitter:card" content="summary" />`,
  ];
  if (url) og.unshift(`    <meta property="og:url" content="${url}" />`);

  const lines = [
    '  <meta charset="utf-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1" />',
    `  <title>${title}</title>`,
    `  <meta name="description" content="${description}" />`,
    '  <meta name="theme-color" content="#1B2A4A" />',
    '  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />',
  ];
  if (url) lines.push(`  <link rel="canonical" href="${url}" />`);
  lines.push(...og);

  return lines.join('\n');
}
