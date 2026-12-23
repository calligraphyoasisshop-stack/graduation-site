// ---------------------------------------------------------------------------
// Pure helpers that need no framework. Imported by data modules, UI
// components and tests.
// ---------------------------------------------------------------------------

/**
 * Root-relative URL for a local asset under `public/`.
 *
 * Works both for site root and sub-path deployments: internal links stay
 * root-relative and the browser resolves them against the current origin.
 *
 *   assetPath('images/products/cap.png') => '/images/products/cap.png'
 *   assetPath('/images/products/cap.png') => '/images/products/cap.png'
 */
export function assetPath(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return p;
}

/**
 * Validate an absolute origin string. Returns the origin (no trailing slash)
 * or `null` when it is not a valid http(s) URL.
 */
export function normalizeOrigin(origin: string): string | null {
  try {
    const u = new URL(origin);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return new URL(u.pathname === '' ? u.href : `${u.origin}${u.pathname.replace(/\/+$/, '')}`).origin;
  } catch {
    return null;
  }
}
