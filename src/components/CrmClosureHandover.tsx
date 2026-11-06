import {ArrowRight,ClipboardCheck} from 'lucide-react';
import type {MoveClosure} from '../services/crmService';
import {closurePendingReasons} from '../../shared/closureGuidance.mjs';
import {missionLocalTime} from '../../shared/missionFieldSheet.mjs';
import './crmClosureHandover.css';

export default function CrmClosureHandover({closure,disabled,dirty,onInvoice}:{closure:MoveClosure;disabled:boolean;dirty:boolean;onInvoice?:()=>void}){
 const reasons=closurePendingReasons(closure) as string[],pending=!!closure.followUp.trim()&&!closure.resolved;
 return <section className="closure-handover" aria-label="Après l’intervention"><header><ClipboardCheck size={20}/><div><h3>Le retour d’intervention est enregistré</h3><p>Dernier compte rendu sauvegardé · horaires de Paris</p></div></header><dl><div><dt>Début réel</dt><dd>{missionLocalTime(closure.actualStart)}</dd></div><div><dt>Fin réelle</dt><dd>{missionLocalTime(closure.actualEnd)}</dd></div><div><dt>Lettre de voiture signée</dt><dd>{closure.letterReceived?'Réception enregistrée':'Réception à suivre'}</dd></div></dl>
  {!!reasons.length&&<details className="closure-handover-reasons" open><summary>Points signalés dans le compte rendu</summary><ul>{reasons.map(reason=><li key={reason}>{reason}</li>)}</ul></details>}
  {closure.followUp.trim()&&<div className="closure-handover-followup" data-pending={pending}><strong>{pending?'Une action reste à traiter':'Action déclarée traitée'}</strong><p>{closure.followUp}</p><small>{closure.owner} · échéance {missionLocalTime(closure.due)}</small></div>}
  {dirty&&<p role="status">Enregistrez ou annulez les modifications du compte rendu avant de poursuivre.</p>}
  {onInvoice&&<><p>Vérifiez la version du devis et les montants dans la préparation. Cette ouverture ne crée ni n’envoie de facture et ne termine aucune action de suivi.</p><button type="button" className="requests-primary" disabled={disabled||dirty} onClick={onInvoice}>Préparer la facture<ArrowRight size={15}/></button></>}
 </section>;
}
