// ---------------------------------------------------------------------------
// Central site configuration — Yara's Embroidery
//
// Every site-wide business value lives here so the business can update
// contact details, social links and branding in ONE place. Components never
// hardcode these values.
//
/** Absolute origin of the deployed site (no trailing slash). */
export const SITE_ORIGIN = 'https://yaraembroidery.com';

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
  name: "Yara's Embroidery",
  tagline: 'Custom embroidery & stitch work — made with care.',
  description:
    "Yara's Embroidery — custom embroidery, monograms, and stitched designs on fabric. Browse our work and reach out on WhatsApp to enquire.",
  whatsapp: '96176009817',
  instagram: {
    url: 'https://www.instagram.com/yaraembroiderymagic/',
  },
  facebook: {
    url: 'https://www.facebook.com/people/Yaras-Embroidery-Magic',
  },
  // email: 'hello@example.com',
  // location: 'Sana\u2019a, Yemen',

  seo: {
    title: "Yara's Embroidery — Custom Embroidery & Stitch Work",
    description:
      "Browse Yara's Embroidery work — custom embroidery, monograms, and stitched designs. View available colors and send an enquiry on WhatsApp.",
  },

  sampleContentNote:
    "Products, colors and images on this page are demonstration samples from Yara's Embroidery — replace them with the real catalogue.",
};
