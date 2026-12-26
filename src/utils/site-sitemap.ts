// ---------------------------------------------------------------------------
// Site-wide sitemap / robots generation.
//
// Builds the complete, bilingual sitemap from the live catalogue so the
// static `public/sitemap.xml` and `public/robots.txt` files can never drift
// from the products the site actually renders.
// ---------------------------------------------------------------------------

import { SITE_ORIGIN } from '../config/site.js';
import { products } from '../data/products.js';
import { CATEGORIES } from '../data/types.js';
import { locales } from '../i18n/translations.js';
import { normalizeOrigin } from './paths.js';
import {
  buildRobotsTxt,
  buildSitemapXml,
  type SitemapAlternate,
  type SitemapEntry,
} from './sitemap.js';

/** Ensure a page path has exactly one leading and one trailing slash. */
function withSlashes(path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? '/' : `/${trimmed}/`;
}

function localizedUrl(origin: string, locale: string, path: string): string {
  return `${origin}/${locale}${withSlashes(path)}`;
}

/** All indexable page paths, with their sitemap hints. */
export const SITE_PAGES: ReadonlyArray<{
  path: string;
  changefreq: 'weekly' | 'monthly';
  priority: number;
}> = [
  { path: '/', changefreq: 'weekly', priority: 1.0 },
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
  return SITE_PAGES.map((page) => {
    const alternates: SitemapAlternate[] = locales.map((locale) => ({
      hreflang: locale,
      href: localizedUrl(base, locale, page.path),
    }));
    return {
      loc: `/en${withSlashes(page.path)}`,
      alternates,
      lastmod,
      changefreq: page.changefreq,
      priority: page.priority,
    };
  });
}

/** Full sitemap XML for the current catalogue. */
export function buildSiteSitemap(
  origin: string = SITE_ORIGIN,
  lastmod?: string,
): string {
  return buildSitemapXml(origin, buildSiteSitemapEntries(origin, lastmod));
}

/** robots.txt for the configured origin. */
export function buildSiteRobots(origin: string = SITE_ORIGIN): string {
  return buildRobotsTxt(origin);
}
