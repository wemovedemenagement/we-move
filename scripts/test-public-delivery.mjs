import assert from 'node:assert/strict';
import express from 'express';
import {mkdtemp,mkdir,writeFile,readFile,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {compressPublicAssets} from './compress-public-assets.mjs';
import {publicCompression} from '../server/publicCompression.mjs';
const dir=await mkdtemp(path.join(tmpdir(),'wemove-delivery-'));
for(const folder of ['assets','services','crm','demandes','fonts'])await mkdir(path.join(dir,folder));
const html='<!doctype html><h1>Page publique</h1>'+('<p>Un déménagement bien préparé.</p>'.repeat(150));
for(const file of ['index.html','services/index.html','crm/index.html','demandes/index.html'])await writeFile(path.join(dir,file),html);
await writeFile(path.join(dir,'assets/app.js'),'const publicValue="We Move";'.repeat(150));
await writeFile(path.join(dir,'assets/app.css'),'.page{color:#163e4c;}'.repeat(150));
await writeFile(path.join(dir,'fonts/font.woff2'),Buffer.from('wOF2'));
await compressPublicAssets(dir);
await assert.rejects(stat(path.join(dir,'crm/index.html.br')));
await assert.rejects(stat(path.join(dir,'demandes/index.html.br')));
const app=express();app.use(publicCompression(dir));
app.get('/api/private',(_req,res)=>res.set('Cache-Control','private, no-store').json({privateMarker:'not compressed'}));
app.use(express.static(dir));
const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
const request=(url,encoding,method='GET')=>new Promise((resolve,reject)=>{
 const req=http.request({hostname:'127.0.0.1',port:server.address().port,path:url,method,headers:encoding?{'Accept-Encoding':encoding}:{}},res=>{
  const chunks=[];res.on('data',chunk=>chunks.push(chunk));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}));
 });req.on('error',reject);req.end();
});
try{
 for(const [url,file] of [['/','index.html'],['/services/','services/index.html'],['/assets/app.js','assets/app.js'],['/assets/app.css','assets/app.css']]){
  const source=await readFile(path.join(dir,file));
  for(const encoding of ['br','gzip']){
   const r=await request(url,encoding);assert.equal(r.status,200);assert.equal(r.headers['content-encoding'],encoding);
   assert.match(r.headers.vary,/Accept-Encoding/);assert(r.body.length<source.length);
   assert.deepEqual(encoding==='br'?brotliDecompressSync(r.body):gunzipSync(r.body),source);
   assert.match(r.headers['content-type'],url.endsWith('.js')?/javascript/:url.endsWith('.css')?/text\/css/:/text\/html/);
   if(url.startsWith('/assets/'))assert.match(r.headers['cache-control'],/immutable/);
  }
  const identity=await request(url,'identity');assert.equal(identity.headers['content-encoding'],undefined);assert.deepEqual(identity.body,source);
  const none=await request(url,'br;q=0,gzip;q=0');assert.equal(none.headers['content-encoding'],undefined);
  const head=await request(url,'br','HEAD');assert.equal(head.status,200);assert.equal(head.headers['content-encoding'],'br');assert.equal(head.body.length,0);
 }
 for(const url of ['/api/private','/crm/','/demandes/','/fonts/font.woff2']){
  const r=await request(url,'br');assert.equal(r.status,200);assert.equal(r.headers['content-encoding'],undefined,url);
 }
 assert.equal((await request('/missing/','br')).status,404);
 assert.equal((await request('/assets/missing.js','gzip')).status,404);
 console.log('Public compression: Brotli/gzip/identity, q=0, HEAD, MIME, caching, missing files and private exclusions passed.');
}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
