import type { ComponentType } from 'react';
import { ARTICLE_CATALOG } from './data/articleCatalog';
import { specificMove } from './data/specificMoves';

export type InitialPublicPage = { pathname: string; Component: ComponentType };

// Only fetch the page being opened. Other pages and the CRM remain on demand.
const pages: Record<string, () => Promise<ComponentType>> = {
  '/services/': () => import('./pages/ServicesPage').then(m => m.ServicesPage),
  '/demenagement-particuliers/': () => import('./pages/ServiceParticuliersPage').then(m => m.ServiceParticuliersPage),
  '/demenagement-entreprises/': () => import('./pages/ServiceEntreprisesPage').then(m => m.ServiceEntreprisesPage),
  '/location-monte-meubles/': () => import('./pages/ServiceMonteMeublesPage').then(m => m.ServiceMonteMeublesPage),
  '/stockage-garde-meubles/': () => import('./pages/ServiceStockagePage').then(m => m.ServiceStockagePage),
  '/qui-sommes-nous/': () => import('./pages/AboutPage').then(m => m.AboutPage),
  '/secteurs/': () => import('./pages/SectorsPage').then(m => m.SectorsPage),
  '/demenagement-boulogne-billancourt/': () => import('./pages/BoulogneMovePage').then(m => m.BoulogneMovePage),
  '/blog/': () => import('./pages/BlogPage').then(m => m.BlogPage),
  '/volume/': () => import('./pages/VolumePage').then(m => m.VolumePage),
  '/devis/': () => import('./pages/QuotePage').then(m => m.QuotePage),
  '/contact/': () => import('./pages/ContactPage').then(m => m.ContactPage),
  '/mentions-legales/': () => import('./pages/LegalPage').then(m => m.LegalPage),
  '/cgv/': () => import('./pages/TermsPage').then(m => m.TermsPage),
  '/politique-confidentialite/': () => import('./pages/PrivacyPage').then(m => m.PrivacyPage),
};

export async function prepareInitialPublicPage(path: string): Promise<InitialPublicPage | undefined> {
  const pathname = path.endsWith('/') ? path : path + '/';
  if (pages[pathname]) return { pathname, Component: await pages[pathname]() };
  if (specificMove(pathname)) return { pathname, Component: (await import('./pages/SpecificMovePage')).SpecificMovePage };
  const article = ARTICLE_CATALOG.find(item => pathname === `/blog/${item.slug}/`);
  if (article) {
    const Article = (await import('./pages/ArticleRoute')).default;
    return { pathname, Component: () => <Article slug={article.slug}/> };
  }
  // Home is already in the initial bundle. Unknown and private routes keep
  // their existing initialization, including CRM authentication and no-store.
  return undefined;
}
