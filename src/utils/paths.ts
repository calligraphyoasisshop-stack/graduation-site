// ---------------------------------------------------------------------------
// Pure helpers that need no framework. Imported by data modules, UI
// components and tests.
// ---------------------------------------------------------------------------

import { BASE_PATH } from '../config/site.js';

/**
 * Prefix a root-relative site path with the sub-site base path.
 * Idempotent: paths that already start with the base path are returned as-is.
 *
 *   withBase('/shop/stoles')             => '/graduation/shop/stoles'
 *   withBase('/graduation/shop/stoles')  => '/graduation/shop/stoles'
 *   withBase('/')                        => '/graduation'
 */
export function withBase(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (p === BASE_PATH || p.startsWith(`${BASE_PATH}/`)) return p;
  return p === '/' ? BASE_PATH : `${BASE_PATH}${p}`;
}

/**
 * Strip the sub-site base path from a root-relative path.
 *
 *   stripBase('/graduation/shop/stoles') => '/shop/stoles'
 *   stripBase('/graduation')             => '/'
 *   stripBase('/shop/stoles')            => '/shop/stoles'
 */
export function stripBase(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (p === BASE_PATH || p === `${BASE_PATH}/`) return '/';
  if (p.startsWith(`${BASE_PATH}/`)) return p.slice(BASE_PATH.length) || '/';
  return p;
}

/**
 * Root-relative URL for a local asset under `public/`.
 *
 * Assets for this sub-site live under `public/graduation/`, so this prefixes
 * the base path. Root-relative links resolve against the current origin.
 *
 *   assetPath('images/products/cap.png') => '/graduation/images/products/cap.png'
 *   assetPath('/images/products/cap.png') => '/graduation/images/products/cap.png'
 */
export function assetPath(path: string): string {
  return withBase(path);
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
