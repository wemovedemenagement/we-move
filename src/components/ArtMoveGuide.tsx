import { ArrowUpRight, Frame, Shapes } from 'lucide-react';
import { Link } from '../router';

export function ArtMoveGuide() {
  return <section className="art-move-guide wm-container" aria-labelledby="art-move-guide-title">
    <div className="art-move-heading"><p className="eyebrow">TABLEAUX, SCULPTURES ET COLLECTIONS</p><h2 id="art-move-guide-title">Chaque pièce mérite<br/><em>sa propre préparation.</em></h2><p>Un tableau vitré et une sculpture avec un socle n’ont pas les mêmes points de vigilance. Décrivez les pièces séparément pour que l’équipe puisse déterminer les informations et les moyens à vérifier.</p></div>
    <div className="art-move-cards">
      <article><Frame size={29} strokeWidth={1.3}/><h3>Tableaux, cadres et vitrages</h3><p>Relevez les dimensions extérieures du cadre et signalez un verre de protection, des ornements ou une surface sensible. Précisez si le tableau est déjà décroché et si un emballage adapté est disponible.</p><ul><li>Format et parties saillantes à identifier.</li><li>Décrochage et remise en place à convenir.</li><li>Passage du tableau protégé à vérifier.</li></ul></article>
      <article><Shapes size={29} strokeWidth={1.3}/><h3>Sculptures et objets de collection</h3><p>Indiquez les matériaux, le poids documenté si vous le connaissez et les éléments qui dépassent. Décrivez le socle et les éventuelles pièces séparées, sans tenter un démontage ou une manutention pour les photographier.</p><ul><li>Éléments mobiles et fragilités à signaler.</li><li>Support et conditionnement existants à décrire.</li><li>Poids et cheminement à faire étudier.</li></ul></article>
    </div>
    <div className="art-move-budget"><div><p className="eyebrow">POUR UN DEVIS EXPLOITABLE</p><h3>Les pièces, les accès et la prestation.</h3><p>Depuis Paris ou l’Île-de-France, précisez aussi les deux adresses, les étages et les contraintes de calendrier. Le conditionnement, la manutention et le trajet doivent être examinés ensemble. Une exigence particulière se confirme avant l’engagement ; elle ne se déduit pas d’un intitulé de formule.</p></div><Link className="wm-button" href="/devis/?projet=%C5%92uvres%20d%E2%80%99art">Décrire les pièces à transporter <ArrowUpRight size={17}/></Link></div>
  </section>;
}
