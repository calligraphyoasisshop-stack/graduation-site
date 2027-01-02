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
import { assetPath, normalizeOrigin, withBase } from './paths.js';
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
  /** Optional social share image path (root-relative) or absolute URL. */
  image?: string;
  /** Optional alt text for the social share image. */
  imageAlt?: string;
  /** When true, emit <meta name="robots" content="noindex" />. */
  noindex?: boolean;
  /** Optional JSON-LD object(s) to embed in the head. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const KNOWN_LOCALES: ReadonlySet<string> = new Set<string>(locales);

/** Open Graph locale codes (language_TERRITORY) for the supported locales. */
const OG_LOCALE: Record<string, string> = {
  en: 'en_US',
  ar: 'ar_LB',
};

/**
 * Build the absolute canonical URL for a page path in the given locale, or
 * `null` if the origin is invalid.
 *
 *   absoluteUrl('/products/slug', 'en') => 'https://origin/graduation/en/products/slug'
 *   absoluteUrl('/', 'ar')              => 'https://origin/graduation/ar/'
 *   absoluteUrl('/test')                => 'https://origin/graduation/test'  (no locale)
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
  } else {
    clean = withBase(clean);
  }
  return `${origin}${clean}`;
}

/** Resolve a root-relative image path (or absolute URL) against the origin. */
export function absoluteImageUrl(image: string | undefined): string | null {
  const value = image?.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const origin = normalizeOrigin(SITE_ORIGIN);
  if (!origin) return null;
  return `${origin}${withBase(value)}`;
}

/** Serialize JSON-LD safely for inline script embedding. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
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
  const indexable = !meta.noindex;

  const tags: string[] = [
    `<meta charset="utf-8" />`,
    `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
    `<title>${title}</title>`,
    `<meta name="description" content="${htmlAttr(description)}" />`,
  ];
  if (meta.noindex) {
    tags.push(`<meta name="robots" content="noindex" />`);
  }
  tags.push(
    `<meta name="theme-color" content="#801835" />`,
    `<link rel="icon" href="${assetPath('/favicon.svg')}" type="image/svg+xml" />`,
    `<link rel="apple-touch-icon" href="${assetPath('/apple-touch-icon.png')}" />`,
  );
  // Noindex pages (e.g. 404s) should not declare a canonical, hreflang set or
  // og:url — there is no indexable URL to consolidate.
  if (indexable && url) {
    tags.push(`<link rel="canonical" href="${url}" />`);
  }
  // hreflang alternates: every page exists in both locales, so emit the full
  // set (en + ar) plus x-default regardless of which locale this copy is.
  if (indexable) {
    for (const l of locales) {
      const alternateUrl = absoluteUrl(meta.path, l);
      if (alternateUrl) {
        tags.push(`<link rel="alternate" hreflang="${l}" href="${alternateUrl}" />`);
      }
    }
    const defaultUrl = absoluteUrl(meta.path, defaultLocale);
    if (defaultUrl) {
      tags.push(`<link rel="alternate" hreflang="x-default" href="${defaultUrl}" />`);
    }
  }
  if (indexable && url) {
    tags.push(`<meta property="og:url" content="${url}" />`);
  }
  const ogLocale = OG_LOCALE[locale] ?? OG_LOCALE[defaultLocale]!;
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${htmlAttr(site.name)}" />`,
    `<meta property="og:locale" content="${ogLocale}" />`,
    ...locales
      .filter((l) => l !== locale)
      .map(
        (l) =>
          `<meta property="og:locale:alternate" content="${OG_LOCALE[l] ?? OG_LOCALE[defaultLocale]}" />`,
      ),
    `<meta property="og:title" content="${htmlAttr(title)}" />`,
    `<meta property="og:description" content="${htmlAttr(description)}" />`,
    `<meta name="twitter:title" content="${htmlAttr(title)}" />`,
    `<meta name="twitter:description" content="${htmlAttr(description)}" />`,
  );

  const imageUrl = absoluteImageUrl(meta.image ?? site.ogImage);
  if (imageUrl) {
    const imageAlt = meta.imageAlt ?? site.ogImageAlt;
    tags.push(
      `<meta property="og:image" content="${imageUrl}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:image" content="${imageUrl}" />`,
    );
    if (imageAlt) {
      tags.push(
        `<meta property="og:image:alt" content="${htmlAttr(imageAlt)}" />`,
        `<meta name="twitter:image:alt" content="${htmlAttr(imageAlt)}" />`,
      );
    }
  } else {
    tags.push(`<meta name="twitter:card" content="summary" />`);
  }

  if (meta.jsonLd) {
    const blocks = Array.isArray(meta.jsonLd) ? meta.jsonLd : [meta.jsonLd];
    for (const block of blocks) {
      tags.push(
        `<script type="application/ld+json">${serializeJsonLd(block)}</script>`,
      );
    }
  }

  return tags.join('\n');
}
