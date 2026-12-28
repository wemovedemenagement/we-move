import { SPECIFIC_MOVES } from './specificMoves';
import { ARTICLE_CATALOG } from './articleCatalog';
import { articleSeo, SITE_URL } from './blogSeo';

export const SITE_PAGES: Record<string, { title: string; description: string; name: string; service?: string; areaServed?: string; noindex?: boolean }> = {
  '/': { name: 'Accueil', title: 'Déménagement à Paris et en Île-de-France | We Move', description: 'Déménagement de particuliers et d’entreprises à Paris et en Île-de-France, garde-meubles et monte-meubles. Préparez votre projet avec We Move : devis gratuit.' },
  '/services/': { name: 'Services', title: 'Services de déménagement à Paris et en Île-de-France | We Move', description: 'Choisissez vos services de déménagement à Paris et en Île-de-France : particuliers, bureaux, garde-meubles et monte-meubles. Préparez votre devis personnalisé.' },
  '/demenagement-particuliers/': { name: 'Déménagement de particuliers', service: 'Déménagement de particuliers', title: 'Déménagement de particuliers à Paris et en IDF | We Move', description: 'Comparez les formules Économique, Économique +, Confort et Premium pour votre déménagement à Paris et en Île-de-France. Demandez votre devis gratuit.' },
  '/demenagement-entreprises/': { name: 'Déménagement d’entreprises', service: 'Transfert de bureaux et déménagement d’entreprises', title: 'Déménagement de bureaux à Paris et en IDF | We Move', description: 'Préparez votre transfert de bureaux à Paris et en Île-de-France : mobilier, informatique, archives, accès et calendrier. Demandez votre devis entreprise personnalisé.' },
  '/stockage-garde-meubles/': { name: 'Stockage et garde-meubles', service: 'Stockage et garde-meubles', title: 'Garde-meubles à Paris et en Île-de-France | We Move', description: 'Préparez votre garde-meubles pour un déménagement à Paris ou en Île-de-France : volume, durée, prix, transport et restitution. Demandez votre devis personnalisé.' },
  '/location-monte-meubles/': { name: 'Location de monte-meubles', service: 'Location de monte-meubles', title: 'Location de monte-meubles à Paris et en IDF | We Move', description: 'Location de monte-meubles avec technicien à Paris et en Île-de-France. Mobilier, accès, durée et autorisation : préparez votre intervention et demandez un devis.' },
  '/secteurs/': { name: 'Secteurs d’intervention', title: 'Déménagement en Île-de-France : nos secteurs | We Move', description: 'Retrouvez nos secteurs de déménagement : Paris, Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne, Yvelines, Essonne, Val-d’Oise et Seine-et-Marne.' },
  '/demenagement-boulogne-billancourt/': { name: 'Déménagement à Boulogne-Billancourt', service: 'Déménagement de particuliers et transfert de bureaux à Boulogne-Billancourt', areaServed: 'Boulogne-Billancourt', title: 'Déménagement à Boulogne-Billancourt (92100) | We Move', description: 'Préparez votre déménagement à Boulogne-Billancourt : logement, bureaux, accès et stationnement. We Move étudie votre projet depuis Paris 15ᵉ. Devis gratuit.' },
  '/qui-sommes-nous/': { name: 'À propos de We Move', title: 'WE MOVE Déménagement : notre entreprise à Paris', description: 'Découvrez WE MOVE, entreprise de déménagement implantée à Paris 15e : particuliers, transferts de bureaux, préparation des accès et devis personnalisé.' },
  '/blog/': { name: 'Conseils déménagement', title: 'Conseils et guides de déménagement en Île-de-France | We Move', description: 'Checklist, calcul du volume, emballage des objets fragiles, stockage et transfert de bureaux : nos guides pratiques pour préparer votre déménagement.' },
  '/volume/': { name: 'Calculateur de volume', title: 'Calculateur de volume de déménagement gratuit (m³) | We Move', description: 'Calculez gratuitement votre volume de déménagement en m³, sans inscription. Ajoutez meubles et cartons ou partez d’un exemple de logement, puis préparez votre devis.' },
  '/devis/': { name: 'Devis de déménagement', title: 'Devis de déménagement à Paris et en IDF | We Move', description: 'Préparez votre demande de devis de déménagement : adresses, date, volume et prestations. Un parcours simple pour préciser votre projet, sans engagement.' },
  '/contact/': { name: 'Contact', title: 'Contact We Move à Paris : téléphone, e-mail et devis', description: 'Contactez We Move au 01 73 74 36 90 ou à contact@we-move.fr pour votre déménagement à Paris et en Île-de-France. Préparez aussi votre devis gratuit en ligne.' },
  '/crm/': { name: 'CRM Executive', title: 'We Move CRM | Espace Gestion & Operations', description: 'Plateforme CRM executive We Move.', noindex: true },
  '/demandes/': { name: 'Demandes de devis', title: 'Gestion des demandes de devis | We Move CRM', description: 'Espace de traitement et de gestion des demandes du site web We Move.', noindex: true },
  '/mentions-legales/': { name: 'Mentions légales', title: 'Mentions légales | We Move', description: 'Consultez les mentions légales du site We Move : éditeur, hébergeur et conditions d’utilisation.' },
  '/politique-confidentialite/': { name: 'Politique de confidentialité', title: 'Politique de confidentialité et RGPD | We Move', description: 'Découvrez la politique de confidentialité et de protection des données personnelles de We Move.' },
  '/cgv/': { name: 'Conditions Générales de Vente', title: 'Conditions Générales de Vente (CGV) | We Move', description: 'Consultez les conditions générales de vente des prestations de déménagement We Move.' },
};

for (const page of SPECIFIC_MOVES) SITE_PAGES['/' + page.slug + '/'] = { name: page.name, title: page.title + ' | We Move', description: page.description, service: page.title };

export function routeSeo(pathname: string, origin = SITE_URL) {
  const article = ARTICLE_CATALOG.find(item => pathname === `/blog/${item.slug}/`);
  const page = SITE_PAGES[pathname];
  const missing = !article && !page;
  const entityId = origin + '/#organization';
  const organization = { '@type': 'Organization', '@id': entityId, name: 'We Move', url: origin + '/', telephone: '+33173743690', email: 'contact@we-move.fr', areaServed: { '@type': 'AdministrativeArea', name: 'Île-de-France' } };
  const base = article ? articleSeo(article, origin) : {
    title: page?.title || 'Page introuvable | We Move',
    description: page?.description || 'Cette page est introuvable. Retrouvez les services de déménagement et les conseils We Move.',
    url: origin + pathname,
    image: origin + '/images/we-move-demenagement-paris-hero.webp',
  };
  const serviceArea = page?.areaServed ? { '@type': 'City', name: page.areaServed } : { '@type': 'AdministrativeArea', name: 'Île-de-France' };
  const schema = article ? articleSeo(article, origin).schema : { '@context': 'https://schema.org', '@graph': [organization, { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: 'We Move', inLanguage: 'fr-FR', publisher: { '@id': entityId } }, { '@type': pathname === '/qui-sommes-nous/' ? 'AboutPage' : 'WebPage', '@id': base.url + '#webpage', url: base.url, name: base.title, description: base.description, inLanguage: 'fr-FR', isPartOf: { '@id': origin + '/#website' }, ...(pathname === '/qui-sommes-nous/' ? { mainEntity: { '@id': entityId } } : {}) }, ...(page?.service ? [{ '@type': 'Service', '@id': base.url + '#service', name: page.service, serviceType: page.service, url: base.url, provider: { '@id': entityId }, areaServed: serviceArea }] : [])] };
  return { ...base, schema, missing, robots: missing || page?.noindex ? 'noindex,follow' : 'index,follow', type: article ? 'article' : 'website', imageAlt: article?.alt || 'We Move Déménagement' };
}
