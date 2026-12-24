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
    slug: 'velvet-stole',
    name: 'Velvet Stole',
    nameAr: 'ستول مخملي',
    category: 'stoles',
    type: 'Velvet',
    typeAr: 'مخمل',
    shortDescription: 'A rich velvet stole with contrast embroidery.',
    shortDescriptionAr: 'ستول مخملي فاخر بتطريز متباين الألوان.',
    description:
      'A plush velvet stole with a soft, light-catching pile and a contrast embroidered border. Available in deep black, burgundy and navy, ready for your custom lettering.',
    descriptionAr:
      'ستول مخملي بلمسة ناعمة تعكس الضوء وحواف مطرّزة متباينة اللون. متوفر بالألوان الأسود والعنّابي والكحلي، جاهز للتطريز حسب الطلب.',
    image: assetPath('images/products/standardized/velvet-black.jpeg'),
    gallery: [
      assetPath('images/products/standardized/velvet-burgandy.jpeg'),
      assetPath('images/products/standardized/velvet-darkblue.jpeg'),
    ],
    colorIds: ['black', 'burgundy', 'navy'],
    featured: true,
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'satin-stole',
    name: 'Satin Stole',
    nameAr: 'ستول ساتان',
    category: 'stoles',
    type: 'Satin',
    typeAr: 'ساتان',
    shortDescription: 'A smooth satin stole with a crisp, glossy finish.',
    shortDescriptionAr: 'ستول ساتان بلمسة لامعة وأنيقة.',
    description:
      'A smooth, glossy satin stole with a clean, professional finish. Available in blue, green, pink and white, ready for your custom lettering.',
    descriptionAr:
      'ستول ساتان بلمسة ناعمة ولامعة ومظهر أنيق. متوفر بالألوان الأزرق والأخضر والوردي والأبيض، جاهز للتطريز حسب الطلب.',
    image: assetPath('images/products/standardized/satin-blue.jpeg'),
    gallery: [
      assetPath('images/products/standardized/satin-green.jpeg'),
      assetPath('images/products/standardized/satin-pink.jpeg'),
      assetPath('images/products/standardized/satin-white.jpeg'),
    ],
    colorIds: ['royal-blue', 'forest', 'crimson', 'ivory'],
    featured: true,
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'crepe-stole',
    name: 'Crepe Stole',
    nameAr: 'ستول كريب',
    category: 'stoles',
    type: 'Crepe',
    typeAr: 'كريب',
    shortDescription: 'A matte crepe stole with a soft, elegant drape.',
    shortDescriptionAr: 'ستول كريب بملمس مطفي وقماش ناعم.',
    description:
      'A matte-finish crepe stole with a soft, elegant drape and a clean embroidered border. Available in black and dark blue, ready for your custom lettering.',
    descriptionAr:
      'ستول كريب بلمسة مطفية وقماش ناعم متدلٍّ بأناقة مع حواف مطرّزة. متوفر باللونين الأسود والأزرق الداكن، جاهز للتطريز حسب الطلب.',
    image: assetPath('images/products/standardized/crepe-black.jpeg'),
    gallery: [assetPath('images/products/standardized/crepe-darkblue.jpeg')],
    colorIds: ['black', 'navy'],
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'classic-mortarboard',
    name: 'Classic Mortarboard Cap',
    nameAr: 'قبعة التخرج الكلاسيكية',
    category: 'caps',
    type: 'Mortarboard',
    typeAr: 'مربع',
    shortDescription: 'A classic four-tasselled mortarboard in deep navy.',
    shortDescriptionAr: 'قبعة تخرج كلاسيكية بربعة شنبّات بلون كحلي داكن.',
    description:
      'The standard graduation cap with a stiff, flat board and an adjustable inner band. Supplied with a matching tassel and button.',
    descriptionAr:
      'القبعة القياسية للتخرج بلوحة مربعة صلبة وحزام داخلي قابل للضبط. توفّر مع شنبّة وزر متماثل.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['navy', 'black', 'ivory'],
    featured: true,
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'executive-cap',
    name: 'Executive Cap',
    nameAr: 'قبعة التنفيذيّ',
    category: 'caps',
    type: 'Executive',
    typeAr: 'تنفيذيّ',
    shortDescription: 'A sleek, low-profile executive style cap.',
    shortDescriptionAr: 'قبعة تنفيذية أنيقة منخفضة البروز.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['navy', 'black'],
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'bachelors-gown',
    name: "Bachelor's Gown",
    nameAr: 'روب البكالوريوس',
    category: 'robes',
    type: "Bachelor's",
    typeAr: 'بكالوريوس',
    shortDescription: "A classic bachelor's gown with full front opening.",
    shortDescriptionAr: 'روب بكالوريوس كلاسيكي بفتحة أمامية كاملة.',
    description:
      'A standard bachelor\u2019s gown with a full front opening and a comfortable, breathable weave. A versatile choice for most undergraduate ceremonies.',
    descriptionAr:
      'روب بكالوريوس قياسي بفتحة أمامية كاملة ونسيج مريح يسمح بالتهوية. اختيار متعدّد الاستخدام لأغلب حفلات التخرج الجامعيّة.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['black', 'navy', 'burgundy'],
    featured: true,
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'doctoral-gown',
    name: 'Doctoral Gown',
    nameAr: 'روب الدكتوراه',
    category: 'robes',
    type: 'Doctoral',
    typeAr: 'دكتوراه',
    shortDescription: 'A doctoral gown with the traditional velvet panel.',
    shortDescriptionAr: 'روب دكتوراه بلوحة مخملية تقليدية.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['black', 'royal-blue', 'burgundy', 'gold'],
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
  {
    slug: 'masters-gown',
    name: "Master's Gown",
    nameAr: 'روب الماجستير',
    category: 'robes',
    type: "Master's",
    typeAr: 'ماجستير',
    shortDescription: "A master's gown with a subtle satin lining.",
    shortDescriptionAr: 'روب ماجستير ببطانة ساتان خفيفة.',
    image: assetPath('images/products/placeholder.svg'),
    colorIds: ['black', 'navy', 'forest'],
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
];
