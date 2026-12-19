import { ArrowUpRight } from 'lucide-react';
import { Link } from '../router';

export function LongDistanceGuide() {
  return (
    <section className="long-distance-guide wm-container" aria-labelledby="long-distance-budget-title">
      <div>
        <p className="eyebrow">COMPRENDRE LE PRIX DE VOTRE DÉPART</p>
        <h2 id="long-distance-budget-title">Quel prix pour votre<br /><em>déménagement longue distance ?</em></h2>
        <p>Le prix d’un déménagement longue distance depuis Paris ou l’Île-de-France ne se résume pas à un tarif au kilomètre. Pour comparer les devis, partez du même inventaire, des mêmes adresses et des mêmes prestations.</p>
        <Link className="text-link" href="/devis/?projet=Longue%20distance">Demander mon devis longue distance <ArrowUpRight size={17} /></Link>
      </div>
      <div className="long-distance-budget-points">
        <article><span>01</span><h3>Le volume et la préparation</h3><p>Listez le mobilier et les cartons réellement transportés. Précisez qui prépare les objets fragiles, démonte les meubles et les remonte à destination : ces tâches définissent les moyens et le périmètre du devis.</p></article>
        <article><span>02</span><h3>Le trajet et les dates</h3><p>Indiquez les deux adresses et vos contraintes de départ et de livraison. Signalez les dates sur lesquelles vous avez de la souplesse ; l’équipe confirme l’organisation possible et les créneaux retenus.</p></article>
        <article><span>03</span><h3>Les accès et la transition</h3><p>Étages, ascenseurs, distance de portage et stationnement doivent être examinés aux deux logements. Si les clés ne sont pas disponibles à l’arrivée, faites préciser le stockage, la manutention et la livraison différée éventuels.</p></article>
      </div>
      <nav className="long-distance-resources" aria-label="Préparer mon déménagement longue distance">
        <Link href="/volume/">Estimer mon volume en m³ <ArrowUpRight size={16} /></Link>
        <Link href="/demenagement-particuliers/#formules">Comparer les formules de déménagement <ArrowUpRight size={16} /></Link>
        <Link href="/stockage-garde-meubles/">Prévoir un stockage entre deux logements <ArrowUpRight size={16} /></Link>
      </nav>
    </section>
  );
}
