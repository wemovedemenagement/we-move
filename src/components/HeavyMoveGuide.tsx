import { ArrowUpRight } from 'lucide-react';
import { Link } from '../router';

const objectDetails = [
  ['Coffre-fort', 'Marque et modèle connus, poids documenté, dimensions extérieures et fixations éventuelles. Précisez sa position dans le bâtiment et ce qui doit être prévu à destination.'],
  ['Table massive ou plateau en pierre', 'Dimensions du plateau et du piètement, matériau et éléments séparables connus. Signalez les parties fragiles et la configuration prévue pour le transport, sans entreprendre un démontage de repérage.'],
  ['Équipement professionnel', 'Référence, poids et dimensions documentés, éléments mobiles et branchements. Identifiez les interventions techniques à organiser avant l’enlèvement et après la livraison.'],
];

export function HeavyMoveGuide() {
  return <section className="heavy-move-guide wm-container" aria-labelledby="heavy-move-guide-title">
    <div className="heavy-move-overview"><div><p className="eyebrow">AVANT L’ÉTUDE DE MANUTENTION</p><h2 id="heavy-move-guide-title">Un objet lourd.<br/><em>Des repères précis.</em></h2><p>Le poids et le cheminement comptent autant que l’encombrement. Une fiche par objet aide à préparer l’échange : notez ce qui est connu et les informations qui restent à confirmer.</p></div><dl className="heavy-object-details">{objectDetails.map(([title,text],i)=><div key={title}><dt><span>0{i+1}</span>{title}</dt><dd>{text}</dd></div>)}</dl></div>
    <div className="heavy-move-brief"><div><p className="eyebrow">LES INFORMATIONS COMMUNES</p><h3>Du point de départ à la mise en place.</h3><ul><li>Les deux adresses et la date envisagée.</li><li>Les étages, passages, ascenseurs et distances de portage.</li><li>Les opérations attendues : préparation, transport et installation.</li></ul><p>Ces repères préparent l’étude ; la faisabilité et les moyens nécessaires se confirment avec l’équipe avant de retenir la prestation.</p></div><Link className="wm-button" href="/devis/?projet=Objets%20lourds">Décrire mon objet et ses accès <ArrowUpRight size={17}/></Link></div>
  </section>;
}
