import { assetPath, normalizeOrigin } from '../utils/paths.js';
import { SITE_ORIGIN } from '../config/site.js';
import type { Product, ValidationError } from './types.js';
import { CAP_SUBCATEGORIES, CATEGORIES } from './types.js';
import { colors } from './colors.js';
import { capProducts } from './capProducts.js';
import { stoleProducts } from './stoleProducts.js';

/**
 * Build the absolute URL for a product page, for SEO / Open Graph metadata.
 * Returns `null` when the configured origin is not a valid absolute URL.
 *
 *   productUrl(product, 'https://example.com') => 'https://example.com/products/slug'
 */
export function productUrl(product: Pick<Product, 'slug'>, origin: string): string | null {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return null;
  return `${normalized}/products/${product.slug}`;
}

export const SITE_URL = normalizeOrigin(SITE_ORIGIN);

function localePrefix(locale?: string): string {
  if (!locale) return '';
  return `/${locale}`;
}

export function productSeoUrl(slug: string, locale?: string): string | null {
  if (!SITE_URL) return null;
  return `${SITE_URL}${localePrefix(locale)}/products/${slug}`;
}

export function categorySeoUrl(slug: string, locale?: string): string | null {
  if (!SITE_URL) return null;
  return `${SITE_URL}${localePrefix(locale)}/shop/${slug}`;
}

export function homeSeoUrl(locale?: string): string | null {
  if (!SITE_URL) return null;
  if (!locale) return SITE_URL;
  return `${SITE_URL}/${locale}/`;
}

/**
 * Validate the product catalogue against the shared color catalogue.
 *
 * Rules:
 *  - required display fields are non-empty
 *  - slugs are unique and well-formed
 *  - categories are valid
 *  - referenced color ids exist
 *  - image / gallery paths are root-relative and point under `public/`
 */
export function validateProducts(products: Product[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const seen = new Set<string>();

  for (const p of products) {
    const tag = p.slug || '(no slug)';

    // Required non-empty fields.
    if (!p.slug || p.slug.trim() === '') errors.push({ productSlug: tag, message: 'slug is empty' });
    if (!p.name || p.name.trim() === '') errors.push({ productSlug: tag, message: 'name is empty' });
    if (!p.shortDescription || p.shortDescription.trim() === '')
      errors.push({ productSlug: tag, message: 'shortDescription is empty' });
    if (!p.image || p.image.trim() === '') errors.push({ productSlug: tag, message: 'image is empty' });

    // Slug format.
    if (p.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug))
      errors.push({ productSlug: tag, message: `slug "${p.slug}" is not lowercase kebab-case` });

    // Unique slugs.
    if (p.slug) {
      if (seen.has(p.slug)) errors.push({ productSlug: tag, message: `duplicate slug "${p.slug}"` });
      seen.add(p.slug);
    }

    // Valid category.
    if (!(CATEGORIES as readonly string[]).includes(p.category))
      errors.push({ productSlug: tag, message: `invalid category "${p.category}"` });

    // Valid optional sub-category.
    if (
      p.subcategory &&
      !(CAP_SUBCATEGORIES as readonly string[]).includes(p.subcategory)
    )
      errors.push({
        productSlug: tag,
        message: `invalid subcategory "${p.subcategory}"`,
      });

    // Color references.
    const validIds = new Set(colors.map((c) => c.id));
    for (const id of p.colorIds ?? []) {
      if (!validIds.has(id))
        errors.push({ productSlug: tag, message: `references unknown color id "${id}"` });
    }

    // Image paths must be root-relative.
    for (const path of [p.image, ...(p.gallery ?? [])]) {
      if (path && !path.startsWith('/'))
        errors.push({ productSlug: tag, message: `image path "${path}" is not root-relative` });
    }
  }

  return errors;
}

/**
 * Asserts the catalogue is valid. Throws with a readable report when it is not.
 * Use at the call-site before rendering (e.g. in the catalogue index).
 */
export function assertValidProducts(products: Product[]): void {
  const errors = validateProducts(products);
  if (errors.length > 0) {
    const report = errors
      .map((e) => `  - ${e.productSlug ? `[${e.productSlug}] ` : ''}${e.message}`)
      .join('\n');
    throw new Error(`Invalid product catalogue:\n${report}`);
  }
}

export function findBySlug(products: Product[], slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function byCategory(products: Product[], category: Product['category']): Product[] {
  return products.filter((p) => p.category === category);
}

export function featuredOf(products: Product[]): Product[] {
  return products.filter((p) => p.featured);
}

/**
 * The sample catalogue. Every entry is clearly demonstration content and must
 * not be presented as confirmed inventory (see `site.sampleContentNote`).
 */
export const products: Product[] = [
  {
    slug: 'robe-black',
    name: 'Robe — Black',
    nameAr: 'روب — أسود',
    category: 'robes',
    type: 'Ceremony',
    typeAr: 'حفل',
    shortDescription: 'A classic black ceremony robe.',
    shortDescriptionAr: 'روب حفل كلاسيكي بلون أسود.',
    description:
      'A timeless black ceremony robe with a comfortable, breathable weave. A versatile choice for graduation ceremonies and formal occasions.',
    descriptionAr:
      'روب حفل أسود كلاسيكي بنسيج مريح يسمح بالتهوية. اختيار متعدّد الاستخدام لحفلات التخرج والمناسبات الرسميّة.',
    image: assetPath('images/products/robe-black-1.jpeg'),
    colorIds: ['black'],
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'robe-pink',
    name: 'Robe — Pink',
    nameAr: 'روب — زهر',
    category: 'robes',
    type: 'Ceremony',
    typeAr: 'حفل',
    shortDescription: 'A soft pink ceremony robe.',
    shortDescriptionAr: 'روب حفل بلون زهر ناعم.',
    description:
      'A soft pink ceremony robe with a comfortable, breathable weave. A distinctive choice for graduation ceremonies and formal occasions.',
    descriptionAr:
      'روب حفل زهر ناعم بنسيج مريح يسمح بالتهوية. اختيار مميز لحفلات التخرج والمناسبات الرسميّة.',
    image: assetPath('images/products/robe-pink-1.jpeg'),
    colorIds: ['pink'],
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },

  // Graduation stole catalogue — derived from the `stole-*.jpeg` source
  // images; see `stoleProducts.ts` for the convention.
  ...stoleProducts,

  // Graduation cap catalogue (Crepe Caps / Velvet Caps) — derived from the
  // `cap-*.jpeg` source images; see `capProducts.ts` for the convention.
  ...capProducts,
];
