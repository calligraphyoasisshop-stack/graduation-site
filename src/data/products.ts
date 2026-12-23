import { assetPath, normalizeOrigin } from '../utils/paths.js';
import { SITE_ORIGIN } from '../config/site.js';
import type { Product, ValidationError } from './types.js';
import { CATEGORIES } from './types.js';
import { colors } from './colors.js';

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

export function productSeoUrl(slug: string): string | null {
  if (!SITE_URL) return null;
  return `${SITE_URL}/products/${slug}`;
}

export function categorySeoUrl(slug: string): string | null {
  if (!SITE_URL) return null;
  return `${SITE_URL}/shop/${slug}`;
}

export function homeSeoUrl(): string | null {
  return SITE_URL;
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
    slug: 'faculty-stole',
    name: 'Faculty Stole',
    category: 'stoles',
    type: 'Faculty',
    shortDescription: 'A classic faculty stole with embroidered border.',
    description:
      'A traditional faculty stole with a wide embroidered border and adjustable neck opening. Made for university faculties, departments and professional societies.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['navy', 'burgundy', 'forest'],
    featured: true,
    availabilityLabel: 'Sample',
  },
  {
    slug: 'honors-stole',
    name: 'Honor Stole',
    category: 'stoles',
    type: 'Honors',
    shortDescription: 'An academic honors stole in your institution colors.',
    description:
      'An honors stole in solid institutional colors with a satin finish. Ideal for cum laude, magna cum laude, summa cum laude and society recognition.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['gold', 'navy', 'royal-blue'],
    featured: true,
    availabilityLabel: 'Sample',
  },
  {
    slug: 'society-stole',
    name: 'Society Stole',
    category: 'stoles',
    type: 'Society',
    shortDescription: 'A society stole with woven insignia band.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['crimson', 'gold', 'ivory'],
    availabilityLabel: 'Sample',
  },
  {
    slug: 'classic-mortarboard',
    name: 'Classic Mortarboard Cap',
    category: 'caps',
    type: 'Mortarboard',
    shortDescription: 'A classic four-tasselled mortarboard in deep navy.',
    description:
      'The standard graduation cap with a stiff, flat board and an adjustable inner band. Supplied with a matching tassel and button.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['navy', 'black', 'ivory'],
    featured: true,
    availabilityLabel: 'Sample',
  },
  {
    slug: 'executive-cap',
    name: 'Executive Cap',
    category: 'caps',
    type: 'Executive',
    shortDescription: 'A sleek, low-profile executive style cap.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['navy', 'black'],
    availabilityLabel: 'Sample',
  },
  {
    slug: 'bachelors-gown',
    name: "Bachelor's Gown",
    category: 'robes',
    type: "Bachelor's",
    shortDescription: "A classic bachelor's gown with full front opening.",
    description:
      'A standard bachelor\u2019s gown with a full front opening and a comfortable, breathable weave. A versatile choice for most undergraduate ceremonies.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['black', 'navy', 'burgundy'],
    featured: true,
    availabilityLabel: 'Sample',
  },
  {
    slug: 'doctoral-gown',
    name: 'Doctoral Gown',
    category: 'robes',
    type: 'Doctoral',
    shortDescription: 'A doctoral gown with the traditional velvet panel.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['black', 'royal-blue', 'burgundy', 'gold'],
    availabilityLabel: 'Sample',
  },
  {
    slug: 'masters-gown',
    name: "Master's Gown",
    category: 'robes',
    type: "Master's",
    shortDescription: "A master's gown with a subtle satin lining.",
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['black', 'navy', 'forest'],
    availabilityLabel: 'Sample',
  },
];
