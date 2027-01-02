// ---------------------------------------------------------------------------
// Central site configuration — Yara's Embroidery
//
// Every site-wide business value lives here so the business can update
// contact details, social links and branding in ONE place. Components never
// hardcode these values.
//
/** Absolute origin of the deployed site (no trailing slash). */
export const SITE_ORIGIN = 'https://yaraembroidery.com';

/**
 * Path where this graduation sub-site lives under SITE_ORIGIN.
 * Every page, asset and SEO URL is served beneath this prefix.
 */
export const BASE_PATH = '/graduation';

export interface SocialLink {
  /** Public URL of the social profile/page. */
  url: string;
  /** Optional display label override. */
  label?: string;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;

  /** International phone number, digits only (e.g. "967733123456"). */
  whatsapp?: string;

  instagram?: SocialLink;
  facebook?: SocialLink;
  /** Optional email address, e.g. "hello@example.com". */
  email?: string;
  /** Optional free-text location, e.g. "Bekaa, Lebanon". */
  location?: string;
  /** Public Google Maps link for the shop location. */
  mapUrl?: string;
  /** Default social share image path under public/ (1200x630 recommended). */
  ogImage?: string;
  /** Default alt text for the social share image. */
  ogImageAlt?: string;

  /** Default SEO title and description used when a page sets none. */
  seo: {
    title: string;
    description: string;
  };

  /** Sample content disclaimer shown where demonstration data is rendered. */
  sampleContentNote: string;
}

export const site: SiteConfig = {
  name: "Yara's Embroidery",
  tagline: 'Custom graduation stoles, caps & robes — embroidered in Lebanon.',
  description:
    "Yara's Embroidery — custom graduation embroidery in Lebanon: stoles, caps and robes, delivered across Lebanon, including Beirut, Tripoli, Saida and Sour.",
  whatsapp: '96176009817',
  instagram: {
    url: 'https://www.instagram.com/yaraembroiderymagic/',
  },
  facebook: {
    url: 'https://www.facebook.com/people/Yaras-Embroidery-Magic',
  },
  // email: 'hello@example.com',
  location: 'Bekaa, Lebanon',
  mapUrl: 'https://maps.app.goo.gl/PY8jPTSSiJXJLAr3A',
  ogImage: '/images/og-cover.jpg',
  ogImageAlt:
    'Black and gold embroidered graduation stole and cap with 2026 lettering',

  seo: {
    title: "Graduation Stoles, Caps and Robes in Lebanon | Yara's Embroidery",
    description:
      "Custom graduation embroidery in Lebanon: stoles, caps and robes made to order in the Bekaa. Delivery to Beirut, Tripoli, Saida, Sour and more.",
  },

  sampleContentNote:
    "Products, colors and images on this page are demonstration samples from Yara's Embroidery — replace them with the real catalogue.",
};
