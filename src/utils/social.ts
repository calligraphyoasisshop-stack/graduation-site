// ---------------------------------------------------------------------------
// Social / contact helpers.
//
// These keep "does the business have a value for this contact channel" logic
// out of the presentation components. Unconfigured channels return `null`
// (or `false`) so UI renders no link and no dead anchor, per the acceptance
// criteria "Unset social/contact links do not create dead links."
// ---------------------------------------------------------------------------

import type { SocialLink } from '../config/site.js';

/**
 * A social profile is configured only when a real, absolute URL is present.
 * A missing/empty value yields `null` so callers skip rendering the link.
 */
export function isConfiguredSocial(link: SocialLink | undefined | null): link is SocialLink {
  if (!link) return false;
  const url = (link.url ?? '').trim();
  if (!url || url === '#') return false;
  try {
    return new URL(url).protocol === 'https:' || new URL(url).protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Derive a human-friendly display label from a social URL: the host without
 * the `www.` prefix, or the configured `label` when one is supplied.
 *
 *   socialName({ url: 'https://www.instagram.com/x' }) => 'instagram.com'
 */
export function socialName(link: SocialLink | undefined | null): string | null {
  if (!isConfiguredSocial(link)) return null;
  if (link.label && link.label.trim() !== '') return link.label.trim();
  try {
    return new URL(link!.url!).host.replace(/^www\./, '');
  } catch {
    return null;
  }
}
