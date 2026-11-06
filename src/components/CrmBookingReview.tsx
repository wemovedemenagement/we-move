import {CalendarDays,Truck,Users,ArrowRight} from 'lucide-react';
import type {CrmResource} from '../services/crmService';
import './crmBookingReview.css';

type SummaryProps={start:string;end:string;resources:CrmResource[];valid:boolean;dirty:boolean;reserved:boolean;disabled:boolean;onJump:(id:string)=>void};
const time=(value:string)=>value?`${value.slice(8,10)}/${value.slice(5,7)}/${value.slice(0,4)} à ${value.slice(11)}`:'À choisir';
export function CrmBookingOverview({start,end,resources,valid,dirty,reserved,disabled,onJump}:SummaryProps){
 const groups=[{id:'slot',label:'Créneau',icon:CalendarDays,value:valid?`${time(start)} → ${time(end)}`:'Début et fin à choisir'},...(['vehicle','person'] as const).map(kind=>({id:'team',label:kind==='vehicle'?'Véhicules':'Équipe',icon:kind==='vehicle'?Truck:Users,value:resources.filter(r=>r.kind===kind).map(r=>r.name).join(', ')||'À affecter'}))];
 return <section className="booking-overview" aria-label="Résumé de la réservation"><header><h3>Votre réservation en un coup d’œil</h3><span>{dirty?'Saisie non enregistrée':reserved?'Réservation enregistrée':'Aucune réservation enregistrée'}</span></header><div>{groups.map((row,i)=><button key={i} type="button" disabled={disabled} onClick={()=>onJump('mission-'+row.id)}><row.icon size={18}/><span><strong>{row.label}</strong><small>{row.value}</small></span><ArrowRight size={15}/></button>)}</div><p>Le créneau et les moyens restent à confirmer ensemble avant leur enregistrement.</p></section>;
}

export default function CrmBookingReview({start,end,resources,capacityWarning,preparation,agreementLabel,updating,disabled,onConfirm,onBack}:{start:string;end:string;resources:CrmResource[];capacityWarning:string;preparation:string[];agreementLabel:string;updating:boolean;disabled:boolean;onConfirm:()=>void;onBack:()=>void}){
 return <section id="mission-booking-review" className="booking-confirmation" tabIndex={-1} aria-label="Vérifier la réservation"><p className="booking-review-eyebrow">AVANT DE CONFIRMER</p><h3>{updating?'Vérifiez les modifications':'Vérifiez votre réservation'}</h3><p>{agreementLabel}</p><dl><div><dt>Début · heure de Paris</dt><dd>{time(start)}</dd></div><div><dt>Fin · heure de Paris</dt><dd>{time(end)}</dd></div></dl><ul className="booking-review-resources">{resources.map(resource=><li key={resource.id}><strong>{({vehicle:'Véhicule',person:'Équipier',lift:'Monte-meubles'})[resource.kind]}</strong><span>{resource.name}</span></li>)}</ul>
  {capacityWarning&&<p className="booking-review-warning">{capacityWarning}</p>}
  {preparation.length>0?<details><summary>{preparation.length} point{preparation.length>1?'s':''} de préparation à vérifier avant le départ</summary><ul>{preparation.map(label=><li key={label}>{label}</li>)}</ul></details>:<p>Les points de préparation sont renseignés. Vérifiez les consignes avec l’équipe avant le départ.</p>}
  <p>Les disponibilités seront contrôlées à nouveau à l’enregistrement. Cette réservation ne confirme pas que tous les préparatifs sont terminés.</p><div className="booking-review-actions"><button type="button" className="crm-quiet-action" disabled={disabled} onClick={onBack}>Revenir aux choix</button><button type="button" className="requests-primary" disabled={disabled} onClick={onConfirm}>{updating?'Confirmer les modifications':'Confirmer la réservation'}<ArrowRight size={15}/></button></div>
 </section>;
}
