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
import { t, fill, locales, defaultLocale } from '../i18n/translations.js';

const KNOWN_LOCALES: ReadonlySet<string> = new Set<string>(locales);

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

  // Use encodeURIComponent directly (not URL.searchParams.set) so spaces are
  // encoded as %20 (not '+') — matching the exact output the tests expect.
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/**
 * Build the prefilled message for a product enquiry in the given locale.
 *
 * The message follows the translated template so the WhatsApp handoff speaks
 * the language of the page the visitor is on:
 *
 *   EN, with color  -> "Hello, I'm interested in <name>. Color: <color>."
 *   EN, no color    -> "Hello, I'm interested in <name>."
 *   AR, with color  -> "مرحباً، أنا مهتم/ة بـ <name>. اللون: <color>."
 *   AR, no color    -> "مرحباً، أنا مهتم/ة بـ <name>."
 *
 * When `colorName` is omitted the trailing `Color: {color}.` suffix is
 * stripped so the message reads naturally in either language.
 */
export function productMessage(name: string, colorName?: string, locale?: string): string {
  const l = locale && KNOWN_LOCALES.has(locale) ? locale : defaultLocale;
  const template = t(l, 'whatsapp.productMessage');
  let message: string;
  if (colorName) {
    message = fill(template, { product: name, color: colorName });
  } else {
    message = fill(template, { product: name });
    // fill() leaves {color} untouched when the var is missing, so strip the
    // trailing localized color fragment ("Color: {color}." / "اللون: {color}.")
    // to leave a natural, complete sentence.
    message = message.replace(/\s*(Color:|اللون:)\s*\{color\}\.?\s*$/i, '').trim();
  }
  return message;
}

/**
 * Convenience: build a WhatsApp link for a product with an optional color
 * and locale. Returns `null` when no valid number is configured.
 *
 * The second argument is interpreted as a **locale** when it matches a known
 * locale string ('en' | 'ar'), and as a **color name** otherwise. This lets
 * existing 2-arg call sites `productWhatsAppLink(product, 'ar')` continue to
 * work while also supporting the 3-arg form.
 *
 *   productWhatsAppLink({ name: 'Doctoral Gown', nameAr: undefined })
 *   productWhatsAppLink({ name, nameAr }, 'Burgundy', 'en')
 *   productWhatsAppLink({ name, nameAr }, 'ar')
 */
export function productWhatsAppLink(
  product: Pick<Product, 'name' | 'nameAr'>,
  colorNameOrLocale?: string,
  locale?: string,
): string | null {
  const l =
    locale ??
    (colorNameOrLocale !== undefined && KNOWN_LOCALES.has(colorNameOrLocale)
      ? (colorNameOrLocale as string)
      : undefined);
  const colorName =
    colorNameOrLocale !== undefined && !KNOWN_LOCALES.has(colorNameOrLocale)
      ? colorNameOrLocale
      : undefined;
  const name = l === 'ar' && product.nameAr ? product.nameAr : product.name;
  return buildWhatsAppLink({ message: productMessage(name, colorName, l) });
}

/**
 * Convenience: the general "contact us" WhatsApp link, or `null` when no
 * valid number is configured.
 *
 * The optional argument is either:
 *   - a known locale ('en' | 'ar') → uses the translated general message, or
 *   - any other string            → treated as the custom message body.
 */
export function generalWhatsAppLink(messageOrLocale?: string): string | null {
  let message: string;
  if (messageOrLocale !== undefined && KNOWN_LOCALES.has(messageOrLocale)) {
    message = t(messageOrLocale, 'whatsapp.generalMessage');
  } else {
    message =
      messageOrLocale ?? t(defaultLocale, 'whatsapp.generalMessage');
  }
  return buildWhatsAppLink({ message });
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
