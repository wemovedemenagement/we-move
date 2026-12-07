import assert from 'node:assert/strict';
import {mkdtempSync,existsSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
const directory=mkdtempSync(path.join(tmpdir(),'wemove-maintenance-'));
Object.assign(process.env,{NODE_ENV:'test',SITE_MAINTENANCE:'true',CRM_STORAGE:'sqlite',CRM_DATA_DIR:directory,CRM_LOCAL_ACCESS:'false',CRM_BILLING_LIVE_ENABLED:'false',CRM_LEAD_NOTIFICATIONS:'false',CRM_CUSTOMER_RECEIPTS:'false'});
const {createApp}=await import('../server.mjs');
const before=readdirSync(directory);
const server=createApp().listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const origin='http://127.0.0.1:'+server.address().port;
try{
 for(const route of ['/','/crm/','/demandes/','/devis/','/volume/','/assets/old.js','/documents/cgv-rgpd-we-move.txt','/robots.txt','/sitemap.xml','/unknown']){
  const response=await fetch(origin+route);
  assert.equal(response.status,503,route);
  assert.equal(response.headers.get('retry-after'),'3600');
  assert.equal(response.headers.get('x-wemove-maintenance'),'1');
  assert.match(response.headers.get('cache-control'),/no-store/);
  const html=await response.text();assert.match(html,/Un instant de pause/);assert.doesNotMatch(html,/<script|<form/);
 }
 for(const method of ['GET','POST','PATCH','PUT','DELETE']){
  const response=await fetch(origin+'/api/quotes',{method,...(method==='GET'?{}:{headers:{'Content-Type':'application/json'},body:'{malformed'})});
  assert.equal(response.status,503,method);assert.equal((await response.json()).code,'TEMPORARILY_UNAVAILABLE');
 }
 const session=await fetch(origin+'/api/crm/session');assert.equal(session.status,503);
 const head=await fetch(origin+'/crm/',{method:'HEAD'});assert.equal(head.status,503);assert.equal(await head.text(),'');
 assert.deepEqual(readdirSync(directory),before,'No CRM storage created or modified by requests');
 process.env.SITE_MAINTENANCE='false';
 const restored=createApp().listen(0,'127.0.0.1');await new Promise(resolve=>restored.once('listening',resolve));
 try{const response=await fetch('http://127.0.0.1:'+restored.address().port+'/');assert.equal(response.status,200);assert.equal(response.headers.get('x-wemove-maintenance'),null);}
 finally{restored.closeAllConnections();await new Promise(resolve=>restored.close(resolve));}
 console.log('Maintenance: public pages, CRM, assets and API blocked with 503; no CRM writes; restoration switch passed.');
}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
