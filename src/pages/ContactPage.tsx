/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { ArrowUpRight, Calculator, Clock3, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from '../router';

export function ContactPage() {
  return <div className="contact-public">
    <section className="wm-container contact-intro">
      <p className="eyebrow">UNE QUESTION. UN PROJET. PARLONS-EN.</p>
      <h1>Contactez We Move.<br/><em>Votre déménagement commence ici.</em></h1>
      <p>Un déménagement à Paris ou en Île-de-France, un transfert de bureaux ou un besoin de stockage ? Choisissez le moyen de contact adapté pour présenter votre projet à l’équipe.</p>
    </section>
    <section className="wm-container contact-options" aria-label="Contacter We Move">
      <article className="contact-option">
        <span className="contact-option-icon"><Phone size={25} strokeWidth={1.4}/></span>
        <p className="eyebrow">POUR EN PARLER</p><h2>Par téléphone</h2>
        <p>Une question sur les prestations, les accès ou l’organisation de votre déménagement ?</p>
        <a className="contact-number" href="tel:0173743690">01 73 74 36 90 <ArrowUpRight size={19}/></a>
        <div className="contact-hours"><Clock3 size={15}/><p>Du lundi au vendredi : 08h00 – 19h00<br/>Samedi : 09h00 – 17h00</p></div>
      </article>
      <article className="contact-option">
        <span className="contact-option-icon"><Mail size={25} strokeWidth={1.4}/></span>
        <p className="eyebrow">POUR NOUS ÉCRIRE</p><h2>Par courriel</h2>
        <p>Pour un renseignement ou le suivi d’un devis, précisez votre nom et la référence du dossier si vous en avez une.</p>
        <a className="text-link contact-email" href="mailto:contact@we-move.fr">contact@we-move.fr <ArrowUpRight size={17}/></a>
        <p className="contact-note">Ce lien ouvre votre messagerie. Vous pourrez rédiger et envoyer votre courriel depuis celle-ci.</p>
      </article>
      <article className="contact-option contact-option-quote">
        <span className="contact-option-icon"><FileText size={25} strokeWidth={1.4}/></span>
        <p className="eyebrow">POUR CHIFFRER VOTRE PROJET</p><h2>Demander un devis</h2>
        <p>Renseignez vos adresses, votre inventaire et vos besoins dans notre formulaire dédié pour préparer une proposition adaptée.</p>
        <Link className="wm-button" href="/devis/">Préparer mon devis <ArrowUpRight size={17}/></Link>
        <p className="contact-note">Devis gratuit · Sans engagement</p>
      </article>
    </section>
    <section className="contact-project"><div className="wm-container contact-project-inner">
      <div><p className="eyebrow">AVANT NOTRE ÉCHANGE</p><h2>Les bons repères,<br/><em>pour avancer ensemble.</em></h2><p>Réunissez les adresses de départ et d’arrivée, les étages, les particularités d’accès et les dates envisagées. Un inventaire des meubles et cartons aide à préciser les moyens nécessaires.</p></div>
      <div className="contact-resources">
        <Link href="/volume/"><Calculator size={23} strokeWidth={1.4}/><span><strong>Estimer mon volume en m³</strong><small>Un calcul indicatif, pièce par pièce.</small></span><ArrowUpRight size={18}/></Link>
        <Link href="/secteurs/"><MapPin size={23} strokeWidth={1.4}/><span><strong>Consulter nos secteurs d’intervention</strong><small>Paris, Île-de-France et trajets à étudier.</small></span><ArrowUpRight size={18}/></Link>
        <Link href="/services/"><FileText size={23} strokeWidth={1.4}/><span><strong>Choisir les prestations utiles</strong><small>Logement, bureaux, stockage ou monte-meubles.</small></span><ArrowUpRight size={18}/></Link>
      </div>
    </div></section>
    <section className="wm-container contact-answers" aria-labelledby="contact-questions">
      <div><p className="eyebrow">FAISONS SIMPLE</p><h2 id="contact-questions">Avant de nous contacter.</h2></div>
      <div>
        <details><summary>Comment obtenir un devis de déménagement à Paris ?</summary><p>Utilisez le formulaire de devis pour transmettre vos adresses, dates et besoins. Si vous ne connaissez pas le volume, vous pouvez le préciser avec l’équipe. Le prix dépend de l’inventaire, des accès et des prestations retenues.</p><Link className="text-link" href="/devis/">Commencer ma demande de devis <ArrowUpRight size={15}/></Link></details>
        <details><summary>Comment poser une question sur un devis déjà reçu ?</summary><p>Appelez-nous ou écrivez à contact@we-move.fr avec votre nom et la référence du devis. Indiquez les points à éclaircir ou les changements de votre projet pour que l’équipe puisse vous orienter.</p><a className="text-link" href="mailto:contact@we-move.fr">Écrire à l’équipe We Move <ArrowUpRight size={15}/></a></details>
        <details><summary>Faut-il envoyer des documents pour un premier renseignement ?</summary><p>Commencez par les informations utiles au projet : mobilier, accès, dates et prestations souhaitées. Les éventuelles photos ou précisions complémentaires se conviennent ensuite avec l’équipe. N’envoyez pas de documents personnels sensibles pour un simple renseignement.</p><Link className="text-link" href="/demenagement-particuliers/">Préparer un déménagement de particulier <ArrowUpRight size={15}/></Link></details>
      </div>
    </section>
  </div>;
}
