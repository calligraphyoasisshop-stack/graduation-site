// ---------------------------------------------------------------------------
// Astro integration: regenerate `public/graduation/sitemap.xml` and
// `public/robots.txt` from the live catalogue on every build (and dev start).
// ---------------------------------------------------------------------------

import { mkdirSync, writeFileSync } from 'node:fs';
import type { AstroIntegration } from 'astro';

import { buildSiteRobots, buildSiteSitemap } from '../utils/site-sitemap.js';

export default function generateSitemap(): AstroIntegration {
  return {
    name: 'generate-sitemap',
    hooks: {
      'astro:config:setup': ({ config }) => {
        const publicDir = new URL('./public/', config.root);
        const graduationDir = new URL('graduation/', publicDir);
        mkdirSync(graduationDir, { recursive: true });
        writeFileSync(new URL('sitemap.xml', graduationDir), buildSiteSitemap(), 'utf8');
        writeFileSync(new URL('robots.txt', publicDir), buildSiteRobots(), 'utf8');
      },
    },
  };
}
