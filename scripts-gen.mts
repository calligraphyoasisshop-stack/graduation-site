import { writeFileSync } from 'node:fs';
import { buildSitemapXml, buildRobotsTxt } from '../src/utils/sitemap.js';
import { SITE_ORIGIN } from '../src/config/site.js';
import { products, homeSeoUrl, categorySeoUrl, productSeoUrl } from '../src/data/products.js';
import { CATEGORIES } from '../src/data/types.js';

const home = homeSeoUrl();
if (!home) throw new Error('No origin configured');

const entries = [
  { loc: home, lastmod: '2026-12-23', changefreq: 'weekly', priority: 1.0 },
  ...CATEGORIES.map((c) => ({ loc: categorySeoUrl(c)!, lastmod: '2026-12-23', changefreq: 'weekly', priority: 0.9 })),
  ...products.map((p) => ({ loc: productSeoUrl(p.slug)!, lastmod: '2026-12-23', changefreq: 'monthly', priority: 0.7 })),
];

const xml = buildSitemapXml(SITE_ORIGIN, entries);
const txt = buildRobotsTxt(SITE_ORIGIN);

writeFileSync('public/sitemap.xml', xml);
writeFileSync('public/robots.txt', txt);
console.log('sitemap entries:', entries.length);
