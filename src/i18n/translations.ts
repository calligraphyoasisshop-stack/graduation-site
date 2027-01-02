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
import { BASE_PATH, SITE_ORIGIN } from '../config/site.js';
import { stripBase } from '../utils/paths.js';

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
  | 'shop.overviewTitle'
  | 'shop.overviewLead'
  | 'shop.eyebrow'
  | 'shop.capStylesAria'
  | 'shop.questions'
  | 'shop.ctaBody'
  | 'shop.intro'
  | 'shop.faqHeading'
  | 'shop.faqDeliveryQ'
  | 'shop.faqDeliveryA'
  | 'shop.faqTimeQ'
  | 'shop.faqTimeA'
  | 'shop.faqCustomQ'
  | 'shop.faqCustomA'
  | 'shop.faqOrderQ'
  | 'shop.faqOrderA'
  | 'productPage.breadcrumbHome'
  | 'productPage.breadcrumbShop'
  | 'productPage.type'
  | 'productPage.whatsapp'
  | 'productPage.more'
  | 'policy.heading'
  | 'policy.eyebrow'
  | 'policy.intro'
  | 'policy.deliveryTime'
  | 'policy.deliveryTimeValue'
  | 'policy.shippingCost'
  | 'policy.shippingCostValue'
  | 'policy.returnWindow'
  | 'policy.returnWindowValue'
  | 'policy.returnCost'
  | 'policy.returnCostValue'
  | 'policy.returnsNote'
  | 'policy.detailsLink'
  | 'policy.pageDescription'
  | 'home.deliveryNote'
  | 'site.location'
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
  'product.imageAlt': '{name} — custom graduation embroidery',
  'product.galleryAria': 'View {name} image {index} of {total}',
  'home.eyebrow': 'Graduation Collection',
  'home.heading': 'Graduation Stoles, Caps and Robes in Lebanon',
  'home.deliveryNote':
    'Delivering to Beirut, Tripoli, Saida, Sour and all areas across Lebanon.',
  'home.cta': 'Browse the catalogue',
  'home.whatsappCta': 'Ask on WhatsApp',
  'home.shopByCategory': 'Shop by category',
  'home.stoleTypes': 'Stole types',
  'home.stoleTypesSub':
    'Five cut shapes to choose from — each one shown in full so you can compare them side by side.',
  'home.featured': 'Featured',
  'home.ready': 'Ready to find the right fit?',
  'home.readyBody': 'Tell us your school, colors and timeline and we will match the right stole, cap or robe.',
  'home.contact': 'Contact us',
  'home.stylesCount': '{count} styles',
  'shop.breadcrumbHome': 'Home',
  'shop.breadcrumbShop': 'Shop',
  'shop.overviewTitle': 'The catalogue',
  'shop.overviewLead': 'Stoles, caps and robes — choose a category to see the full range.',
  'shop.eyebrow': 'Category',
  'shop.capStylesAria': 'Cap styles',
  'shop.questions': 'Questions about {plural}?',
  'shop.ctaBody': "Send us a message and we'll help you find the right one.",
  'shop.intro':
    'Custom graduation {plural} in Lebanon — made to order and embroidered with your name, year or design. Delivery across Lebanon, including Beirut, Tripoli, Saida, Sour and Bekaa.',
  'shop.faqHeading': 'Frequently asked questions',
  'shop.faqDeliveryQ': 'Do you deliver across Lebanon?',
  'shop.faqDeliveryA':
    'Yes — we deliver to Beirut, Tripoli, Saida, Sour, Bekaa and all areas in Lebanon. Shipping within Lebanon is $5.',
  'shop.faqTimeQ': 'How long does an order take?',
  'shop.faqTimeA':
    'Every order is made to order and takes about 10–14 days including delivery.',
  'shop.faqCustomQ': 'Can I customise the name, year and design?',
  'shop.faqCustomA':
    'Yes — each piece can be embroidered with a name, graduation year, major, logo or a custom design.',
  'shop.faqOrderQ': 'How do I place an order?',
  'shop.faqOrderA':
    'Choose your color and tap “Enquire on WhatsApp” — we will confirm the details, price and timing with you.',
  'productPage.breadcrumbHome': 'Home',
  'productPage.breadcrumbShop': 'Shop',
  'productPage.type': 'Type:',
  'productPage.whatsapp': 'Enquire on WhatsApp',
  'productPage.more': 'More {plural}',
  'policy.heading': 'Shipping & Returns',
  'policy.eyebrow': 'Policies',
  'policy.intro': 'Delivery, shipping and return information for all our products.',
  'policy.deliveryTime': 'Delivery time',
  'policy.deliveryTimeValue': '10–14 days including delivery (made to order).',
  'policy.shippingCost': 'Shipping cost',
  'policy.shippingCostValue': '$5 within Lebanon — including Beirut, Tripoli, Saida, Sour, Bekaa and all areas.',
  'policy.returnWindow': 'Return window',
  'policy.returnWindowValue': 'Eligible returns or order issues must be reported within 3 days of delivery.',
  'policy.returnCost': 'Return cost',
  'policy.returnCostValue': 'Determined on a case-by-case basis. Contact us on WhatsApp for a quote.',
  'policy.returnsNote': 'Returns are not accepted for customized items, except when we made a mistake in your order. Non-customized orders may be returned within 3 days of delivery. Return shipping costs are determined case by case.',
  'policy.detailsLink': 'Read the full shipping & returns policy',
  'policy.pageDescription': 'Delivery time is 10–14 days including delivery. Shipping is $5 within Lebanon. Returns are limited to non-customized orders or order mistakes.',
  'site.name': "Yara's Embroidery",
  'site.location': 'Bekaa, Lebanon',
  'site.tagline': 'Custom graduation stoles, caps & robes — embroidered in Lebanon.',
  'site.description':
    "Yara's Embroidery — custom graduation embroidery in Lebanon: stoles, caps and robes, delivered across Lebanon, including Beirut, Tripoli, Saida and Sour.",
  'seo.homeTitle': "Graduation Stoles, Caps and Robes in Lebanon | Yara's Embroidery",
  'seo.homeDescription':
    "Custom graduation embroidery in Lebanon: stoles, caps and robes made to order in the Bekaa. Delivery to Beirut, Tripoli, Saida, Sour and more.",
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
  'product.imageAlt': '{name} — تطريز تخرج مخصّص',
  'product.galleryAria': 'عرض صورة {index} من {total} لـ {name}',
  'home.eyebrow': 'تشكيلة التخرج',
  'home.heading': 'شالات وقبعات وأرواب التخرج في لبنان',
  'home.deliveryNote':
    'التوصيل إلى بيروت وطرابلس وصيدا وصور وجميع المناطق في لبنان.',
  'home.cta': 'تصفّح الكتالوج',
  'home.whatsappCta': 'اسأل عبر واتساب',
  'home.shopByCategory': 'تسوّق حسب الفئة',
  'home.stoleTypes': 'أنواع الشال',
  'home.stoleTypesSub':
    'خمس قصّات للاختيار — كلٌّ منها موضّحة بالكامل لتتمكن من المقارنة بينها.',
  'home.featured': 'مميّزة',
  'home.ready': 'جاهز لإيجاد القطعة المناسبة؟',
  'home.readyBody': 'أخبرنا عن جامعتك وألوانك والجدول الزمني وسنختار لك الشال أو القبعة أو الروب المناسب.',
  'home.contact': 'تواصل معنا',
  'home.stylesCount': '{count} أشكال',
  'shop.breadcrumbHome': 'الرئيسية',
  'shop.breadcrumbShop': 'المتجر',
  'shop.overviewTitle': 'الكتالوج',
  'shop.overviewLead': 'شالات وقبعات وأرواب — اختر فئة لعرض التشكيلة كاملة.',
  'shop.eyebrow': 'الفئة',
  'shop.capStylesAria': 'أنواع القبعات',
  'shop.questions': 'أسئلة عن {plural}؟',
  'shop.ctaBody': 'أرسل لنا رسالة وسنساعدك في اختيار المناسب.',
  'shop.intro':
    '{plural} تخرج مخصّصة في لبنان — تُصنع حسب الطلب وتُطرّز باسمك أو سنتك أو تصميمك. توصيل إلى جميع المناطق في لبنان، بما في ذلك بيروت وطرابلس وصيدا وصور والبقاع.',
  'shop.faqHeading': 'الأسئلة الشائعة',
  'shop.faqDeliveryQ': 'هل توصلون إلى جميع المناطق في لبنان؟',
  'shop.faqDeliveryA':
    'نعم — نوصل إلى بيروت وطرابلس وصيدا وصور والبقاع وجميع المناطق في لبنان. سعر الشحن داخل لبنان 5 دولارات.',
  'shop.faqTimeQ': 'كم يستغرق الطلب؟',
  'shop.faqTimeA':
    'يُصنع كل طلب حسب الطلب ويستغرق نحو 10 إلى 14 يومًا شاملةً التسليم.',
  'shop.faqCustomQ': 'هل يمكن تخصيص الاسم والسنة والتصميم؟',
  'shop.faqCustomA':
    'نعم — يمكن تطريز كل قطعة بالاسم أو سنة التخرج أو الاختصاص أو الشعار أو تصميم مخصّص.',
  'shop.faqOrderQ': 'كيف أقوم بالطلب؟',
  'shop.faqOrderA':
    'اختر اللون واضغط «استفسر عبر واتساب» — وسنؤكّد معك التفاصيل والسعر والمدة.',
  'productPage.breadcrumbHome': 'الرئيسية',
  'productPage.breadcrumbShop': 'المتجر',
  'productPage.type': 'النوع:',
  'productPage.whatsapp': 'استفسر عبر واتساب',
  'productPage.more': 'المزيد من {plural}',
  'policy.heading': 'الشحن والاسترجاع',
  'policy.eyebrow': 'السياسات',
  'policy.intro': 'معلومات التسليم والشحن والاسترجاع لجميع منتجاتنا.',
  'policy.deliveryTime': 'مدة التسليم',
  'policy.deliveryTimeValue': 'من 10 إلى 14 يومًا شاملةً التسليم (تُصنع حسب الطلب).',
  'policy.shippingCost': 'تكلفة الشحن',
  'policy.shippingCostValue': '5 دولارات داخل لبنان — بما في ذلك بيروت وطرابلس وصيدا وصور والبقاع وجميع المناطق.',
  'policy.returnWindow': 'مدة الاسترجاع',
  'policy.returnWindowValue': 'يجب الإبلاغ عن أي استرجاع مؤهّل أو مشكلة في الطلب خلال 3 أيام من التسليم.',
  'policy.returnCost': 'تكلفة الاسترجاع',
  'policy.returnCostValue': 'تُحدَّد كل حالة على حدة. تواصل معنا عبر واتساب للحصول على عرض سعر.',
  'policy.returnsNote': 'لا نقبل استرجاع القطع المخصّصة، إلا في حال وجود خطأ من طرفنا في الطلب. يمكن إرجاع الطلبات غير المخصّصة خلال 3 أيام من التسليم، وتُحدَّد تكلفة شحن الإرجاع حسب كل حالة.',
  'policy.detailsLink': 'اقرأ سياسة الشحن والاسترجاع كاملة',
  'policy.pageDescription': 'مدة التسليم من 10 إلى 14 يومًا شاملةً التسليم، والشحن 5 دولارات داخل لبنان. يقتصر الاسترجاع على الطلبات غير المخصّصة أو عند وجود خطأ في الطلب.',
  'site.name': 'يارا للتطريز',
  'site.location': 'البقاع، لبنان',
  'site.tagline': 'شالات وقبعات وأرواب تخرج مخصّصة — تطريز في لبنان.',
  'site.description':
    'يارا للتطريز — تطريز تخرج مخصّص في لبنان: شالات وقبعات وأرواب تخرج، مع توصيل إلى جميع مناطق لبنان بما في ذلك بيروت وطرابلس وصيدا وصور.',
  'seo.homeTitle': 'شالات وقبعات وأرواب تخرج في لبنان | يارا للتطريز',
  'seo.homeDescription':
    'تطريز تخرج مخصّص في لبنان: شالات وقبعات وأرواب تخرج تُصنع حسب الطلب في البقاع، مع توصيل إلى بيروت وطرابلس وصيدا وصور وجميع المناطق.',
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
 * Build a locale-prefixed site path under the sub-site base path from a
 * possibly already base/locale-prefixed path.
 *
 *   localePath('/shop/stoles', 'en')                     => '/graduation/en/shop/stoles'
 *   localePath('/en/shop/stoles', 'ar')                  => '/graduation/ar/shop/stoles'
 *   localePath('/graduation/en/shop/stoles', 'ar')       => '/graduation/ar/shop/stoles'
 *   localePath('/', 'ar')                                => '/graduation/ar/'
 *   localePath('/en/', 'en')                             => '/graduation/en/'
 */
export function localePath(path: string, locale: string): string {
  const clean = normalizePath(stripBase(normalizePath(path)));
  const loc = KNOWN_LOCALES.has(locale) ? locale : defaultLocale;
  const localized =
    clean === '/' ? `/${loc}/` : `/${loc}${stripLocalePrefix(clean)}`;
  return `${BASE_PATH}${localized}`;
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
 *   localeAlternates('/products/stole-velvet') =>
 *     [{ locale: 'en', url: 'https://origin/en/products/stole-velvet' },
 *      { locale: 'ar', url: 'https://origin/ar/products/stole-velvet' }]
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
  return `${SITE_ORIGIN}${BASE_PATH}/${l}/products/${slug}`;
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
  const m = /^\/(en|ar)(?:\/|$)/.exec(stripBase(pathname || '/'));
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
  if (!preferred) return null;
  const rest = normalizePath(stripBase(path));
  if (preferred === 'ar') {
    return rest === '/' ? `${BASE_PATH}/ar/` : `${BASE_PATH}/ar${rest}`;
  }
  if (preferred === 'en' && rest !== '/') {
    return `${BASE_PATH}/en${rest}`;
  }
  return null;
}
