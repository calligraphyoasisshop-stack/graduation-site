/// <reference types="astro/client" />
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import generateSitemap from './src/integrations/generate-sitemap.js';

// Static build for Cloudflare Pages.
//
// The absolute `site` origin and sub-site prefix are configured centrally in
// `src/config/site.ts` (SITE_ORIGIN + BASE_PATH). The graduation site is
// served under `/graduation` on yaraembroidery.com; internal links, assets
// and SEO URLs all include that base path via the shared helpers.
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
