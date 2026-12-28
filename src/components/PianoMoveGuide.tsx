import { ArrowUpRight, Piano } from 'lucide-react';
import { Link } from '../router';

export function PianoMoveGuide() {
  return <section className="piano-move-guide wm-container" aria-labelledby="piano-move-guide-title">
    <div className="piano-move-heading"><span className="piano-move-icon"><Piano size={32} strokeWidth={1.3}/></span><div><p className="eyebrow">AVANT NOTRE PREMIER ÉCHANGE</p><h2 id="piano-move-guide-title">Droit ou à queue.<br/><em>Chaque instrument se prépare.</em></h2></div></div>
    <div className="piano-move-types">
      <article><span>01 / PIANO DROIT</span><h3>Identifier le modèle et son encombrement.</h3><p>Indiquez la marque et le modèle, puis les dimensions connues de l’instrument. Précisez le poids s’il est documenté et les particularités visibles. Une référence du fabricant aide l’équipe à vérifier ces informations.</p><p>Décrivez aussi sa position actuelle et la pièce où il doit être installé, avec les passages entre le véhicule et chaque emplacement.</p></article>
      <article><span>02 / PIANO À QUEUE</span><h3>Faire préciser la préparation nécessaire.</h3><p>Communiquez le modèle et les dimensions, ainsi que les particularités connues de l’instrument. Signalez les accessoires à transporter séparément et les consignes disponibles auprès de votre professionnel habituel.</p><p>Les opérations de préparation et le conditionnement doivent être étudiés avec l’équipe : ils ne se déduisent pas du seul intitulé « piano à queue ».</p></article>
    </div>
    <div className="piano-move-project"><div><p className="eyebrow">DEUX ADRESSES À ÉTUDIER</p><h3>Le trajet commence avant le camion.</h3><p>À Paris comme en Île-de-France, précisez les étages, les portes, les escaliers, les ascenseurs et la distance de portage aux deux adresses. Une ouverture ou un monte-charge disponible ne suffit pas à valider le passage : la solution doit être compatible avec l’instrument et l’ensemble du cheminement.</p></div><Link className="wm-button" href="/devis/?projet=D%C3%A9m%C3%A9nagement%20de%20piano">Décrire mon piano et ses accès <ArrowUpRight size={17}/></Link></div>
  </section>;
}
