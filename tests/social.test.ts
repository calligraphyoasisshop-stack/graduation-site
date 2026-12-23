import { describe, expect, it } from 'vitest';
import { isConfiguredSocial, socialName } from '../src/utils/social.js';
import type { SocialLink } from '../src/config/site.js';

describe('isConfiguredSocial', () => {
  it('returns false for undefined / null / empty / hash-only URLs', () => {
    expect(isConfiguredSocial(undefined)).toBe(false);
    expect(isConfiguredSocial(null)).toBe(false);
    expect(isConfiguredSocial({ url: '' })).toBe(false);
    expect(isConfiguredSocial({ url: '#' })).toBe(false);
    expect(isConfiguredSocial({ url: '   ' })).toBe(false);
  });

  it('returns true for valid http(s) URLs', () => {
    expect(isConfiguredSocial({ url: 'https://www.instagram.com/x' })).toBe(true);
    expect(isConfiguredSocial({ url: 'http://example.com' })).toBe(true);
  });

  it('returns false for non-http protocols and malformed values', () => {
    expect(isConfiguredSocial({ url: 'ftp://example.com' })).toBe(false);
    expect(isConfiguredSocial({ url: 'not a url' })).toBe(false);
  });
});

describe('socialName', () => {
  it('returns null when the link is not configured', () => {
    expect(socialName(undefined)).toBeNull();
    expect(socialName({ url: '' })).toBeNull();
  });

  it('derives the host without www.', () => {
    const link: SocialLink = { url: 'https://www.instagram.com/graduationcollection' };
    expect(socialName(link)).toBe('instagram.com');
  });

  it('prefers an explicit label when present', () => {
    const link: SocialLink = { url: 'https://www.instagram.com/x', label: 'Instagram' };
    expect(socialName(link)).toBe('Instagram');
  });
});
