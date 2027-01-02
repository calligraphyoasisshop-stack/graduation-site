import { describe, expect, it } from 'vitest';
import {
  absoluteUrl,
  head,
} from '../src/utils/head.js';
import {
  assetPath,
  normalizeOrigin,
} from '../src/utils/paths.js';
import { site } from '../src/config/site.js';
import {
  CAP_SUBCATEGORIES,
  CAP_SUBCATEGORY_META,
  CATEGORIES,
  CATEGORY_META,
  colors,
  getColor,
  colorsForProduct,
  findBySlug,
  byCategory,
  validateProducts,
  assertValidProducts,
  productUrl,
  productSeoUrl,
  categorySeoUrl,
  products,
} from '../src/index.js';
import type { Product } from '../src/data/types.js';

describe('assetPath', () => {
  it('adds a leading slash when missing', () => {
    expect(assetPath('images/products/x.png')).toBe('/graduation/images/products/x.png');
  });

  it('preserves an existing leading slash', () => {
    expect(assetPath('/images/products/x.png')).toBe('/graduation/images/products/x.png');
  });
});

describe('normalizeOrigin', () => {
  it('accepts http and https origins', () => {
    expect(normalizeOrigin('https://example.com')).toBe('https://example.com');
    expect(normalizeOrigin('http://localhost:3000')).toBe('http://localhost:3000');
  });

  it('strips the trailing slash and keeps only the origin', () => {
    expect(normalizeOrigin('https://example.com/')).toBe('https://example.com');
    expect(normalizeOrigin('https://example.com/shop/')).toBe('https://example.com');
  });

  it('rejects non-http(s) and malformed values', () => {
    expect(normalizeOrigin('ftp://example.com')).toBeNull();
    expect(normalizeOrigin('not a url')).toBeNull();
    expect(normalizeOrigin('')).toBeNull();
  });
});

describe('CATEGORIES / CATEGORY_META', () => {
  it('is exactly the three MVP categories', () => {
    expect(CATEGORIES).toEqual(['stoles', 'caps', 'robes']);
  });

  it('keeps cap sub-categories nested under caps, not top-level', () => {
    expect(CAP_SUBCATEGORIES).toEqual(['cap-velvet', 'cap-crepe']);
    expect(CATEGORIES as readonly string[]).not.toContain('cap-crepe');
    expect(CATEGORIES as readonly string[]).not.toContain('cap-velvet');
  });

  it('has meta for every category', () => {
    for (const c of CATEGORIES) {
      expect(CATEGORY_META[c]).toBeDefined();
      expect(CATEGORY_META[c].slug).toBe(c);
      expect(CATEGORY_META[c].name.length).toBeGreaterThan(0);
      expect(CATEGORY_META[c].plural.length).toBeGreaterThan(0);
      expect(CATEGORY_META[c].blurb.length).toBeGreaterThan(0);
    }
  });

  it('has meta for every cap sub-category', () => {
    for (const c of CAP_SUBCATEGORIES) {
      expect(CAP_SUBCATEGORY_META[c]).toBeDefined();
      expect(CAP_SUBCATEGORY_META[c].slug).toBe(c);
      expect(CAP_SUBCATEGORY_META[c].plural.length).toBeGreaterThan(0);
      expect(CAP_SUBCATEGORY_META[c].blurbAr).toBeTruthy();
    }
  });
});

describe('colors', () => {
  it('has unique ids', () => {
    const ids = colors.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has non-empty names and hex values', () => {
    for (const c of colors) {
      expect(c.name.length).toBeGreaterThan(0);
      expect(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c.hex)).toBe(true);
    }
  });

  it('resolves by id and returns undefined for unknown ids', () => {
    expect(getColor('navy')?.name).toBe('Navy');
    expect(getColor('does-not-exist')).toBeUndefined();
  });

  it('colorsForProduct drops unknown ids', () => {
    const result = colorsForProduct(['navy', 'unknown', 'gold']);
    expect(result.map((c) => c.id)).toEqual(['navy', 'gold']);
  });
});

describe('product data (sample catalogue)', () => {
  it('is non-empty and covers the stoles, caps, and robes categories', () => {
    expect(products.length).toBeGreaterThan(0);
    for (const c of ['stoles', 'caps', 'robes'] as const) {
      expect(byCategory(products, c).length).toBeGreaterThan(0);
    }
  });

  it('validates cleanly (unique slugs, valid categories, known colors, non-empty fields)', () => {
    expect(validateProducts(products)).toEqual([]);
    expect(() => assertValidProducts(products)).not.toThrow();
  });

  it('finds a product by slug', () => {
    expect(findBySlug(products, 'stole-velvet')?.name).toBe('Stole — Velvet');
    expect(findBySlug(products, 'nope')).toBeUndefined();
  });

  it('filters by category', () => {
    const caps = byCategory(products, 'caps');
    expect(caps.length).toBeGreaterThanOrEqual(2);
    for (const p of caps) expect(p.category).toBe('caps');
    // Cap sub-category products are grouped under the single caps category.
    expect(caps.some((p) => p.subcategory === 'cap-crepe')).toBe(true);
    expect(caps.some((p) => p.subcategory === 'cap-velvet')).toBe(true);
  });
});

describe('validateProducts — negative cases', () => {
  // Helpers to build a catalogue entry that is intentionally invalid. Because
  // `Product`'s required fields are typed as required, the helpers type-cast
  // so the broken field can be supplied without fighting the type system.
  const invalid = (overrides: object): Product[] =>
    [({ ...products[0], ...overrides }) as Product];

  it('flags duplicate slugs', () => {
    const bad = [
      { ...products[0], slug: 'x' },
      { ...products[1], slug: 'x' },
    ] as Product[];
    expect(validateProducts(bad).some((e) => e.message.includes('duplicate'))).toBe(true);
  });

  it('flags unknown color references', () => {
    const bad = invalid({ colorIds: ['navy', 'made-up'] });
    expect(validateProducts(bad).some((e) => e.message.includes('unknown color'))).toBe(true);
  });

  it('flags invalid categories', () => {
    const bad = invalid({ category: 'shoes' as never });
    expect(validateProducts(bad).some((e) => e.message.includes('invalid category'))).toBe(true);
  });

  it('flags empty required fields', () => {
    const bad = invalid({ name: '' });
    expect(validateProducts(bad).some((e) => e.message.includes('name is empty'))).toBe(true);
  });

  it('flags non-root-relative image paths', () => {
    const bad = invalid({ image: 'images/products/x.png' });
    expect(validateProducts(bad).some((e) => e.message.includes('not root-relative'))).toBe(true);
  });

  it('throws a readable error via assertValidProducts', () => {
    const bad = invalid({ colorIds: ['nope'] });
    expect(() => assertValidProducts(bad)).toThrow(/Invalid product catalogue/);
  });
});

describe('head helper', () => {
  it('builds an absolute URL from the configured origin (locale-prefixed)', () => {
    expect(absoluteUrl('/', 'en')).toBe('https://yaraembroidery.com/graduation/en/');
    expect(absoluteUrl('/', 'ar')).toBe('https://yaraembroidery.com/graduation/ar/');
    expect(absoluteUrl('/products/velvet-stole', 'en')).toBe(
      'https://yaraembroidery.com/graduation/en/products/velvet-stole',
    );
  });

  it('resolves head tags with title, description, and OG tags', () => {
    const block = head({
      title: 'Test Title',
      description: 'Test description',
      path: '/en/test',
    });
    expect(block).toContain('<title>Test Title</title>');
    expect(block).toMatch(/<meta name="description" content="Test description"/i);
    expect(block).toMatch(/property="og:title"/i);
    expect(block).toMatch(/property="og:description"/i);
    expect(block).toMatch(/<link\b[^>]*rel="canonical"/i);
  });

  it('falls back to the site default title and description when empty', () => {
    const block = head({ title: '', description: '', path: '/en/' });
    expect(block).toContain(site.seo.title);
    expect(block).toMatch(/<meta name="description" content="[^"]+"/i);
  });
});

describe('SEO URL helpers', () => {
  const first = products[0] as Product;

  it('builds an absolute product URL from a valid origin', () => {
    expect(productUrl(first, 'https://example.com')).toBe(
      `https://example.com/graduation/products/${first.slug}`,
    );
  });

  it('returns null for an invalid origin', () => {
    expect(productUrl(first, 'not a url')).toBeNull();
  });

  it('uses the configured SITE_ORIGIN for productSeoUrl (locale-prefixed)', () => {
    expect(productSeoUrl(first.slug, 'en')).toContain('/graduation/en/products/');
    expect(productSeoUrl(first.slug, 'ar')).toContain('/graduation/ar/products/');
  });

  it('uses the configured SITE_ORIGIN for categorySeoUrl (locale-prefixed)', () => {
    expect(categorySeoUrl('stoles', 'en')).toContain('/graduation/en/shop/stoles');
    expect(categorySeoUrl('stoles', 'ar')).toContain('/graduation/ar/shop/stoles');
  });
});
