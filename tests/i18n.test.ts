// ---------------------------------------------------------------------------
// i18n (Arabic + English) contract tests.
//
// Pins down the bilingual behavior required by the i18n story:
//   1. The Astro config declares en (default) + ar with locale-prefixed URLs.
//   2. `t()` resolves keys in both languages and falls back to English for
//      missing keys.
//   3. Locale path helpers build locale-prefixed URLs and switch to the
//      counterpart locale while preserving the rest of the path.
//   4. Every product, category and color carries an Arabic name, and
//      helper accessors pick the right language.
//   5. The built site contains both /en/... and /ar/... page trees, with
//      <html lang dir> set per locale (checked when dist/ is present).
// ---------------------------------------------------------------------------

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import {
  t,
  locales,
  defaultLocale,
  localePath,
  counterpartLocale,
  localeAlternates,
  localizedProduct,
  localizedCategoryMeta,
  colorName,
  productUrlFor,
  categoriesForLocale,
} from '../src/i18n/index.js';
import { products } from '../src/data/products.js';
import { CATEGORIES, CATEGORY_META } from '../src/data/types.js';
import { colors } from '../src/data/colors.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = path.join(ROOT, 'astro.config.mjs');
const DIST = path.join(ROOT, 'dist');

function readBuilt(rel: string): string | null {
  const full = path.join(DIST, rel);
  if (!existsSync(full)) return null;
  return readFileSync(full, 'utf-8');
}

describe('astro i18n config', () => {
  it('declares en (default) and ar with locale prefixes on both locales', () => {
    expect(defaultLocale).toBe('en');
    expect(locales).toEqual(['en', 'ar']);
    const raw = readFileSync(CONFIG, 'utf-8');
    expect(raw).toMatch(/defaultLocale:\s*['"]en['"]/);
    expect(raw).toMatch(/locales:\s*\[\s*['"]en['"]\s*,\s*['"]ar['"]\s*\]/);
    expect(raw).toMatch(/prefixDefaultLocale:\s*true/);
  });
});

describe('t() translation lookup', () => {
  it('resolves the same key to different strings per language', () => {
    const en = t('en', 'nav.home');
    const ar = t('ar', 'nav.home');
    expect(en.length).toBeGreaterThan(0);
    expect(ar.length).toBeGreaterThan(0);
    expect(en).not.toBe(ar);
  });

  it('falls back to English when a key is missing in the target language', () => {
    const known = t('ar', 'nav.home');
    const missing = t('ar', 'no.such.key.exists');
    expect(missing).toBe(t('en', 'no.such.key.exists'));
    // The fallback is the raw key, so it differs from a real translation.
    expect(missing).not.toBe(known);
  });

  it('returns the key itself for unknown keys (both languages)', () => {
    expect(t('en', 'no.such.key.exists')).toBe('no.such.key.exists');
    expect(t('ar', 'no.such.key.exists')).toBe('no.such.key.exists');
  });

  it('exposes the full UI key set: nav, buttons, footer, 404, switcher, whatsapp', () => {
    const keys = [
      'nav.home',
      'nav.shop',
      'buttons.enquire',
      'buttons.learnMore',
      'footer.rights',
      'notFound.title',
      'notFound.body',
      'notFound.backHome',
      'switcher.label',
      'switcher.name',
      'whatsapp.productMessage',
    ];
    for (const key of keys) {
      expect(t('en', key), `en key "${key}"`).not.toBe(key);
      expect(t('ar', key), `ar key "${key}"`).not.toBe(key);
    }
  });

  it('keeps the English WhatsApp template exactly as specified', () => {
    const tmpl = t('en', 'whatsapp.productMessage');
    expect(tmpl).toContain('Hello, I\'m interested in {product}');
    expect(tmpl).toContain('Color: {color}');
  });

  it('keeps the Arabic WhatsApp template exactly as specified', () => {
    const tmpl = t('ar', 'whatsapp.productMessage');
    expect(tmpl).toContain('مرحباً، أنا مهتم/ة بـ {product}');
    expect(tmpl).toContain('اللون: {color}');
  });
});

describe('locale path helpers', () => {
  it('localePath prefixes the given locale and strips any existing locale prefix', () => {
    expect(localePath('/', 'ar')).toBe('/ar/');
    expect(localePath('/en/', 'en')).toBe('/en/');
    expect(localePath('/en/shop/stoles', 'ar')).toBe('/ar/shop/stoles');
    expect(localePath('/shop/stoles', 'en')).toBe('/en/shop/stoles');
    expect(localePath('/products/slug', 'ar')).toBe('/ar/products/slug');
    expect(localePath('/404', 'ar')).toBe('/ar/404');
  });

  it('counterpartLocale returns the other locale (idempotent at the edges)', () => {
    expect(counterpartLocale('en')).toBe('ar');
    expect(counterpartLocale('ar')).toBe('en');
    expect(counterpartLocale('unknown')).toBe('en');
  });

  it('localeAlternates lists both locales with absolute URLs for a path', () => {
    const alts = localeAlternates('/products/velvet-stole');
    expect(alts).toHaveLength(2);
    const en = alts.find((a) => a.locale === 'en')!;
    const ar = alts.find((a) => a.locale === 'ar')!;
    expect(en.url).toBe('https://yara-embroidery.example.com/en/products/velvet-stole');
    expect(ar.url).toBe('https://yara-embroidery.example.com/ar/products/velvet-stole');
  });
});

describe('localized catalogue accessors', () => {
  it('every product has a non-empty Arabic name and short description', () => {
    for (const p of products) {
      expect(p.nameAr?.trim(), `${p.slug} nameAr`).toBeTruthy();
      expect(p.shortDescriptionAr?.trim(), `${p.slug} shortDescriptionAr`).toBeTruthy();
    }
  });

  it('localizedProduct picks the language-specific field and falls back to English', () => {
    const first = products[0]!;
    const en = localizedProduct(first, 'en');
    expect(en.name).toBe(first.name);
    const ar = localizedProduct(first, 'ar');
    expect(ar.name).toBe(first.nameAr);
    // A product with an English-only name still renders (fallback).
    const partial = { ...first, nameAr: undefined, name: 'Only English' } as (typeof first);
    expect(localizedProduct(partial, 'ar').name).toBe('Only English');
  });

  it('every category has Arabic meta and localizedCategoryMeta picks per language', () => {
    for (const c of CATEGORIES) {
      expect(CATEGORY_META[c].nameAr, `${c} nameAr`).toBeTruthy();
      expect(CATEGORY_META[c].blurbAr, `${c} blurbAr`).toBeTruthy();
    }
    expect(localizedCategoryMeta('stoles', 'ar').name).toBe(CATEGORY_META['stoles'].nameAr);
    expect(localizedCategoryMeta('stoles', 'en').name).toBe(CATEGORY_META['stoles'].name);
  });

  it('every color has an Arabic name and colorName picks per language', () => {
    for (const c of colors) {
      expect(c.nameAr, `${c.id} nameAr`).toBeTruthy();
    }
    const navy = colors.find((c) => c.id === 'navy')!;
    expect(colorName(navy, 'ar')).toBe(navy.nameAr);
    expect(colorName(navy, 'en')).toBe('Navy');
    const partial = { id: 'x', name: 'Plain', hex: '#000', nameAr: undefined };
    expect(colorName(partial, 'ar')).toBe('Plain');
  });

  it('productUrlFor returns locale-prefixed absolute URLs', () => {
    expect(productUrlFor('velvet-stole', 'ar')).toBe(
      'https://yara-embroidery.example.com/ar/products/velvet-stole',
    );
    expect(productUrlFor('velvet-stole', 'en')).toBe(
      'https://yara-embroidery.example.com/en/products/velvet-stole',
    );
    expect(productUrlFor('velvet-stole', 'zz')).toBe(
      'https://yara-embroidery.example.com/en/products/velvet-stole',
    );
  });

  it('categoriesForLocale returns localized meta for all categories', () => {
    const ar = categoriesForLocale('ar');
    expect(ar).toHaveLength(3);
    for (const entry of ar) {
      expect(entry.name).toBeTruthy();
      expect(entry.blurb).toBeTruthy();
    }
    expect(ar.find((e) => e.slug === 'caps')?.name).toBe(CATEGORY_META['caps'].nameAr);
  });
});

describe('Built site — bilingual trees (when dist/ is present)', () => {
  const homeEn = readBuilt('en/index.html');
  const homeAr = readBuilt('ar/index.html');
  // Skip the whole suite when there is no build to inspect.
  const pagesIt = homeEn && homeAr ? it : it.skip;

  pagesIt('builds both /en and /ar page trees', () => {
    expect(homeEn).not.toBeNull();
    expect(homeAr).not.toBeNull();
    // Every category and product page exists in both locales.
    for (const c of CATEGORIES) {
      expect(existsSync(path.join(DIST, `en/shop/${c}/index.html`)), `en/shop/${c}`).toBe(true);
      expect(existsSync(path.join(DIST, `ar/shop/${c}/index.html`)), `ar/shop/${c}`).toBe(true);
    }
    for (const p of products) {
      expect(existsSync(path.join(DIST, `en/products/${p.slug}/index.html`)), `en product ${p.slug}`).toBe(true);
      expect(existsSync(path.join(DIST, `ar/products/${p.slug}/index.html`)), `ar product ${p.slug}`).toBe(true);
    }
    expect(existsSync(path.join(DIST, 'en/404.html'))).toBe(true);
    expect(existsSync(path.join(DIST, 'ar/404.html'))).toBe(true);
  });

  pagesIt('sets <html lang dir> per locale', () => {
    expect(homeEn).toMatch(/<html[^>]*lang="en"[^>]*dir="ltr"/);
    expect(homeAr).toMatch(/<html[^>]*lang="ar"[^>]*dir="rtl"/);
  });

  pagesIt('renders Arabic UI text on Arabic pages', () => {
    expect(homeAr).toContain(t('ar', 'nav.home'));
    expect(homeAr).toContain(t('ar', 'buttons.enquire'));
  });

  pagesIt('renders English UI text on English pages', () => {
    expect(homeEn).toContain(t('en', 'nav.home'));
    expect(homeEn).toContain(t('en', 'buttons.enquire'));
  });

  pagesIt('shows the language switcher with the counterpart locale link', () => {
    expect(homeEn).toMatch(/href="\/ar\/"/);
    expect(homeAr).toMatch(/href="\/en\/"/);
  });
});
