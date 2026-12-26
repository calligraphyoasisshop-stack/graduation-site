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
import { locales, defaultLocale, localePath } from '../i18n/translations.js';

export interface PageMeta {
  /** Human-readable page title. Falls back to `site.seo.title`. */
  title: string;
  /** Meta description (<= ~160 chars). Falls back to `site.seo.description`. */
  description: string;
  /** Canonical path for this page, root-relative (e.g. "/products/slug"). */
  path: string;
  /**
   * Locale this page is rendered for. Defaults to `en` when omitted, which
   * keeps the canonical URL and metadata consistent for single-locale callers.
   */
  locale?: string;
  /** Arabic override for the page title (used when `locale` is 'ar'). */
  titleAr?: string;
  /** Arabic override for the description (used when `locale` is 'ar'). */
  descriptionAr?: string;
}

const KNOWN_LOCALES: ReadonlySet<string> = new Set<string>(locales);

/**
 * Build the absolute canonical URL for a page path in the given locale, or
 * `null` if the origin is invalid.
 *
 *   absoluteUrl('/products/slug', 'en') => 'https://origin/en/products/slug'
 *   absoluteUrl('/', 'ar')              => 'https://origin/ar/'
 *   absoluteUrl('/test')                => 'https://origin/test'  (no locale)
 *
 * When no locale is given the path is used verbatim; with a known locale the
 * path is locale-prefixed (any existing prefix is replaced).
 */
export function absoluteUrl(path: string, locale?: string): string | null {
  const origin = normalizeOrigin(SITE_ORIGIN);
  if (!origin) return null;
  let clean = path.trim();
  if (!clean.startsWith('/')) clean = `/${clean}`;
  if (locale && KNOWN_LOCALES.has(locale)) {
    clean = localePath(clean, locale);
  }
  return `${origin}${clean}`;
}

/** Escape a string for safe inclusion in an HTML attribute value. */
function htmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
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
  const locale =
    meta.locale && KNOWN_LOCALES.has(meta.locale) ? meta.locale : defaultLocale;
  const isArabic = locale === 'ar';

  const title = (isArabic ? meta.titleAr ?? meta.title : meta.title) || site.seo.title;
  const description =
    (isArabic ? meta.descriptionAr ?? meta.description : meta.description) ||
    site.seo.description;
  const url = absoluteUrl(meta.path, locale);

  const tags: string[] = [
    `<meta charset="utf-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
    `<title>${title}</title>`,
    `<meta name="description" content="${htmlAttr(description)}" />`,
    `<meta name="theme-color" content="#801835" />`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`,
  ];
  if (url) {
    tags.push(`<link rel="canonical" href="${url}" />`);
  }
  // hreflang alternates: every page exists in both locales, so emit the full
  // set (en + ar) regardless of which locale this copy is.
  for (const l of locales) {
    const alternateUrl = absoluteUrl(meta.path, l);
    if (alternateUrl) {
      tags.push(`<link rel="hreflang" hreflang="${l}" href="${alternateUrl}" />`);
    }
  }
  if (url) {
    tags.push(`<meta property="og:url" content="${url}" />`);
  }
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${htmlAttr(site.name)}" />`,
    `<meta property="og:title" content="${htmlAttr(title)}" />`,
    `<meta property="og:description" content="${htmlAttr(description)}" />`,
    `<meta name="twitter:card" content="summary" />`,
  );

  return tags.join('\n');
}
