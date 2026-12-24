// ---------------------------------------------------------------------------
// Shared domain types for the product catalogue.
// ---------------------------------------------------------------------------

export const CATEGORIES = ['stoles', 'caps', 'robes'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface CategoryMeta {
  slug: Category;
  /** Display name, singular (used in copy such as "Browse stoles"). */
  name: string;
  /** Display name, plural (used as the catalogue heading). */
  plural: string;
  /** One-sentence description shown on the category page. */
  blurb: string;
  /** Arabic display name, singular. */
  nameAr?: string;
  /** Arabic display name, plural. */
  pluralAr?: string;
  /** Arabic one-sentence description. */
  blurbAr?: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  stoles: {
    slug: 'stoles',
    name: 'Stole',
    plural: 'Stoles',
    blurb:
      'Graduation stoles and sashes in crepe, satin and velvet, ready for custom embroidery.',
    nameAr: 'ستول',
    pluralAr: 'ستولات',
    blurbAr:
      'ستولات تخرج من القماش الكريب والساتان والمخمل، جاهزة للتطريز حسب الطلب.',
  },
  caps: {
    slug: 'caps',
    name: 'Cap',
    plural: 'Caps',
    blurb:
      'Graduation caps and mortarboards in classic and contemporary styles.',
    nameAr: 'قبعة',
    pluralAr: 'قبّعات',
    blurbAr: 'قبّعات تخرج وعملات أكاديمية بقطع كلاسيكية وعصرية.',
  },
  robes: {
    slug: 'robes',
    name: 'Robe',
    plural: 'Robes',
    blurb:
      'Graduation gowns and robes, including faculty, doctoral and academic styles.',
    nameAr: 'روب',
    pluralAr: 'أرواب',
    blurbAr:
      'أرواب تخرج وألبسة أكاديمية تشمل أرواب أعضاء هيئة التدريس والدكتوراه.',
  },
};

export interface Color {
  /** Stable id referenced by products (e.g. "royal-blue"). */
  id: string;
  /** Human-readable name exposed to screen readers (e.g. "Royal Blue"). */
  name: string;
  /** CSS hex color used for swatches (e.g. "#1F3B8B"). */
  hex: string;
  /** Arabic display name. */
  nameAr?: string;
}

export interface Product {
  /** Stable, unique URL slug (lowercase kebab-case recommended). */
  slug: string;
  name: string;
  /** Arabic product name. */
  nameAr?: string;
  category: Category;
  /**
   * Product type. For stoles this is the fabric (e.g. "Crepe", "Satin",
   * "Velvet"); for caps and robes it is the style (e.g. "Mortarboard",
   * "Doctoral").
   */
  type: string;
  /** Arabic product type. */
  typeAr?: string;
  shortDescription: string;
  /** Arabic short description. */
  shortDescriptionAr?: string;
  description?: string;
  /** Arabic long description. */
  descriptionAr?: string;
  /** Root-relative path to the main image under `public/`. */
  image: string;
  /** Optional additional gallery images. */
  gallery?: string[];
  /** Ids of colors available for this product (must exist in the catalogue). */
  colorIds: string[];
  price?: number;
  currency?: string;
  featured?: boolean;
  availabilityLabel?: string;
  /** Arabic availability label. */
  availabilityLabelAr?: string;
}

export interface ValidationError {
  /** Product slug when applicable. */
  productSlug?: string;
  message: string;
}
