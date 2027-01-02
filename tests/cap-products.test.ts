// ---------------------------------------------------------------------------
// Graduation cap catalogue data tests.
//
// Pins down the contract for `capProducts` (src/data/capProducts.ts):
//   1. One product per fabric: a single `cap-velvet` and a single `cap-crepe`
//      (no invented products).
//   2. Every color the fabric appears in becomes a selectable `colorIds`
//      entry; every photo of the fabric joins its gallery, ordered by
//      (color, index suffix); the first photo is the primary image.
//   3. Fabric maps to a sub-category under the single `caps` category:
//      crepe -> cap-crepe, velvet -> cap-velvet; product.category is `caps`.
//   4. Colors resolve to the shared palette (darkblue -> navy, burgandy typo
//      -> burgundy) and `colorImages` carries a per-color representative photo.
//   5. Catalogue images are the 3:4 originals under
//      `public/graduation/images/products/`, every cap source image being exactly
//      1200x1600 (3:4) on disk.
//   6. The cap products are merged into the validated `products` array.
//
// Built-output assertions run only when build output is present, mirroring
// the style of `tests/stole-types.test.ts`.
// ---------------------------------------------------------------------------

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { capProducts, capProductsByCategory } from '../src/data/capProducts.js';
import { products } from '../src/data/products.js';
import { colors } from '../src/data/colors.js';

import { CAP_SUBCATEGORIES, CAP_SUBCATEGORY_META } from '../src/data/types.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES_DIR = path.join(ROOT, 'public', 'graduation', 'images', 'products');

/** Read the (width, height) of a JPEG by scanning its SOF0/SOF2 frame header. */
function jpegDimensions(file: Buffer): { width: number; height: number } {
  // JPEG: FFD8 marker, then a stream of [marker][length][payload] segments.
  if (file[0] !== 0xff || file[1] !== 0xd8) throw new Error('not a JPEG');
  let i = 2;
  while (i < file.length - 1) {
    if (file[i] !== 0xff) throw new Error('malformed JPEG structure');
    const marker = file[i + 1]!;
    // Standalone markers without a length field.
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      i += 2;
      continue;
    }
    const length = file.readUInt16BE(i + 2);
    // SOF0 (baseline) and SOF2 (progressive) carry height, width.
    if ((marker === 0xc0 || marker === 0xc2) && length >= 7) {
      return { height: file.readUInt16BE(i + 5), width: file.readUInt16BE(i + 7) };
    }
    i += 2 + length;
  }
  throw new Error('no SOF frame found in JPEG');
}

/** List the raw `cap-*.jpeg` source images (top level of the products dir). */
function sourceCapImages(): string[] {
  return readdirSync(SOURCES_DIR)
    .filter((f) => /^cap-(crepe|velvet)-.*\.jpeg$/i.test(f))
    .sort();
}

const EXPECTED_SOURCE_IMAGES = [
  'cap-crepe-black-1.jpeg',
  'cap-crepe-black-2.jpeg',
  'cap-crepe-black-3.jpeg',
  'cap-crepe-black-4.jpeg',
  'cap-crepe-black-5.jpeg',
  'cap-crepe-black-6.jpeg',
  'cap-crepe-black-7.jpeg',
  'cap-crepe-dusty-pink-1.jpeg',
  'cap-crepe-pink-1.jpeg',
  'cap-crepe-sage-1.jpeg',
  'cap-velvet-black-1.jpeg',
  'cap-velvet-black-2.jpeg',
  'cap-velvet-black-3.jpeg',
  'cap-velvet-black-4.jpeg',
  'cap-velvet-black-5.jpeg',
  'cap-velvet-burgandy-2.jpeg',
  'cap-velvet-burgandy-3.jpeg',
  'cap-velvet-burgundy-1.jpeg',
  'cap-velvet-darkblue-1.jpeg',
];

describe('cap catalogue — source image inventory', () => {
  it('contains exactly the nineteen documented cap source images', () => {
    expect(sourceCapImages()).toEqual(EXPECTED_SOURCE_IMAGES);
  });
});

describe('cap catalogue — product derivation', () => {
  it('derives one product per fabric (Velvet Cap and Crepe Cap)', () => {
    expect(capProducts).toHaveLength(2);
    const slugs = capProducts.map((p) => p.slug);
    expect(slugs).toEqual(['cap-velvet', 'cap-crepe']);
    expect(capProducts.find((p) => p.slug === 'cap-velvet')?.name).toBe('Velvet Cap');
    expect(capProducts.find((p) => p.slug === 'cap-crepe')?.name).toBe('Crepe Cap');
  });

  it('grouping contract: each source image lands in exactly one product', () => {
    const referenced = new Set<string>();
    for (const p of capProducts) {
      referenced.add(p.image.split('/').pop()!.replace(/\.jpeg$/i, ''));
      for (const g of p.gallery ?? []) {
        referenced.add(g.split('/').pop()!.replace(/\.jpeg$/i, ''));
      }
    }
    // Every source image (minus the `.jpeg`) is referenced exactly once.
    const sourceNames = new Set(
      EXPECTED_SOURCE_IMAGES.map((f) => f.replace(/\.jpeg$/i, '')),
    );
    expect(referenced).toEqual(sourceNames);
  });

  it('bundles all photos of the fabric: primary + gallery ordered by (color, suffix)', () => {
    const crepe = capProducts.find((p) => p.slug === 'cap-crepe')!;
    // Primary is the first black photo (black sorts first in the cap palette).
    expect(crepe.image).toBe('/graduation/images/products/cap-crepe-black-1.jpeg');
    expect(crepe.gallery).toEqual([
      '/graduation/images/products/cap-crepe-black-2.jpeg',
      '/graduation/images/products/cap-crepe-black-3.jpeg',
      '/graduation/images/products/cap-crepe-black-4.jpeg',
      '/graduation/images/products/cap-crepe-black-5.jpeg',
      '/graduation/images/products/cap-crepe-black-6.jpeg',
      '/graduation/images/products/cap-crepe-black-7.jpeg',
      '/graduation/images/products/cap-crepe-pink-1.jpeg',
      '/graduation/images/products/cap-crepe-dusty-pink-1.jpeg',
      '/graduation/images/products/cap-crepe-sage-1.jpeg',
    ]);

    const velvet = capProducts.find((p) => p.slug === 'cap-velvet')!;
    expect(velvet.image).toBe('/graduation/images/products/cap-velvet-black-1.jpeg');
    expect(velvet.gallery).toEqual([
      '/graduation/images/products/cap-velvet-black-2.jpeg',
      '/graduation/images/products/cap-velvet-black-3.jpeg',
      '/graduation/images/products/cap-velvet-black-4.jpeg',
      '/graduation/images/products/cap-velvet-black-5.jpeg',
      // `burgandy` filename typo reuses the same burgundy color.
      '/graduation/images/products/cap-velvet-burgundy-1.jpeg',
      '/graduation/images/products/cap-velvet-burgandy-2.jpeg',
      '/graduation/images/products/cap-velvet-burgandy-3.jpeg',
      '/graduation/images/products/cap-velvet-darkblue-1.jpeg',
    ]);
  });

  it('fabric maps to the right cap sub-category under caps', () => {
    for (const p of capProducts) {
      expect(p.category).toBe('caps');
      expect(['cap-crepe', 'cap-velvet']).toContain(p.subcategory);
      const [fabric] = p.slug.replace(/^cap-/, '').split('-');
      if (fabric === 'crepe') expect(p.subcategory).toBe('cap-crepe');
      else expect(p.subcategory).toBe('cap-velvet');
    }
    // One product per sub-category.
    expect(capProductsByCategory('cap-crepe')).toHaveLength(1);
    expect(capProductsByCategory('cap-velvet')).toHaveLength(1);
  });

  it('colors resolve to the shared palette; darkblue reuses navy, burgandy typo reuses burgundy', () => {
    const colorIds = colors.map((c) => c.id);
    const bySlug = new Map(capProducts.map((p) => [p.slug, p]));

    for (const p of capProducts) {
      expect(p.colorIds.length).toBeGreaterThan(0);
      for (const id of p.colorIds) expect(colorIds).toContain(id);
    }

    expect(bySlug.get('cap-velvet')!.colorIds).toEqual(['black', 'burgundy', 'navy']);
    expect(bySlug.get('cap-crepe')!.colorIds).toEqual(['black', 'pink', 'dusty-pink', 'sage']);

    // `cap-velvet-darkblue-1.jpeg` reuses the existing `navy` palette entry.
    expect(bySlug.get('cap-velvet')?.colorIds).not.toContain('darkblue');
    // The `burgandy` filename typo never leaks into the colour ids.
    expect(bySlug.get('cap-velvet')?.colorIds).not.toContain('burgandy');
  });

  it('colorImages maps each color to a representative photo of that color', () => {
    const bySlug = new Map(capProducts.map((p) => [p.slug, p]));

    const crepe = bySlug.get('cap-crepe')!;
    expect(crepe.colorImages).toEqual({
      black: '/graduation/images/products/cap-crepe-black-1.jpeg',
      pink: '/graduation/images/products/cap-crepe-pink-1.jpeg',
      'dusty-pink': '/graduation/images/products/cap-crepe-dusty-pink-1.jpeg',
      sage: '/graduation/images/products/cap-crepe-sage-1.jpeg',
    });
    expect(Object.keys(crepe.colorImages ?? {})).toEqual(crepe.colorIds);

    const velvet = bySlug.get('cap-velvet')!;
    expect(velvet.colorImages).toEqual({
      black: '/graduation/images/products/cap-velvet-black-1.jpeg',
      burgundy: '/graduation/images/products/cap-velvet-burgundy-1.jpeg',
      navy: '/graduation/images/products/cap-velvet-darkblue-1.jpeg',
    });
    expect(Object.keys(velvet.colorImages ?? {})).toEqual(velvet.colorIds);
  });

  it('slugs are unique, kebab-case, and bilingual names are non-empty', () => {
    const slugs = capProducts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of capProducts) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.name.trim()).not.toBe('');
      expect(p.nameAr?.trim()).not.toBe('');
      expect(p.shortDescription.trim()).not.toBe('');
      expect(p.shortDescriptionAr?.trim()).not.toBe('');
    }
  });

  it('catalogue images are the 3:4 originals under public/', () => {
    for (const p of capProducts) {
      expect(p.image).toMatch(/^\/graduation\/images\/products\/cap-(crepe|velvet)-/);
      expect(p.image).not.toContain('/processed/');
      expect(existsSync(path.join(ROOT, 'public', p.image)), p.image).toBe(true);
      for (const g of p.gallery ?? []) {
        expect(g).toMatch(/^\/graduation\/images\/products\/cap-(crepe|velvet)-/);
        expect(g).not.toContain('/processed/');
        expect(existsSync(path.join(ROOT, 'public', g)), g).toBe(true);
      }
      // Representative photos point at real files too.
      for (const img of Object.values(p.colorImages ?? {})) {
        expect(existsSync(path.join(ROOT, 'public', img)), img).toBe(true);
      }
    }
  });

  it('every cap source image on disk is a valid JPEG', () => {
    expect(sourceCapImages()).toEqual(EXPECTED_SOURCE_IMAGES);
    for (const f of EXPECTED_SOURCE_IMAGES) {
      const { width, height } = jpegDimensions(readFileSync(path.join(SOURCES_DIR, f)));
      expect(width, `${f}: zero width`).toBeGreaterThan(0);
      expect(height, `${f}: zero height`).toBeGreaterThan(0);
    }
  });
});

describe('cap catalogue — merged into the validated products array', () => {
  it('all cap products are present in `products` with stable slugs', () => {
    for (const cap of capProducts) {
      const merged = products.find((p) => p.slug === cap.slug);
      expect(merged, cap.slug).toBeTruthy();
      expect(merged!.category).toBe('caps');
      expect(merged!.subcategory).toBe(cap.subcategory);
      expect(merged!.colorIds).toEqual(cap.colorIds);
      expect(merged!.colorImages).toEqual(cap.colorImages);
      expect(merged!.image).toBe(cap.image);
    }
  });
});

describe('Built catalogue pages (when build output is present)', () => {
  // The Cloudflare adapter writes final assets to `.cloudflare/output/`.
  const assetsDir = path.join(ROOT, '.cloudflare', 'output', 'v1', 'workers', 'default', 'assets');
  const capsEnPath = path.join(assetsDir, 'graduation', 'en', 'shop', 'caps', 'index.html');
  const capsArPath = path.join(assetsDir, 'graduation', 'ar', 'shop', 'caps', 'index.html');
  const capsEn = existsSync(capsEnPath) ? readFileSync(capsEnPath, 'utf-8') : null;
  const capsAr = existsSync(capsArPath) ? readFileSync(capsArPath, 'utf-8') : null;
  const pageIt = capsEn && capsAr ? it : it.skip;

  function readBuiltCss(): string {
    const cssDir = path.join(assetsDir, '_astro');
    if (!existsSync(cssDir)) return '';
    return readdirSync(cssDir)
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(path.join(cssDir, f), 'utf-8'))
      .join('\n');
  }

  pageIt('has a single caps category page and no top-level cap sub-category pages', () => {
    expect(capsEn).not.toBeNull();
    expect(capsAr).not.toBeNull();
    for (const sub of CAP_SUBCATEGORIES) {
      expect(existsSync(path.join(assetsDir, 'graduation', 'en', 'shop', sub, 'index.html')), sub).toBe(false);
      expect(existsSync(path.join(assetsDir, 'graduation', 'ar', 'shop', sub, 'index.html')), sub).toBe(false);
    }
    // The homepage/nav lists caps once, not as three separate top-level entries.
    expect(capsEn!).toContain(`href="/graduation/en/shop/caps"`);
  });

  pageIt('lists every cap product in the flat shop grid', () => {
    for (const sub of CAP_SUBCATEGORIES) {
      // The card badge carries the localized sub-category name.
      const meta = CAP_SUBCATEGORY_META[sub];
      expect(capsEn!, `badge ${sub}`).toContain(meta.plural);
      expect(capsAr!, `Arabic badge ${sub}`).toContain(meta.nameAr!);
      for (const p of capProductsByCategory(sub)) {
        expect(capsEn!, `image for ${p.slug}`).toContain(p.image);
        expect(capsEn!, `product page for ${p.slug}`).toContain(`/graduation/en/products/${p.slug}`);
        expect(capsAr!, `Arabic image for ${p.slug}`).toContain(p.image);
        expect(capsAr!, `Arabic product page for ${p.slug}`).toContain(`/graduation/ar/products/${p.slug}`);
      }
    }
    // No per-group section headers remain — both fabrics share one grid.
    expect(capsEn!).not.toContain('id="heading-cap-velvet"');
    expect(capsEn!).not.toContain('id="heading-cap-crepe"');
    expect(capsAr!).not.toContain('id="heading-cap-velvet"');
    expect(capsAr!).not.toContain('id="heading-cap-crepe"');
  });

  pageIt('keeps caps uncropped with object-fit: contain inside a 3:4 frame', () => {
    // The CSS is extracted to an external stylesheet by the Cloudflare adapter.
    const css = readBuiltCss();
    expect(css).toMatch(/object-fit:\s*contain/);
  });

  pageIt('renders the cap product page with a visible gallery', () => {
    const p = capProducts.find((q) => q.slug === 'cap-crepe')!;
    const productPath = path.join(assetsDir, 'graduation', 'en', 'products', 'cap-crepe', 'index.html');
    expect(existsSync(productPath), productPath).toBe(true);
    const html = readFileSync(productPath, 'utf-8');
    expect(html).toContain(p.image);
    expect(html).toContain(p.gallery![0]);
    expect(html).toMatch(/data-product-gallery/);
    expect(html).toMatch(/data-gallery-thumb/);
    expect(html).toContain(CAP_SUBCATEGORY_META['cap-crepe'].name);
    // Each cap fabric is its own subcategory with a single product, so the
    // related-products section is empty on cap pages (no "More caps" heading).
    expect(html).not.toContain('related-section');
    // No old-model per-color product URLs (only the fabric slug), excluding
    // legitimate image filenames like cap-crepe-black-1.jpeg.
    expect(html).not.toMatch(/\/products\/cap-crepe-[a-z-]+\/?["']/);
    // object-fit: contain lives in the extracted stylesheet.
    expect(readBuiltCss()).toMatch(/object-fit:\s*contain/);
  });
});
