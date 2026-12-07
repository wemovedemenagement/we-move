import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import sharp from 'sharp';
import { BLOG_ARTICLES } from '../.prerender/site.mjs';

// Check the complete static dependency graph, not only the entry file:
// moving the bodies into an eagerly imported shared chunk would still regress.
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
const initialChunks = new Set();
function visit(key) {
  if (initialChunks.has(key)) return;
  initialChunks.add(key);
  for (const dependency of manifest[key].imports || []) visit(dependency);
}
visit('index.html');
const initialCode = (await Promise.all([...initialChunks].map(key => readFile('dist/' + manifest[key].file, 'utf8')))).join('\n');
assert.ok(manifest['src/pages/ArticleRoute.tsx']?.isDynamicEntry, 'Article route must load on demand');
assert.ok(!initialChunks.has('src/pages/ArticleRoute.tsx'), 'Article route must not be an initial dependency');
for (const article of BLOG_ARTICLES) {
  assert.ok(article.slug && article.title && article.sections.length, 'Every article needs catalog metadata and content');
  const text = article.sections[0].text;
  assert.ok(!initialCode.includes(text) && !initialCode.includes(JSON.stringify(text).slice(1, -1)), `${article.slug}: article body loaded on every page`);
}
console.log(`${BLOG_ARTICLES.length} article bodies excluded from initial JavaScript; article route loads on demand.`);
for (const name of ['demenagement-paris','demenagement-entreprises','demenagement-monte-meubles','garde-meubles','esprit-wemove','we-move-demenagement-paris-hero']) {
  const file='dist/images/'+name+'.webp';
  assert.ok((await stat(file)).size<350000, name+': full-size photo exceeds budget');
  const metadata=await sharp(file).metadata();
  for (const width of [640,960,1280].filter(width=>width<metadata.width)) {
    const variant='dist/images/'+name+'-'+width+'.webp';
    assert.equal((await sharp(variant).metadata()).width,width);
    assert.ok((await stat(variant)).size<220000,variant+': responsive photo exceeds budget');
  }
}
const home=await readFile('dist/index.html','utf8');
assert.match(home,/srcSet="[^"]*we-move-demenagement-paris-hero-640\.webp 640w/i);
assert.match(home,/sizes="\(min-width: 1024px\) 300px, 45vw"/);
console.log('Public photos: compressed originals, responsive widths and byte budgets passed.');
