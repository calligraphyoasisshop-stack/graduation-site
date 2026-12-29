// ---------------------------------------------------------------------------
// Graduation cap catalogue — grouped under the single top-level `caps`
// category, with Crepe Caps and Velvet Caps as sub-categories.
//
// Products are derived deterministically from the image filenames:
//
//   cap-<fabric>-<color>-N.jpeg
//
// - one product per fabric: a single `cap-velvet` and a single `cap-crepe`
// - every color the fabric appears in becomes a selectable `colorIds` entry
// - all photos of that fabric join the product's gallery, ordered by
//   (color, index suffix); the first photo is the primary image
// - the index suffix `-N` is always present, even for single-photo colors
// - `subcategory` maps under `caps`: crepe -> `cap-crepe`, velvet -> `cap-velvet`
// - `colorImages` maps each color id to a representative photo of that color
//   so the product page can show the right picture when a color is selected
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
// pick up further `cap-<fabric>-<color>-N.jpeg` files added later.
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
// so all burgundy photos join the same product.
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

type Fabric = 'crepe' | 'velvet';

interface ParsedImage {
  fabric: Fabric;
  colorName: string;
  colorId: string;
  suffix: number;
  file: string;
}

function parseImageName(name: string): ParsedImage | null {
  const match = /^(cap)-(crepe|velvet)-([a-z0-9]+(?:-[a-z0-9]+)*?)(?:-(\d+))?\.jpeg$/i.exec(name);
  if (!match) return null;
  const fabric = (match[2] ?? '').toLowerCase() as Fabric;
  if (!FABRIC_SUBCATEGORY[fabric]) return null;
  const colorName = (match[3] ?? '').toLowerCase();
  const colorId = COLOR_BY_NAME[colorName];
  if (!colorId) return null; // known palette only — never invent colors
  return {
    fabric,
    colorName,
    colorId,
    suffix: match[4] ? Number(match[4]) : 1,
    file: name,
  };
}

// Order of the fabric products in the catalogue (velvet first).
const FABRIC_ORDER: Fabric[] = ['velvet', 'crepe'];

// Reuse the shared palette entries as the canonical per-color sort order so
// color swatches line up across products.
const PALETTE_ORDER: string[] = [
  'black',
  'burgundy',
  'navy',
  'pink',
  'dusty-pink',
  'sage',
];

function paletteRank(id: string): number {
  const rank = PALETTE_ORDER.indexOf(id);
  return rank === -1 ? PALETTE_ORDER.length : rank;
}

/**
 * Group raw filenames into one product per fabric. Each product lists every
 * resolved palette color the fabric appears in and bundles all of the
 * fabric's photos into a gallery, ordered by (color, index suffix).
 * `colorImages` maps each color id to the first photo of that color.
 */
function deriveProducts(images: string[]): Product[] {
  const groups = new Map<Fabric, Map<string, ParsedImage[]>>();
  for (const image of images) {
    const parsed = parseImageName(image);
    if (!parsed) continue;
    const byColor = groups.get(parsed.fabric) ?? new Map<string, ParsedImage[]>();
    const photos = byColor.get(parsed.colorId) ?? [];
    photos.push(parsed);
    byColor.set(parsed.colorId, photos);
    groups.set(parsed.fabric, byColor);
  }

  const products: Product[] = [];
  for (const fabric of FABRIC_ORDER) {
    const byColor = groups.get(fabric);
    if (!byColor || byColor.size === 0) continue;

    // Colors in palette order (one group per color id — no dupes).
    const colorIds = [...byColor.keys()].sort(
      (a, b) => paletteRank(a) - paletteRank(b) || a.localeCompare(b),
    );

    // All photos of the fabric, ordered by (color, suffix) for a stable gallery.
    const allPhotos: ParsedImage[] = [];
    for (const colorId of colorIds) {
      for (const photo of [...(byColor.get(colorId) ?? [])].sort((a, b) => a.suffix - b.suffix)) {
        allPhotos.push(photo);
      }
    }
    const first = allPhotos[0];
    if (!first) continue;

    // First photo of each color, for the product page's color→image swap.
    const colorImages: Record<string, string> = {};
    for (const colorId of colorIds) {
      const photos = byColor.get(colorId) ?? [];
      const representative = [...photos].sort((a, b) => a.suffix - b.suffix)[0];
      if (representative) colorImages[colorId] = assetPath(`images/products/${representative.file}`);
    }

    const imageNames = allPhotos.map((o) => o.file.replace(/\.jpeg$/i, ''));
    const slug = `cap-${fabric}`;

    products.push({
      slug,
      name: `${TEXT.type.en[fabric]} Cap`,
      nameAr: `قبعة ${TEXT.type.ar[fabric]}`,
      category: 'caps',
      subcategory: FABRIC_SUBCATEGORY[fabric],
      type: TEXT.type.en[fabric],
      typeAr: TEXT.type.ar[fabric],
      shortDescription: TEXT.description.en[fabric],
      shortDescriptionAr: TEXT.description.ar[fabric],
      image: assetPath(`images/products/${imageNames[0]}.jpeg`),
      gallery: imageNames.slice(1).map((n) => assetPath(`images/products/${n}.jpeg`)),
      colorIds,
      colorImages,
      availabilityLabel: 'Sample',
      availabilityLabelAr: 'عيّنة',
    });
  }

  return products as (Product & { nameAr: string; shortDescriptionAr: string })[];
}

/**
 * The graduation cap catalogue — one product per fabric (a Velvet Cap and a
 * Crepe Cap) derived from the source images. See the file header for the
 * naming convention.
 */
export const capProducts: Product[] = deriveProducts(SOURCE_IMAGES);

/** Cap products belonging to one sub-category (`cap-crepe` or `cap-velvet`). */
export function capProductsByCategory(category: CapSubcategory): Product[] {
  return capProducts.filter((product) => product.subcategory === category);
}

/** The two cap sub-categories, in catalogue order. */
export const capSubcategories: readonly CapSubcategory[] = CAP_SUBCATEGORIES;
