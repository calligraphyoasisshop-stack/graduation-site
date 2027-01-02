// ---------------------------------------------------------------------------
// Regression tests: HTML metadata must never be rendered as visible text.
//
// Bug history: Layout.astro originally interpolated the head() helper as
// `{head(meta)}`, so Astro's runtime escapeHTML turned the entire block into
// visible `&lt;meta charset...&gt;` text at the top of every page. Two
// further traps were discovered while fixing this (both verified against
// Astro 7's real compiler and runtime behavior):
//
//   * Plain string interpolation `{...}` inside <head> is escaped — the
//     runtime's renderChild() calls escapeHTML() on every string expression,
//     no matter which element it sits inside.
//   * `set:html`/`dangerouslySetHtml` on the <head> element itself is
//     silently dropped by the Astro 7 compiler (verified via
//     @astrojs/compiler-rs `transform()`): the attribute is removed and no
//     children are rendered, so the metadata disappears entirely.
//
// The one pattern that works (verified by building a probe page against the
// same Astro install) is `<Fragment set:html={...} />` placed inside <head>:
// it compiles to a component render with `unescapeHTML`, so the tags come out
// raw and unescaped, with no wrapper element in the final HTML.
//
// These tests pin down the contract that prevents the bug from returning:
//   1. head() returns a single, well-formed HTML string with exactly one of
//      each required tag, no escaped entities, and absolute (not relative)
//      SEO URLs.
//   2. Every page rendered by Layout keeps its metadata tags inside the real
//      <head> element, unescaped, and none in the body.
// ---------------------------------------------------------------------------

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { head, absoluteUrl, absoluteImageUrl } from '../src/utils/head.js';
import { site } from '../src/config/site.js';
import { CATEGORIES } from '../src/data/types.js';

// __dirname is not available under vitest's ESM environment; derive it from
// the current module URL instead.
const DIST = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'dist',
);
const CF_ASSETS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '.cloudflare',
  'output',
  'v1',
  'workers',
  'default',
  'assets',
);
const BUILD_ROOTS = [DIST, CF_ASSETS];

/** True when a built HTML file exists in either output location. */
function builtExists(relativePath: string): boolean {
  return BUILD_ROOTS.some((root) => existsSync(path.join(root, relativePath)));
}

/** Read a built HTML file from the build output, or null if missing. */
function readBuilt(relativePath: string): string | null {
  for (const root of BUILD_ROOTS) {
    const file = path.join(root, relativePath);
    if (existsSync(file)) return readFileSync(file, 'utf8');
  }
  return null;
}

/**
 * Split an html string into its <head> and <body> inner regions.
 * Returns null when the document shape is not a valid Astro/HTML5 layout.
 *
 * HTML comments are stripped first so that explanatory prose in the layout
 * (e.g. the bug-history note that documents why we use <Fragment set:html>)
 * cannot be mistaken for real <head>/<body> elements or leave escaped-entity
 * prose like "&lt;meta" in the extracted regions.
 */
function splitDocument(html: string): { head: string; body: string } | null {
  const stripped = html.replace(/<!--[\s\S]*?-->/g, '');
  const headMatch = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(stripped);
  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(stripped);
  const head = headMatch?.[1];
  const body = bodyMatch?.[1];
  if (!head || !body) return null;
  return { head, body };
}

describe('head() helper — HTML block contract', () => {
  const sample = head({
    title: 'Test Title',
    description: 'Test description',
    path: '/test',
  });

  it('returns a single non-empty HTML string', () => {
    expect(typeof sample).toBe('string');
    expect(sample.trim().length).toBeGreaterThan(0);
  });

  it('contains no escaped HTML entities (would indicate double-escaping)', () => {
    expect(sample).not.toMatch(/&(lt|gt|quot|amp|#\d+);/i);
  });

  it('contains the charset and viewport tags', () => {
    // Tolerant of whitespace and quote style — the exact spacing in the
    // generated tag (e.g. the space before "/>") must not break the match.
    expect(sample).toMatch(/<meta\s+charset\s*=\s*["\x27]?utf-8/i);
    expect(sample).toMatch(/<meta\s+name\s*=\s*["\x27]?viewport["\x27]?\s+content\s*=\s*["\x27]?width=device-width/i);
  });

  it('contains exactly one title tag with the page title', () => {
    const titles = sample.match(/<title[\s>]/gi) ?? [];
    expect(titles).toHaveLength(1);
    expect(sample).toMatch(/<title>Test Title<\/title>/i);
  });

  it('contains canonical, Open Graph, Twitter and favicon tags', () => {
    expect(sample).toMatch(/<link\b[^>]*rel="canonical"/i);
    expect(sample).toMatch(/property="og:title"/i);
    expect(sample).toMatch(/property="og:description"/i);
    expect(sample).toMatch(/name="twitter:card"/i);
    expect(sample).toMatch(/<link\b[^>]*rel="icon"/i);
  });

  it('produces a single metadata set (no duplicate metadata tags)', () => {
    const count = (re: RegExp) => (sample.match(re) ?? []).length;
    expect(count(/<title[\s>]/gi)).toBe(1);
    expect(count(/name="description"/gi)).toBe(1);
    expect(count(/rel="canonical"/gi)).toBe(1);
    expect(count(/property="og:title"/gi)).toBe(1);
    expect(count(/name="twitter:card"/gi)).toBe(1);
  });

  it('keeps the absolute canonical URL built from the configured origin', () => {
    const url = absoluteUrl('/en/test', 'en');
    expect(url).toBe('https://yaraembroidery.com/graduation/en/test');
    if (url === null) throw new Error('absoluteUrl should not be null in this test');
    expect(sample).toMatch(new RegExp(`rel="canonical" href="${url.replace(/[/\\^$*+?.()|[\]{}]/g, '\\$&')}"`, 'i'));
    // No relative canonical URL should leak in.
    expect(sample).not.toMatch(/rel="canonical" href="\/(?!https?:)/i);
  });

  it('emits absolute Open Graph and Twitter image tags with the default share image', () => {
    const imageUrl = absoluteImageUrl(site.ogImage);
    expect(imageUrl).toBe('https://yaraembroidery.com/graduation/images/og-cover.jpg');
    expect(sample).toContain(`<meta property="og:image" content="${imageUrl}" />`);
    expect(sample).toContain(`<meta name="twitter:image" content="${imageUrl}" />`);
    expect(sample).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(sample).toContain(
      `<meta property="og:image:alt" content="${site.ogImageAlt}" />`,
    );
  });

  it('uses a page-specific social image and alt text when provided', () => {
    const block = head({
      title: 'T',
      description: 'D',
      path: '/products/stole-velvet',
      image: '/images/products/stole-velvet-black-1.jpeg',
      imageAlt: 'Velvet graduation stole',
    });
    expect(block).toContain(
      '<meta property="og:image" content="https://yaraembroidery.com/graduation/images/products/stole-velvet-black-1.jpeg" />',
    );
    expect(block).toContain(
      '<meta name="twitter:image" content="https://yaraembroidery.com/graduation/images/products/stole-velvet-black-1.jpeg" />',
    );
    expect(block).toContain(
      '<meta property="og:image:alt" content="Velvet graduation stole" />',
    );
  });

  it('emits a robots noindex tag only when requested', () => {
    expect(sample).not.toContain('name="robots"');
    const block = head({
      title: 'T',
      description: 'D',
      path: '/404',
      noindex: true,
    });
    expect(block).toContain('<meta name="robots" content="noindex" />');
    // Noindex pages omit canonical, hreflang alternates and og:url.
    expect(block).not.toContain('rel="canonical"');
    expect(block).not.toContain('hreflang=');
    expect(block).not.toContain('property="og:url"');
  });

  it('emits Open Graph locale and Twitter title/description metadata', () => {
    expect(sample).toContain('<meta property="og:locale" content="en_US" />');
    expect(sample).toContain('<meta property="og:locale:alternate" content="ar_LB" />');
    expect(sample).toContain('<meta name="twitter:title" content="Test Title" />');
    expect(sample).toContain('<meta name="twitter:description" content="Test description" />');
  });

  it('falls back to the site default title and description when empty', () => {
    const block = head({ title: '', description: '', path: '/' });
    expect(block).toContain(site.seo.title);
    expect(block).toContain(site.seo.description);
  });
});

describe('Built site — document structure (when dist/ is present)', () => {
  const pages = [
    'graduation/en/index.html',
    'graduation/ar/index.html',
    'graduation/en/404.html',
    'graduation/ar/404.html',
    ...CATEGORIES.flatMap((c) => [`graduation/en/shop/${c}/index.html`, `graduation/ar/shop/${c}/index.html`]),
  ].filter((rel) => builtExists(rel));

  // Skip the whole suite when there is no build to inspect (e.g. fresh clone
  // before `astro build`).
  const pagesIt = pages.length > 0 ? it : it.skip;

  // Strip HTML comments so that explanatory prose in the layout (the bug-history
  // note that documents the &lt;meta escaping issue) is never mistaken for real,
  // rendered, escaped metadata. `splitDocument` already does this for the
  // head/body regions; this mirrors it for whole-document assertions.
  const withoutComments = (raw: string) => raw.replace(/<!--[\s\S]*?-->/g, '');

  for (const rel of pages.length > 0 ? pages : ['index.html']) {
    pagesIt(`keeps metadata inside <head> and out of the body — ${rel}`, () => {
      const html = readBuilt(rel);
      expect(html, `expected ${rel} to exist in dist/`).not.toBeNull();
      const clean = withoutComments(html!);
      const doc = splitDocument(html!);
      expect(doc, `${rel} should contain exactly one <head> and one <body>`).not.toBeNull();

      // No escaped metadata anywhere in the rendered document (regression guard).
      expect(clean).not.toMatch(/&lt;meta\b/i);
      expect(clean).not.toMatch(/&lt;title\b/i);
      expect(clean).not.toMatch(/&lt;link\b/i);

      // No raw metadata HTML anywhere in the body (would be visible content).
      expect(doc!.body).not.toMatch(/<meta\b/i);
      expect(doc!.body).not.toMatch(/<title\b/i);
      expect(doc!.body).not.toMatch(/<link\b[^>]*rel="icon"/i);

      // Required tags ARE present inside <head>.
      expect(doc!.head).toMatch(/<meta\s+charset\s*=\s*["\x27]?utf-8/i);
      expect(doc!.head).toMatch(/<meta\s+name\s*=\s*["\x27]?viewport/i);
      expect(doc!.head).toMatch(/<title[\s>]/i);
      expect(doc!.head).toMatch(/<link\b[^>]*rel="icon"/i);
      expect(doc!.head).toMatch(/<link\b[^>]*rel="canonical"/i);
      expect(doc!.head).toMatch(/property="og:title"/i);
      expect(doc!.head).toMatch(/name="twitter:card"/i);

      // Exactly one of each metadata tag in the whole document.
      const whole = clean;
      expect((whole.match(/<title[\s>]/gi) ?? []).length).toBe(1);
      expect((whole.match(/name="description"/gi) ?? []).length).toBe(1);
      expect((whole.match(/rel="canonical"/gi) ?? []).length).toBe(1);
    });
  }

  pagesIt('marks 404 pages noindex and leaves normal pages indexable', () => {
    const notFound = readBuilt('graduation/en/404.html') ?? readBuilt('en/404/index.html') ?? readBuilt('404.html');
    const home = readBuilt('graduation/en/index.html');
    expect(notFound).not.toBeNull();
    expect(home).not.toBeNull();
    expect(notFound!).toContain('<meta name="robots" content="noindex" />');
    expect(home!).not.toContain('name="robots"');
  });

  pagesIt('emits absolute social share image tags on every built page', () => {
    for (const rel of pages) {
      const html = readBuilt(rel);
      expect(html, `expected ${rel} to exist in dist/`).not.toBeNull();
      const doc = splitDocument(html!);
      expect(doc, `${rel} should contain exactly one <head> and one <body>`).not.toBeNull();
      expect(doc!.head).toMatch(
        /<meta property="og:image" content="https:\/\/yaraembroidery\.com\/graduation\/images\/[^"]+" \/>/,
      );
      expect(doc!.head).toMatch(
        /<meta name="twitter:image" content="https:\/\/yaraembroidery\.com\/graduation\/images\/[^"]+" \/>/,
      );
    }
  });

  pagesIt('uses the product photo as the social image on product pages', () => {
    const html = readBuilt('graduation/en/products/stole-velvet/index.html');
    expect(html).not.toBeNull();
    const doc = splitDocument(html!);
    expect(doc).not.toBeNull();
    expect(doc!.head).toMatch(
      /<meta property="og:image" content="https:\/\/yaraembroidery\.com\/graduation\/images\/products\/stole-velvet-[^"]+" \/>/,
    );
  });

  pagesIt('renders the configured site name into the <title>', () => {
    const html = readBuilt('graduation/en/index.html');
    expect(html).not.toBeNull();
    const doc = splitDocument(html!);
    expect(doc).not.toBeNull();
    expect(doc!.head).toContain(site.name);
    // The visible hero heading in the body is a separate <h1>, not <title>.
    expect(doc!.body).not.toMatch(/<title[\s>]/i);
  });
});
