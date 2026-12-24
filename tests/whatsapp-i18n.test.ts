// ---------------------------------------------------------------------------
// WhatsApp i18n tests — product enquiry messages must follow the language of
// the current website page, with correct wa.me URL encoding.
//
// Required message formats (exact, per the i18n story):
//   EN (no color):  "Hello, I'm interested in {product}."
//   EN (color):     "Hello, I'm interested in {product}. Color: {color}."
//   AR (no color):  "مرحباً، أنا مهتم/ة بـ {product}."
//   AR (color):     "مرحباً، أنا مهتم/ة بـ {product}. اللون: {color}."
// ---------------------------------------------------------------------------

import { describe, expect, it } from 'vitest';

import {
  buildWhatsAppLink,
  generalWhatsAppLink,
  productMessage,
  productWhatsAppLink,
} from '../src/utils/whatsapp.js';
import { products } from '../src/data/products.js';

describe('productMessage — language-aware message templates', () => {
  const first = products[0]!;

  it('builds the exact English message without a color', () => {
    expect(productMessage(first.name, undefined, 'en')).toBe(
      `Hello, I'm interested in ${first.name}.`,
    );
  });

  it('builds the exact English message with a color', () => {
    expect(productMessage('Velvet Stole', 'Navy', 'en')).toBe(
      "Hello, I'm interested in Velvet Stole. Color: Navy.",
    );
  });

  it('builds the exact Arabic message without a color', () => {
    expect(productMessage('Stole أستاذ', undefined, 'ar')).toBe(
      'مرحباً، أنا مهتم/ة بـ Stole أستاذ.',
    );
  });

  it('builds the exact Arabic message with a color', () => {
    expect(productMessage('Stole أستاذ', 'كحلي', 'ar')).toBe(
      'مرحباً، أنا مهتم/ة بـ Stole أستاذ. اللون: كحلي.',
    );
  });

  it('falls back to the English template for unknown locales', () => {
    expect(productMessage('X', 'Y', 'zz' as never)).toBe(
      "Hello, I'm interested in X. Color: Y.",
    );
  });
});

describe('buildWhatsAppLink — wa.me URLs with i18n messages', () => {
  it('uses the configured number with the exact English message, percent-encoded', () => {
    const link = buildWhatsAppLink({ message: productMessage('Velvet Stole', 'Navy', 'en') })!;
    expect(link).toBe(
      `https://wa.me/96176009817?text=${encodeURIComponent("Hello, I'm interested in Velvet Stole. Color: Navy.")}`,
    );
  });

  it('percent-encodes the Arabic message (no raw Arabic in the query string)', () => {
    const msg = productMessage('Stole أستاذ', 'كحلي', 'ar');
    const link = buildWhatsAppLink({ message: msg, phoneNumber: '96176009817' })!;
    expect(link).toBe(
      `https://wa.me/96176009817?text=${encodeURIComponent(msg)}`,
    );
    const query = link.slice(link.indexOf('?'));
    // The raw query string contains no Arabic script characters.
    expect(query).not.toMatch(/[\u0600-\u06FF]/);
    expect(query).not.toContain(' ');
    // Decoding the query reproduces the exact Arabic message.
    const text = new URLSearchParams(query).get('text');
    expect(text).toBe(msg);
  });
});

describe('productWhatsAppLink — locale-aware link per product', () => {
  const first = products[0]!;

  it('builds an English message by default (backwards compatible)', () => {
    const link = productWhatsAppLink(first)!;
    expect(link).toContain(`text=${encodeURIComponent(productMessage(first.name, undefined, 'en'))}`);
  });

  it('builds an Arabic message for the ar locale', () => {
    const link = productWhatsAppLink(first, 'ar')!;
    expect(link).toContain(`text=${encodeURIComponent(productMessage(first.nameAr!, undefined, 'ar'))}`);
  });
});

describe('generalWhatsAppLink — locale-aware default message', () => {
  it('defaults to the English general message', () => {
    const link = generalWhatsAppLink();
    expect(link).toContain('text=');
    const text = new URLSearchParams(link!.slice(link!.indexOf('?'))).get('text');
    expect(text!.length).toBeGreaterThan(0);
  });

  it('uses the Arabic general message for the ar locale', () => {
    const link = generalWhatsAppLink('ar')!;
    const text = new URLSearchParams(link.slice(link.indexOf('?'))).get('text')!;
    expect(text).toMatch(/[\u0600-\u06FF]/); // Arabic script IS present
    expect(text).not.toBe(new URLSearchParams(generalWhatsAppLink()!.slice(generalWhatsAppLink()!.indexOf('?'))).get('text'));
  });
});
