import { describe, expect, it } from 'vitest';
import { buildRobotsTxt, buildSitemapXml } from '../src/utils/sitemap.js';

describe('buildSitemapXml', () => {
  it('returns an empty string when the origin is invalid', () => {
    expect(buildSitemapXml('not a url', [{ loc: '/' }])).toBe('');
  });

  it('emits a valid sitemap with absolute URLs for valid entries', () => {
    const xml = buildSitemapXml('https://example.com', [
      { loc: '/' },
      { loc: '/shop/stoles', lastmod: '2026-01-01', changefreq: 'monthly', priority: 0.8 },
      { loc: '/products/faculty-stole', priority: 0.6 },
    ]);
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain('<url>');
    expect(xml).toContain('<loc>https://example.com/</loc>');
    expect(xml).toContain('<loc>https://example.com/shop/stoles</loc>');
    expect(xml).toContain('<loc>https://example.com/products/faculty-stole</loc>');
    expect(xml).toContain('<lastmod>2026-01-01</lastmod>');
    expect(xml).toContain('<changefreq>monthly</changefreq>');
    expect(xml).toContain('<priority>0.8</priority>');
    expect(xml.trimEnd()).toContain('</urlset>');
  });

  it('strips a trailing slash from the origin before composing URLs', () => {
    const xml = buildSitemapXml('https://example.com/', [{ loc: '/x' }]);
    expect(xml).toContain('<loc>https://example.com/x</loc>');
    expect(xml).not.toContain('//example.com//');
  });

  it('normalizes paths that lack a leading slash', () => {
    const xml = buildSitemapXml('https://example.com', [{ loc: 'x' }]);
    expect(xml).toContain('<loc>https://example.com/x</loc>');
  });
});

describe('buildRobotsTxt', () => {
  it('allows all crawling and references the sitemap when an origin is set', () => {
    const txt = buildRobotsTxt('https://example.com');
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Allow: /');
    expect(txt).toContain('Sitemap: https://example.com/sitemap.xml');
  });

  it('omits the sitemap line when the origin is invalid', () => {
    const txt = buildRobotsTxt('not a url');
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Allow: /');
    expect(txt).not.toContain('Sitemap:');
  });

  it('disallows all crawling in staging mode', () => {
    const txt = buildRobotsTxt('https://example.com', { disallowAll: true });
    expect(txt).toContain('Disallow: /');
    expect(txt).not.toContain('Allow: /');
  });
});
