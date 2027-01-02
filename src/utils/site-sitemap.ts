// ---------------------------------------------------------------------------
// Site-wide sitemap / robots generation.
//
// Builds the complete, bilingual sitemap from the live catalogue so the
// static `public/graduation/sitemap.xml` and `public/robots.txt` files can
// never drift from the products the site actually renders.
// ---------------------------------------------------------------------------

import { BASE_PATH, SITE_ORIGIN } from '../config/site.js';
import { products } from '../data/products.js';
import { CATEGORIES } from '../data/types.js';
import { locales, defaultLocale, localePath } from '../i18n/translations.js';
import { normalizeOrigin } from './paths.js';
import {
  buildRobotsTxt,
  buildSitemapXml,
  type SitemapAlternate,
  type SitemapEntry,
} from './sitemap.js';

/**
 * Canonical page path: root keeps its trailing slash, all other pages omit it
 * to match the canonical/hreflang URLs and internal links.
 */
function canonicalPath(path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? '/' : `/${trimmed}`;
}

function localizedPath(locale: string, path: string): string {
  const clean = canonicalPath(path);
  return localePath(clean, locale);
}

function localizedUrl(origin: string, locale: string, path: string): string {
  return `${origin}${localizedPath(locale, path)}`;
}

/** All indexable page paths, with their sitemap hints. */
export const SITE_PAGES: ReadonlyArray<{
  path: string;
  changefreq: 'weekly' | 'monthly';
  priority: number;
}> = [
  { path: '/', changefreq: 'weekly', priority: 1.0 },
  { path: '/shop', changefreq: 'weekly', priority: 0.95 },
  { path: '/shipping-returns', changefreq: 'monthly', priority: 0.6 },
  ...CATEGORIES.map((category) => ({
    path: `/shop/${category}`,
    changefreq: 'weekly' as const,
    priority: 0.9,
  })),
  ...products.map((product) => ({
    path: `/products/${product.slug}`,
    changefreq: 'monthly' as const,
    priority: 0.7,
  })),
];

/** Sitemap entries for every page, with en/ar alternates. */
export function buildSiteSitemapEntries(
  origin: string = SITE_ORIGIN,
  lastmod: string = new Date().toISOString().slice(0, 10),
): SitemapEntry[] {
  const base = normalizeOrigin(origin);
  if (!base) return [];
  return SITE_PAGES.flatMap((page) => {
    const alternates: SitemapAlternate[] = [
      ...locales.map((locale) => ({
        hreflang: locale,
        href: localizedUrl(base, locale, page.path),
      })),
      {
        hreflang: 'x-default',
        href: localizedUrl(base, defaultLocale, page.path),
      },
    ];
    return locales.map((locale) => ({
      loc: localizedPath(locale, page.path),
      alternates,
      lastmod,
      changefreq: page.changefreq,
      priority: page.priority,
    }));
  });
}

/** Full sitemap XML for the current catalogue. */
export function buildSiteSitemap(
  origin: string = SITE_ORIGIN,
  lastmod?: string,
): string {
  return buildSitemapXml(origin, buildSiteSitemapEntries(origin, lastmod));
}

/** robots.txt for the configured origin, pointing at the sub-site sitemap. */
export function buildSiteRobots(origin: string = SITE_ORIGIN): string {
  return buildRobotsTxt(origin, { sitemapPath: `${BASE_PATH}/sitemap.xml` });
}
