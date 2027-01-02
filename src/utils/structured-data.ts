// ---------------------------------------------------------------------------
// JSON-LD builders for site identity, products, collections and policies.
//
// Only facts that match visible page copy are emitted. Because this site has
// no prices/checkout, we do not fabricate Offer/price data.
// ---------------------------------------------------------------------------

import { site, SITE_ORIGIN } from '../config/site.js';
import { shippingPolicy, returnPolicy } from '../data/policies.js';
import type { Category, Product } from '../data/types.js';
import {
  t,
  localePath,
  localizedProduct,
  localizedCategoryMeta,
} from '../i18n/translations.js';
import { assetPath, normalizeOrigin } from './paths.js';

function siteOrigin(): string {
  return normalizeOrigin(SITE_ORIGIN) ?? SITE_ORIGIN;
}

function businessId(): string {
  return `${siteOrigin()}${assetPath('/')}/#business`;
}

function websiteId(): string {
  return `${siteOrigin()}${assetPath('/')}/#website`;
}

/** Absolute URL for a localized site path. */
export function absoluteSiteUrl(path: string, locale: string): string {
  const origin = normalizeOrigin(SITE_ORIGIN);
  const localized = localePath(path, locale);
  return origin ? `${origin}${localized}` : localized;
}

/** Absolute URL for the localized shipping & returns page. */
export function shippingReturnsUrl(locale: string): string {
  return absoluteSiteUrl('/shipping-returns', locale);
}

/** Site-wide LocalBusiness + WebSite JSON-LD, included on every page. */
export function siteJsonLd(locale: string): Record<string, unknown> {
  const origin = siteOrigin();
  const areaServed = [
    { '@type': 'Country', name: 'Lebanon' },
    { '@type': 'City', name: 'Beirut' },
    { '@type': 'City', name: 'Tripoli' },
    { '@type': 'City', name: 'Saida' },
    { '@type': 'City', name: 'Sour' },
    { '@type': 'AdministrativeArea', name: 'Bekaa' },
  ];
  const sameAs = [site.instagram?.url, site.facebook?.url].filter(
    (url): url is string => Boolean(url),
  );

  const business: Record<string, unknown> = {
    '@type': 'LocalBusiness',
    '@id': businessId(),
    name: t(locale, 'site.name'),
    description: t(locale, 'site.description'),
    url: absoluteSiteUrl('/', locale),
    image: `${origin}${assetPath('images/logo/logo.png')}`,
    logo: `${origin}${assetPath('images/logo/logo.png')}`,
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'Bekaa',
      addressCountry: 'LB',
    },
    hasMap: site.mapUrl,
    areaServed,
    sameAs,
  };
  if (site.whatsapp) {
    business.telephone = `+${site.whatsapp}`;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      {
        '@type': 'WebSite',
        '@id': websiteId(),
        url: absoluteSiteUrl('/', locale),
        name: t(locale, 'site.name'),
        inLanguage: locale,
        publisher: { '@id': businessId() },
      },
    ],
  };
}

/** Product JSON-LD for a product page. */
export function productJsonLd(
  product: Product,
  locale: string,
): Record<string, unknown> {
  const origin = siteOrigin();
  const localized = localizedProduct(product, locale);
  const url = absoluteSiteUrl(`/products/${product.slug}`, locale);
  const category = localizedCategoryMeta(product.category, locale);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: localized.name,
    description: localized.shortDescription || localized.description,
    image: [`${origin}${product.image}`],
    category: category?.plural ?? product.category,
    brand: { '@id': businessId() },
    url,
  };
}

/** BreadcrumbList JSON-LD from ordered `{ name, path }` entries. */
export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  locale: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteSiteUrl(item.path, locale),
    })),
  };
}

/** CollectionPage + ItemList JSON-LD for shop/category pages. */
export function collectionJsonLd(
  options: {
    name: string;
    description: string;
    path: string;
    products: Product[];
  },
  locale: string,
): Record<string, unknown> {
  const url = absoluteSiteUrl(options.path, locale);
  const origin = siteOrigin();

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name: options.name,
    description: options.description,
    url,
    isPartOf: { '@id': websiteId() },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: options.products.length,
      itemListElement: options.products.map((product, index) => {
        const productPath = `/products/${product.slug}`;
        return {
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteSiteUrl(productPath, locale),
          name: localizedProduct(product, locale).name,
          image: `${origin}${product.image}`,
        };
      }),
    },
  };
}

/** JSON-LD WebPage describing the site's shipping and return policy. */
export function shippingReturnPolicyJsonLd(locale: string): Record<string, unknown> {
  const url = shippingReturnsUrl(locale);
  const name = `${t(locale, 'policy.heading')} — ${t(locale, 'site.name')}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    url,
    inLanguage: locale,
    isPartOf: { '@id': websiteId() },
    mainEntity: [
      {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: shippingPolicy.countryCode,
        },
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: shippingPolicy.shippingCost.amount,
          currency: shippingPolicy.shippingCost.currency,
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: shippingPolicy.deliveryTimeDays.min,
            maxValue: shippingPolicy.deliveryTimeDays.max,
            unitCode: 'DAY',
          },
        },
      },
      {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: returnPolicy.countryCode,
        returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
        merchantReturnLink: url,
      },
    ],
  };
}

/** FAQPage JSON-LD matching the visible FAQ list. */
export function faqJsonLd(
  items: Array<{ question: string; answer: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

/** Common category breadcrumb helper. */
export function categoryBreadcrumbs(
  category: Category,
  locale: string,
): Array<{ name: string; path: string }> {
  return [
    { name: t(locale, 'shop.breadcrumbHome'), path: '/' },
    { name: t(locale, 'shop.breadcrumbShop'), path: '/shop' },
    {
      name: localizedCategoryMeta(category, locale)?.plural ?? category,
      path: `/shop/${category}`,
    },
  ];
}
