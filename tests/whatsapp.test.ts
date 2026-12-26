import { describe, expect, it } from 'vitest';
import {
  baseUrl,
  buildWhatsAppLink,
  digitsOnly,
  generalWhatsAppLink,
  productMessage,
  productWhatsAppLink,
} from '../src/utils/whatsapp.js';

describe('digitsOnly', () => {
  it('removes +, spaces, punctuation and letters', () => {
    expect(digitsOnly('+961 76 009 817')).toBe('96176009817');
    expect(digitsOnly('abc123def456')).toBe('123456');
    expect(digitsOnly('961-760-09-817')).toBe('96176009817');
    expect(digitsOnly(undefined)).toBe('');
    expect(digitsOnly(null)).toBe('');
    expect(digitsOnly('')).toBe('');
  });
});

describe('buildWhatsAppLink', () => {
  it('uses the configured number when no explicit number is given', () => {
    // site.whatsapp in the sample config is '96176009817'.
    const link = buildWhatsAppLink({ message: 'Hello' });
    expect(link).not.toBeNull();
    expect(link!.startsWith('https://wa.me/96176009817?')).toBe(true);
    expect(link).toContain('text=Hello');
  });

  it('prefers an explicit number over the configured one', () => {
    const link = buildWhatsAppLink({ phoneNumber: '+967 123 456 789', message: 'Hi' });
    expect(link).toBe(
      'https://wa.me/967123456789?text=Hi',
    );
  });

  it('URL-encodes the message (spaces, apostrophe, parentheses)', () => {
    const link = buildWhatsAppLink({
      message: "Hello, I'd like to ask about the Master's gown (navy).",
    });
    expect(link).not.toBeNull();
    // The message must be percent-encoded; literal spaces/apostrophes are not allowed.
    expect(link!.includes('text='), 'query starts with text=').toBe(true);
    const textParam = new URL(link!).searchParams.get('text');
    expect(textParam).toBe("Hello, I'd like to ask about the Master's gown (navy).");
    // The raw query must not contain literal spaces or percent-encoded
    // apostrophes. Node's encodeURIComponent (per the WHATWG URL spec) leaves
    // "'" unencoded, so a raw apostrophe in the query is spec-correct; the
    // apostrophe must never appear in its percent-encoded form ("%27").
    const rawQuery = link!.slice(link!.indexOf('?') + 1);
    expect(rawQuery.includes(' ')).toBe(false);
    expect(rawQuery.includes('%27')).toBe(false);
  });

  it('collapses repeated whitespace in the message', () => {
    const link = buildWhatsAppLink({ message: 'a  b   c' });
    expect(link).not.toBeNull();
    expect(new URL(link!).searchParams.get('text')).toBe('a b c');
  });

  it('returns null when an invalid explicit number is supplied (no silent fallback)', () => {
    // A malformed explicit number is treated as "no valid number" — the
    // function must not silently fall back to the configured number, which
    // could hide a misconfiguration.
    expect(buildWhatsAppLink({ phoneNumber: '', message: 'Hello' })).toBeNull();
    expect(buildWhatsAppLink({ phoneNumber: 'abc', message: 'Hello' })).toBeNull();
    expect(buildWhatsAppLink({ phoneNumber: '123', message: 'Hello' })).toBeNull();
  });

  it('returns null when the message is empty', () => {
    expect(buildWhatsAppLink({ message: '' })).toBeNull();
    expect(buildWhatsAppLink({ message: '   ' })).toBeNull();
  });
});

describe('productMessage', () => {
  it('includes the product name', () => {
    const msg = productMessage('Master\'s Gown', undefined, 'en');
    expect(msg).toContain("Master's Gown");
  });

  it('includes the selected color when supplied', () => {
    const msg = productMessage('Classic Mortarboard Cap', 'Navy', 'en');
    expect(msg).toContain('Classic Mortarboard Cap');
    expect(msg).toContain('Color: Navy');
  });

  it('omits the color part when none is selected', () => {
    const msg = productMessage('Classic Mortarboard Cap', undefined, 'en');
    expect(msg).not.toContain('Color:');
  });
});

describe('productWhatsAppLink', () => {
  it('builds a link that contains the product name', () => {
    const link = productWhatsAppLink({ name: 'Doctoral Gown', nameAr: undefined });
    expect(link).not.toBeNull();
    expect(new URL(link!).searchParams.get('text')).toContain('Doctoral Gown');
  });

  it('includes the selected color when given', () => {
    const link = productWhatsAppLink({ name: 'Doctoral Gown', nameAr: undefined }, 'Burgundy', 'en');
    expect(link).not.toBeNull();
    expect(new URL(link!).searchParams.get('text')).toContain('Burgundy');
  });
});

describe('baseUrl', () => {
  it('returns the wa.me base URL for the configured number', () => {
    expect(baseUrl()).toBe('https://wa.me/96176009817');
  });

  it('excludes any text/query component', () => {
    expect(baseUrl()).not.toContain('?');
  });
});

describe('generalWhatsAppLink', () => {
  it('uses a sensible default message when none is given', () => {
    const link = generalWhatsAppLink();
    expect(link).not.toBeNull();
    expect(link!.includes('text=')).toBe(true);
  });

  it('honors a custom message', () => {
    const link = generalWhatsAppLink('Do you ship to Aden?');
    expect(link).not.toBeNull();
    expect(new URL(link!).searchParams.get('text')).toBe('Do you ship to Aden?');
  });
});
