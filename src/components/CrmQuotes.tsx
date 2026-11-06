import './crmQuoteSave.css';
import CrmQuoteDossier from './CrmQuoteDossier';
import CrmQuoteStepGuide from './CrmQuoteStepGuide';
import CrmQuoteRequestPicker from './CrmQuoteRequestPicker';
import CrmQuoteReadiness,{type QuoteReadinessIssue} from './CrmQuoteReadiness';
import {quoteReadiness} from '../../shared/quoteReadiness.mjs';
import CrmPricingProposal from './CrmPricingProposal';
import CrmQuoteList from './CrmQuoteList';
import CrmDocumentDownloads from './CrmDocumentDownloads';
import QuoteDocumentFields from './QuoteDocumentFields';
import {emptyQuoteDocument,prefillQuoteDraft} from '../../shared/quoteDocument.mjs';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, ArrowRight, RefreshCw, X, Trash2, Save, Check } from 'lucide-react';
import type { CrmQuoteDraft, QuoteLead, CrmQuoteDetails } from '../types/crm';
import { createQuoteDraft, fetchQuoteDrafts, saveQuoteDraft } from '../services/crmService';
import { quoteTotals } from '../../shared/quoteTotals.mjs';

const money = (value: number|null) => value === null ? 'À compléter' : new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(value);
type Props = {canRecordAgreement:boolean;onAgreement:(lead:QuoteLead)=>void;refreshVersion:number;leadsAvailable:boolean;leadsError:string;onRefreshLeads:()=>void;leads:QuoteLead[]; isDark:boolean; initialDraft:CrmQuoteDraft|null; onInitialConsumed:()=>void; onNewRequest:()=>void;onOpenDossier:(lead:QuoteLead,section?:'summary'|'move')=>void;onLeadSaved:(lead:QuoteLead)=>void};
export default function CrmQuotes({canRecordAgreement,onAgreement,refreshVersion,leadsAvailable,leadsError,onRefreshLeads,leads,isDark,initialDraft,onInitialConsumed,onNewRequest,onOpenDossier,onLeadSaved}:Props) {
  const [drafts,setDrafts]=useState<CrmQuoteDraft[]>([]);
  const [loaded,setLoaded]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState('');
  const [showCreate,setShowCreate]=useState(false),[readError,setReadError]=useState('');
  const [editor,setEditor]=useState<CrmQuoteDraft|null>(null);
  const [prepareSaved,setPrepareSaved]=useState(false);
  const [resumeStep,setResumeStep]=useState(0),[saveNotice,setSaveNotice]=useState(false),[editorReset,setEditorReset]=useState(0);
  const [creating,setCreating]=useState(false),[success,setSuccess]=useState('');
  const createLock=useRef(false),readLock=useRef(false),readPending=useRef(false);
  const load=async()=>{
    if(readLock.current){readPending.current=true;return;}readLock.current=true;setLoading(true);
    try{setDrafts(await fetchQuoteDrafts());setLoaded(true);setError('');setReadError('');}catch(e){const message=e instanceof Error?e.message:'Lecture impossible.';setError(message);setReadError(message);}finally{setLoading(false);readLock.current=false;if(readPending.current){readPending.current=false;void load();}}
  };
  useEffect(()=>{void load();const poll=()=>{if(document.visibilityState==='visible')void load();};const timer=window.setInterval(poll,20000);window.addEventListener('focus',poll);return()=>{clearInterval(timer);window.removeEventListener('focus',poll);};},[]);
  useEffect(()=>{if(refreshVersion)void load();},[refreshVersion]);
  useEffect(()=>{if(initialDraft){setResumeStep(Math.min(2,...quoteReadiness(initialDraft).map(issue=>issue.step)));setSaveNotice(false);setPrepareSaved(false);setEditor(initialDraft);onInitialConsumed();}},[initialDraft,onInitialConsumed]);
  const create=async(lead:QuoteLead)=>{
    if(!leadsAvailable||!loaded||readError||createLock.current)return;
    createLock.current=true;setCreating(true);setError('');setSuccess('');
    try{const draft=await createQuoteDraft(lead.id);setResumeStep(0);setSaveNotice(false);setPrepareSaved(false);setEditor(draft);setShowCreate(false);void load();}catch(e){setError(e instanceof Error?e.message:'Création impossible.');}finally{setCreating(false);createLock.current=false;}
  };
  return <section className="quotes-page">
    <header className="quotes-page-heading"><div><p className="quotes-eyebrow">VOTRE ACTIVITÉ COMMERCIALE</p><h2>Devis</h2><p>Une vue claire sur vos propositions et leur préparation.</p></div><div><button type="button" disabled={loading} onClick={()=>void load()} className="quotes-refresh" aria-label="Actualiser les devis"><RefreshCw size={17} className={loading?'animate-spin':''}/></button><button type="button" className="quotes-new" disabled={creating} aria-expanded={showCreate} aria-controls="quote-create" onClick={()=>setShowCreate(!showCreate)}><Plus size={17}/>Nouveau devis</button></div></header>
    {showCreate&&<CrmQuoteRequestPicker leads={leads} drafts={drafts} ready={leadsAvailable&&loaded&&!readError} busy={creating} problem={leadsError||readError} onRetry={()=>{onRefreshLeads();void load();}} onChoose={lead=>void create(lead)} onNewRequest={onNewRequest}/>}
    {error&&<p role="alert" className="quotes-error">{error} {loaded?'La liste peut ne plus être à jour.':''}</p>}
    {success&&<p role="status" className="quotes-success">{success}</p>}
    <CrmQuoteList canRecordAgreement={canRecordAgreement} onAgreement={onAgreement} actionsReady={leadsAvailable&&loaded&&!readError} onLeadSaved={onLeadSaved} onOpenDossier={onOpenDossier} drafts={drafts} leads={leads} loaded={loaded} loading={loading} onOpen={(draft,step=0)=>{setSuccess('');setResumeStep(step);setSaveNotice(false);setPrepareSaved(false);setEditor(draft);}}/>
    {editor&&<DraftEditor key={`${editor.id}:${editor.revision}:${editorReset}`} draft={editor} prepareSaved={prepareSaved} resumeStep={resumeStep} saveNotice={saveNotice} source={leads.find(lead=>lead.id===editor.leadId)} onClose={()=>setEditor(null)} onSaved={(saved,prepare,step)=>{setDrafts(current=>[saved,...current.filter(d=>d.id!==saved.id)]);setLoaded(true);setResumeStep(prepare?2:step);setSaveNotice(true);setPrepareSaved(prepare);setEditor(saved);setSuccess('Brouillon enregistré. Aucun envoi n’a été effectué.');}} onReload={async()=>{const latest=await fetchQuoteDrafts();const found=latest.find(d=>d.id===editor.id);if(!found)throw new Error('Brouillon introuvable.');setDrafts(latest);setResumeStep(0);setSaveNotice(false);setPrepareSaved(false);setEditorReset(value=>value+1);setEditor(found);}}/>}
  </section>;
}

type Line = {description:string;quantity:string;unitPriceHT:string};
export function DraftEditor({draft,source,onClose,onSaved,onReload,prepareSaved=false,resumeStep=0,saveNotice=false}:{resumeStep?:number;saveNotice?:boolean;prepareSaved?:boolean;draft:CrmQuoteDraft;source?:QuoteLead;onClose:()=>void;onSaved:(draft:CrmQuoteDraft,prepare:boolean,step:number)=>void;onReload:()=>Promise<void>}) {
  const dialog=useRef<HTMLDialogElement>(null),lock=useRef(false);
  const [acknowledgeAcceptance,setAcknowledgeAcceptance]=useState(false);
  const [prefilled]=useState(()=>prefillQuoteDraft(draft,source));
  const [document,setDocument]=useState<CrmQuoteDetails>(()=>prefilled.document||emptyQuoteDocument(draft));
  const [step,setStep]=useState(prepareSaved?2:Math.min(2,Math.max(0,resumeStep)));
  const goToStep=(next:number)=>{setStep(next);dialog.current?.scrollTo({top:0});};
  const paymentLabel=document.fields.paymentKind||'Versement à la commande';
  const [lines,setLines]=useState<Line[]>(draft.items.map(i=>({description:i.description,quantity:String(i.quantity),unitPriceHT:String(i.unitPriceHT)})));
  const [tax,setTax]=useState(draft.taxRate===null?'':String(draft.taxRate)),[deposit,setDeposit]=useState(draft.depositRate===null?'':String(draft.depositRate));
  const [validUntil,setValidUntil]=useState(draft.validUntil),[notes,setNotes]=useState(prefilled.notes);
  const [dirty,setDirty]=useState(prefilled!==draft),[busy,setBusy]=useState(false),[error,setError]=useState('');
  useEffect(()=>{dialog.current?.showModal();},[]);
  useEffect(()=>{const guard=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};if(dirty)window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard);},[dirty]);
  const close=()=>{if(!busy&&(!dirty||window.confirm('Fermer sans enregistrer vos modifications ?')))onClose();};
  const items=lines.map(i=>({description:i.description.trim(),quantity:Number(i.quantity),unitPriceHT:Number(i.unitPriceHT)}));
  const validLines=lines.every(i=>i.description.trim()&&i.quantity!==''&&Number(i.quantity)>0&&i.unitPriceHT!==''&&Number(i.unitPriceHT)>=0);
  const totals=quoteTotals(validLines?items:[],tax===''?null:Number(tax),deposit===''?null:Number(deposit));
  const readiness=quoteReadiness({...draft,document,items:validLines?items:[],...totals,taxRate:tax===''?null:Number(tax),depositRate:deposit===''?null:Number(deposit),validUntil}) as QuoteReadinessIssue[];
  const validityIssue=validUntil?readiness.find(issue=>issue.key==='validUntil'):undefined;
  const correct=(issue:QuoteReadinessIssue)=>{
    goToStep(issue.step);
    window.requestAnimationFrame(()=>{
      let fieldId=issue.fieldId;
      if(issue.key==='pricing'&&fieldId==='quote-pricing'){
        if(!lines.length)fieldId='quote-add-line';
        else {
          const index=Math.max(0,lines.findIndex(line=>!line.description.trim()||line.quantity===''||Number(line.quantity)<=0||line.unitPriceHT===''||Number(line.unitPriceHT)<=0));
          const line=lines[index];
          const suffix=!line.description.trim()?'description':line.quantity===''||Number(line.quantity)<=0?'quantity':'price';
          fieldId=`quote-line-${index}-${suffix}`;
        }
      }
      const field=dialog.current?.querySelector<HTMLElement>('#'+fieldId);
      if(!field)return;
      let parent=field.parentElement;
      while(parent){if(parent instanceof HTMLDetailsElement)parent.open=true;parent=parent.parentElement;}
      field.scrollIntoView({block:'center'});
      if(field.matches('input,select,textarea,button'))field.focus();
      else field.querySelector<HTMLElement>('input,select,textarea,button')?.focus();
    });
  };
  const change=(index:number,key:keyof Line,value:string)=>{setDirty(true);setLines(current=>current.map((line,i)=>i===index?{...line,[key]:value}:line));};
  const save=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();if(lock.current)return;const prepare=(event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')==='prepare';if(!dirty&&!prepare)return;setError('');if(draft.clientAcceptance&&!acknowledgeAcceptance){setError('Confirmez la préparation d’une nouvelle version : l’accord précédent sera conservé.');return;}if(prepare&&readiness.length){goToStep(2);setError('Complétez les points indiqués avant de préparer l’envoi. Vous pouvez enregistrer le brouillon.');return;}if(!event.currentTarget.checkValidity()){setError('Vérifiez les champs signalés avant d’enregistrer.');return;}
    if(!validLines){setError('Complétez la description, la quantité et le prix de chaque prestation.');return;}
    lock.current=true;setBusy(true);
    try{const saved=await saveQuoteDraft(draft.id,{revision:draft.revision,...(draft.clientAcceptance?{acceptedQuoteRevision:draft.clientAcceptance.quoteRevision}:{}),items,taxRate:tax===''?null:Number(tax),depositRate:deposit===''?null:Number(deposit),validUntil,notes,document});setDirty(false);onSaved(saved,prepare,step);}catch(e){setError(e instanceof Error?e.message:'Enregistrement impossible.');}finally{lock.current=false;setBusy(false);}
  };
  const input='mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900';
  return <dialog ref={dialog} aria-labelledby="draft-title" onCancel={e=>{e.preventDefault();close();}} className="crm-draft-dialog">
    <header className="quote-editor-header"><div><p className="quote-editor-eyebrow">DEVIS CLIENT <span>Brouillon</span></p><h2 id="draft-title">{document.fields.clientName||'Votre proposition'}</h2><p>{draft.reference} · Version {draft.revision}</p></div><button type="button" disabled={busy} onClick={close} aria-label="Fermer le devis"><X size={20}/></button></header>
    {draft.clientAcceptance&&<div className="quote-source-summary"><strong>Version acceptée {draft.clientAcceptance.quoteRevision} conservée</strong><p>Vous consultez la version de travail {draft.revision}. Toute nouvelle proposition devra faire l’objet d’un accord client enregistré dans la fiche déménagement.</p><label><input type="checkbox" checked={acknowledgeAcceptance} disabled={busy} onChange={e=>setAcknowledgeAcceptance(e.target.checked)}/> Je prépare une nouvelle version sans remplacer l’accord déjà enregistré.</label></div>}
    <nav className="quote-wizard-nav" aria-label="Étapes du devis">{['Client et trajet','Formule et prix','Vérification'].map((label,index)=><button type="button" key={label} disabled={busy} aria-current={step===index?'step':undefined} aria-controls={`quote-step-${index}`} onClick={()=>goToStep(index)}><span>{index+1}</span><div><strong>{label}</strong><small>{index===2?readiness.length?`${readiness.length} avant envoi`:'Contrôler la proposition':readiness.filter(issue=>issue.step===index).length?`${readiness.filter(issue=>issue.step===index).length} à compléter`:'Points renseignés'}</small></div></button>)}</nav>
    {saveNotice&&!dirty&&<div className="quote-save-confirmation" role="status"><Check size={17} aria-hidden="true"/><p><strong>Devis enregistré · version {draft.revision}</strong><span>Vous pouvez poursuivre votre travail. Aucun envoi effectué.</span></p></div>}
    <CrmQuoteDossier key={draft.leadId} leadId={draft.leadId}/>
    <CrmQuoteStepGuide step={step} issues={readiness} busy={busy} onCorrect={correct}/>
    <form id="quote-editor-form" noValidate onSubmit={save} onInvalidCapture={event=>{const target=event.target as HTMLElement;const panel=target.closest<HTMLElement>('[data-quote-step]');if(panel){setStep(Number(panel.dataset.quoteStep));window.setTimeout(()=>target.focus(),0);}let parent=target.parentElement;while(parent){if(parent instanceof HTMLDetailsElement)parent.open=true;parent=parent.parentElement;}}} onChange={()=>setDirty(true)} className="space-y-6"><fieldset disabled={busy} className="space-y-6"><div id="quote-step-0" data-quote-step="0" hidden={step!==0} className="quote-wizard-panel">{source&&<div className="quote-source-summary"><strong>Votre demande client en repère</strong><p>Les données connues sont reprises à la création. Cette version conserve ensuite vos corrections.</p><div>{source.flexibleDate&&<span>Date souhaitée flexible · à confirmer</span>}{source.unknownVolume&&<span>Volume à estimer</span>}{source.liftRequired&&<span>Monte-meubles à étudier · adresse à préciser</span>}{source.storageRequired&&<span>Garde-meubles à étudier</span>}</div>{source.notes&&<details><summary>Note enregistrée dans la demande</summary><p className="whitespace-pre-wrap">{source.notes}</p></details>}</div>}<QuoteDocumentFields part="client" value={document} onChange={value=>{setDocument(value);setDirty(true);}}/><QuoteDocumentFields part="route" value={document} onChange={value=>{setDocument(value);setDirty(true);}}/></div><div id="quote-step-1" data-quote-step="1" hidden={step!==1} className="quote-wizard-panel"><QuoteDocumentFields part="formula" value={document} onChange={value=>{setDocument(value);setDirty(true);}}/><section className="quote-edit-section" id="quote-pricing"><div className="quote-section-heading"><span>04</span><div><h3>Détail du prix</h3><p>Votre forfait et les prestations complémentaires.</p></div></div><CrmPricingProposal fields={document.fields} onApply={estimate=>{setLines(estimate.items.map(i=>({description:i.description,quantity:String(i.quantity),unitPriceHT:String(i.unitPriceHT)})));setDirty(true);}}/><div className="flex items-center justify-between"><h4 className="font-semibold">Prestations chiffrées</h4><button type="button" id="quote-add-line" disabled={lines.length>=50} onClick={()=>{setDirty(true);setLines(current=>[...current,{description:'',quantity:'1',unitPriceHT:''}]);}} className="flex items-center gap-2 text-sm font-semibold text-sky-700"><Plus size={16}/>Ajouter une ligne</button></div>
      {lines.length===0&&<p className="rounded-xl border border-dashed p-5 text-sm text-slate-500">Ajoutez les prestations et renseignez vos prix pour chiffrer ce projet.</p>}
      <div className="quote-price-lines space-y-4">{lines.map((line,index)=><div key={index} className="rounded-2xl border border-slate-200 p-4"><div className="mb-3 flex items-center justify-between"><p className="text-xs font-semibold text-slate-500">PRESTATION {index+1}</p><button type="button" aria-label={`Retirer la prestation ${index+1}`} onClick={()=>{setDirty(true);setLines(current=>current.filter((_,i)=>i!==index));}} className="p-2 text-slate-500 hover:text-rose-600"><Trash2 size={16}/></button></div><label className="block text-sm font-medium">Description<textarea id={`quote-line-${index}-description`} rows={2} placeholder="Ex. Forfait déménagement selon la formule retenue" required maxLength={1000} value={line.description} onChange={e=>change(index,'description',e.target.value)} className={input}/></label><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Quantité<input id={`quote-line-${index}-quantity`} required type="number" min="0.001" max="10000" step="0.001" value={line.quantity} onChange={e=>change(index,'quantity',e.target.value)} className={input}/></label><label className="text-sm font-medium">Prix unitaire HT (€)<input id={`quote-line-${index}-price`} required type="number" min="0" max="1000000" step="0.01" value={line.unitPriceHT} onChange={e=>change(index,'unitPriceHT',e.target.value)} className={input}/></label></div></div>)}</div>
      <div className="quote-payment-fields grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Versement à la commande<select id="qd-paymentKind" value={document.fields.paymentKind||''} onChange={e=>setDocument({...document,fields:{...document.fields,paymentKind:e.target.value}})} className={input}><option value="">À préciser</option><option>Arrhes</option><option>Acompte</option></select></label><label className="text-sm font-medium">TVA applicable (%)<input id="quote-taxRate" type="number" min="0" max="100" step="0.01" placeholder="À renseigner" value={tax} onChange={e=>setTax(e.target.value)} className={input}/></label><label className="text-sm font-medium">{paymentLabel} (%)<input id="quote-depositRate" type="number" min="0" max="100" step="0.01" placeholder="À renseigner" value={deposit} onChange={e=>setDeposit(e.target.value)} className={input}/></label><label className="text-sm font-medium">Validité de la proposition<input id="quote-validUntil" aria-invalid={validityIssue?true:undefined} aria-describedby={validityIssue?'quote-validUntil-issue':undefined} type="date" min={document.fields.issueDate||undefined} value={validUntil} onChange={e=>setValidUntil(e.target.value)} className={input}/>{validityIssue&&<small className="quote-date-issue" id="quote-validUntil-issue">{validityIssue.message}</small>}</label></div>
      <label className="block text-sm font-medium">Précisions sur la prestation<textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={5000} rows={3} className={input}/></label>
      <div className="quote-price-summary rounded-2xl bg-slate-50 p-5"><dl className="space-y-3 text-sm">{[['Total HT',totals.amountHT],['TVA',totals.taxAmount],['Total TTC',totals.amountTTC],[paymentLabel,totals.depositAmount],['Solde prévu',totals.amountTTC!==null&&totals.depositAmount!==null?Math.round((totals.amountTTC-totals.depositAmount)*100)/100:null]].map(([label,amount])=><div key={String(label)} className={`flex justify-between gap-4 ${label==='Total TTC'?'border-t border-slate-200 pt-3 text-lg font-semibold':''}`}><dt>{label}</dt><dd>{money(amount as number|null)}</dd></div>)}</dl><p className="mt-4 text-xs text-slate-500">Montants calculés à partir des valeurs saisies. Le versement prévu ne constitue pas un paiement reçu.</p></div>
    </section></div><div id="quote-step-2" data-quote-step="2" hidden={step!==2} className="quote-wizard-panel"><CrmQuoteReadiness issues={readiness} busy={busy} onCorrect={correct}/><section className="quote-review"><p className="quote-editor-eyebrow">VOTRE PROPOSITION EN UN REGARD</p><h3>Vérifiez, puis enregistrez.</h3><dl><div><dt>Client</dt><dd>{document.fields.clientName||'À renseigner'}</dd></div><div><dt>Formule</dt><dd>{document.fields.formula||'À choisir'}</dd></div><div><dt>Prestations</dt><dd>{lines.length} ligne{lines.length>1?'s':''}</dd></div><div><dt>Total TTC</dt><dd>{money(totals.amountTTC)}</dd></div></dl><p>L’enregistrement conserve votre brouillon. L’envoi au client se prépare séparément.</p><button type="button" onClick={()=>goToStep(1)}>Revoir la formule et le prix</button></section><details className="quote-review-conditions"><summary>Garanties et conditions du devis</summary><QuoteDocumentFields part="conditions" value={document} onChange={value=>{setDocument(value);setDirty(true);}}/></details></div></fieldset>
    {error&&<div role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700"><p>{error}</p><button type="button" disabled={busy} onClick={async()=>{if(!window.confirm('Abandonner vos modifications et recharger la version enregistrée ?'))return;setBusy(true);try{await onReload();setError('');setDirty(false);}catch(e){setError(e instanceof Error?e.message:'Rechargement impossible.');}finally{setBusy(false);}}} className="mt-3 underline">Recharger la version enregistrée</button></div>}
    </form>
    <details className="quote-review-documents" open={prepareSaved||undefined} hidden={step!==2}><summary>Documents et envoi</summary>{dirty&&<p>Enregistrez vos modifications avant de télécharger ou envoyer les documents.</p>}<CrmDocumentDownloads id={draft.id} disabled={dirty||busy} autoPrepare={prepareSaved}/></details>
    <footer className="quote-editor-footer quote-editor-save-footer"><div><strong>{money(totals.amountTTC)} <small>TTC</small></strong><p>{dirty?'Modifications non enregistrées':'Brouillon enregistré'} · Aucun envoi</p></div><div className="quote-wizard-actions">{step>0&&<button type="button" disabled={busy} className="quote-wizard-back" onClick={()=>goToStep(step-1)}>Retour</button>}{step<2&&<button type="button" disabled={busy} className="quote-wizard-next" onClick={()=>goToStep(step+1)}>Continuer<ArrowRight size={16}/></button>}<button form="quote-editor-form" type={prepareSaved&&!dirty?'button':'submit'} onClick={prepareSaved&&!dirty?close:undefined} disabled={busy||!dirty&&!prepareSaved} className="flex items-center gap-2 rounded-xl bg-[#0082CA] px-5 py-3 text-sm font-semibold text-white">{prepareSaved&&!dirty?<X size={16}/>:!dirty?<Check size={16}/>:<Save size={16}/>} {busy?'Enregistrement…':prepareSaved&&!dirty?'Fermer':!dirty?'Enregistré':'Enregistrer'}</button>{step===2&&(!prepareSaved||dirty)&&<button form="quote-editor-form" type="submit" name="intent" value="prepare" disabled={busy||readiness.length>0} className="quote-save-prepare">Enregistrer et préparer l’envoi<ArrowRight size={16}/></button>}</div></footer>
  </dialog>;
}

