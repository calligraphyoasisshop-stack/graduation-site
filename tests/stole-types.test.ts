// ---------------------------------------------------------------------------
// Stole types catalogue data tests.
//
// Pins down the contract for `STOLE_TYPES`:
//   1. Exactly the five documented cut shapes are present.
//   2. Each entry carries a stable slug, an English name, the exact Arabic
//      display name from the brief, and a root-relative image path.
//   3. Every referenced image exists in the repository under public/.
// ---------------------------------------------------------------------------

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { STOLE_TYPES } from '../src/data/stoleTypes.js';
import { t } from '../src/i18n/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const EXPECTED = [
  { slug: 'contoured', name: 'Contoured', nameAr: 'حفر', file: 'stole-contoured.jpeg' },
  { slug: 'tapered', name: 'Tapered', nameAr: 'متدرج', file: 'stole-tapered.jpeg' },
  { slug: 'standard', name: 'Standard', nameAr: 'عادي', file: 'stole-standard.jpeg' },
  { slug: 'v-back', name: 'V-Back', nameAr: 'شكل V', file: 'stole-vback.jpeg' },
  { slug: 'back-panel', name: 'Back Panel', nameAr: 'ملكي', file: 'stole-back-panel.jpeg' },
];

describe('STOLE_TYPES catalogue data', () => {
  it('lists exactly the five documented stole types', () => {
    expect(STOLE_TYPES).toHaveLength(5);
  });

  it('each entry matches the brief: slug, English name, Arabic name', () => {
    const bySlug = new Map(STOLE_TYPES.map((t) => [t.slug, t]));
    for (const e of EXPECTED) {
      const entry = bySlug.get(e.slug);
      expect(entry, `slug "${e.slug}"`).toBeTruthy();
      expect(entry!.name).toBe(e.name);
      expect(entry!.nameAr).toBe(e.nameAr);
    }
  });

  it('slugs are unique and kebab-case', () => {
    const slugs = STOLE_TYPES.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('every image path is root-relative and exists in public/', () => {
    for (const e of STOLE_TYPES) {
      expect(e.image).toMatch(/^\/graduation\/images\/stole_types\//);
      expect(existsSync(path.join(ROOT, 'public', e.image)), e.image).toBe(true);
    }
  });

  it('every expected image file is referenced exactly once', () => {
    const referenced = STOLE_TYPES.map((t) => t.image.split('/').pop());
    expect([...referenced].sort()).toEqual(EXPECTED.map((e) => e.file).sort());
  });
});

describe('stole types section translations', () => {
  it('exposes heading and subtitle in both locales', () => {
    for (const key of ['home.stoleTypes', 'home.stoleTypesSub'] as const) {
      const en = t('en', key);
      const ar = t('ar', key);
      expect(en, `en "${key}"`).not.toBe(key);
      expect(ar, `ar "${key}"`).not.toBe(key);
      expect(ar, `ar "${key}"`).not.toBe(en);
    }
  });
});

describe('Built homepage — stole types catalogue (when build output is present)', () => {
  // The Cloudflare adapter writes final assets to `.cloudflare/output/` and
  // removes the top-level `dist/` directory.  The site currently generates a
  // single English homepage (no `/ar/` variant), so we only assert the
  // English copy and the structural CSS rules.
  const outputRoots = [
    path.join(ROOT, 'dist'),
    path.join(ROOT, '.cloudflare', 'output', 'v1', 'workers', 'default', 'assets'),
  ];
  const candidates = [
    path.join(ROOT, 'dist', 'graduation', 'en', 'index.html'),
    path.join(ROOT, 'dist', 'graduation', 'index.html'),
    path.join(ROOT, '.cloudflare', 'output', 'v1', 'workers', 'default', 'assets', 'graduation', 'en', 'index.html'),
  ];
  const homePath = candidates.find((p) => existsSync(p)) ?? null;
  let home: string | null = null;
  if (homePath) {
    const html = readFileSync(homePath, 'utf-8');
    const outputRoot = outputRoots.find((r) => homePath.startsWith(r)) ?? path.dirname(homePath);
    const linkedCss = [...html.matchAll(/<link\b[^>]*>/g)]
      .filter((m) => /rel=["']stylesheet["']/i.test(m[0]))
      .map((m) => /href=["']([^"']+)["']/i.exec(m[0])?.[1])
      .filter((href): href is string => Boolean(href))
      .map((href) => {
        const cssPath = path.join(outputRoot, href.replace(/^\//, ''));
        return existsSync(cssPath) ? readFileSync(cssPath, 'utf-8') : '';
      })
      .join('\n');
    home = `${html}\n${linkedCss}`;
  }
  const pagesIt = home ? it : it.skip;

  pagesIt('renders all five stole type images with their English names', () => {
    for (const e of EXPECTED) {
      expect(home!, `${e.slug} image`).toContain(`/graduation/images/stole_types/${e.file}`);
      expect(home!, `${e.slug} name`).toContain(e.name);
    }
    expect(home!).toContain(t('en', 'home.stoleTypes'));
    expect(home!).toContain(t('en', 'home.stoleTypesSub'));
  });

  pagesIt('keeps the image uncropped with object-fit: contain and a 3/4 frame', () => {
    expect(home!).toMatch(/object-fit:\s*contain/);
    expect(home!).toMatch(/stole-type-frame[^}]*aspect-ratio:\s*3\s*\/\s*4/);
  });

  pagesIt('uses responsive grid breakpoints (2 → 3 → 5 columns)', () => {
    expect(home!).toMatch(/stole-types-grid[^}]*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
    expect(home!).toMatch(/@media\s*\(\s*width\s*>=\s*640px\s*\)[\s\S]{0,400}?repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
    expect(home!).toMatch(/@media\s*\(\s*width\s*>=\s*900px\s*\)[\s\S]{0,400}?repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
  });
});
