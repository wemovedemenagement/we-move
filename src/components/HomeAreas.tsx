import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from '../router';

export function HomeAreas() {
  return <section className="home-areas wm-container" aria-labelledby="home-areas-title">
    <header>
      <div><p className="eyebrow">VOTRE DÉMÉNAGEMENT, SUR LE TERRAIN</p><h2 id="home-areas-title">Paris et les villes voisines.<br /><span>Préparons vos deux adresses.</span></h2></div>
      <p className="home-areas-origin"><MapPin size={20} strokeWidth={1.4} aria-hidden="true" /><span>Notre point de départ : <strong>Paris 15ᵉ.</strong><br />Les accès se précisent au départ comme à l’arrivée.</span></p>
    </header>
    <div className="home-areas-grid">
      <article><p className="eyebrow">PARIS · PETITE ET GRANDE COURONNE</p><h3>Votre secteur en Île-de-France</h3><p>Du centre de Paris aux communes de petite et de grande couronne, repérez votre secteur et les informations utiles pour préparer le trajet.</p><Link className="text-link" href="/secteurs/">Voir les arrondissements et les départements <ArrowUpRight size={17} aria-hidden="true" /></Link></article>
      <article><p className="eyebrow">HAUTS-DE-SEINE · 92100</p><h3>Un projet à Boulogne-Billancourt ?</h3><p>Logement, bureaux ou quelques meubles : préparez les étages, les accès et le stationnement pour faire étudier votre déménagement dans la commune.</p><Link className="text-link" href="/demenagement-boulogne-billancourt/">Déménagement à Boulogne-Billancourt <ArrowUpRight size={17} aria-hidden="true" /></Link></article>
    </div>
  </section>;
}
