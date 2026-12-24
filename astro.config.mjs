/// <reference types="astro/client" />
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// Static build for Cloudflare Pages.
//
// The absolute `site` origin is configured centrally in `src/config/site.ts`
// (SITE_ORIGIN) and used by the data modules for SEO/Open Graph URLs.
// It is intentionally not used for internal link generation: all internal
// links are root-relative and work regardless of the configured origin.
//
// To deploy at a sub-path, keep the origin here and switch internal links to
// `Astro.url.pathname`-aware routing before changing this value.
export default defineConfig({
  output: 'static',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ar'],
    routing: {
      prefixDefaultLocale: true,
    },
  },
  // Static rendering is preserved — only the deploy target changes.
  // Cloudflare Workers serves prerendered assets, so i18n routing and
  // `output: 'static'` behavior are unaffected.
  adapter: cloudflare(),
});
