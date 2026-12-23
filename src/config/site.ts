// ---------------------------------------------------------------------------
// Central site configuration.
//
// Every site-wide business value lives here so the business can update
// contact details, social links and branding in ONE place. Components never
// hardcode these values.
//
// PLACEHOLDERS — replace before public launch (see PLACEHOLDERS.md):
//   - SITE_ORIGIN        : use the real deployment origin
//   - site.name          : real business name
//   - site.whatsapp      : real international, digits-only number
//   - site.instagram     : real Instagram profile URL
//   - site.facebook      : real Facebook page URL
// ---------------------------------------------------------------------------

/** Absolute origin of the deployed site (no trailing slash). */
export const SITE_ORIGIN = 'https://graduation-collection.example.com';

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
  /** Optional free-text location, e.g. "Sana'a, Yemen". */
  location?: string;

  /** Default SEO title and description used when a page sets none. */
  seo: {
    title: string;
    description: string;
  };

  /** Sample content disclaimer shown where demonstration data is rendered. */
  sampleContentNote: string;
}

export const site: SiteConfig = {
  name: 'Graduation Collection',
  tagline: 'Stoles, caps & robes — made for your day.',
  description:
    'A showcase of graduation stoles, caps and robes. Browse styles and colors, then reach out on WhatsApp to enquire.',
  // PLACEHOLDER — replace with the real business number (digits only).
  whatsapp: '967700000000',
  instagram: {
    url: 'https://www.instagram.com/graduationcollection',
  },
  facebook: {
    url: 'https://www.facebook.com/graduationcollection',
  },
  // email: 'hello@example.com',
  // location: 'Sana\u2019a, Yemen',

  seo: {
    title: 'Graduation Collection — Stoles, Caps & Robes',
    description:
      'Browse graduation stoles, caps and robes, view available colors, and send an enquiry on WhatsApp.',
  },

  sampleContentNote:
    'Products, colors and images on this page are demonstration samples — replace them with the real catalogue.',
};
