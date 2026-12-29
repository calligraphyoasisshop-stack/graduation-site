// ---------------------------------------------------------------------------
// Graduation cap catalogue — grouped under the single top-level `caps`
// category, with Crepe Caps and Velvet Caps as sub-categories.
//
// Products are derived deterministically from the image filenames:
//
//   cap-<subcategory>-<color>-N.jpeg
//
// - the base name (without the numeric suffix) identifies one product
// - the first image is the primary; every other `-N` variant joins that
//   product's gallery
// - the index suffix `-N` is always present, even for single-photo products
// - `subcategory` maps under `caps`: crepe -> `cap-crepe`, velvet -> `cap-velvet`
//
// Catalogue images are the 3:4 originals from `public/images/products/`
// so the cap is never cropped.
// ---------------------------------------------------------------------------

import { assetPath } from '../utils/paths.js';
import { CAP_SUBCATEGORIES } from './types.js';
import type { CapSubcategory, Product } from './types.js';

const FABRIC_SUBCATEGORY: Record<'crepe' | 'velvet', CapSubcategory> = {
  crepe: 'cap-crepe',
  velvet: 'cap-velvet',
};

// Filenames that exist on disk. The grouping logic below is generic enough to
// pick up further `cap-<fabric>-<color>[-N].jpeg` files added later.
const SOURCE_IMAGES: string[] = [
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

// Reuse the existing palette: `darkblue` is the same navy the site already
// ships, and the `burgandy` filename typo maps onto the real `burgundy` color
// so all burgundy photos join a single product.
const COLOR_BY_NAME: Record<string, string> = {
  black: 'black',
  'dusty-pink': 'dusty-pink',
  pink: 'pink',
  sage: 'sage',
  burgundy: 'burgundy',
  burgandy: 'burgundy',
  darkblue: 'navy',
};

const TEXT = {
  type: {
    en: { crepe: 'Crepe', velvet: 'Velvet' },
    ar: { crepe: 'كريب', velvet: 'مخمل' },
  },
  color: {
    en: {
      black: 'Black',
      'dusty-pink': 'Dusty Pink',
      pink: 'Pink',
      sage: 'Sage',
      burgundy: 'Burgundy',
      navy: 'Navy Blue',
    },
    ar: {
      black: 'أسود',
      'dusty-pink': 'زهر مغبر',
      pink: 'زهر',
      sage: 'أخضر رمادي',
      burgundy: 'عنّابي',
      navy: 'كحلي',
    },
  },
  description: {
    en: {
      crepe:
        'A crisp, matte-finish mortarboard in a soft crepe texture, ready to be personalized on the undercap.',
      velvet:
        'A plush, light-catching velvet mortarboard with a smooth sheen and a firm, flat top.',
    },
    ar: {
      crepe:
        'قبعة تخرج بقوام كريب ناعم ومظهر مطفي أنيق، جاهزة لتخصيص الجهة الداخلية.',
      velvet:
        'قبعة تخرج بقوام المخمل الفاخر ولمعان ناعم، بوجه علوي مسطح وثابت.',
    },
  },
} as const;

type Locale = 'en' | 'ar';
type Fabric = 'crepe' | 'velvet';

interface ParsedImage {
  fabric: Fabric;
  colorName: string;
  suffix: number;
  file: string;
}

function parseImageName(name: string): ParsedImage | null {
  const match = /^(cap)-(crepe|velvet)-([a-z0-9]+(?:-[a-z0-9]+)*?)(?:-(\d+))?\.jpeg$/i.exec(name);
  if (!match) return null;
  const fabric = (match[2] ?? '').toLowerCase() as Fabric;
  if (!FABRIC_SUBCATEGORY[fabric]) return null;
  const colorName = (match[3] ?? '').toLowerCase();
  return {
    fabric,
    colorName,
    suffix: match[4] ? Number(match[4]) : 1,
    file: name,
  };
}

/**
 * Group raw filenames into one product per `<fabric>-<color>` pair, where the
 * color is the *resolved palette id* (so the `burgandy` filename typo lands in
 * the same group as `burgundy`). Primary = lowest suffix; the rest become the
 * product's gallery.
 */
function deriveProducts(images: string[]): Product[] {
  const groups = new Map<string, { colorName: string; colorId: string; images: ParsedImage[] }>();
  for (const image of images) {
    const parsed = parseImageName(image);
    if (!parsed) continue;
    const colorId = COLOR_BY_NAME[parsed.colorName];
    if (!colorId) continue; // known palette only — never invent colors
    const key = `${parsed.fabric}-${colorId}`;
    const entry = groups.get(key) ?? { colorName: parsed.colorName, colorId, images: [] };
    entry.images.push(parsed);
    groups.set(key, entry);
  }

  const products: Product[] = [];
  for (const [key, entry] of groups) {
    if (entry.images.length === 0) continue;
    const ordered = [...entry.images].sort((a, b) => a.suffix - b.suffix);
    const first = ordered[0];
    if (!first) continue;
    const fabric = first.fabric;
    const colorId = entry.colorId;
    const colorEn = (TEXT.color.en as Record<string, string>)[colorId];
    const colorAr = (TEXT.color.ar as Record<string, string>)[colorId];
    if (!colorEn || !colorAr) continue;
    const imageNames = ordered.map((o) => o.file.replace(/\.jpeg$/i, ''));

    products.push({
      slug: `cap-${key}`,
      name: `${TEXT.type.en[fabric]} Cap — ${colorEn}`,
      nameAr: `قبعة ${TEXT.type.ar[fabric]} — ${colorAr}`,
      category: 'caps',
      subcategory: FABRIC_SUBCATEGORY[fabric],
      type: TEXT.type.en[fabric],
      typeAr: TEXT.type.ar[fabric],
      shortDescription: TEXT.description.en[fabric],
      shortDescriptionAr: TEXT.description.ar[fabric],
      image: assetPath(`images/products/${imageNames[0]}.jpeg`),
      gallery: imageNames.slice(1).map((n) => assetPath(`images/products/${n}.jpeg`)),
      colorIds: [colorId],
      availabilityLabel: 'Sample',
      availabilityLabelAr: 'عيّنة',
    });
  }

  return products.sort((a, b) => a.slug.localeCompare(b.slug)) as (Product & { nameAr: string; shortDescriptionAr: string })[];
}

/**
 * The graduation cap catalogue, one product per fabric/color pair derived from
 * the source images. See the file header for the naming convention.
 */
export const capProducts: Product[] = deriveProducts(SOURCE_IMAGES);

/** Cap products belonging to one sub-category (`cap-crepe` or `cap-velvet`). */
export function capProductsByCategory(category: CapSubcategory): Product[] {
  return capProducts.filter((product) => product.subcategory === category);
}

/**
 * The localized display name of a cap product's color, derived from its
 * filename color segment (falls back to the product name).
 */
export function capColorName(product: Product, locale: Locale): string {
  const colorId = product.colorIds[0];
  if (colorId) {
    const table = (locale === 'ar' ? TEXT.color.ar : TEXT.color.en) as Record<string, string>;
    const label = table[colorId];
    if (label) return label;
  }
  return locale === 'ar' ? (product.nameAr ?? product.name) : product.name;
}

/** The two cap sub-categories, in catalogue order. */
export const capSubcategories: readonly CapSubcategory[] = CAP_SUBCATEGORIES;
