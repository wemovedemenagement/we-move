import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {parisToday,followUpDateIn} from '../shared/followUp.mjs';
import {missionAgreementChanges} from '../shared/missionHandover.mjs';
import {recordClientAgreement} from '../server/crmQuoteAcceptance.mjs';
process.env.NODE_ENV='test';process.env.CRM_STORAGE='sqlite';process.env.CRM_LOCAL_ACCESS='true';process.env.CRM_DATA_DIR=mkdtempSync(path.join(tmpdir(),'wemove-agreement-'));process.env.CRM_LEAD_NOTIFICATIONS='false';process.env.CRM_CUSTOMER_RECEIPTS='false';process.env.CRM_BILLING_LIVE_ENABLED='false';
const store=await import('../server/crmStore.mjs');const {createApp}=await import('../server.mjs');
const actor={role:'gerant',email:'test@example.invalid',name:'Contrôle isolé'},today=parisToday();
let lead=await store.createQuoteLead({fullName:'Accord de contrôle',email:'test@example.invalid',phone:'0100000000',departureAddress:'Paris',arrivalAddress:'Versailles',volume:18});
lead=await store.updateQuoteLead(lead.id,{status:'confirme'});
let quote=await store.createQuoteDraft(lead.id);
const document=structuredClone(quote.document);Object.assign(document.fields,{clientAddress:'Paris',formula:'MOVE Confort',issueDate:today,departureStart:today,arrivalStart:today,guarantee:'Responsabilité contractuelle',coveredValue:'10000',itemLimit:'1500',paymentKind:'Arrhes',balanceWhen:'À la livraison'});
const edit=q=>({revision:q.revision,items:[{description:'Déménagement',quantity:1,unitPriceHT:100}],taxRate:20,depositRate:30,validUntil:followUpDateIn(30),notes:'',document});
quote=await store.saveQuoteDraft(lead.id,edit(quote));
const payload=()=>({quoteRevision:quote.revision,previousRevision:quote.clientAcceptance?.quoteRevision||0,expectedUpdatedAt:lead.updatedAt,agreementDate:today,note:'Devis signé reçu, contrôle isolé.',confirmed:true});
const server=createApp().listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port,route='/api/crm/quote-drafts/'+lead.id+'/acceptance';
const api=async(url,body)=>{const r=await fetch(base+url,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json()};};
try {
  process.env.CRM_LOCAL_ACCESS='false';assert.equal((await api(route,payload())).status,401);assert.equal((await fetch(base+route+'/2/pdf/devis')).status,401);process.env.CRM_LOCAL_ACCESS='true';
  await assert.rejects(()=>store.recordQuoteAcceptance(lead.id,payload(),{...actor,role:'commercial'}),e=>e.status===403);
  for(const patch of [{confirmed:false},{note:'court'},{agreementDate:followUpDateIn(1)},{agreementDate:'2026-02-30'},{previousRevision:99},{expectedUpdatedAt:'stale'},{quoteRevision:999},{extra:true}])assert.ok([400,409].includes((await api(route,{...payload(),...patch})).status));
  const concurrent=await Promise.all([api(route,payload()),api(route,payload())]);assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
  const accepted=concurrent.find(r=>r.status===200).data;lead=accepted.lead;quote=accepted.quote;
  assert.equal(quote.clientAcceptance.quoteRevision,2);assert.equal(accepted.acceptance.quote.clientAcceptance,undefined);assert.equal(accepted.acceptance.quote.amountTTC,120);
  assert.equal((await api(route,payload())).status,409);
  assert.deepEqual(missionAgreementChanges(lead,quote,accepted.acceptance),[]);
  assert.ok(missionAgreementChanges({...lead,departureAddress:'Autre',volume:30,scheduledTime:followUpDateIn(1)+'T08:00'},quote,accepted.acceptance).length===3);
  await assert.rejects(()=>store.saveQuoteDraft(lead.id,edit(quote)),e=>e.status===409);
  await assert.rejects(()=>store.saveQuoteDraft(lead.id,{...edit(quote),acceptedQuoteRevision:999}),e=>e.status===409);
  document.fields.departureAddress='Nouvelle adresse de travail';
  quote=await store.saveQuoteDraft(lead.id,{...edit(quote),acceptedQuoteRevision:2});
  assert.equal(quote.revision,3);assert.equal(quote.clientAcceptance.quoteRevision,2);
  const snapshot=await store.getQuoteAcceptance(lead.id,2);assert.equal(snapshot.quote.document.fields.departureAddress,'Paris');assert.equal(snapshot.quote.revision,2);assert.equal(snapshot.quote.clientAcceptance,undefined);
  assert.match(missionAgreementChanges(lead,quote,snapshot)[0],/autre version/);
  let dossier=(await api('/api/crm/dossiers/'+lead.id)).data.dossier;assert.equal(dossier.acceptance.quoteRevision,2);assert.equal(dossier.acceptanceHistory.length,1);
  const pdf=await fetch(base+route+'/2/pdf/devis');assert.equal(pdf.status,200);assert.equal(pdf.headers.get('X-Quote-Revision'),'2');assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0,4).toString(),'%PDF');
  assert.equal((await fetch(base+route+'/2/pdf/invalid')).status,400);assert.equal((await fetch(base+route+'/999/pdf/devis')).status,404);assert.equal((await fetch(base+route+'/no/pdf/devis')).status,400);
  const second=(await api(route,{...payload(),note:'Changement d’adresse validé par le client, contrôle isolé.'}));assert.equal(second.status,200);lead=second.data.lead;quote=second.data.quote;
  assert.equal((await store.getQuoteAcceptanceHistory(lead.id)).length,2);assert.deepEqual(await store.getQuoteAcceptance(lead.id,2),snapshot);
  dossier=(await api('/api/crm/dossiers/'+lead.id)).data.dossier;assert.equal(dossier.acceptance.quoteRevision,3);assert.deepEqual(dossier.acceptanceHistory.map(a=>a.quoteRevision),[3,2]);
  assert.equal((await store.getQuoteMails(lead.id)).length,0);assert.equal((await store.getBillingRelated(lead.id)).length,0);
  lead=await store.updateQuoteLead(lead.id,{status:'refuse'});assert.equal((await api(route,payload())).status,409);
  for(const status of ['nouveau','prise_contact','visite_technique','devis_brouillon','devis_envoye','refuse','termine']){
    let candidate=await store.createQuoteLead({fullName:'Validation unique '+status,email:'recette@example.invalid',departureAddress:'Paris',arrivalAddress:'Versailles',volume:18});
    candidate=await store.updateQuoteLead(candidate.id,{status});
    let draft=await store.createQuoteDraft(candidate.id);
    draft=await store.saveQuoteDraft(candidate.id,{...edit(draft),document:structuredClone(document)});
    const request={quoteRevision:draft.revision,previousRevision:0,expectedUpdatedAt:candidate.updatedAt,agreementDate:today,note:'Accord simulé pour contrôle atomique isolé.',confirmed:true,confirmDossier:true};
    const url='/api/crm/quote-drafts/'+candidate.id+'/acceptance';
    const unchanged=async()=>{
      assert.deepEqual((await store.getAllQuotes()).find(row=>row.id===candidate.id),candidate);
      assert.equal((await store.getQuoteAcceptanceHistory(candidate.id)).length,0);
    };
    const {confirmDossier,...legacy}=request;assert.equal((await api(url,legacy)).status,409);await unchanged();
    for(const patch of [{confirmDossier:false},{confirmDossier:'true'},{confirmed:false},{note:'court'},{agreementDate:followUpDateIn(1)},{expectedUpdatedAt:'stale'},{quoteRevision:999},{previousRevision:999}]){
      assert.ok([400,409].includes((await api(url,{...request,...patch})).status));await unchanged();
    }
    await assert.rejects(()=>store.recordQuoteAcceptance(candidate.id,request,{...actor,role:'commercial'}),error=>error.status===403);await unchanged();
    if(['refuse','termine'].includes(status)){
      assert.equal((await api(url,request)).status,409);await unchanged();continue;
    }
    assert.equal(recordClientAgreement(candidate,draft,request,{...actor,role:'secretaire'}).lead.status,'confirme');await unchanged();
    const attempts=await Promise.all([api(url,request),api(url,request)]);assert.deepEqual(attempts.map(row=>row.status).sort(),[200,409]);
    const result=attempts.find(row=>row.status===200).data;
    assert.equal(result.lead.status,'confirme');assert.equal(result.lead.acceptedQuoteRevision,draft.revision);
    assert.equal(result.acceptance.quoteRevision,draft.revision);assert.equal(result.acceptance.quote.amountTTC,draft.amountTTC);
    assert.deepEqual(result.acceptance.quote.document,draft.document);
    assert.deepEqual(result.lead.nextAction,candidate.nextAction);assert.equal(result.lead.followUpRevision,candidate.followUpRevision);
    assert.deepEqual(result.lead.lastCommercialContact,candidate.lastCommercialContact);
    assert.match(result.lead.internalNotes.at(-1).content,/même validation/);
    assert.equal((await store.getQuoteAcceptanceHistory(candidate.id)).length,1);
    assert.equal((await store.getQuoteMails(candidate.id)).length,0);assert.equal((await store.getBillingRelated(candidate.id)).length,0);
    assert.equal((await store.getPlanning()).bookings.some(row=>row.leadId===candidate.id),false);
    assert.equal(result.lead.visitDate,candidate.visitDate);assert.equal(result.lead.visitStatus,candidate.visitStatus);assert.deepEqual(result.lead.technicalVisit,candidate.technicalVisit);
  }
  const incomplete=await store.createQuoteLead({fullName:'Devis incomplet isolé',email:'recette@example.invalid'}),incompleteDraft=await store.createQuoteDraft(incomplete.id);
  assert.equal((await api('/api/crm/quote-drafts/'+incomplete.id+'/acceptance',{quoteRevision:incompleteDraft.revision,previousRevision:0,expectedUpdatedAt:incomplete.updatedAt,agreementDate:today,note:'Accord simulé sur un devis incomplet de recette.',confirmed:true,confirmDossier:true})).status,400);
  assert.deepEqual((await store.getAllQuotes()).find(row=>row.id===incomplete.id),incomplete);assert.equal((await store.getQuoteAcceptanceHistory(incomplete.id)).length,0);
  console.log('Accords client : validation unique atomique depuis les cinq états ouverts, refus des dossiers clôturés, absence de mutation en cas d’échec, droits, dates, concurrence, historique et PDF versionnés vérifiés. Aucun envoi, réservation ni facture.');
} finally {server.closeAllConnections();await new Promise(r=>server.close(r));}
