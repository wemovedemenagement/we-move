import assert from 'node:assert/strict';
import { createApp } from '../server.mjs';
import { readFile } from 'node:fs/promises';
const server = createApp().listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
try {
  for (const route of ['/', '/demenagement-particuliers/', '/demenagement-boulogne-billancourt/', '/blog/checklist-demenagement-paris/', '/volume/?initial=20', '/robots.txt', '/sitemap.xml']) {
    const response = await fetch(origin + route);
    assert.equal(response.status, 200, route);
    if (route.endsWith('/')) assert.match(await response.text(), /<h1[ >]/);
  }
  const redirect = await fetch(origin + '/volume?initial=20', { redirect: 'manual' });
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get('location'), '/volume/?initial=20');
  for (const [source,target] of [['/index.html','/'],['/services/index.html','/services/'],['/blog/checklist-demenagement-paris/index.html?source=guide','/blog/checklist-demenagement-paris/?source=guide']]) {
    for (const method of ['GET','HEAD']) {
      const response=await fetch(origin+source,{method,redirect:'manual'});
      assert.equal(response.status,301,source);
      assert.equal(response.headers.get('location'),target);
    }
  }
  assert.equal((await fetch(origin+'/page-absente/index.html',{redirect:'manual'})).status,404);
  for (const source of ['/demenagement-paris','/demenagement-paris/','/demenagement-paris/index.html']) {
    for (const method of ['GET','HEAD']) {
      const query='?utm_source=ancien%20lien&ref=paris';
      const response=await fetch(origin+source+query,{method,redirect:'manual'});
      assert.equal(response.status,301,method+' '+source);
      assert.equal(response.headers.get('location'),'/'+query);
      if(method==='HEAD')assert.equal(await response.text(),'');
    }
    const followed=await fetch(origin+source+'?ref=paris');
    assert.equal(followed.status,200);
    assert.equal(followed.url,origin+'/?ref=paris');
    assert.match(await followed.text(),/<link rel="canonical" href="https:\/\/we-move\.fr\/"/);
  }
  for (const route of ['/demenagement-parisien/','/demenagement-paris/extra','/boutique/','/produit/carton-barrel-et-croisillons-verres/','/wp-content/themes/Divi/images']) {
    assert.equal((await fetch(origin+route,{redirect:'manual'})).status,404,route);
  }
  assert.equal((await fetch(origin+'/demenagement-paris/',{method:'POST',redirect:'manual'})).status,404);
  assert.equal((await fetch(origin+'/crm/index.html',{redirect:'manual'})).status,200);
  const missing = await fetch(origin + '/page-inconnue/', { headers: { accept: 'text/html' } });
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /noindex,follow/);
  const assetMissing = await fetch(origin + '/assets/missing.js');
  assert.equal(assetMissing.status, 404);
  const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
  const asset = await fetch(origin + '/' + manifest['index.html'].file);
  assert.equal(asset.status, 200);
  assert.match(asset.headers.get('cache-control'), /immutable/);
  const head = await fetch(origin + '/volume/', { method: 'HEAD' });
  assert.equal(head.headers.get('x-content-type-options'),'nosniff');
  assert.equal(head.headers.get('x-frame-options'),'DENY');
  for (const [body,status] of [['{"broken":',400],[JSON.stringify({notes:'x'.repeat(34000)}),413]]) {
    const response=await fetch(origin+'/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body});
    assert.equal(response.status,status);
    assert.equal((await response.json()).success,false);
  }
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  console.log('Production server: routes, query-preserving redirects, true 404s, assets, cache and HEAD passed.');
} finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
