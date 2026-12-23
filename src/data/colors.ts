import type { Color } from './types.js';

/**
 * Shared color catalogue. Products reference colors by `id` — never by name
 * or hex — so colors stay consistent across the site and are easy to update.
 *
 * These are SAMPLE colors. Replace with the actual colors the business offers.
 */
export const colors: Color[] = [
  { id: 'navy', name: 'Navy', hex: '#1B2A4A' },
  { id: 'black', name: 'Black', hex: '#111111' },
  { id: 'ivory', name: 'Ivory', hex: '#F5F1E6' },
  { id: 'gold', name: 'Gold', hex: '#C9A227' },
  { id: 'royal-blue', name: 'Royal Blue', hex: '#274690' },
  { id: 'burgundy', name: 'Burgundy', hex: '#6E1F2E' },
  { id: 'crimson', name: 'Crimson', hex: '#A32035' },
  { id: 'forest', name: 'Forest Green', hex: '#2F4B2F' },
];

const byId = new Map<string, Color>(colors.map((c) => [c.id, c]));

/** Resolve a color id to its catalog entry, or `undefined` when unknown. */
export function getColor(id: string): Color | undefined {
  return byId.get(id);
}

/**
 * Resolve all color ids of a product. Unknown ids are silently dropped here —
 * call `validateProducts` during development / build to surface them.
 */
export function colorsForProduct(colorIds: string[]): Color[] {
  return colorIds.map((id) => byId.get(id)).filter((c): c is Color => c !== undefined);
}
