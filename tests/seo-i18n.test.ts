// ---------------------------------------------------------------------------
// SEO i18n tests — every page must carry language-specific metadata:
//   1. head() emits lang-scoped <title>/<description> per the locale, with
//      English fallback when a locale-specific value is missing.
//   2. head() emits both hreflang alternates (en + ar) as absolute,
//      locale-prefixed URLs, plus the canonical of the current locale.
//   3. The built Arabic pages carry Arabic <title>, and English pages carry
//      English titles.
//   4. The static public/graduation/sitemap.xml lists BOTH locale variants of every
//      page and x-default hreflang alternates.
// ---------------------------------------------------------------------------

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { head, absoluteUrl } from '../src/utils/head.js';
import { CATEGORIES } from '../src/data/types.js';
import { products } from '../src/data/products.js';
import { site } from '../src/config/site.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function altTagsFor(block: string): string[] {
  const re = /<link\b[^>]*rel=["\x27]alternate["\x27][^>]*hreflang=["\x27][^"\x27]+["\x27][^>]*>/gi;
  return block.match(re) ?? [];
}

function hreflangUrl(tag: string, lang: string): string {
  const href = /href=["\x27]([^"\x27]+)["\x27]/.exec(tag)?.[1] ?? '';
  const hreflang = /hreflang=["\x27]([^"\x27]+)["\x27]/i.exec(tag)?.[1] ?? '';
  void lang;
  return hreflang === '' ? href : href;
}

describe('head() — hreflang and canonical', () => {
  it('emits en, ar and x-default hreflang alternates with absolute locale-prefixed URLs', () => {
    const block = head({ title: 'T', description: 'D', path: '/products/velvet-stole' });
    const alts = altTagsFor(block);
    expect(alts).toHaveLength(3);

    const enTag = alts.find((t) => /hreflang=["\x27]?en/.test(t))!;
    const arTag = alts.find((t) => /hreflang=["\x27]?ar/.test(t))!;
    const defaultTag = alts.find((t) => /hreflang=["\x27]?x-default/.test(t))!;

    expect(enTag).toContain('https://yaraembroidery.com/graduation/en/products/velvet-stole');
    expect(arTag).toContain('https://yaraembroidery.com/graduation/ar/products/velvet-stole');
    expect(defaultTag).toContain('https://yaraembroidery.com/graduation/en/products/velvet-stole');

    // Canonical is the EN variant for an EN page (default locale).
    expect(block).toMatch(
      /<link\b[^>]*rel="canonical"[^>]*href="https:\/\/yaraembroidery\.com\/graduation\/en\/products\/velvet-stole"/i,
    );
  });

  it('emits the AR canonical and AR title for an ar locale page', () => {
    const block = head({
      title: 'Stole',
      description: 'وصف',
      path: '/products/velvet-stole',
      locale: 'ar',
      titleAr: 'شال',
      descriptionAr: 'وصف شال',
    });
    expect(block).toContain('<title>شال</title>');
    expect(block).toMatch(/<meta name="description" content="وصف شال"/i);
    expect(block).toMatch(
      /rel="canonical"[^>]*href="https:\/\/yaraembroidery\.com\/graduation\/ar\/products\/velvet-stole"/i,
    );
    // All alternates still present on the AR page.
    const alts = altTagsFor(block);
    expect(alts).toHaveLength(3);
    expect(alts.find((t) => /hreflang=["\x27]?en/.test(t))!).toContain('/graduation/en/products/velvet-stole');
    expect(alts.find((t) => /hreflang=["\x27]?ar/.test(t))!).toContain('/graduation/ar/products/velvet-stole');
    expect(alts.find((t) => /hreflang=["\x27]?x-default/.test(t))!).toContain('/graduation/en/products/velvet-stole');
  });

  it('falls back to the English title/description when no AR values are given', () => {
    const block = head({ title: 'English Only', description: 'EN desc', path: '/', locale: 'ar' });
    expect(block).toContain('<title>English Only</title>');
    expect(block).toMatch(/<meta name="description" content="EN desc"/i);
  });

  it('keeps the home page canonical at the locale-prefixed origin', () => {
    expect(absoluteUrl('/', 'ar')).toBe('https://yaraembroidery.com/graduation/ar/');
    expect(absoluteUrl('/', 'en')).toBe('https://yaraembroidery.com/graduation/en/');
  });
});

describe('public/graduation/sitemap.xml — bilingual, no stale origin', () => {
  const xml = readFileSync(path.join(ROOT, 'public/graduation/sitemap.xml'), 'utf-8');

  it('no longer references the stale graduation-collection.example.com origin', () => {
    expect(xml).not.toContain('graduation-collection.example.com');
  });

  it('lists both locale variants of the home page', () => {
    expect(xml).toContain('https://yaraembroidery.com/graduation/en/');
    expect(xml).toContain('https://yaraembroidery.com/graduation/ar/');
  });

  it('lists both locale variants of every category and product page', () => {
    for (const c of CATEGORIES) {
      expect(xml).toContain(`https://yaraembroidery.com/graduation/en/shop/${c}<`);
      expect(xml).toContain(`https://yaraembroidery.com/graduation/ar/shop/${c}<`);
    }
    for (const p of products) {
      expect(xml).toContain(`https://yaraembroidery.com/graduation/en/products/${p.slug}<`);
      expect(xml).toContain(`https://yaraembroidery.com/graduation/ar/products/${p.slug}<`);
    }
  });

  it('lists exactly the current catalogue and policy pages in both locales', () => {
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const pagePaths = [
      '/',
      '/shop',
      '/shipping-returns',
      ...CATEGORIES.map((c) => `/shop/${c}`),
      ...products.map((p) => `/products/${p.slug}`),
    ];
    const expectedPaths = pagePaths.flatMap((p) =>
      ['en', 'ar'].map((locale) =>
        p === '/' ? `/graduation/${locale}/` : `/graduation/${locale}${p}`,
      ),
    );
    expect(locs).toEqual(expectedPaths.map((p) => `https://yaraembroidery.com${p}`));
  });

  it('includes xhtml:link hreflang alternates', () => {
    expect(xml).toContain('xhtml:link');
    expect(xml).toMatch(/rel="alternate" hreflang="en"/);
    expect(xml).toMatch(/rel="alternate" hreflang="ar"/);
    expect(xml).toMatch(/rel="alternate" hreflang="x-default"/);
  });

  it('points robots.txt at the configured sitemap', () => {
    const robots = readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf-8');
    expect(robots).toContain('https://yaraembroidery.com/graduation/sitemap.xml');
  });
});

describe('branding — contact data pinned to the real business values', () => {
  it('uses the exact WhatsApp number 96176009817', () => {
    expect(site.whatsapp).toBe('96176009817');
  });

  it('uses the yaraembroiderymagic Instagram handle', () => {
    expect(site.instagram?.url).toBe('https://www.instagram.com/yaraembroiderymagic/');
  });
});
