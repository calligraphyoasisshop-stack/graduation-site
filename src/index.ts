// ---------------------------------------------------------------------------
// Product catalogue data validation (pure, framework-independent).
// ---------------------------------------------------------------------------
export {
  validateProducts,
  assertValidProducts,
  findBySlug,
  byCategory,
  featuredOf,
  featuredPerCategory,
  categoryPreviewImage,
  productUrl,
  productSeoUrl,
  categorySeoUrl,
  homeSeoUrl,
} from './data/products.js';
export { products } from './data/products.js';
export { shippingPolicy, returnPolicy } from './data/policies.js';
export type { ShippingPolicy, ReturnPolicy } from './data/policies.js';
export { colors, getColor, colorsForProduct } from './data/colors.js';
export { CATEGORIES, CATEGORY_META, CAP_SUBCATEGORIES, CAP_SUBCATEGORY_META } from './data/types.js';
export { STOLE_TYPES } from './data/stoleTypes.js';
export type { StoleType } from './data/stoleTypes.js';
export type {
  Category,
  CapSubcategory,
  CatalogueCategory,
  CategoryMeta,
  Color,
  Product,
  ValidationError,
} from './data/types.js';
export { site, SITE_ORIGIN, BASE_PATH } from './config/site.js';
export type { SiteConfig, SocialLink } from './config/site.js';
export {
  locales,
  defaultLocale,
  t,
  fill,
  productName,
  productShortDescription,
  productDescription,
  productType,
  productAvailability,
  colorName,
  categoryMetaFor,
  localePath,
  counterpartLocale,
  localeAlternates,
  localizedProduct,
  localizedCategoryMeta,
  productUrlFor,
  categoriesForLocale,
  capSubcategoriesForLocale,
  pathLocale,
  cookieLocale,
  localeRedirectTarget,
} from './i18n/index.js';
export type { Locale, Translation, TranslationKey, LocaleAlternate } from './i18n/index.js';
export {
  buildWhatsAppLink,
  digitsOnly,
  productMessage,
  productWhatsAppLink,
  generalWhatsAppLink,
  externalLinkAttrs,
} from './utils/whatsapp.js';
export { assetPath, normalizeOrigin, withBase, stripBase } from './utils/paths.js';
export { isConfiguredSocial, socialName } from './utils/social.js';
export { buildSitemapXml, buildRobotsTxt } from './utils/sitemap.js';
export type { SitemapEntry } from './utils/sitemap.js';
