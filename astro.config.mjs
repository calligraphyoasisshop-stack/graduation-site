/// <reference types="astro/client" />
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import generateSitemap from './src/integrations/generate-sitemap.js';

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
  // Cloudflare Workers serves the prerendered assets (Build Output in
  // `.cloudflare/output/`), so i18n routing and `output: 'static'` behavior
  // are unaffected.
  //
  // `@astrojs/cloudflare` v15 dropped `wrangler` in favor of the new `cf`
  // CLI. Deploy with `npm run deploy` (runs `astro build && cf deploy`),
  // or `npx cf deploy` after building. No `wrangler.jsonc` is required.
  adapter: cloudflare(),
  integrations: [generateSitemap()],
});
