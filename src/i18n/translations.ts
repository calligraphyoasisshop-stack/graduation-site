// ---------------------------------------------------------------------------
// Centralized UI translations for English (default) and Arabic.
//
// Every user-facing string on the site is keyed here. Components look values
// up with `t(locale, key)` and never hardcode a display string. Missing keys
// or unknown locales fall back to English, and an unresolved key returns the
// raw key so bugs are visible instead of silently blank.
// ---------------------------------------------------------------------------

import type { Category, CategoryMeta, Color, Product } from '../data/types.js';
import { CATEGORIES, CATEGORY_META } from '../data/types.js';
import { SITE_ORIGIN } from '../config/site.js';

export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export type TranslationKey =
  | 'nav.home'
  | 'nav.shop'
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
  | 'notFound.title'
  | 'notFound.body'
  | 'notFound.backHome'
  | 'switcher.label'
  | 'switcher.name'
  | 'colors.legend'
  | 'colors.ariaLabel'
  | 'product.view'
  | 'product.colorsAria'
  | 'home.eyebrow'
  | 'home.heading'
  | 'home.cta'
  | 'home.whatsappCta'
  | 'home.shopByCategory'
  | 'home.featured'
  | 'home.ready'
  | 'home.readyBody'
  | 'home.contact'
  | 'home.stylesCount'
  | 'shop.breadcrumbHome'
  | 'shop.breadcrumbShop'
  | 'productPage.breadcrumbHome'
  | 'productPage.breadcrumbShop'
  | 'productPage.type'
  | 'productPage.whatsapp'
  | 'productPage.askQuestion'
  | 'productPage.more'
  | 'site.name'
  | 'site.tagline'
  | 'whatsapp.productMessage'
  | 'whatsapp.generalMessage';

export type Translation = Record<TranslationKey, string>;

const en: Translation = {
  'nav.home': 'Home',
  'nav.shop': 'Shop',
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
  'notFound.title': 'This page could not be found',
  'notFound.body': 'The link may be broken, or the page may have moved.',
  'notFound.backHome': 'Back to home',
  'switcher.label': 'Language',
  'switcher.name': 'Switch language',
  'colors.legend': 'Select a color (optional)',
  'colors.ariaLabel': 'choose a color',
  'product.view': 'View {name}',
  'product.colorsAria': 'Available colors',
  'home.eyebrow': 'Graduation Collection',
  'home.heading': 'Graduation Collection',
  'home.cta': 'Browse the catalogue',
  'home.whatsappCta': 'Ask on WhatsApp',
  'home.shopByCategory': 'Shop by category',
  'home.featured': 'Featured styles',
  'home.ready': 'Ready to find the right fit?',
  'home.readyBody': 'Tell us your school, colors and timeline and we will match the right stole, cap or robe.',
  'home.contact': 'Contact us',
  'home.stylesCount': '{count} styles',
  'shop.breadcrumbHome': 'Home',
  'shop.breadcrumbShop': 'Shop',
  'productPage.breadcrumbHome': 'Home',
  'productPage.breadcrumbShop': 'Shop',
  'productPage.type': 'Type:',
  'productPage.whatsapp': 'Enquire on WhatsApp',
  'productPage.askQuestion': 'Ask a question',
  'productPage.more': 'More {plural}',
  'site.name': "Yara's Embroidery",
  'site.tagline': 'Custom stoles, caps and robes, stitched with care.',
  'whatsapp.productMessage': "Hello, I'm interested in {product}. Color: {color}.",
  'whatsapp.generalMessage': 'Hello, I have a question about graduation stoles, caps or robes.',
};

const ar: Translation = {
  'nav.home': 'الرئيسية',
  'nav.shop': 'المتجر',
  'buttons.enquire': 'استفسر عبر واتساب',
  'buttons.learnMore': 'اعرف المزيد',
  'buttons.viewAll': 'عرض كل المنتجات',
  'buttons.backHome': 'العودة للرئيسية',
  'footer.contact': 'تواصل معنا',
  'footer.follow': 'تابعنا',
  'footer.browse': 'تصفّح',
  'footer.home': 'الرئيسية',
  'footer.rights': 'جميع الحقوق محفوظة',
  'footer.sampleNote': 'محتوى عيّنة — تواصل معنا لاستبداله بصور وأسعار حقيقية.',
  'footer.whatsapp': 'واتساب',
  'notFound.title': 'لم يتم العثور على هذه الصفحة',
  'notFound.body': 'ربما يكون الرابط مكسورًا أو أن الصفحة قد تم نقلها.',
  'notFound.backHome': 'العودة للرئيسية',
  'switcher.label': 'اللغة',
  'switcher.name': 'تغيير اللغة',
  'colors.legend': 'اختر لونًا (اختياري)',
  'colors.ariaLabel': 'اختر لونًا',
  'product.view': 'عرض {name}',
  'product.colorsAria': 'الألوان المتاحة',
  'home.eyebrow': 'تشكيلة التخرج',
  'home.heading': 'تشكيلة التخرج',
  'home.cta': 'تصفّح الكتالوج',
  'home.whatsappCta': 'اسأل عبر واتساب',
  'home.shopByCategory': 'تسوّق حسب الفئة',
  'home.featured': 'أشكال مميّزة',
  'home.ready': 'جاهز لإيجاد القطعة المناسبة؟',
  'home.readyBody': 'أخبرنا عن جامعتك وألوانك والجدول الزمني وسنختار لك الستول أو القبعة أو الروب المناسب.',
  'home.contact': 'تواصل معنا',
  'home.stylesCount': '{count} أشكال',
  'shop.breadcrumbHome': 'الرئيسية',
  'shop.breadcrumbShop': 'المتجر',
  'productPage.breadcrumbHome': 'الرئيسية',
  'productPage.breadcrumbShop': 'المتجر',
  'productPage.type': 'النوع:',
  'productPage.whatsapp': 'استفسر عبر واتساب',
  'productPage.askQuestion': 'اطرح سؤالًا',
  'productPage.more': 'المزيد من {plural}',
  'site.name': 'تطريز يارا',
  'site.tagline': 'ستولات وقبعات وأرواب مخصّصة، مطرّزة بعناية.',
  'whatsapp.productMessage': 'مرحباً، أنا مهتم/ة بـ {product}. اللون: {color}.',
  'whatsapp.generalMessage': 'مرحباً، لديّ سؤال عن ستولات وقبعات وأرواب التخرج.',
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
 *   localeAlternates('/products/velvet-stole') =>
 *     [{ locale: 'en', url: 'https://origin/en/products/velvet-stole' },
 *      { locale: 'ar', url: 'https://origin/ar/products/velvet-stole' }]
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
): { slug: Category; name: string; plural: string; blurb: string } | null {
  const meta = CATEGORY_META[slug as Category];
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
