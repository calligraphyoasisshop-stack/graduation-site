// ---------------------------------------------------------------------------
// Sitemap / robots builders.
//
// `absoluteUrl` and `head` already prove the absolute-URL approach via the
// SITE_ORIGIN config; these helpers reuse the same origin to emit a valid
// sitemap.xml and robots.txt. Keeping them as pure string builders makes the
// output deterministic and testable (RED -> GREEN), and lets the static
// `public/robots.txt` / `public/graduation/sitemap.xml` files stay byte-for-byte in sync
// with what these functions would produce.
// ---------------------------------------------------------------------------

import { normalizeOrigin } from './paths.js';

/** An xhtml:link alternate for a sitemap URL. */
export interface SitemapAlternate {
  /** Language code, e.g. "en" or "ar". */
  hreflang: string;
  /** Absolute URL of the alternate language version. */
  href: string;
}

/** A single URL to include in the sitemap. */
export interface SitemapEntry {
  /** Root-relative path (leading slash). */
  loc: string;
  /** Optional hreflang alternates for this page. */
  alternates?: SitemapAlternate[];
  /** Optional ISO-8601 lastmod hint. */
  lastmod?: string;
  /** Optional change frequency hint (informational). */
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  /** Optional relative priority, 0.0 - 1.0. */
  priority?: number;
}

/**
 * Render a minimal, valid sitemap.xml document. Returns an empty string when
 * the origin is not a valid absolute URL, so callers can omit the file rather
 * than emit an invalid sitemap.
 */
export function buildSitemapXml(origin: string, entries: SitemapEntry[]): string {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return '';

  const hasAlternates = entries.some(
    (e) => e.alternates !== undefined && e.alternates.length > 0,
  );
  const urls = entries
    .map((e) => {
      const clean = e.loc.startsWith('/') ? e.loc : `/${e.loc}`;
      const loc = `${normalized}${clean}`;
      const lines = [
        '  <url>',
        `    <loc>${loc}</loc>`,
        ...(e.alternates ?? []).map(
          (a) =>
            `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`,
        ),
        ...(e.lastmod ? [`    <lastmod>${e.lastmod}</lastmod>`] : []),
        ...(e.changefreq ? [`    <changefreq>${e.changefreq}</changefreq>`] : []),
        ...(e.priority !== undefined ? [`    <priority>${e.priority.toFixed(1)}</priority>`] : []),
        '  </url>',
      ];
      return lines.join('\n');
    })
    .join('\n');

  const urlsetOpen = hasAlternates
    ? '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'
    : '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    urlsetOpen,
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Render robots.txt. By default the site allows all crawling and points to
 * `/sitemap.xml`; pass `sitemapPath` for sub-site deployments.
 * `disallowAll` is exposed for private staging deploys.
 */
export function buildRobotsTxt(
  origin: string,
  options?: { disallowAll?: boolean; sitemapPath?: string },
): string {
  const normalized = normalizeOrigin(origin);
  if (options?.disallowAll) {
    return ['User-agent: *', 'Disallow: /', '', ''].join('\n');
  }
  const lines = ['User-agent: *', 'Allow: /'];
  if (normalized) {
    const sitemapPath = options?.sitemapPath ?? '/sitemap.xml';
    const clean = sitemapPath.startsWith('/') ? sitemapPath : `/${sitemapPath}`;
    lines.push(`Sitemap: ${normalized}${clean}`);
  }
  return [...lines, ''].join('\n');
}
