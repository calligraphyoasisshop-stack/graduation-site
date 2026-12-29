// ---------------------------------------------------------------------------
// Graduation stole catalogue — derived from the `stole-*.jpeg` source images.
//
// Products are derived deterministically from the image filenames:
//
//   stole-<fabric>-<color>-N.jpeg
//
// - the base name (without the numeric suffix) identifies one product
// - the first image is the primary; every other `-N` variant joins that
//   product's gallery
// - the index suffix `-N` is always present, even for single-photo products
//
// Catalogue images are the originals from `public/images/products/`.
// ---------------------------------------------------------------------------

import { assetPath } from '../utils/paths.js';
import type { Product } from './types.js';

const FABRIC: Record<'crepe' | 'satin' | 'velvet', boolean> = {
  crepe: true,
  satin: true,
  velvet: true,
};

// Filenames that exist on disk. The grouping logic below is generic enough to
// pick up further `stole-<fabric>-<color>-N.jpeg` files added later.
const SOURCE_IMAGES: string[] = [
  'stole-crepe-black-1.jpeg',
  'stole-crepe-darkblue-1.jpeg',
  'stole-crepe-dusty-pink-1.jpeg',
  'stole-crepe-pink-1.jpeg',
  'stole-satin-black-1.jpeg',
  'stole-satin-blue-1.jpeg',
  'stole-satin-gold-1.jpeg',
  'stole-satin-green-1.jpeg',
  'stole-satin-green-2.jpeg',
  'stole-satin-pink-1.jpeg',
  'stole-satin-pink-2.jpeg',
  'stole-satin-white-1.jpeg',
  'stole-satin-white-2.jpeg',
  'stole-satin-white-4.jpeg',
  'stole-velvet-black-1.jpeg',
  'stole-velvet-black-2.jpeg',
  'stole-velvet-black-3.jpeg',
  'stole-velvet-black-4.jpeg',
  'stole-velvet-burgandy-1.jpeg',
  'stole-velvet-darkblue-1.jpeg',
];

// Reuse the existing palette. The shared catalogue (see `colors.ts`) has no
// white, so `white`/`gold` map to the closest entries: `ivory` and `gold`.
const COLOR_BY_NAME: Record<string, string> = {
  black: 'black',
  'dusty-pink': 'dusty-pink',
  pink: 'pink',
  navy: 'navy',
  darkblue: 'navy',
  blue: 'royal-blue',
  green: 'forest',
  white: 'ivory',
  gold: 'gold',
  burgundy: 'burgundy',
  burgandy: 'burgundy',
};

const TEXT = {
  type: {
    en: { crepe: 'Crepe', satin: 'Satin', velvet: 'Velvet' },
    ar: { crepe: 'كريب', satin: 'ساتان', velvet: 'مخمل' },
  },
  color: {
    en: {
      black: 'Black',
      'dusty-pink': 'Dusty Pink',
      pink: 'Pink',
      navy: 'Navy Blue',
      'royal-blue': 'Royal Blue',
      forest: 'Forest Green',
      ivory: 'White',
      gold: 'Gold',
      burgundy: 'Burgundy',
    },
    ar: {
      black: 'أسود',
      'dusty-pink': 'زهر مغبر',
      pink: 'زهر',
      navy: 'كحلي',
      'royal-blue': 'أزرق ملكي',
      forest: 'أخضر غابي',
      ivory: 'أبيض',
      gold: 'ذهبي',
      burgundy: 'عنّابي',
    },
  },
  description: {
    en: {
      crepe:
        'A crisp, matte-finish crepe stole with a soft, elegant drape, ready to be personalized with your custom embroidery.',
      satin:
        'A smooth, glossy satin stole with a crisp, professional finish, ready to be personalized with your custom embroidery.',
      velvet:
        'A plush, light-catching velvet stole with a soft sheen, ready to be personalized with your custom embroidery.',
    },
    ar: {
      crepe:
        'شال كريب بقوام ناعم ومظهر مطفي أنيق، متدلٍّ بأناقة، جاهز لتطريز اسمك حسب الطلب.',
      satin:
        'شال ساتان بلمسة ناعمة ولامعة ومظهر أنيق، جاهز لتطريز اسمك حسب الطلب.',
      velvet:
        'شال مخمل بلمسة ناعمة تعكس الضوء ولمعان فاخر، جاهز لتطريز اسمك حسب الطلب.',
    },
  },
} as const;

type Locale = 'en' | 'ar';
type Fabric = 'crepe' | 'satin' | 'velvet';

interface ParsedImage {
  fabric: Fabric;
  colorName: string;
  suffix: number;
  file: string;
}

function parseImageName(name: string): ParsedImage | null {
  const match = /^(stole)-(crepe|satin|velvet)-([a-z0-9]+(?:-[a-z0-9]+)*?)(?:-(\d+))?\.jpeg$/i.exec(name);
  if (!match) return null;
  const fabric = (match[2] ?? '').toLowerCase() as Fabric;
  if (!FABRIC[fabric]) return null;
  const colorName = (match[3] ?? '').toLowerCase();
  return {
    fabric,
    colorName,
    suffix: match[4] ? Number(match[4]) : 1,
    file: name,
  };
}

/**
 * Stole slugs surfaced on the home-page "Featured styles" grid.
 * (Velvet Black ≈ old `velvet-stole`, Satin Royal-Blue ≈ old `satin-stole`.)
 */
const FEATURED_SLUGS = new Set(['stole-velvet-black', 'stole-satin-royal-blue']);

/**
 * Group raw filenames into one product per `<fabric>-<color>` pair, where the
 * color is the *resolved palette id* (so a `burgandy` filename typo lands in
 * the same group as `burgundy`). Primary = lowest suffix; the rest become the
 * product's gallery.
 */
function deriveProducts(images: string[]): Product[] {
  const groups = new Map<string, { colorId: string; images: ParsedImage[] }>();
  for (const image of images) {
    const parsed = parseImageName(image);
    if (!parsed) continue;
    const colorId = COLOR_BY_NAME[parsed.colorName];
    if (!colorId) continue; // known palette only — never invent colors
    const key = `${parsed.fabric}-${colorId}`;
    const entry = groups.get(key) ?? { colorId, images: [] };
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
      slug: `stole-${key}`,
      name: `Stole — ${TEXT.type.en[fabric]} ${colorEn}`,
      nameAr: `شال ${TEXT.type.ar[fabric]} ${colorAr}`,
      category: 'stoles',
      type: TEXT.type.en[fabric],
      typeAr: TEXT.type.ar[fabric],
      shortDescription: TEXT.description.en[fabric],
      shortDescriptionAr: TEXT.description.ar[fabric],
      image: assetPath(`images/products/${imageNames[0]}.jpeg`),
      gallery: imageNames.slice(1).map((n) => assetPath(`images/products/${n}.jpeg`)),
      colorIds: [colorId],
      featured: FEATURED_SLUGS.has(`stole-${key}`),
      availabilityLabel: 'Sample',
      availabilityLabelAr: 'عيّنة',
    });
  }

  return products.sort((a, b) => a.slug.localeCompare(b.slug));
}

/**
 * The graduation stole catalogue, one product per fabric/color pair derived
 * from the source images. See the file header for the naming convention.
 */
export const stoleProducts: Product[] = deriveProducts(SOURCE_IMAGES);

/**
 * The localized display name of a stole product's color, derived from its
 * filename color segment (falls back to the product name).
 */
export function stoleColorName(product: Product, locale: Locale): string {
  const colorId = product.colorIds[0];
  if (colorId) {
    const table = (locale === 'ar' ? TEXT.color.ar : TEXT.color.en) as Record<string, string>;
    const label = table[colorId];
    if (label) return label;
  }
  return locale === 'ar' ? (product.nameAr ?? product.name) : product.name;
}
