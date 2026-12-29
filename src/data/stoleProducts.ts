// ---------------------------------------------------------------------------
// Graduation stole catalogue — derived from the `stole-*.jpeg` source images.
//
// Products are derived deterministically from the image filenames:
//
//   stole-<fabric>-<color>-N.jpeg
//
// - one product per fabric (velvet / satin / crepe), regardless of color
// - every color the fabric appears in becomes a selectable `colorIds` entry
// - all photos of that fabric join the product's gallery, ordered by
//   (color, index suffix); the first photo is the primary image
// - the index suffix `-N` is always present, even for single-photo colors
// - `colorImages` maps each color id to a representative photo of that color
//   so the product page can show the right picture when a color is selected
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

type Fabric = 'crepe' | 'satin' | 'velvet';

interface ParsedImage {
  fabric: Fabric;
  colorName: string;
  colorId: string;
  suffix: number;
  file: string;
}

function parseImageName(name: string): ParsedImage | null {
  const match = /^(stole)-(crepe|satin|velvet)-([a-z0-9]+(?:-[a-z0-9]+)*?)(?:-(\d+))?\.jpeg$/i.exec(name);
  if (!match) return null;
  const fabric = (match[2] ?? '').toLowerCase() as Fabric;
  if (!FABRIC[fabric]) return null;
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
const FABRIC_ORDER: Fabric[] = ['velvet', 'satin', 'crepe'];

// Reuse the shared palette entries as the canonical per-color sort order so
// color swatches line up across products.
const PALETTE_ORDER: string[] = [
  'black',
  'burgundy',
  'navy',
  'royal-blue',
  'pink',
  'dusty-pink',
  'forest',
  'ivory',
  'gold',
];

function paletteRank(id: string): number {
  const rank = PALETTE_ORDER.indexOf(id);
  return rank === -1 ? PALETTE_ORDER.length : rank;
}

/**
 * Stole slugs surfaced on the home-page "Featured styles" grid
 * (velvet ≈ old `velvet-stole`, satin ≈ old `satin-stole`).
 */
const FEATURED_SLUGS = new Set(['stole-velvet', 'stole-satin']);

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

    // Colors in palette order (ties/dupes impossible — one group per color id).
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
    const slug = `stole-${fabric}`;

    products.push({
      slug,
      name: `Stole — ${TEXT.type.en[fabric]}`,
      nameAr: `شال ${TEXT.type.ar[fabric]}`,
      category: 'stoles',
      type: TEXT.type.en[fabric],
      typeAr: TEXT.type.ar[fabric],
      shortDescription: TEXT.description.en[fabric],
      shortDescriptionAr: TEXT.description.ar[fabric],
      image: assetPath(`images/products/${imageNames[0]}.jpeg`),
      gallery: imageNames.slice(1).map((n) => assetPath(`images/products/${n}.jpeg`)),
      colorIds,
      colorImages,
      featured: FEATURED_SLUGS.has(slug),
      availabilityLabel: 'Sample',
      availabilityLabelAr: 'عيّنة',
    });
  }

  return products;
}

/**
 * The graduation stole catalogue — one product per fabric derived from the
 * source images. See the file header for the naming convention.
 */
export const stoleProducts: Product[] = deriveProducts(SOURCE_IMAGES);
