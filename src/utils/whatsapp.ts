// ---------------------------------------------------------------------------
// WhatsApp enquiry link builder.
//
// WhatsApp is a CONTACT HANDOFF, not order processing. The link opens the
// WhatsApp app / wa.me web page with a prefilled message identifying the
// product and (when selected) the chosen color. No order is placed by the
// website.
// ---------------------------------------------------------------------------

import type { Product } from '../data/types.js';
import { site } from '../config/site.js';

/** Strip everything that is not an ASCII digit. */
export function digitsOnly(value: string | undefined | null): string {
  if (value === undefined || value === null) return '';
  return value.replace(/\D+/g, '');
}

export interface WhatsAppLinkInput {
  /**
   * International phone number, digits only. When omitted, falls back to the
   * number configured in `src/config/site.ts`. When neither is a valid number
   * the function returns `null` instead of fabricating one.
   */
  phoneNumber?: string;
  /** Prefilled message body. Must not include newlines or control chars. */
  message: string;
}

/**
 * Build a `https://wa.me/<number>?text=<url-encoded-message>` link.
 *
 * Returns `null` when no valid digits-only number is available so callers
 * can hide the CTA instead of pointing at a fake destination.
 */
export function buildWhatsAppLink(input: WhatsAppLinkInput): string | null {
  // When an explicit number is supplied, use it; otherwise fall back to the
  // configured number. A malformed explicit number is treated as "no valid
  // number" — we must not silently substitute the configured one, which could
  // hide a misconfiguration.
  const number =
    input.phoneNumber !== undefined
      ? digitsOnly(input.phoneNumber)
      : digitsOnly(site.whatsapp);

  if (!/^\d{7,15}$/.test(number)) return null;

  const text = input.message.replace(/\s+/g, ' ').trim();
  if (!text) return null;

  const url = new URL(`https://wa.me/${number}`);
  url.searchParams.set('text', text);
  return url.toString();
}

/**
 * Build the prefilled message for a product enquiry.
 *
 *   product + color -> "Hello, I'm interested in <name> (color: <color>). Could you share more details?"
 *   product only    -> "Hello, I'm interested in <name>. Could you share more details?"
 */
export function productMessage(product: Pick<Product, 'name'>, colorName?: string): string {
  const colorPart = colorName ? ` (color: ${colorName})` : '';
  return `Hello, I'm interested in ${product.name}${colorPart}. Could you share more details?`;
}

/**
 * Convenience: build a WhatsApp link for a product with an optional color.
 * Returns `null` when no valid number is configured.
 */
export function productWhatsAppLink(
  product: Pick<Product, 'name'>,
  colorName?: string,
): string | null {
  return buildWhatsAppLink({ message: productMessage(product, colorName) });
}

/**
 * Convenience: the general "contact us" WhatsApp link, or `null` when no
 * valid number is configured.
 */
export function generalWhatsAppLink(message?: string): string | null {
  return buildWhatsAppLink({
    message: message ?? 'Hello, I have a question about your graduation products.',
  });
}

/**
 * Build a wa.me link base (number only, no message) that client-side code can
 * append a `?text=…` query to. Exposed so the product page's minimal JS can
 * swap the CTA href to include the selected color without re-implementing the
 * encoding rules. Returns `null` when no valid number is configured.
 *
 *   baseUrl() => 'https://wa.me/<number>'
 */
export function baseUrl(): string | null {
  const number = digitsOnly(site.whatsapp);
  if (!/^\d{7,15}$/.test(number)) return null;
  return `https://wa.me/${number}`;
}

/**
 * Standard safe attributes for any external link leaving the site.
 */
export function externalLinkAttrs(): Record<string, string> {
  return {
    rel: 'noopener noreferrer',
    target: '_blank',
  };
}
