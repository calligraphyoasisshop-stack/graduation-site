// ---------------------------------------------------------------------------
// i18n (Arabic + English) contract tests.
//
// Pins down the bilingual behavior required by the i18n story:
//   1. The Astro config declares en (default) + ar with locale-prefixed URLs.
//   2. `t()` resolves keys in both languages and falls back to English for
//      missing keys.
//   3. Locale path helpers build locale-prefixed URLs and switch to the
//      counterpart locale while preserving the rest of the path.
//   4. Every product, category and color carries an Arabic name, and
//      helper accessors pick the right language.
//   5. The built site contains both /en/... and /ar/... page trees, with
//      <html lang dir> set per locale (checked when dist/ is present).
// ---------------------------------------------------------------------------

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import {
  t,
  fill,
  locales,
  defaultLocale,
  localePath,
  counterpartLocale,
  localeAlternates,
  localizedProduct,
  localizedCategoryMeta,
  colorName,
  productUrlFor,
  categoriesForLocale,
  capSubcategoriesForLocale,
  pathLocale,
  cookieLocale,
  localeRedirectTarget,
} from '../src/i18n/index.js';
import { products } from '../src/data/products.js';
import {
  CAP_SUBCATEGORIES,
  CAP_SUBCATEGORY_META,
  CATEGORIES,
  CATEGORY_META,
} from '../src/data/types.js';
import { colors } from '../src/data/colors.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = path.join(ROOT, 'astro.config.mjs');
const DIST = path.join(ROOT, 'dist');
const CF_ASSETS = path.join(
  ROOT,
  '.cloudflare',
  'output',
  'v1',
  'workers',
  'default',
  'assets',
);
const BUILD_ROOTS = [DIST, CF_ASSETS];

/** Candidate paths for a route file: `dist/` or the Cloudflare build assets. */
function builtCandidates(rel: string): string[] {
  const candidates = [rel];
  // Astro's directory build writes a `/404` route as `404/index.html`.
  if (rel.endsWith('/404.html')) {
    candidates.push(rel.replace(/404\.html$/, '404/index.html'));
  }
  return candidates;
}

function builtExists(rel: string): boolean {
  return BUILD_ROOTS.some((root) =>
    builtCandidates(rel).some((candidate) => existsSync(path.join(root, candidate))),
  );
}

function readBuilt(rel: string): string | null {
  for (const root of BUILD_ROOTS) {
    for (const candidate of builtCandidates(rel)) {
      const full = path.join(root, candidate);
      if (existsSync(full)) return readFileSync(full, 'utf-8');
    }
  }
  return null;
}

describe('astro i18n config', () => {
  it('declares en (default) and ar with locale prefixes on both locales', () => {
    expect(defaultLocale).toBe('en');
    expect(locales).toEqual(['en', 'ar']);
    const raw = readFileSync(CONFIG, 'utf-8');
    expect(raw).toMatch(/defaultLocale:\s*['"]en['"]/);
    expect(raw).toMatch(/locales:\s*\[\s*['"]en['"]\s*,\s*['"]ar['"]\s*\]/);
    expect(raw).toMatch(/prefixDefaultLocale:\s*true/);
  });
});

describe('t() translation lookup', () => {
  it('resolves the same key to different strings per language', () => {
    const en = t('en', 'nav.home');
    const ar = t('ar', 'nav.home');
    expect(en.length).toBeGreaterThan(0);
    expect(ar.length).toBeGreaterThan(0);
    expect(en).not.toBe(ar);
  });

  it('falls back to English when a key is missing in the target language', () => {
    const known = t('ar', 'nav.home');
    const missing = t('ar', 'no.such.key.exists');
    expect(missing).toBe(t('en', 'no.such.key.exists'));
    // The fallback is the raw key, so it differs from a real translation.
    expect(missing).not.toBe(known);
  });

  it('returns the key itself for unknown keys (both languages)', () => {
    expect(t('en', 'no.such.key.exists')).toBe('no.such.key.exists');
    expect(t('ar', 'no.such.key.exists')).toBe('no.such.key.exists');
  });

  it('exposes the full UI key set: nav, buttons, footer, 404, switcher, whatsapp', () => {
    const keys = [
      'nav.home',
      'nav.shop',
      'buttons.enquire',
      'buttons.learnMore',
      'footer.rights',
      'notFound.title',
      'notFound.body',
      'notFound.backHome',
      'switcher.label',
      'switcher.name',
      'whatsapp.productMessage',
    ];
    for (const key of keys) {
      expect(t('en', key), `en key "${key}"`).not.toBe(key);
      expect(t('ar', key), `ar key "${key}"`).not.toBe(key);
    }
  });

  it('keeps the English WhatsApp template exactly as specified', () => {
    const tmpl = t('en', 'whatsapp.productMessage');
    expect(tmpl).toContain('Hello, I\'m interested in {product}');
    expect(tmpl).toContain('Color: {color}');
  });

  it('keeps the Arabic WhatsApp template exactly as specified', () => {
    const tmpl = t('ar', 'whatsapp.productMessage');
    expect(tmpl).toContain('مرحباً، أنا مهتم/ة بـ {product}');
    expect(tmpl).toContain('اللون: {color}');
  });
});

describe('locale path helpers', () => {
  it('localePath prefixes the given locale and strips any existing locale prefix', () => {
    expect(localePath('/', 'ar')).toBe('/graduation/ar/');
    expect(localePath('/en/', 'en')).toBe('/graduation/en/');
    expect(localePath('/graduation/en/', 'en')).toBe('/graduation/en/');
    expect(localePath('/en/shop/stoles', 'ar')).toBe('/graduation/ar/shop/stoles');
    expect(localePath('/shop/stoles', 'en')).toBe('/graduation/en/shop/stoles');
    expect(localePath('/products/slug', 'ar')).toBe('/graduation/ar/products/slug');
    expect(localePath('/404', 'ar')).toBe('/graduation/ar/404');
    expect(localePath('/graduation/en/shop/stoles', 'ar')).toBe('/graduation/ar/shop/stoles');
  });

  it('counterpartLocale returns the other locale (idempotent at the edges)', () => {
    expect(counterpartLocale('en')).toBe('ar');
    expect(counterpartLocale('ar')).toBe('en');
    expect(counterpartLocale('unknown')).toBe('en');
  });

  it('localeAlternates lists both locales with absolute URLs for a path', () => {
    const alts = localeAlternates('/products/velvet-stole');
    expect(alts).toHaveLength(2);
    const en = alts.find((a) => a.locale === 'en')!;
    const ar = alts.find((a) => a.locale === 'ar')!;
    expect(en.url).toBe('https://yaraembroidery.com/graduation/en/products/velvet-stole');
    expect(ar.url).toBe('https://yaraembroidery.com/graduation/ar/products/velvet-stole');
  });
});

describe('localized catalogue accessors', () => {
  it('every product has a non-empty Arabic name and short description', () => {
    for (const p of products) {
      expect(p.nameAr?.trim(), `${p.slug} nameAr`).toBeTruthy();
      expect(p.shortDescriptionAr?.trim(), `${p.slug} shortDescriptionAr`).toBeTruthy();
    }
  });

  it('localizedProduct picks the language-specific field and falls back to English', () => {
    const first = products[0]!;
    const en = localizedProduct(first, 'en');
    expect(en.name).toBe(first.name);
    const ar = localizedProduct(first, 'ar');
    expect(ar.name).toBe(first.nameAr);
    // A product with an English-only name still renders (fallback).
    const partial = { ...first, nameAr: undefined, name: 'Only English' } as (typeof first);
    expect(localizedProduct(partial, 'ar').name).toBe('Only English');
  });

  it('every category has Arabic meta and localizedCategoryMeta picks per language', () => {
    for (const c of CATEGORIES) {
      expect(CATEGORY_META[c].nameAr, `${c} nameAr`).toBeTruthy();
      expect(CATEGORY_META[c].blurbAr, `${c} blurbAr`).toBeTruthy();
    }
    for (const c of CAP_SUBCATEGORIES) {
      expect(CAP_SUBCATEGORY_META[c].nameAr, `${c} nameAr`).toBeTruthy();
      expect(CAP_SUBCATEGORY_META[c].blurbAr, `${c} blurbAr`).toBeTruthy();
    }
    expect(localizedCategoryMeta('stoles', 'ar').name).toBe(CATEGORY_META['stoles'].nameAr);
    expect(localizedCategoryMeta('stoles', 'en').name).toBe(CATEGORY_META['stoles'].name);
    expect(localizedCategoryMeta('cap-crepe', 'ar')?.name).toBe(
      CAP_SUBCATEGORY_META['cap-crepe'].nameAr,
    );
  });

  it('every color has an Arabic name and colorName picks per language', () => {
    for (const c of colors) {
      expect(c.nameAr, `${c.id} nameAr`).toBeTruthy();
    }
    const navy = colors.find((c) => c.id === 'navy')!;
    expect(colorName(navy, 'ar')).toBe(navy.nameAr);
    expect(colorName(navy, 'en')).toBe('Navy');
    const partial = { id: 'x', name: 'Plain', hex: '#000', nameAr: undefined };
    expect(colorName(partial, 'ar')).toBe('Plain');
  });

  it('productUrlFor returns locale-prefixed absolute URLs', () => {
    expect(productUrlFor('velvet-stole', 'ar')).toBe(
      'https://yaraembroidery.com/graduation/ar/products/velvet-stole',
    );
    expect(productUrlFor('velvet-stole', 'en')).toBe(
      'https://yaraembroidery.com/graduation/en/products/velvet-stole',
    );
    expect(productUrlFor('velvet-stole', 'zz')).toBe(
      'https://yaraembroidery.com/graduation/en/products/velvet-stole',
    );
  });

  it('categoriesForLocale returns only the three top-level categories', () => {
    const ar = categoriesForLocale('ar');
    expect(ar).toHaveLength(3);
    expect(ar.map((e) => e.slug)).toEqual(['stoles', 'caps', 'robes']);
    for (const entry of ar) {
      expect(entry.name).toBeTruthy();
      expect(entry.blurb).toBeTruthy();
    }
    expect(ar.find((e) => e.slug === 'caps')?.name).toBe(CATEGORY_META['caps'].nameAr);
  });

  it('capSubcategoriesForLocale returns velvet and crepe under caps', () => {
    const en = capSubcategoriesForLocale('en');
    expect(en.map((e) => e.slug)).toEqual(['cap-velvet', 'cap-crepe']);
    const ar = capSubcategoriesForLocale('ar');
    expect(ar.find((e) => e.slug === 'cap-velvet')?.plural).toBe(
      CAP_SUBCATEGORY_META['cap-velvet'].pluralAr,
    );
    expect(ar.find((e) => e.slug === 'cap-crepe')?.blurb).toBe(
      CAP_SUBCATEGORY_META['cap-crepe'].blurbAr,
    );
  });
});

describe('language preference helpers', () => {
  it('reads the locale prefix from a pathname', () => {
    expect(pathLocale('/en/')).toBe('en');
    expect(pathLocale('/graduation/en/')).toBe('en');
    expect(pathLocale('/graduation/ar/products/velvet-stole')).toBe('ar');
    expect(pathLocale('/graduation/')).toBeNull();
    expect(pathLocale('/ar/products/velvet-stole')).toBe('ar');
    expect(pathLocale('/en')).toBe('en');
    expect(pathLocale('/')).toBeNull();
    expect(pathLocale('/shop/stoles')).toBeNull();
    expect(pathLocale('/english/')).toBeNull();
  });

  it('reads the stored locale from a cookie header', () => {
    expect(cookieLocale('lang=ar')).toBe('ar');
    expect(cookieLocale('theme=dark; lang=en; x=1')).toBe('en');
    expect(cookieLocale('language=ar')).toBeNull();
    expect(cookieLocale('lang=fr')).toBeNull();
    expect(cookieLocale(undefined)).toBeNull();
  });

  it('redirects unprefixed paths using the stored preference, never localized paths', () => {
    expect(localeRedirectTarget('/', 'ar')).toBe('/graduation/ar/');
    expect(localeRedirectTarget('/', 'en')).toBeNull();
    expect(localeRedirectTarget('/graduation/', 'ar')).toBe('/graduation/ar/');
    expect(localeRedirectTarget('/graduation', 'ar')).toBe('/graduation/ar/');
    expect(localeRedirectTarget('/', null)).toBeNull();
    expect(localeRedirectTarget('/shop/stoles', 'ar')).toBe('/graduation/ar/shop/stoles');
    expect(localeRedirectTarget('/shop/stoles', 'en')).toBe('/graduation/en/shop/stoles');
    expect(localeRedirectTarget('/shop/stoles', null)).toBeNull();
    // Direct localized URLs are authoritative (no redirect).
    expect(localeRedirectTarget('/graduation/shop/stoles', 'ar')).toBe('/graduation/ar/shop/stoles');
    expect(localeRedirectTarget('/graduation/shop/stoles', 'en')).toBe('/graduation/en/shop/stoles');
    expect(localeRedirectTarget('/graduation/en/shop/stoles', 'ar')).toBeNull();
    expect(localeRedirectTarget('/graduation/ar/shop/stoles', 'en')).toBeNull();
  });
});

/** Collect the extracted CSS stylesheets from the build output. */
function readBuiltCss(): string {
  let css = '';
  for (const root of BUILD_ROOTS) {
    const dir = path.join(root, '_astro');
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.css'))) {
      css += readFileSync(path.join(dir, file), 'utf-8');
    }
  }
  return css;
}

describe('Built site — bilingual trees (when build output is present)', () => {
  const homeEn = readBuilt('graduation/en/index.html');
  const homeAr = readBuilt('graduation/ar/index.html');
  // Skip the whole suite when there is no build to inspect.
  const pagesIt = homeEn && homeAr ? it : it.skip;

  pagesIt('builds both /en and /ar page trees', () => {
    expect(homeEn).not.toBeNull();
    expect(homeAr).not.toBeNull();
    // Every category and product page exists in both locales.
    for (const c of CATEGORIES) {
      expect(builtExists(`graduation/en/shop/${c}/index.html`), `en/shop/${c}`).toBe(true);
      expect(builtExists(`graduation/ar/shop/${c}/index.html`), `ar/shop/${c}`).toBe(true);
    }
    for (const p of products) {
      expect(builtExists(`graduation/en/products/${p.slug}/index.html`), `en product ${p.slug}`).toBe(true);
      expect(builtExists(`graduation/ar/products/${p.slug}/index.html`), `ar product ${p.slug}`).toBe(true);
    }
    expect(builtExists('graduation/en/404.html')).toBe(true);
    expect(builtExists('graduation/ar/404.html')).toBe(true);
  });

  pagesIt('sets <html lang dir> per locale', () => {
    expect(homeEn).toMatch(/<html[^>]*lang="en"[^>]*dir="ltr"/);
    expect(homeAr).toMatch(/<html[^>]*lang="ar"[^>]*dir="rtl"/);
    const shopEn = readBuilt('graduation/en/shop/caps/index.html')!;
    const shopAr = readBuilt('graduation/ar/shop/caps/index.html')!;
    const productEn = readBuilt('graduation/en/products/cap-crepe/index.html')!;
    const productAr = readBuilt('graduation/ar/products/cap-crepe/index.html')!;
    const notFoundEn = readBuilt('graduation/en/404.html')!;
    const notFoundAr = readBuilt('graduation/ar/404.html')!;
    expect(shopEn).toMatch(/<html[^>]*lang="en"[^>]*dir="ltr"/);
    expect(shopAr).toMatch(/<html[^>]*lang="ar"[^>]*dir="rtl"/);
    expect(productEn).toMatch(/<html[^>]*lang="en"[^>]*dir="ltr"/);
    expect(productAr).toMatch(/<html[^>]*lang="ar"[^>]*dir="rtl"/);
    expect(notFoundEn).toMatch(/<html[^>]*lang="en"[^>]*dir="ltr"/);
    expect(notFoundAr).toMatch(/<html[^>]*lang="ar"[^>]*dir="rtl"/);
  });

  pagesIt('renders Arabic UI text on Arabic pages', () => {
    expect(homeAr).toContain(t('ar', 'nav.home'));
    expect(homeAr).toContain(t('ar', 'buttons.enquire'));
    expect(homeAr).toContain(t('ar', 'home.shopByCategory'));
    expect(homeAr).toContain(t('ar', 'home.featured'));

    const shopAr = readBuilt('graduation/ar/shop/caps/index.html')!;
    expect(shopAr).toContain(localizedCategoryMeta('caps', 'ar')!.plural);
    expect(shopAr).toContain(t('ar', 'shop.eyebrow'));
    // Each cap fabric appears as one product; its card badges with the
    // localized sub-category name (Velvet Caps / Crepe Caps).
    const crepeCap = products.find((p) => p.slug === 'cap-crepe')!;
    const velvetCap = products.find((p) => p.slug === 'cap-velvet')!;
    expect(shopAr).toContain(localizedProduct(crepeCap, 'ar').name);
    expect(shopAr).toContain(localizedProduct(velvetCap, 'ar').name);
    expect(shopAr).toContain(CAP_SUBCATEGORY_META['cap-crepe'].nameAr!);
    expect(shopAr).toContain(CAP_SUBCATEGORY_META['cap-velvet'].nameAr!);

    const productAr = readBuilt('graduation/ar/products/stole-velvet/index.html')!;
    const product = products.find((p) => p.slug === 'stole-velvet')!;
    expect(productAr).toContain(localizedProduct(product, 'ar').name);
    expect(productAr).toContain(t('ar', 'colors.legend'));
    expect(productAr).toContain(t('ar', 'productPage.whatsapp'));
    expect(productAr).not.toContain('اطرح سؤالًا');
    expect(productAr).toContain('المزيد من');

    const notFoundAr = readBuilt('graduation/ar/404.html')!;
    expect(notFoundAr).toContain(t('ar', 'notFound.title'));
    expect(notFoundAr).toContain(t('ar', 'notFound.backHome'));
  });

  pagesIt('renders English UI text on English pages', () => {
    expect(homeEn).toContain(t('en', 'nav.home'));
    expect(homeEn).toContain(t('en', 'buttons.enquire'));
    expect(homeEn).toContain(t('en', 'home.shopByCategory'));
    expect(homeEn).toContain(t('en', 'home.featured'));

    const shopEn = readBuilt('graduation/en/shop/caps/index.html')!;
    expect(shopEn).toContain(CATEGORY_META['caps'].plural);
    expect(shopEn).toContain(t('en', 'shop.eyebrow'));
    // Each cap fabric appears as one product; its card badges with the
    // sub-category name (Velvet Caps / Crepe Caps).
    const crepeCapEn = products.find((p) => p.slug === 'cap-crepe')!;
    const velvetCapEn = products.find((p) => p.slug === 'cap-velvet')!;
    expect(shopEn).toContain(localizedProduct(crepeCapEn, 'en').name);
    expect(shopEn).toContain(localizedProduct(velvetCapEn, 'en').name);
    expect(shopEn).toContain(CAP_SUBCATEGORY_META['cap-crepe'].plural);
    expect(shopEn).toContain(CAP_SUBCATEGORY_META['cap-velvet'].plural);

    const productEn = readBuilt('graduation/en/products/cap-crepe/index.html')!;
    const product = products.find((p) => p.slug === 'cap-crepe')!;
    expect(productEn).toContain(product.name);
    expect(productEn).toContain(t('en', 'colors.legend'));
    expect(productEn).toContain(t('en', 'productPage.whatsapp'));
  });

  pagesIt('shows only one top-level caps category, with velvet/crepe nested under it', () => {
    expect(homeEn).toContain('href="/graduation/en/shop/caps"');
    expect(homeAr).toContain('href="/graduation/ar/shop/caps"');
    for (const html of [homeEn!, homeAr!]) {
      expect(html).not.toContain('/shop/cap-crepe');
      expect(html).not.toContain('/shop/cap-velvet');
    }
  });

  pagesIt('shows the language switcher with the counterpart locale link', () => {
    expect(homeEn).toMatch(/href="\/graduation\/ar\/"/);
    expect(homeAr).toMatch(/href="\/graduation\/en\/"/);
    // Current language is marked active for both UI and assistive tech.
    expect(homeEn).toMatch(
      /<a[^>]*href="\/graduation\/en\/"[^>]*class="lang-link is-active"[^>]*aria-current="page"[^>]*data-lang-switch="en"/,
    );
    expect(homeEn).toMatch(/<a[^>]*href="\/graduation\/ar\/"[^>]*data-lang-switch="ar"/);
    expect(homeAr).toMatch(
      /<a[^>]*href="\/graduation\/ar\/"[^>]*class="lang-link is-active"[^>]*aria-current="page"[^>]*data-lang-switch="ar"/,
    );
    expect(homeAr).toMatch(/<a[^>]*href="\/graduation\/en\/"[^>]*data-lang-switch="en"/);
  });

  pagesIt('preserves the equivalent localized path when switching', () => {
    const shopEn = readBuilt('graduation/en/shop/caps/index.html')!;
    const shopAr = readBuilt('graduation/ar/shop/caps/index.html')!;
    expect(shopEn).toContain('href="/graduation/ar/shop/caps"');
    expect(shopAr).toContain('href="/graduation/en/shop/caps"');

    const productEn = readBuilt('graduation/en/products/cap-crepe/index.html')!;
    const productAr = readBuilt('graduation/ar/products/cap-crepe/index.html')!;
    expect(productEn).toContain('href="/graduation/ar/products/cap-crepe"');
    expect(productAr).toContain('href="/graduation/en/products/cap-crepe"');

    // A 404 falls back to the localized homepage rather than a missing path.
    const notFoundAr = readBuilt('graduation/ar/404.html')!;
    expect(notFoundAr).toContain('href="/graduation/en/"');
    expect(notFoundAr).toContain('href="/graduation/ar/"');
  });

  pagesIt('keeps the switcher available outside the mobile-only menu', () => {
    for (const html of [homeEn!, homeAr!]) {
      const switcherAt = html.indexOf('class="lang-switcher"');
      expect(switcherAt).toBeGreaterThan(-1);
      expect(switcherAt).toBeLessThan(html.indexOf('id="primary-menu"'));
    }
  });

  pagesIt('stores the chosen language in a persistent cookie', () => {
    for (const html of [homeEn!, homeAr!]) {
      expect(html).toContain('data-lang-switch');
      expect(html).toContain('document.cookie');
      expect(html).toContain('max-age=31536000');
      expect(html).toContain('SameSite=Lax');
      expect(html).toContain('location.replace');
    }
  });

  pagesIt('emits locale-specific title, description, canonical and hreflang', () => {
    expect(homeEn).toContain(`<title>${t('en', 'seo.homeTitle')}</title>`);
    expect(homeEn).toContain(`content="${t('en', 'seo.homeDescription')}"`);
    expect(homeEn).toContain(
      '<link rel="canonical" href="https://yaraembroidery.com/graduation/en/" />',
    );
    expect(homeEn).toContain(
      '<link rel="alternate" hreflang="en" href="https://yaraembroidery.com/graduation/en/" />',
    );
    expect(homeEn).toContain(
      '<link rel="alternate" hreflang="ar" href="https://yaraembroidery.com/graduation/ar/" />',
    );
    expect(homeEn).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://yaraembroidery.com/graduation/en/" />',
    );

    expect(homeAr).toContain(`<title>${t('ar', 'seo.homeTitle')}</title>`);
    expect(homeAr).toContain(`content="${t('ar', 'seo.homeDescription')}"`);
    expect(homeAr).toContain(
      '<link rel="canonical" href="https://yaraembroidery.com/graduation/ar/" />',
    );
    expect(homeAr).toContain(
      '<link rel="alternate" hreflang="en" href="https://yaraembroidery.com/graduation/en/" />',
    );
    expect(homeAr).toContain(
      '<link rel="alternate" hreflang="ar" href="https://yaraembroidery.com/graduation/ar/" />',
    );
    expect(homeAr).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://yaraembroidery.com/graduation/en/" />',
    );

    const shopEn = readBuilt('graduation/en/shop/caps/index.html')!;
    expect(shopEn).toContain(
      `<title>Custom Graduation Caps in Lebanon | ${t('en', 'site.name')}</title>`,
    );
    expect(shopEn).toContain(
      `content="${CATEGORY_META['caps'].blurb} Delivery to Beirut, Tripoli, Saida, Sour and Bekaa."`,
    );
    expect(shopEn).toContain(
      '<link rel="canonical" href="https://yaraembroidery.com/graduation/en/shop/caps" />',
    );
    expect(shopEn).toContain(fill(t('en', 'shop.intro'), { plural: 'caps' }));
    expect(shopEn).toContain(t('en', 'shop.faqDeliveryQ'));
    expect(shopEn).toContain(t('en', 'shop.faqDeliveryA'));
    expect(shopEn).toContain('"@type":"FAQPage"');

    const shopAr = readBuilt('graduation/ar/shop/caps/index.html')!;
    expect(shopAr).toContain(
      `<title>${localizedCategoryMeta('caps', 'ar')!.plural} تخرج في لبنان — تطريز مخصّص | ${t('ar', 'site.name')}</title>`,
    );
    expect(shopAr).toContain(
      `content="${CATEGORY_META['caps'].blurbAr} توصيل إلى بيروت وطرابلس وصيدا وصور والبقاع."`,
    );
    expect(shopAr).toContain(
      '<link rel="canonical" href="https://yaraembroidery.com/graduation/ar/shop/caps" />',
    );
    expect(shopAr).toContain(
      fill(t('ar', 'shop.intro'), {
        plural: localizedCategoryMeta('caps', 'ar')!.plural,
      }),
    );
    expect(shopAr).toContain(t('ar', 'shop.faqDeliveryQ'));
    expect(shopAr).toContain('"@type":"FAQPage"');

    const product = products.find((p) => p.slug === 'cap-crepe')!;
    const productEn = readBuilt('graduation/en/products/cap-crepe/index.html')!;
    expect(productEn).toContain(
      `<title>Custom Crepe Graduation Cap in Lebanon | ${t('en', 'site.name')}</title>`,
    );
    expect(productEn).toContain(
      'content="Custom graduation cap in crepe — personalized embroidery in Lebanon. Delivery to Beirut, Tripoli, Saida, Sour and Bekaa."',
    );
    expect(productEn).toContain(
      '<link rel="canonical" href="https://yaraembroidery.com/graduation/en/products/cap-crepe" />',
    );

    const productAr = readBuilt('graduation/ar/products/cap-crepe/index.html')!;
    expect(productAr).toContain(
      `<title>${localizedProduct(product, 'ar').name} للتخرج في لبنان — تطريز مخصّص | ${t('ar', 'site.name')}</title>`,
    );
    expect(productAr).toContain(
      `content="${localizedProduct(product, 'ar').name} للتخرج — تطريز مخصّص في لبنان. توصيل إلى بيروت وطرابلس وصيدا وصور والبقاع."`,
    );
    expect(productAr).toContain(
      '<link rel="canonical" href="https://yaraembroidery.com/graduation/ar/products/cap-crepe" />',
    );
    const notFoundAr = readBuilt('graduation/ar/404.html')!;
    expect(notFoundAr).toContain(`<title>${t('ar', 'notFound.metaTitle')} — ${t('ar', 'site.name')}</title>`);
  });

  pagesIt('ships RTL-aware CSS and visible switcher styles', () => {
    const css = readBuiltCss();
    expect(css).toMatch(/\[dir=rtl\]/);
    expect(css).toMatch(/html\[lang=ar\]/);
    expect(css).toMatch(/\.skip-link[^}]*inset-inline-start/);
    expect(css).toMatch(/\.nav-list[^}]*inset-inline-end/);
    expect(css).toMatch(/\.lang-switcher[^}]*display:\s*inline-flex/);
  });

  it('redirects legacy unprefixed URLs to the /en/ tree without duplicate pages', () => {
    const redirects = readFileSync(path.join(ROOT, 'public', '_redirects'), 'utf-8');
    expect(redirects).toMatch(/^\/shop\/\*\s+\/graduation\/en\/shop\/:splat\s+301$/m);
    expect(redirects).toMatch(/^\/products\/\*\s+\/graduation\/en\/products\/:splat\s+301$/m);
    expect(redirects).toMatch(/^\/\s+\/graduation\s+302$/m);
    // The built assets include the redirects file for Cloudflare.
    if (existsSync(path.join(CF_ASSETS, '_redirects'))) {
      const builtRedirects = readFileSync(path.join(CF_ASSETS, '_redirects'), 'utf-8');
      expect(builtRedirects).toContain('/graduation/en/shop/:splat');
    }
  });
});
