import {missionPhoneLink} from '../../shared/missionFieldSheet.mjs';
import {actionLabels} from '../../shared/followUp.mjs';
import {useUnsavedChanges} from '../hooks/useUnsavedChanges';
import CrmDossierDetails from './CrmDossierDetails';

import CrmFollowUp from './CrmFollowUp';
import { useEffect, useRef, useState } from 'react';
import { X, Phone, Mail, MapPin, CalendarDays, Box, Pencil, ArrowRight, Clock, MessageSquare, ChevronDown } from 'lucide-react';
import type { QuoteLead, FollowUpUpdate } from '../types/crm';
import { channelName, requestStatus, requestDate } from './CrmRequests';

type Props={onAgreement?:()=>void;currentMemberId?:string|null;onDocuments:()=>void;lead:QuoteLead;onMove:()=>void;onInvoice:()=>void;canInvoice:boolean;onClose:()=>void;onEdit:()=>void;onVisit:()=>void;onQuote:()=>void;onSaveFollowUp:(payload:FollowUpUpdate)=>Promise<void>;onReloadFollowUp:()=>Promise<QuoteLead>};
export default function CrmRequestSummary({lead,onClose,onEdit,onVisit,onQuote,onSaveFollowUp,onReloadFollowUp,onMove,onInvoice,canInvoice,onDocuments,currentMemberId,onAgreement}:Props){

  const [dirty,setDirty]=useState(false);
  const [saving,setSaving]=useState(false);
  const [reloading,setReloading]=useState(false),[reloadError,setReloadError]=useState(''),[reloadNotice,setReloadNotice]=useState(''),[followUpReset,setFollowUpReset]=useState(0);
  const reloadLock=useRef(false);
  const reloadMessage=useRef<HTMLParagraphElement>(null);
  useEffect(()=>{if(reloadError||reloadNotice)reloadMessage.current?.focus();},[reloadError,reloadNotice]);
  useUnsavedChanges(dirty||saving||reloading);
  const leave=(action:()=>void)=>{if(saving||reloadLock.current)return;if(!dirty||window.confirm('Quitter sans enregistrer le suivi ?'))action();};
  const reloadFollowUp=async()=>{
    if(saving||reloadLock.current)return;
    if(dirty&&!window.confirm('Recharger le suivi enregistré et remplacer votre saisie seulement si sa lecture réussit ? Aucune modification ne sera enregistrée.'))return;
    reloadLock.current=true;setReloading(true);setReloadError('');setReloadNotice('');
    try{await onReloadFollowUp();setFollowUpReset(value=>value+1);setDirty(false);setReloadNotice('Suivi rechargé. Aucune modification enregistrée.');}
    catch(e){setReloadError(e instanceof Error?e.message:'Lecture du suivi impossible. Votre saisie est conservée.');}
    finally{reloadLock.current=false;setReloading(false);}
  };
  const dialog=useRef<HTMLDialogElement>(null);
  const followPanel=useRef<HTMLDetailsElement>(null);
  const projectPanel=useRef<HTMLDetailsElement>(null);
  const reveal=(panel:HTMLDetailsElement|null,selector:string)=>{
    if(!panel)return;
    panel.open=true;
    requestAnimationFrame(()=>{panel.scrollIntoView({block:'start',behavior:'smooth'});panel.querySelector<HTMLElement>(selector)?.focus({preventScroll:true});});
  };
  useEffect(()=>{dialog.current?.showModal();},[]);
  return <dialog ref={dialog} className="request-sheet" aria-labelledby="request-sheet-title" onCancel={event=>{event.preventDefault();leave(onClose);}}>
    <header className="request-sheet-header"><div><h2 id="request-sheet-title">{lead.fullName}</h2><p>{channelName(lead.source)} · Reçue le {requestDate(lead.createdAt)}</p></div><button onClick={()=>leave(onClose)} aria-label="Fermer la fiche" className="request-icon-button"><X size={20}/></button></header>
    <div className="request-sheet-body">
      <div className="request-sheet-status"><span className="request-status" data-new={lead.status==='nouveau'}>{requestStatus[lead.status]}</span><button onClick={()=>leave(onEdit)}><Pencil size={14}/>Modifier les informations</button></div>

      <CrmDossierDetails onAgreement={onAgreement?()=>leave(onAgreement):undefined} onDocuments={()=>leave(onDocuments)} id={lead.id} version={lead.updatedAt} onVisit={()=>leave(onVisit)} onEdit={()=>leave(onEdit)} onFollowUp={()=>reveal(followPanel.current,'select')} onContact={()=>reveal(followPanel.current,'.request-contact-cards a, select')} onQuote={()=>leave(onQuote)} onMove={()=>leave(onMove)} onInvoice={()=>leave(onInvoice)} canInvoice={canInvoice}/>
      {(reloadError||reloadNotice)&&<p ref={reloadMessage} tabIndex={-1} role={reloadError?'alert':'status'} className={`text-sm ${reloadError?'text-rose-700':''}`}>{reloadError||reloadNotice}</p>}
      <details ref={followPanel} className="dossier-disclosure"><summary><span className="dossier-disclosure-icon"><Clock size={18}/></span><span><strong>Échanges et suivi</strong><small>{dirty?'Modifications non enregistrées':lead.nextAction?`${actionLabels[lead.nextAction.type]} · ${requestDate(lead.nextAction.dueDate)}`:'Prochaine action à définir'} · {lead.assigneeName||'Non attribué'}</small></span><ChevronDown size={18}/></summary><div className="dossier-disclosure-content"><section className="request-detail-section"><h3>Joindre le client</h3><div className="request-contact-cards">{missionPhoneLink(lead.phone)&&<a href={missionPhoneLink(lead.phone)||undefined}><Phone size={18}/><span><small>Téléphone</small><strong>{lead.phone}</strong></span><ArrowRight size={16}/></a>}{lead.email&&<a href={'mailto:'+lead.email}><Mail size={18}/><span><small>E-mail</small><strong>{lead.email}</strong></span><ArrowRight size={16}/></a>}</div></section><CrmFollowUp currentMemberId={currentMemberId} key={followUpReset} allowContact disabled={reloading} onReload={()=>void reloadFollowUp()} lead={lead} onSave={onSaveFollowUp} onDirtyChange={setDirty} onBusyChange={setSaving}/></div></details><details ref={projectPanel} className="dossier-disclosure"><summary><span className="dossier-disclosure-icon"><MapPin size={18}/></span><span><strong>Coordonnées et projet</strong><small>Adresses complètes, accès et précisions du client</small></span><ChevronDown size={18}/></summary><div className="dossier-disclosure-content">
      <section className="request-detail-section"><h3>Le projet <span>{lead.projectType==='entreprise'?'Entreprise':'Particulier'}</span></h3><div className="request-journey"><div><i/><span><small>ADRESSE DE DÉPART</small><strong>{lead.departureAddress||'À préciser avec le client'}</strong><p>Étage : {lead.departureFloor||'À préciser'}</p></span></div><div><i/><span><small>ADRESSE D’ARRIVÉE</small><strong>{lead.arrivalAddress||'À préciser avec le client'}</strong><p>Étage : {lead.arrivalFloor||'À préciser'}</p></span></div></div><div className="request-project-facts"><div><CalendarDays size={17}/><span><small>Date souhaitée</small><strong>{requestDate(lead.moveDate)}</strong></span></div><div><Box size={17}/><span><small>Volume</small><strong>{!lead.unknownVolume&&lead.volume?lead.volume+' m³':'À estimer'}</strong></span></div></div>{(lead.storageRequired||lead.liftRequired)&&<p className="request-options">{[lead.storageRequired&&'Garde-meubles demandé',lead.liftRequired&&'Monte-meubles demandé'].filter(Boolean).join(' · ')}</p>}{lead.notes&&<div className="request-project-notes"><MessageSquare size={16}/><p>{lead.notes}</p></div>}{lead.sourceDetail&&<p className="request-source-detail">Précision sur l’origine : {lead.sourceDetail}</p>}</section>
      </div></details><p className="request-full-reference">Référence complète : {lead.id}</p>
    </div>
    <footer className="request-sheet-footer"><span aria-live="polite">{reloading?'Lecture du suivi…':saving?'Enregistrement…':dirty?'Modifications non enregistrées':'Informations enregistrées dans votre dossier'}</span><button disabled={reloading||saving} onClick={()=>leave(onClose)}>Fermer</button></footer>
  </dialog>;
}
