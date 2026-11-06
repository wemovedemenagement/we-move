import {useRef,useState} from 'react';
import {ArrowRight,CheckCircle2,RefreshCw} from 'lucide-react';
import {saveRequestFollowUp} from '../services/crmService';
import type {QuoteLead} from '../types/crm';
import './crmVisitNextStep.css';

export default function CrmVisitNextStep({lead,busy,dirty,onBusy,onSaved,onReload,onQuote}:{lead:QuoteLead;busy:boolean;dirty:boolean;onBusy:(value:boolean)=>void;onSaved:(lead:QuoteLead)=>void;onReload:()=>Promise<void>;onQuote:()=>void}){
 const lock=useRef(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const disabled=busy||dirty;
 const complete=async()=>{
  if(disabled||lock.current||!window.confirm('Confirmez-vous que la tâche de suivi de cette visite est terminée ? La visite et son relevé seront conservés. Aucun devis ne sera envoyé.'))return;
  lock.current=true;onBusy(true);setError('');setNotice('');
  try{const saved=await saveRequestFollowUp(lead.id,{revision:lead.followUpRevision||0,expectedUpdatedAt:lead.updatedAt,completeVisit:true});onSaved(saved);setNotice('Suivi de visite terminé. Le relevé reste conservé.');}
  catch(e){setError(e instanceof Error?e.message:'Clôture du suivi impossible.');}
  finally{lock.current=false;onBusy(false);}
 };
 const reload=async()=>{if(busy||lock.current)return;if(dirty&&!window.confirm('Actualiser la visite et remplacer votre saisie uniquement si la lecture du dossier réussit ? Aucun suivi ne sera clôturé.'))return;lock.current=true;onBusy(true);try{await onReload();}catch(e){setError(e instanceof Error?e.message:'Actualisation impossible.');}finally{lock.current=false;onBusy(false);}};
 if(lead.visitStatus!=='effectuee'||['termine','refuse'].includes(lead.status))return null;
 return <section className="visit-next-step" aria-label="Après la visite"><header><CheckCircle2 size={21}/><div><h3>La visite est enregistrée</h3><p>Passez à la proposition, sans ressaisir les informations du dossier.</p></div></header>
  {disabled&&<p>Enregistrez vos modifications avant de poursuivre.</p>}
  {notice&&<p role="status">{notice}</p>}
  {lead.nextAction?.type==='visite'?<div className="visit-next-followup"><p>La tâche de suivi « Visite » est encore ouverte.</p><button type="button" className="crm-quiet-action" disabled={disabled||!!error} onClick={()=>void complete()}>Clôturer le suivi de visite</button></div>:<p>{lead.nextAction?'Votre autre tâche de suivi est conservée.':'Aucune tâche de visite à clôturer.'}</p>}
  {error&&<div role="alert"><p>{error}</p><button type="button" className="crm-quiet-action" disabled={busy} onClick={()=>void reload()}><RefreshCw size={14}/>Actualiser le dossier de visite</button></div>}
  <p>Un nouveau devis reprend les coordonnées, le volume retenu, les accès relevés et la formule choisie. Un devis existant reste inchangé. Les informations manquantes seront signalées dans le devis.</p>
  <button type="button" className="requests-primary" disabled={disabled||!!error} onClick={onQuote}>Préparer le devis<ArrowRight size={15}/></button>
 </section>;
}
