// ---------------------------------------------------------------------------
// Branding tests — Yara's Embroidery
//
// These tests pin down the branding contract for the Yara's Embroidery
// website:
//   1. The logo asset exists at the expected public path.
//   2. The favicon file exists.
//   3. The site configuration reflects the Yara's Embroidery brand
//      (name, tagline, SEO title/description).
//   4. The brand palette CSS variables are defined in global.css.
//   5. The theme-color in the head() output uses the brand wine color.
// ---------------------------------------------------------------------------

import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { site, SITE_ORIGIN } from '../src/config/site.js';
import { head } from '../src/utils/head.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Resolve a path relative to the project root. */
function resolvePublic(relative: string): string {
  return path.join(ROOT, 'public', relative);
}

describe('Brand assets', () => {
  it('logo.png exists at public/graduation/images/logo/logo.png', () => {
    const logoPath = resolvePublic('graduation/images/logo/logo.png');
    expect(existsSync(logoPath), `expected ${logoPath} to exist`).toBe(true);
    // The file should be a non-empty PNG (not a zero-byte placeholder).
    const stat = statSync(logoPath);
    expect(stat.size).toBeGreaterThan(1000);
  });

  it('favicon exists at public/graduation/favicon.svg', () => {
    const faviconPath = resolvePublic('graduation/favicon.svg');
    expect(existsSync(faviconPath), `expected ${faviconPath} to exist`).toBe(true);
    const content = readFileSync(faviconPath, 'utf8');
    // The favicon must not be the old graduation-cap SVG (navy #1B2A4A bg + gold cap).
    // It should reference the wine brand color #801835 instead.
    expect(content).not.toContain('#1B2A4A');
  });
});

describe('Brand configuration', () => {
  it('site name is "Yara\'s Embroidery"', () => {
    expect(site.name).toBe("Yara's Embroidery");
  });

  it('tagline reflects the embroidery business', () => {
    expect(site.tagline.length).toBeGreaterThan(0);
    // The tagline should mention embroidery or custom work.
    expect(site.tagline.toLowerCase()).toMatch(/embroidery|custom|stitch|needle/i);
  });

  it('SEO title contains the brand name', () => {
    expect(site.seo.title).toContain("Yara's Embroidery");
  });

  it('SEO description mentions the business', () => {
    expect(site.seo.description.toLowerCase()).toMatch(/embroider|custom/i);
  });

  it('SITE_ORIGIN is not the old graduation-collection domain', () => {
    expect(SITE_ORIGIN).not.toContain('graduation-collection');
  });
});

describe('Brand palette in head() output', () => {
  it('theme-color uses the brand wine color #801835', () => {
    const sample = head({ title: 'Test', description: 'Test', path: '/test' });
    expect(sample).toMatch(/theme-color" content="#801835/i);
  });

  it('favicon link points to /graduation/favicon.svg', () => {
    const sample = head({ title: 'Test', description: 'Test', path: '/test' });
    expect(sample).toMatch(/rel="icon" href="\/graduation\/favicon\.svg"/i);
  });
});

describe('Brand palette in global.css', () => {
  it('defines --wine, --pink, --mauve tokens', () => {
    const cssPath = path.join(ROOT, 'src', 'styles', 'global.css');
    const css = readFileSync(cssPath, 'utf8');
    expect(css).toMatch(/--wine\s*:\s*#801835/i);
    expect(css).toMatch(/--pink\s*:\s*#FCA4A3/i);
    expect(css).toMatch(/--mauve\s*:\s*#D48894/i);
  });

  it('does not define the old --ivory/--navy/--gold tokens', () => {
    const cssPath = path.join(ROOT, 'src', 'styles', 'global.css');
    const css = readFileSync(cssPath, 'utf8');
    expect(css).not.toMatch(/--ivory\s*:/i);
    expect(css).not.toMatch(/--navy\s*:/i);
    expect(css).not.toMatch(/--gold\s*:/i);
  });
});
