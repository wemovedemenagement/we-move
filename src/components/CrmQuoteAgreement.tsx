import {useEffect,useRef,useState} from 'react';
import {X,RefreshCw,ArrowRight} from 'lucide-react';
import CrmMissionAgreement from './CrmMissionAgreement';
import {fetchCrmDossier,type CrmDossier} from '../services/crmService';
import type {QuoteLead} from '../types/crm';
import {useUnsavedChanges} from '../hooks/useUnsavedChanges';
import './crmQuoteAgreement.css';

export default function CrmQuoteAgreement({id,onClose,onSaved,onQuote,onPlan,onDossier}:{id:string;onClose:()=>void;onSaved:(lead:QuoteLead)=>void;onQuote:(lead:QuoteLead)=>void;onPlan:(lead:QuoteLead)=>void;onDossier:(lead:QuoteLead)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),alive=useRef(true),readLock=useRef(false),generation=useRef(0);
 const [data,setData]=useState<CrmDossier|null>(null),[reading,setReading]=useState(true),[readError,setReadError]=useState(''),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[reset,setReset]=useState(0),[notice,setNotice]=useState('');
 useUnsavedChanges(dirty||busy);
 const load=async()=>{
  if(readLock.current)return;readLock.current=true;const token=++generation.current;setReading(true);setReadError('');
  try{const result=await fetchCrmDossier(id);if(result.lead.id!==id||result.quote&&(result.quote.id!==id||result.quote.leadId!==id))throw new Error('Le devis reçu ne correspond pas au dossier demandé.');if(alive.current&&token===generation.current){setData(result);setReset(value=>value+1);setDirty(false);setNotice('');}}
  catch(e){if(alive.current&&token===generation.current)setReadError(e instanceof Error?e.message:'Lecture du dossier impossible.');}
  finally{if(token===generation.current){readLock.current=false;if(alive.current)setReading(false);}}
 };
 useEffect(()=>{alive.current=true;dialog.current?.showModal();void load();return()=>{alive.current=false;generation.current++;readLock.current=false;};},[id]);
 const leave=(action:()=>void)=>{if(busy)return;if(!dirty||window.confirm('Quitter sans enregistrer la saisie de cet accord ?'))action();};
 const reload=()=>{if(busy||readLock.current)return;if(dirty&&!window.confirm('Recharger le dossier et remplacer la saisie seulement si sa lecture réussit ? Aucun accord ne sera enregistré.'))return;void load();};
 return <dialog ref={dialog} className="crm-request-dialog crm-quote-agreement" aria-labelledby="quote-agreement-title" onCancel={event=>{event.preventDefault();leave(onClose);}}>
  <header className="quote-agreement-header"><div><p>ACCORD CLIENT</p><h2 id="quote-agreement-title">Confirmer la version acceptée</h2>{data&&<span>{data.lead.fullName}</span>}</div><button type="button" disabled={busy} aria-label="Fermer l’accord client" onClick={()=>leave(onClose)}><X size={20}/></button></header>
  {reading&&<p role="status">Lecture du dossier et du devis…</p>}
  {readError&&<p role="alert">{readError} Votre saisie reste conservée.</p>}
  <button type="button" className="crm-quiet-action" disabled={reading||busy} onClick={reload}><RefreshCw size={14}/>Actualiser le dossier de l’accord</button>
  {notice&&<p role="status" className="quote-agreement-notice">{notice}</p>}
  {data&&<>
   {['refuse','termine'].includes(data.lead.status)&&<p role="status">Dossier clôturé : aucun nouvel accord ne peut être enregistré.</p>}
   {!data.quote&&<p>Aucun devis enregistré. Préparez votre proposition avant de confirmer une version.</p>}
   <CrmMissionAgreement key={reset} initiallyOpen dossier={data} booking={null} canEdit disabled={reading||!!readError||busy} onDirty={setDirty} onBusy={setBusy} onQuote={()=>leave(()=>onQuote(data.lead))} onReview={target=>leave(()=>target==='quote'?onQuote(data.lead):onDossier(data.lead))} onSaved={result=>{setData({...data,lead:result.lead,quote:result.quote,acceptance:result.acceptance,acceptanceHistory:[result.quote.clientAcceptance!,...(data.acceptanceHistory||[])].slice(0,20)});setDirty(false);setNotice(`Accord enregistré · version ${result.acceptance.quoteRevision}. Le dossier est accepté.`);onSaved(result.lead);}}/>
  </>}
  <footer className="quote-agreement-footer"><button type="button" className="crm-quiet-action" disabled={busy} onClick={()=>leave(onClose)}>Fermer</button>{data?.acceptance&&data.lead.status==='confirme'&&<button type="button" className="requests-primary" disabled={busy||reading||!!readError} onClick={()=>leave(()=>onPlan(data.lead))}>Planifier le déménagement<ArrowRight size={15}/></button>}</footer>
 </dialog>;
}
