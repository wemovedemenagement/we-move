import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderSitemap, validateContentUpdates } from './sitemap.mjs';
const { SITE_PAGES, BLOG_ARTICLES, routeSeo } = await import(pathToFileURL(path.resolve('.prerender/site.mjs')).href);
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert.ok(locations.length > 0);
const origin = new URL(locations[0]).origin;
const routes = [...Object.keys(SITE_PAGES), ...BLOG_ARTICLES.map(a => `/blog/${a.slug}/`)];
const titles = new Set();
const descriptions = new Set();
const publicHeadings = new Set();
for (const route of routes) {
  const html = await readFile(path.join('dist', route.slice(1), 'index.html'), 'utf8');
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${route}: exactly one H1`);
  if (!SITE_PAGES[route]?.noindex) {
    const heading=html.match(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    assert.ok(!publicHeadings.has(heading), `${route}: duplicate public H1, check prerendered page content`);
    publicHeadings.add(heading);
  }
  assert.equal((html.match(/<title>/g) || []).length, 1, `${route}: exactly one title`);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `${route}: exactly one canonical`);
  assert.ok(html.includes(`rel="canonical" href="${origin + route}"`), `${route}: canonical`);
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const description = html.match(/name="description" content="(.*?)"/)[1];
  assert.ok(!titles.has(title), `${route}: duplicate title`); titles.add(title);
  assert.ok(!descriptions.has(description), `${route}: duplicate description`); descriptions.add(description);
  assert.ok(html.includes(`name="robots" content="${routeSeo(route, origin).robots}"`));
  assert.equal(locations.includes(origin + route), routeSeo(route, origin).robots === 'index,follow', `${route}: sitemap eligibility`);
  assert.ok(html.includes('id="main-content"') && html.includes('<footer'), `${route}: complete static page`);
  for (const script of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(script[1]);
  for (const link of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
    const target = new URL(link[1].replaceAll('&amp;', '&'), origin).pathname;
    if (target.startsWith('/assets/') || target.startsWith('/images/') || target.startsWith('/fonts/') || target.startsWith('/documents/') || target === '/favicon.svg') await access(path.join('dist', decodeURIComponent(target)));
    else assert.ok(routes.includes(target), `${route}: link to unknown route ${target}`);
  }
  for (const set of html.matchAll(/srcset="([^"]+)"/gi)) {
    for (const candidate of set[1].split(',')) {
      const [src,width]=candidate.trim().split(/\s+/);
      assert.match(src,/^\/images\/[a-z0-9-]+\.webp$/);
      assert.match(width,/^[1-9]\d*w$/);
      await access(path.join('dist',src));
    }
  }
}
const missing = await readFile('dist/404.html', 'utf8');
assert.ok(missing.includes('noindex,follow') && missing.includes('Page introuvable'));
assert.equal(routeSeo('/does-not-exist/', origin).robots, 'noindex,follow');
assert.equal(new Set(locations).size, locations.length);
assert.ok((await readFile('dist/robots.txt', 'utf8')).includes(`Sitemap: ${origin}/sitemap.xml`));
const publicRoutes = routes.filter(route => routeSeo(route, origin).robots === 'index,follow');
const updates = JSON.parse(await readFile('src/data/publicContentUpdates.json', 'utf8'));
validateContentUpdates(updates, publicRoutes);
assert.equal(sitemap, renderSitemap(origin, publicRoutes, updates), 'Global sitemap must use the recorded content dates');
const blogPaths = BLOG_ARTICLES.map(a => `/blog/${a.slug}/`);
assert.equal(await readFile('dist/sitemap-blog.xml', 'utf8'), renderSitemap(origin, blogPaths, updates), 'Blog and global sitemap dates must agree');
const recordedDates = [...sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map(m => m[1]);
assert.equal(recordedDates.length, Object.keys(updates).length);
assert.ok(recordedDates.length > 0);
assert.equal(renderSitemap(origin, ['/without-a-verified-date/'], updates).includes('<lastmod>'), false, 'Do not manufacture dates for other pages');
for (const date of ['2026-02-30', '2026-13-01', '2026-1-01', 'not-a-date', '2999-01-01']) {
  assert.throws(() => validateContentUpdates({ '/': { lastmod: date } }, publicRoutes, '2026-12-28'), /Date de modification/);
}
for (const route of ['/crm/', '/demandes/', '/not-a-public-page/', '/services/?utm_source=test']) {
  assert.throws(() => validateContentUpdates({ [route]: { lastmod: '2026-12-25' } }, publicRoutes), /URL non indexable/);
}
assert.throws(() => validateContentUpdates({ '/': { lastmod: '2026-12-25', sourceCommit: 'unverified' } }, publicRoutes), /Référence Git/);
validateContentUpdates(updates, publicRoutes, '2030-01-01');
assert.equal(renderSitemap(origin, publicRoutes, updates), sitemap, 'A later build must not refresh content dates');
assert.match(renderSitemap('https://example.test', ['/a&b/'], {}), /<loc>https:\/\/example\.test\/a&amp;b\/<\/loc>/);
console.log(`${routes.length} pages checked: unique metadata, H1, canonicals, schemas, local links/assets, sitemap and noindex.`);
console.log(`${recordedDates.length} verified lastmod dates: stable values, matching sitemaps, invalid/future/private/query entries rejected.`);
