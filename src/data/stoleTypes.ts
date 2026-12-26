// ---------------------------------------------------------------------------
// Stole types catalogue — the five physical cut shapes a stole can be made in.
//
// Each entry maps a type to its bilingual display name and the public image
// in `public/images/stole_types/`. The homepage renders this list as a
// product-catalogue style grid.
// ---------------------------------------------------------------------------

import { assetPath } from '../utils/paths.js';

export interface StoleType {
  /** Stable slug identifying the cut shape. */
  slug: string;
  /** English display name. */
  name: string;
  /** Arabic display name. */
  nameAr: string;
  /** Root-relative path to the type image under `public/`. */
  image: string;
}

export const STOLE_TYPES: StoleType[] = [
  {
    slug: 'contoured',
    name: 'Contoured',
    nameAr: 'حفر',
    image: assetPath('images/stole_types/stole-contoured.jpeg'),
  },
  {
    slug: 'tapered',
    name: 'Tapered',
    nameAr: 'متدرج',
    image: assetPath('images/stole_types/stole-tapered.jpeg'),
  },
  {
    slug: 'standard',
    name: 'Standard',
    nameAr: 'عادي',
    image: assetPath('images/stole_types/stole-standard.jpeg'),
  },
  {
    slug: 'v-back',
    name: 'V-Back',
    nameAr: 'شكل V',
    image: assetPath('images/stole_types/stole-vback.jpeg'),
  },
  {
    slug: 'back-panel',
    name: 'Back Panel',
    nameAr: 'ملكي',
    image: assetPath('images/stole_types/stole-back-panel.jpeg'),
  },
];
