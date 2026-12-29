// ---------------------------------------------------------------------------
// Graduation robe catalogue — derived from the `robe-*.jpeg` source images.
//
// Currently a single product:
//
//   robe-crepe-black-1.jpeg
//   robe-crepe-pink-1.jpeg
//
// - one product for the crepe fabric: `robe-crepe`
// - both colors are selectable `colorIds` entries
// - both photos join the product's gallery, ordered by (color, index suffix);
//   the first photo is the primary image
// - `colorImages` maps each color id to a representative photo of that color
//   so the product page can show the right picture when a color is selected
//
// Catalogue images are the originals from `public/images/products/`.
// ---------------------------------------------------------------------------

import { assetPath } from '../utils/paths.js';
import type { Product } from './types.js';

const SOURCE_IMAGES: string[] = [
  'robe-crepe-black-1.jpeg',
  'robe-crepe-pink-1.jpeg',
];

// Filenames spell out the color names; map them to canonical palette ids.
const COLOR_BY_NAME: Record<string, string> = {
  black: 'black',
  pink: 'pink',
};

const FABRIC_ORDER = ['crepe'] as const;
const PALETTE_ORDER: string[] = ['black', 'pink'];

const slug = 'robe-crepe';

function resolveImage(file: string): { color: string; index: number } {
  const match = file.match(/^robe-crepe-([a-z-]+)-(\d+)\.jpeg$/);
  if (!match) throw new Error(`Unrecognized robe image: ${file}`);
  const name = match[1]!;
  const color = COLOR_BY_NAME[name];
  if (!color) throw new Error(`Unknown robe color "${name}" in ${file}`);
  return { color, index: Number(match[2]) };
}

const allImages = SOURCE_IMAGES.map((file) => ({
  file,
  ...resolveImage(file),
}));

const colorIds: string[] = Array.from(new Set(allImages.map((i) => i.color))).sort(
  (a, b) => PALETTE_ORDER.indexOf(a) - PALETTE_ORDER.indexOf(b),
);

// All photos of the crepe fabric, ordered by (color, index).
const sortedPhotos = [...allImages].sort(
  (a, b) =>
    PALETTE_ORDER.indexOf(a.color) - PALETTE_ORDER.indexOf(b.color) ||
    a.index - b.index,
);

const primary = sortedPhotos[0]!;
const gallery = sortedPhotos.slice(1).map((p) => assetPath(`images/products/${p.file}`));

const colorImages: Record<string, string> = {};
for (const id of colorIds) {
  colorImages[id] = assetPath(`images/products/${allImages.find((p) => p.color === id)!.file}`);
}

export const robeProducts: Product[] = [
  {
    slug,
    name: 'Crepe Robe',
    nameAr: 'روب كريب',
    category: 'robes',
    type: 'Crepe',
    typeAr: 'كريب',
    shortDescription: 'A soft crepe ceremony robe in black or pink.',
    shortDescriptionAr: 'روب حفل كريب ناعم باللون الأسود أو الزهري.',
    description:
      'A soft crepe ceremony robe in black or pink with a comfortable, breathable weave. A timeless choice for graduation ceremonies and formal occasions.',
    descriptionAr:
      'روب حفل كريب ناعم باللون الأسود أو الزهري بنسيج مريح يسمح بالتهوية. اختيار كلاسيكي لحفلات التخرج والمناسبات الرسميّة.',
    image: assetPath(`images/products/${primary.file}`),
    gallery,
    colorIds,
    colorImages,
    availabilityLabel: 'Sample',
    availabilityLabelAr: 'عيّنة',
  },
];

export const robeProductsByFabric = Object.fromEntries(
  FABRIC_ORDER.map((fabric) => [fabric, robeProducts.filter((p) => p.type === fabric)]),
) as Record<(typeof FABRIC_ORDER)[number], Product[]>;
