import { ArrowDown, ArrowUpRight, Check, ChevronDown, MapPin, Phone } from 'lucide-react';
import { Link } from '../router';

const quote = '/devis/?dep=Boulogne-Billancourt%2092100';
const preparation = [
  ['L’adresse de chargement', 'Précisez le numéro de rue, le bâtiment, l’étage et l’entrée réellement utilisée. Une adresse donnant sur rue peut aussi nécessiter un passage par une cour ou un parking. Mesurez les portes, la cabine d’ascenseur et les meubles qui voyagent sans démontage.'],
  ['Le chemin entre le camion et le logement', 'Repérez la distance de portage, les marches, les barrières et les accès privés. Pour un parking en sous-sol, transmettez la hauteur maximale affichée et les conditions d’entrée. Faites préciser les créneaux de livraison et l’utilisation de l’ascenseur avec le gardien ou le gestionnaire.'],
  ['L’arrivée, même à quelques rues', 'Un déménagement à l’intérieur de Boulogne-Billancourt reste une opération à deux adresses. Préparez aussi les accès du nouveau logement et la disponibilité des clés. Pour un trajet vers Paris, une autre commune ou une autre région, indiquez les contraintes propres à la destination.'],
];
const questions = [
  ['Comment préparer le stationnement du camion ?', 'Relevez l’emplacement envisagé et sa longueur disponible, puis consultez les informations de la Ville. Les démarches, les délais, la signalisation et les éventuels frais doivent être confirmés avant l’intervention. Précisez avec We Move qui effectue les démarches et ce qui est inclus dans la proposition ; une place libre le jour du repérage ne constitue pas une réservation.'],
  ['Quel est le prix d’un déménagement à Boulogne-Billancourt ?', 'Le devis dépend du volume, des deux adresses, des étages, du portage et des prestations retenues. Un studio avec un escalier difficile ne demande pas les mêmes moyens qu’un logement accessible directement. Transmettez votre inventaire et vos dates pour obtenir une proposition détaillée, puis comparez les devis à périmètre égal.'],
  ['Peut-on déplacer seulement quelques meubles ?', 'Décrivez les biens, leurs dimensions et les accès. Un petit volume peut être étudié sans déménagement complet du logement. L’équipe confirme la faisabilité, les moyens nécessaires et le devis avant tout engagement.'],
  ['Et si mon canapé ne passe pas dans l’escalier ?', 'Envoyez les dimensions du meuble et des photos des portes, paliers et virages. Le démontage ou l’utilisation d’un monte-meubles peut être étudié selon le mobilier, la façade et l’emplacement disponible. Le recours au levage n’est pas automatique : ses conditions doivent être validées avant l’intervention.'],
  ['We Move possède-t-il une agence à Boulogne-Billancourt ?', 'Notre point de départ est Paris 15ᵉ. Boulogne-Billancourt fait partie de nos secteurs d’intervention ; cette page présente la préparation de votre déménagement dans la commune. Le calendrier et les prestations sont confirmés avec l’équipe.'],
];

export function BoulogneMovePage() {
  return <div className="specific-page">
    <section className="specific-hero">
      <div className="wm-container specific-hero-grid">
        <div>
          <p className="eyebrow">BOULOGNE-BILLANCOURT · 92100 · HAUTS-DE-SEINE</p>
          <h1>Déménagement à Boulogne-Billancourt.</h1>
          <p className="specific-intro">Un appartement à quitter, quelques meubles à transporter ou des bureaux à transférer ? Depuis Paris 15ᵉ, We Move étudie votre déménagement à Boulogne-Billancourt à partir de votre inventaire, des accès aux deux adresses et de votre calendrier.</p>
          <div className="specific-actions"><Link className="wm-button" href={quote}>Préparer mon devis <ArrowUpRight size={18}/></Link><a className="text-link" href="#preparer-boulogne">Les accès à préparer <ArrowDown size={16}/></a></div>
          <small>Étude personnalisée · Devis gratuit · Sans engagement</small>
        </div>
        <aside className="specific-checklist">
          <span className="specific-emblem"><MapPin size={42} strokeWidth={1.2}/></span>
          <p className="eyebrow">VOTRE PREMIER REPÉRAGE</p>
          <h2>Deux adresses.<br/><em>Un projet bien préparé.</em></h2>
          <ul>{['Mobilier et cartons réellement transportés','Étages, ascenseur et passages mesurés','Emplacement du camion et distance de portage','Dates, remise des clés et contact sur place'].map(text=><li key={text}><Check size={17}/>{text}</li>)}</ul>
        </aside>
      </div>
    </section>
    <section id="preparer-boulogne" className="specific-preparation wm-container">
      <p className="eyebrow">DU LOGEMENT AU CAMION, PUIS À L’ARRIVÉE</p>
      <h2>Les accès comptent autant que le trajet.</h2>
      <div>{preparation.map(([title,text],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>
    <section className="specific-next">
      <div className="wm-container">
        <div><p className="eyebrow">LE QUARTIER NE REMPLACE PAS LE REPÉRAGE</p><h2>Du centre-ville<br/><em>au Trapèze.</em></h2></div>
        <div><p>Le Parchamp–Albert-Kahn, le centre-ville, le Pont de Sèvres ou le Trapèze : la localisation permet de situer votre projet, mais le numéro de rue et le cheminement dans l’immeuble déterminent les moyens à préparer. Partagez des photos de l’entrée, des paliers et du point de chargement, en évitant les visages et les codes d’accès.</p><p>Pour un emplacement sur la voie publique, consultez la rubrique stationnement de la Ville et faites confirmer la démarche correspondant à votre intervention. Un accès dans une copropriété se prépare aussi avec son gestionnaire.</p><a className="text-link" href="https://www.boulognebillancourt.com/mes-demarches/particuliers/stationnement">Stationnement : informations de la Ville <ArrowUpRight size={17}/></a><p><a className="seo-context-link" href="https://otbb.org/quartiers/">Situer les quartiers avec l’office de tourisme</a></p></div>
      </div>
    </section>
    <section className="specific-preparation wm-container">
      <p className="eyebrow">LES PRESTATIONS À DÉFINIR ENSEMBLE</p>
      <h2>Le bon service pour votre déménagement.</h2>
      <div>
        <article><span>01</span><h3>Un logement ou quelques meubles.</h3><p>Choisissez l’aide souhaitée pour les cartons, les objets fragiles et le démontage. Le contenu de la formule est précisé dans le devis.</p><Link className="text-link" href="/demenagement-particuliers/">Comparer les formules <ArrowUpRight size={16}/></Link><p><Link className="seo-context-link" href="/petit-demenagement/">Préparer un petit déménagement</Link></p></article>
        <article><span>02</span><h3>Des bureaux à transférer.</h3><p>Recensez les postes, les armoires et les archives. Préparez un plan de dépose et coordonnez les sauvegardes et la remise en service avec votre référent informatique.</p><Link className="text-link" href="/demenagement-entreprises/">Organiser le transfert de bureaux <ArrowUpRight size={16}/></Link></article>
        <article><span>03</span><h3>Des dates ou des accès décalés.</h3><p>Signalez un intervalle entre les deux logements ou un passage difficile avant l’établissement du devis. Les options se confirment selon la faisabilité et les disponibilités.</p><Link className="text-link" href="/stockage-garde-meubles/">Étudier un garde-meubles <ArrowUpRight size={16}/></Link><p><Link className="seo-context-link" href="/location-monte-meubles/">Prévoir un monte-meubles</Link></p></article>
      </div>
    </section>
    <section className="expertise-faq wm-container">
      <div><p className="eyebrow">VOS QUESTIONS À BOULOGNE-BILLANCOURT</p><h2>Les points à éclaircir<br/>avant de réserver.</h2><Link className="text-link" href="/volume/">Estimer mon volume en m³ <ArrowUpRight size={17}/></Link></div>
      <div>{questions.map(([question,answer])=><details key={question}><summary>{question}<ChevronDown size={19}/></summary><p>{answer}</p></details>)}</div>
    </section>
    <section className="specific-final wm-container"><div><p className="eyebrow">VOTRE DÉPART À BOULOGNE-BILLANCOURT</p><h2>Parlons de vos deux adresses.</h2><Link className="text-link" href="/secteurs/">Retrouver nos secteurs en Île-de-France <ArrowUpRight size={16}/></Link></div><div><Link className="wm-button" href={quote}>Demander mon devis <ArrowUpRight size={18}/></Link><a className="text-link" href="tel:0173743690"><Phone size={16}/>01 73 74 36 90</a></div></section>
  </div>;
}
