// ---------------------------------------------------------------------------
// Shared domain types for the product catalogue.
// ---------------------------------------------------------------------------

export const CATEGORIES = ['stoles', 'caps', 'robes'] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * Cap sub-categories, grouped under the single top-level `caps` category.
 * Derived from the `cap-<subcategory>-<color>.jpeg` naming convention.
 */
export const CAP_SUBCATEGORIES = ['cap-velvet', 'cap-crepe'] as const;
export type CapSubcategory = (typeof CAP_SUBCATEGORIES)[number];

/** Any catalogue category slug (top-level or cap sub-category). */
export type CatalogueCategory = Category | CapSubcategory;

export interface CategoryMeta {
  slug: CatalogueCategory;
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
    nameAr: 'شال',
    pluralAr: 'شالات',
    blurbAr:
      'شالات تخرج من القماش الكريب والساتان والمخمل، جاهزة للتطريز حسب الطلب.',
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
      'Graduation gowns and robes.',
    nameAr: 'روب',
    pluralAr: 'أرواب',
    blurbAr:
      'أرواب تخرج الدكتوراه.',
  },
};

/** Metas for the two sub-categories shown under the `caps` category. */
export const CAP_SUBCATEGORY_META: Record<CapSubcategory, CategoryMeta> = {
  'cap-crepe': {
    slug: 'cap-crepe',
    name: 'Crepe Cap',
    plural: 'Crepe Caps',
    blurb:
      'Graduation mortarboard caps in matte crepe, ready for custom embroidery.',
    nameAr: 'قبعة كريب',
    pluralAr: 'قبّعات الكريب',
    blurbAr: 'قبّعات تخرج من القماش الكريب المطفي، جاهزة للتطريز حسب الطلب.',
  },
  'cap-velvet': {
    slug: 'cap-velvet',
    name: 'Velvet Cap',
    plural: 'Velvet Caps',
    blurb:
      'Graduation mortarboard caps in soft velvet with a rich, light-catching pile.',
    nameAr: 'قبعة مخمل',
    pluralAr: 'قبّعات المخمل',
    blurbAr: 'قبّعات تخرج من المخمل الناعم بلمسة فاخرة تعكس الضوء.',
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
   * Optional sub-category. Cap products use `cap-crepe` or `cap-velvet` so
   * they appear grouped under the single top-level `caps` category.
   */
  subcategory?: CapSubcategory;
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
  /**
   * Optional per-color representative photo (color id → root-relative path),
   * used by the product page to show a photo of the selected color.
   */
  colorImages?: Record<string, string>;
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
