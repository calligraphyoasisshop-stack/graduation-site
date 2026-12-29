// ---------------------------------------------------------------------------
// Centralized UI translations for English (default) and Arabic.
//
// Every user-facing string on the site is keyed here. Components look values
// up with `t(locale, key)` and never hardcode a display string. Missing keys
// or unknown locales fall back to English, and an unresolved key returns the
// raw key so bugs are visible instead of silently blank.
// ---------------------------------------------------------------------------

import type {
  CapSubcategory,
  CatalogueCategory,
  Category,
  CategoryMeta,
  Color,
  Product,
} from '../data/types.js';
import {
  CAP_SUBCATEGORIES,
  CAP_SUBCATEGORY_META,
  CATEGORIES,
  CATEGORY_META,
} from '../data/types.js';
import { SITE_ORIGIN } from '../config/site.js';

export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export type TranslationKey =
  | 'nav.home'
  | 'nav.shop'
  | 'nav.primary'
  | 'nav.breadcrumb'
  | 'buttons.enquire'
  | 'buttons.learnMore'
  | 'buttons.viewAll'
  | 'buttons.backHome'
  | 'footer.contact'
  | 'footer.follow'
  | 'footer.browse'
  | 'footer.home'
  | 'footer.rights'
  | 'footer.sampleNote'
  | 'footer.whatsapp'
  | 'footer.contactSoon'
  | 'footer.socialSoon'
  | 'footer.copyright'
  | 'notFound.title'
  | 'notFound.metaTitle'
  | 'notFound.body'
  | 'notFound.lead'
  | 'notFound.browse'
  | 'notFound.backHome'
  | 'switcher.label'
  | 'switcher.name'
  | 'switcher.en'
  | 'switcher.ar'
  | 'a11y.skip'
  | 'colors.legend'
  | 'colors.ariaLabel'
  | 'product.view'
  | 'product.colorsAria'
  | 'product.imageAlt'
  | 'product.galleryAria'
  | 'product.sample'
  | 'home.eyebrow'
  | 'home.heading'
  | 'home.cta'
  | 'home.whatsappCta'
  | 'home.shopByCategory'
  | 'home.stoleTypes'
  | 'home.stoleTypesSub'
  | 'home.featured'
  | 'home.ready'
  | 'home.readyBody'
  | 'home.contact'
  | 'home.stylesCount'
  | 'shop.breadcrumbHome'
  | 'shop.breadcrumbShop'
  | 'shop.eyebrow'
  | 'shop.capStylesAria'
  | 'shop.questions'
  | 'shop.ctaBody'
  | 'productPage.breadcrumbHome'
  | 'productPage.breadcrumbShop'
  | 'productPage.type'
  | 'productPage.whatsapp'
  | 'productPage.askQuestion'
  | 'productPage.more'
  | 'site.name'
  | 'site.tagline'
  | 'site.description'
  | 'seo.homeTitle'
  | 'seo.homeDescription'
  | 'whatsapp.productMessage'
  | 'whatsapp.generalMessage';

export type Translation = Record<TranslationKey, string>;

const en: Translation = {
  'nav.home': 'Home',
  'nav.shop': 'Shop',
  'nav.primary': 'Primary',
  'nav.breadcrumb': 'Breadcrumb',
  'buttons.enquire': 'Enquire on WhatsApp',
  'buttons.learnMore': 'Learn more',
  'buttons.viewAll': 'View all products',
  'buttons.backHome': 'Back to home',
  'footer.contact': 'Contact',
  'footer.follow': 'Follow',
  'footer.browse': 'Browse',
  'footer.home': 'Home',
  'footer.rights': 'All rights reserved',
  'footer.sampleNote': 'Sample content — contact us to replace with real photos and prices.',
  'footer.whatsapp': 'WhatsApp',
  'footer.contactSoon': 'Contact details coming soon.',
  'footer.socialSoon': 'Social profiles coming soon.',
  'footer.copyright': '© {year} {name}. All rights reserved.',
  'notFound.title': 'This page could not be found',
  'notFound.metaTitle': 'Page not found',
  'notFound.body': 'The link may be broken, or the page may have moved.',
  'notFound.lead':
    'The link may be broken, or the page may have been moved. Try one of the collections below.',
  'notFound.browse': 'Browse the shop',
  'notFound.backHome': 'Back to home',
  'switcher.label': 'Language',
  'switcher.name': 'Switch language',
  'switcher.en': 'English',
  'switcher.ar': 'Arabic',
  'a11y.skip': 'Skip to content',
  'colors.legend': 'Select a color (optional)',
  'colors.ariaLabel': 'choose a color',
  'product.view': 'View {name}',
  'product.colorsAria': 'Available colors',
  'product.imageAlt': '{name} — sample image',
  'product.galleryAria': 'View {name} image {index} of {total}',
  'product.sample': 'Sample',
  'home.eyebrow': 'Graduation Collection',
  'home.heading': 'Graduation Collection',
  'home.cta': 'Browse the catalogue',
  'home.whatsappCta': 'Ask on WhatsApp',
  'home.shopByCategory': 'Shop by category',
  'home.stoleTypes': 'Stole types',
  'home.stoleTypesSub':
    'Five cut shapes to choose from — each one shown in full so you can compare them side by side.',
  'home.featured': 'Featured styles',
  'home.ready': 'Ready to find the right fit?',
  'home.readyBody': 'Tell us your school, colors and timeline and we will match the right stole, cap or robe.',
  'home.contact': 'Contact us',
  'home.stylesCount': '{count} styles',
  'shop.breadcrumbHome': 'Home',
  'shop.breadcrumbShop': 'Shop',
  'shop.eyebrow': 'Category',
  'shop.capStylesAria': 'Cap styles',
  'shop.questions': 'Questions about {plural}?',
  'shop.ctaBody': "Send us a message and we'll help you find the right one.",
  'productPage.breadcrumbHome': 'Home',
  'productPage.breadcrumbShop': 'Shop',
  'productPage.type': 'Type:',
  'productPage.whatsapp': 'Enquire on WhatsApp',
  'productPage.askQuestion': 'Ask a question',
  'productPage.more': 'More {plural}',
  'site.name': "Yara's Embroidery",
  'site.tagline': 'Custom stoles, caps and robes, stitched with care.',
  'site.description':
    "Yara's Embroidery — custom embroidery, monograms, and stitched designs on fabric. Browse our work and reach out on WhatsApp to enquire.",
  'seo.homeTitle': "Yara's Embroidery — Custom Embroidery & Stitch Work",
  'seo.homeDescription':
    "Browse Yara's Embroidery work — custom embroidery, monograms, and stitched designs. View available colors and send an enquiry on WhatsApp.",
  'whatsapp.productMessage': "Hello, I'm interested in {product}. Color: {color}.",
  'whatsapp.generalMessage': 'Hello, I have a question about graduation stoles, caps or robes.',
};

const ar: Translation = {
  'nav.home': 'الرئيسية',
  'nav.shop': 'المتجر',
  'nav.primary': 'الرئيسي',
  'nav.breadcrumb': 'مسار التنقّل',
  'buttons.enquire': 'استفسر عبر واتساب',
  'buttons.learnMore': 'اعرف المزيد',
  'buttons.viewAll': 'عرض كل المنتجات',
  'buttons.backHome': 'العودة للرئيسية',
  'footer.contact': 'تواصل معنا',
  'footer.follow': 'تابعنا',
  'footer.browse': 'تصفّح',
  'footer.home': 'الرئيسية',
  'footer.rights': 'جميع الحقوق محفوظة',
  'footer.sampleNote': '',
  'footer.whatsapp': 'واتساب',
  'footer.contactSoon': 'بيانات التواصل قريبًا.',
  'footer.socialSoon': 'حسابات التواصل قريبًا.',
  'footer.copyright': '© {year} {name}. جميع الحقوق محفوظة.',
  'notFound.title': 'لم يتم العثور على هذه الصفحة',
  'notFound.metaTitle': 'الصفحة غير موجودة',
  'notFound.body': 'ربما يكون الرابط مكسورًا أو أن الصفحة قد تم نقلها.',
  'notFound.lead':
    'قد يكون الرابط مكسورًا أو أن الصفحة قد تم نقلها. جرّب إحدى المجموعات أدناه.',
  'notFound.browse': 'تصفّح المتجر',
  'notFound.backHome': 'العودة للرئيسية',
  'switcher.label': 'اللغة',
  'switcher.name': 'تغيير اللغة',
  'switcher.en': 'الإنجليزية',
  'switcher.ar': 'العربية',
  'a11y.skip': 'تخطَّ إلى المحتوى',
  'colors.legend': 'اختر لونًا (اختياري)',
  'colors.ariaLabel': 'اختر لونًا',
  'product.view': 'عرض {name}',
  'product.colorsAria': 'الألوان المتاحة',
  'product.imageAlt': '{name} — صورة عيّنة',
  'product.galleryAria': 'عرض صورة {index} من {total} لـ {name}',
  'product.sample': 'عيّنة',
  'home.eyebrow': 'تشكيلة التخرج',
  'home.heading': 'تشكيلة التخرج',
  'home.cta': 'تصفّح الكتالوج',
  'home.whatsappCta': 'اسأل عبر واتساب',
  'home.shopByCategory': 'تسوّق حسب الفئة',
  'home.stoleTypes': 'أنواع الشال',
  'home.stoleTypesSub':
    'خمس قصّات للاختيار — كلٌّ منها موضّحة بالكامل لتتمكن من المقارنة بينها.',
  'home.featured': 'أشكال مميّزة',
  'home.ready': 'جاهز لإيجاد القطعة المناسبة؟',
  'home.readyBody': 'أخبرنا عن جامعتك وألوانك والجدول الزمني وسنختار لك الشال أو القبعة أو الروب المناسب.',
  'home.contact': 'تواصل معنا',
  'home.stylesCount': '{count} أشكال',
  'shop.breadcrumbHome': 'الرئيسية',
  'shop.breadcrumbShop': 'المتجر',
  'shop.eyebrow': 'الفئة',
  'shop.capStylesAria': 'أنواع القبعات',
  'shop.questions': 'أسئلة عن {plural}؟',
  'shop.ctaBody': 'أرسل لنا رسالة وسنساعدك في اختيار المناسب.',
  'productPage.breadcrumbHome': 'الرئيسية',
  'productPage.breadcrumbShop': 'المتجر',
  'productPage.type': 'النوع:',
  'productPage.whatsapp': 'استفسر عبر واتساب',
  'productPage.askQuestion': 'اطرح سؤالًا',
  'productPage.more': 'المزيد من {plural}',
  'site.name': 'يارا للتطريز',
  'site.tagline': 'شالات وقبعات وأرواب مخصّصة، مطرّزة بعناية.',
  'site.description':
    'تطريز يارا — تطريز مخصّص، وتصاميم مطرّزة على القماش. تصفّح أعمالنا وتواصل معنا عبر واتساب للاستفسار.',
  'seo.homeTitle': 'تطريز يارا — تطريز وتصاميم مخصّصة',
  'seo.homeDescription':
    'تصفّح أعمال تطريز يارا — تطريز مخصّص وتصاميم مطرّزة. تعرّف على الألوان المتاحة وأرسل استفسارك عبر واتساب.',
  'whatsapp.productMessage': 'مرحباً، أنا مهتم/ة بـ {product}. اللون: {color}.',
  'whatsapp.generalMessage': 'مرحباً، لديّ سؤال عن شالات وقبعات وأرواب التخرج.',
};

const dictionary: Record<Locale, Translation> = { en, ar };

/**
 * Resolve a translation key for the given locale.
 *
 * - Unknown locale → falls back to English.
 * - Missing key in the locale dictionary → falls back to English.
 * - Missing key in English → returns the raw key (visible bug signal).
 */
export function t(locale: string, key: TranslationKey): string {
  const dict: Record<TranslationKey, string> =
    dictionary[(locale in dictionary ? locale : defaultLocale) as Locale];
  if (key in dict) return dict[key];
  if (key in en) return en[key];
  return key;
}

/**
 * Replace `{placeholder}` tokens in a template string.
 * Unknown placeholders are left untouched.
 */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    vars[name] !== undefined ? vars[name] : match,
  );
}

// ---------------------------------------------------------------------------
// Localized product / category / color accessors
// ---------------------------------------------------------------------------

/** Pick the display name for a product in the given locale, falling back to EN. */
export function productName(product: Pick<Product, 'name' | 'nameAr'>, locale: string): string {
  if (locale === 'ar' && product.nameAr) return product.nameAr;
  return product.name;
}

/** Pick the short description for a product in the given locale, falling back to EN. */
export function productShortDescription(
  product: Pick<Product, 'shortDescription' | 'shortDescriptionAr'>,
  locale: string,
): string {
  if (locale === 'ar' && product.shortDescriptionAr) return product.shortDescriptionAr;
  return product.shortDescription;
}

/** Pick the long description for a product in the given locale, falling back to EN. */
export function productDescription(
  product: Pick<Product, 'description' | 'descriptionAr'>,
  locale: string,
): string {
  if (locale === 'ar' && product.descriptionAr) return product.descriptionAr;
  return product.description ?? '';
}

/** Pick the type label for a product in the given locale, falling back to EN. */
export function productType(
  product: Pick<Product, 'type' | 'typeAr'>,
  locale: string,
): string {
  if (locale === 'ar' && product.typeAr) return product.typeAr;
  return product.type;
}

/** Pick the availability label for a product in the given locale, falling back to EN. */
export function productAvailability(
  product: Pick<Product, 'availabilityLabel' | 'availabilityLabelAr'>,
  locale: string,
): string {
  if (locale === 'ar' && product.availabilityLabelAr) return product.availabilityLabelAr;
  return product.availabilityLabel ?? '';
}

/** Pick the display name for a color in the given locale, falling back to EN. */
export function colorName(color: Pick<Color, 'name' | 'nameAr'>, locale: string): string {
  if (locale === 'ar' && color.nameAr) return color.nameAr;
  return color.name;
}

/** Pick the category meta (name + blurb) for the given locale, falling back to EN. */
export function categoryMetaFor(
  meta: CategoryMeta,
  locale: string,
): { name: string; plural: string; blurb: string } {
  if (locale === 'ar') {
    return {
      name: meta.nameAr ?? meta.name,
      plural: meta.pluralAr ?? meta.plural,
      blurb: meta.blurbAr ?? meta.blurb,
    };
  }
  return { name: meta.name, plural: meta.plural, blurb: meta.blurb };
}

// ---------------------------------------------------------------------------
// Locale path & alternate-URL helpers
//
// The site is bilingual with locale-prefixed routes (astro.config.mjs):
//   /en/shop/stoles/   and   /ar/shop/stoles/
// These helpers build and convert such paths without duplicating the logic
// across pages, components, sitemap and SEO metadata.
// ---------------------------------------------------------------------------

const KNOWN_LOCALES: ReadonlySet<string> = new Set<string>(locales);

function normalizePath(path: string): string {
  let out = path.trim();
  if (!out.startsWith('/')) out = `/${out}`;
  if (out.length > 1 && out.endsWith('/')) out = out.slice(0, -1);
  return out;
}

/**
 * Strip any leading locale prefix (`/en/...`, `/ar/...`) from a site path.
 * Paths that do not start with a known locale prefix are returned unchanged.
 */
function stripLocalePrefix(path: string): string {
  const m = /^\/(en|ar)(\/|$)/.exec(path);
  if (m) {
    const rest = path.slice(m[0].length);
    return rest === '' ? '/' : `/${rest}`;
  }
  return path;
}

/**
 * Build a locale-prefixed site path from a possibly already-prefixed path.
 *
 *   localePath('/shop/stoles', 'en')            => '/en/shop/stoles'
 *   localePath('/en/shop/stoles', 'ar')         => '/ar/shop/stoles'
 *   localePath('/', 'ar')                       => '/ar/'
 *   localePath('/en/', 'en')                    => '/en/'
 */
export function localePath(path: string, locale: string): string {
  const clean = normalizePath(path);
  if (!KNOWN_LOCALES.has(locale)) return clean === '/' ? `/${defaultLocale}/` : `/${defaultLocale}${clean}`;
  if (clean === '/') return `/${locale}/`;
  return `/${locale}${stripLocalePrefix(clean)}`;
}

/**
 * Return the counterpart of a known locale (`en` <-> `ar`).
 * Unknown values fall back to the default locale.
 */
export function counterpartLocale(locale: string): string {
  if (locale === 'en') return 'ar';
  if (locale === 'ar') return 'en';
  return defaultLocale;
}

export interface LocaleAlternate {
  locale: string;
  url: string;
}

/**
 * Build the hreflang alternate set (en + ar) for a site path as absolute,
 * locale-prefixed URLs.
 *
 *   localeAlternates('/products/stole-velvet-black') =>
 *     [{ locale: 'en', url: 'https://origin/en/products/stole-velvet-black' },
 *      { locale: 'ar', url: 'https://origin/ar/products/stole-velvet-black' }]
 */
export function localeAlternates(path: string): LocaleAlternate[] {
  return locales.map((locale) => ({
    locale,
    url: `${SITE_ORIGIN}${localePath(path, locale)}`,
  }));
}

/**
 * Return a product's display fields for the given locale with English
 * fallback for any missing Arabic value.
 */
export function localizedProduct(
  product: Product,
  locale: string,
): {
  name: string;
  shortDescription: string;
  description: string;
  type: string;
  availabilityLabel: string;
} {
  return {
    name: productName(product, locale),
    shortDescription: productShortDescription(product, locale),
    description: productDescription(product, locale),
    type: productType(product, locale),
    availabilityLabel: productAvailability(product, locale),
  };
}

/**
 * Return the category meta (name + blurb) for the given locale, keyed by
 * category slug, with English fallback.
 */
export function localizedCategoryMeta(
  slug: string,
  locale: string,
): { slug: CatalogueCategory; name: string; plural: string; blurb: string } | null {
  const meta =
    (CATEGORY_META as Record<string, CategoryMeta>)[slug] ??
    (CAP_SUBCATEGORY_META as Record<string, CategoryMeta>)[slug];
  if (!meta) return null;
  const picked = categoryMetaFor(meta, locale);
  return { slug: meta.slug, ...picked };
}

/**
 * Absolute, locale-prefixed URL for a product page. Unknown locales fall
 * back to the default locale.
 */
export function productUrlFor(slug: string, locale: string): string {
  const l = KNOWN_LOCALES.has(locale) ? locale : defaultLocale;
  return `${SITE_ORIGIN}/${l}/products/${slug}`;
}

/**
 * All categories with their locale-specific display fields.
 */
export function categoriesForLocale(locale: string): Array<{
  slug: Category;
  name: string;
  plural: string;
  blurb: string;
}> {
  return CATEGORIES.map((slug) => {
    const meta = CATEGORY_META[slug];
    return { slug, ...categoryMetaFor(meta, locale) };
  });
}

/**
 * Cap sub-categories (Velvet Caps, Crepe Caps) with localized display fields.
 * These are nested under the single top-level `caps` category.
 */
export function capSubcategoriesForLocale(locale: string): Array<{
  slug: CapSubcategory;
  name: string;
  plural: string;
  blurb: string;
}> {
  return CAP_SUBCATEGORIES.map((slug) => {
    const meta = CAP_SUBCATEGORY_META[slug];
    return { slug, ...categoryMetaFor(meta, locale) };
  });
}

// ---------------------------------------------------------------------------
// Language preference helpers
//
// Kept pure so the persistence rules can be unit-tested independently of the
// browser. `Layout.astro`'s small inline script applies the same rules: a
// localized URL is authoritative (and refreshes the stored preference), while
// root/legacy unprefixed paths follow the stored `lang` cookie.
// ---------------------------------------------------------------------------

/** Return the locale prefix of a pathname, or `null` for unprefixed paths. */
export function pathLocale(pathname: string): string | null {
  const m = /^\/(en|ar)(?:\/|$)/.exec(pathname);
  return m ? m[1]! : null;
}

/** Read a supported locale from a Cookie header-style string (`lang=ar`). */
export function cookieLocale(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const m = /(?:^|;\s*)lang=(en|ar)\b/.exec(cookieHeader);
  return m ? m[1]! : null;
}

/**
 * Where an unprefixed legacy path should redirect for the stored preference,
 * or `null` when no redirect is needed. Localized paths are never redirected
 * (direct URL access is authoritative).
 */
export function localeRedirectTarget(
  pathname: string,
  preferred: string | null,
): string | null {
  const path = pathname || '/';
  if (pathLocale(path)) return null;
  if (preferred === 'ar') return path === '/' ? '/ar/' : `/ar${path}`;
  if (preferred === 'en' && path !== '/') {
    return `/en${path.startsWith('/') ? path : `/${path}`}`;
  }
  return null;
}
