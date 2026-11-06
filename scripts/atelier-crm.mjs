import express from 'express';
import {existsSync,mkdtempSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {parisToday,followUpDateIn} from '../shared/followUp.mjs';

// This is an isolated local acceptance tool, never an application entry point.
if(process.env.K_SERVICE||process.env.NODE_ENV==='production')throw new Error('Atelier interdit en production.');
const root=fileURLToPath(new URL('../',import.meta.url)),html=path.join(root,'dist/crm/index.html');
if(!existsSync(html))throw new Error('Exécutez npm run build avant de lancer cet atelier.');
const directory=mkdtempSync(path.join(tmpdir(),'wemove-recette-'));
Object.assign(process.env,{NODE_ENV:'test',CRM_STORAGE:'sqlite',CRM_DATA_DIR:directory,CRM_LOCAL_ACCESS:'true',CRM_BILLING_LIVE_ENABLED:'false',CRM_LEAD_NOTIFICATIONS:'false',CRM_CUSTOMER_RECEIPTS:'false',CRM_MAIL_PROVIDER:'smtp',CRM_MAIL_FROM:'recette@example.invalid',CRM_SMTP_HOST:'',CRM_SMTP_USER:'',CRM_SMTP_PASSWORD:'',CRM_TOTP_AVAILABLE:'false'});
const store=await import('../server/crmStore.mjs'),{createApp}=await import('../server.mjs');
const actor={role:'gerant',name:'Atelier local',email:'recette@example.invalid'},sessionId=randomUUID();
const cases=[];
for(const [kind,name,volume,departure,arrival,formula,source] of [
 ['particulier','EXERCICE - Particulier Paris Versailles',22,'Adresse exercice, 75015 Paris','Adresse exercice, 78000 Versailles','confort','page_devis'],
 ['entreprise','EXERCICE - Entreprise Montreuil Nanterre',45,'Adresse exercice, 93100 Montreuil','Adresse exercice, 92000 Nanterre','premium','telephone'],
]){
 const lead=await store.createQuoteLead({fullName:name,email:kind+'@example.invalid',phone:'',projectType:kind,formula,source,volume,departureAddress:departure,arrivalAddress:arrival,moveDate:followUpDateIn(7),notes:'DOSSIER FICTIF LOCAL. Aucun client ni déménagement réel.'});
 cases.push({kind,name,leadId:lead.id,volume});
}
let registry={revision:0};
for(const resource of [{name:'EXERCICE - Camion 20 m³',kind:'vehicle',capacityM3:20},{name:'EXERCICE - Camion 50 m³',kind:'vehicle',capacityM3:50},{name:'EXERCICE - Responsable équipe',kind:'person'},{name:'EXERCICE - Équipier',kind:'person'}])registry=await store.saveResource({...resource,revision:registry.revision,active:true,detail:'Ressource fictive de recette.'},actor);
const stages=[
 ['demande','Prendre en charge'],
 ['visite','Qualifier / visiter'],
 ['devis','Préparer le devis'],
 ['accord','Enregistrer l’accord'],
 ['planning','Planifier les moyens'],
 ['retour','Enregistrer le retour d’intervention'],
 ['facture','Préparer la facture'],
].map(([id,label])=>({id,label}));
const config={sessionId,storageKey:'wemove_recette_'+sessionId,entry:readFileSync(html,'utf8').match(/src="(\/assets\/index-[A-Za-z0-9_-]+\.js)"/)?.[1],cases,stages,date:parisToday(),scope:'Demande reçue → préparation de facture ; aucune émission ni encaissement.'};
const changes=[['POST',/^\/api\/quotes$/],['PATCH',/^\/api\/quotes\/[^/]+(?:\/follow-up)?$/],['POST',/^\/api\/crm\/quote-drafts$/],['PATCH',/^\/api\/crm\/quote-drafts\/[^/]+$/],['POST',/^\/api\/crm\/quote-drafts\/[^/]+\/acceptance$/],['PUT',/^\/api\/crm\/planning\/[^/]+$/],['POST',/^\/api\/crm\/resources$/],['PUT',/^\/api\/crm\/dossiers\/[^/]+\/document-checks$/],['POST',/^\/api\/crm\/invoice-preparations$/],['PATCH',/^\/api\/crm\/invoice-preparations\/[^/]+$/],['POST',/^\/api\/crm\/invoice-preparations\/[^/]+\/refresh-source$/],['PUT',/^\/api\/crm\/pricing$/],['POST',/^\/api\/crm\/pricing\/estimate$/]];
const app=express();app.disable('x-powered-by');
app.use((req,res,next)=>{
 res.set({'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"});
 if(req.path.startsWith('/api/')&&(req.headers.authorization||/\/photos(?:\/|$)/.test(req.path)||!['GET','HEAD','OPTIONS'].includes(req.method)&&!changes.some(([method,pattern])=>req.method===method&&pattern.test(req.path))))return res.status(403).json({success:false,error:'Action désactivée dans cet atelier local : envoi, connexion externe, photo cloud ou facturation réelle.'});
 next();
});
app.get(['/recette','/recette/'],(_req,res)=>res.type('html').sendFile(path.join(root,'scripts/atelier-crm/index.html')));
app.get('/recette/config',(_req,res)=>res.json(config));
app.get('/recette/mesure.js',(_req,res)=>res.type('js').sendFile(path.join(root,'scripts/atelier-crm/mesure.js')));
app.get(['/crm','/crm/','/crm/index.html'],(_req,res)=>res.type('html').send(readFileSync(html,'utf8').replace('</body>','<script src="/recette/mesure.js" defer></script></body>')));
app.use(createApp());
const port=Number(process.env.RECETTE_PORT||0);
if(!Number.isInteger(port)||port!==0&&(port<1024||port>65535))throw new Error('Port local invalide.');
const server=app.listen(port,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
const manifest={createdAt:new Date().toISOString(),url:`http://127.0.0.1:${server.address().port}/recette/`,crm:`http://127.0.0.1:${server.address().port}/crm/`,entry:readFileSync(html,'utf8').match(/src="(\/assets\/index-[A-Za-z0-9_-]+\.js)"/)?.[1],directory,storage:'sqlite',billingLive:false,notifications:false,externalWritesBlocked:true,...config};
mkdirSync(path.join(root,'output'),{recursive:true});writeFileSync(path.join(root,'output/atelier-crm-'+config.date+'.json'),JSON.stringify(manifest,null,2));console.log(JSON.stringify(manifest));
process.once('SIGINT',()=>server.close(()=>process.exit(0)));
