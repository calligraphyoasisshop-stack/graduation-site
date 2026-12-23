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
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  stoles: {
    slug: 'stoles',
    name: 'Stole',
    plural: 'Stoles',
    blurb:
      'Honor stoles and academic sashes that mark honors, majors, societies and achievements.',
  },
  caps: {
    slug: 'caps',
    name: 'Cap',
    plural: 'Caps',
    blurb:
      'Graduation caps and mortarboards in classic and contemporary styles.',
  },
  robes: {
    slug: 'robes',
    name: 'Robe',
    plural: 'Robes',
    blurb:
      'Graduation gowns and robes, including faculty, doctoral and academic styles.',
  },
};

export interface Color {
  /** Stable id referenced by products (e.g. "royal-blue"). */
  id: string;
  /** Human-readable name exposed to screen readers (e.g. "Royal Blue"). */
  name: string;
  /** CSS hex color used for swatches (e.g. "#1F3B8B"). */
  hex: string;
}

export interface Product {
  /** Stable, unique URL slug (lowercase kebab-case recommended). */
  slug: string;
  name: string;
  category: Category;
  /** Product type, e.g. "Faculty", "Doctoral", "Bachelor's". */
  type: string;
  shortDescription: string;
  description?: string;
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
}

export interface ValidationError {
  /** Product slug when applicable. */
  productSlug?: string;
  message: string;
}
