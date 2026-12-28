import { specificMove } from './data/specificMoves';
import { lazy, Suspense } from 'react';
import type { InitialPublicPage } from './initialPublicPage';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RouterProvider, useRouter, Link } from './router';
import { Header } from './components/Header';
import { Breadcrumb } from './components/Breadcrumb';
import { Footer } from './components/Footer';
import { CookieConsent } from './components/CookieConsent';
import { MobileQuickBar } from './components/MobileQuickBar';

// Pages
import { RouteSeo } from './components/RouteSeo';
import { SeoContent } from './components/SeoContent';
import { ARTICLE_CATALOG } from './data/articleCatalog';
const SpecificMovePage = lazy(() => import('./pages/SpecificMovePage').then(module => ({ default: module.SpecificMovePage })));
const ArticleRoute = lazy(() => import('./pages/ArticleRoute'));
import { HomePage } from './pages/HomePage';
const ServicesPage = lazy(() => import('./pages/ServicesPage').then(module => ({ default: module.ServicesPage })));
const ServiceParticuliersPage = lazy(() => import('./pages/ServiceParticuliersPage').then(module => ({ default: module.ServiceParticuliersPage })));
const ServiceEntreprisesPage = lazy(() => import('./pages/ServiceEntreprisesPage').then(module => ({ default: module.ServiceEntreprisesPage })));
const ServiceStockagePage = lazy(() => import('./pages/ServiceStockagePage').then(module => ({ default: module.ServiceStockagePage })));
const ServiceMonteMeublesPage = lazy(() => import('./pages/ServiceMonteMeublesPage').then(module => ({ default: module.ServiceMonteMeublesPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(module => ({ default: module.AboutPage })));
const SectorsPage = lazy(() => import('./pages/SectorsPage').then(module => ({ default: module.SectorsPage })));
const BoulogneMovePage = lazy(() => import('./pages/BoulogneMovePage').then(module => ({ default: module.BoulogneMovePage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then(module => ({ default: module.BlogPage })));
const VolumePage = lazy(() => import('./pages/VolumePage').then(module => ({ default: module.VolumePage })));
const QuotePage = lazy(() => import('./pages/QuotePage').then(module => ({ default: module.QuotePage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(module => ({ default: module.ContactPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then(module => ({ default: module.LegalPage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then(module => ({ default: module.PrivacyPage })));

const TermsPage = lazy(() => import('./pages/TermsPage').then(module => ({ default: module.TermsPage })));
const CrmPage = lazy(() => import('./pages/CrmPage').then(module => ({ default: module.CrmPage })));

function PageSwitch({ initialPage }: { initialPage?: InitialPublicPage }) {
  const { pathname } = useRouter();

  const renderCurrentPage = () => { if (initialPage?.pathname === pathname) return <initialPage.Component />;
    if (specificMove(pathname)) return <SpecificMovePage />;
    if (pathname.startsWith('/blog/') && pathname !== '/blog/') {
      const article = ARTICLE_CATALOG.find(item => pathname === `/blog/${item.slug}/`);
      if (article) return <ArticleRoute key={article.slug} slug={article.slug} />;
    }
    switch (pathname) {
      case '/':
        return <HomePage />;
      case '/services/':
        return <ServicesPage />;
      case '/demenagement-particuliers/':
        return <ServiceParticuliersPage />;
      case '/demenagement-entreprises/':
        return <ServiceEntreprisesPage />;
      case '/stockage-garde-meubles/':
        return <ServiceStockagePage />;
      case '/location-monte-meubles/':
        return <ServiceMonteMeublesPage />;
      case '/qui-sommes-nous/':
        return <AboutPage />;
      case '/secteurs/':
        return <SectorsPage />;
      case '/demenagement-boulogne-billancourt/':
        return <BoulogneMovePage />;
      case '/blog/':
        return <BlogPage />;
      case '/volume/':
        return <VolumePage />;
      case '/devis/':
        return <QuotePage />;
      case '/contact/':
        return <ContactPage />;
      case '/crm/':
      case '/crm':
      case '/demandes/':
      case '/demandes':
        return <CrmPage />;
      case '/cgv/':
        return <TermsPage />;
      case '/mentions-legales/':
        return <LegalPage />;
      case '/politique-confidentialite/':
        return <PrivacyPage />;
      default:
        return (
          <div className="py-24 px-6 text-center max-w-xl mx-auto space-y-5">
            <div className="text-[14px] font-mono text-[#0082CA]">Erreur 404</div>
            <h1 className="text-[28px] font-semibold text-[#0F172A]">
              Page introuvable
            </h1>
            <p className="text-[15px] text-[#475569]">
              L'adresse <code className="bg-[#FAFAF8] px-2 py-0.5 border border-[#E2E8F0] rounded text-sm text-[#0F172A]">{pathname}</code> n'existe pas ou a été déplacée.
            </p>
            <div className="pt-4 flex justify-center gap-4">
              <Link
                href="/"
                className="px-6 h-11 rounded-md bg-[#0082CA] text-white text-[14px] font-medium hover:bg-[#006FA8] transition-colors flex items-center justify-center shadow-sm"
              >
                Retour à l'accueil
              </Link>
              <Link
                href="/services/"
                className="px-6 h-11 rounded-md border border-[#E2E8F0] bg-white text-[#0F172A] text-[14px] font-medium hover:bg-[#FAFAF8] transition-colors flex items-center justify-center"
              >
                Voir les prestations
              </Link>
            </div>
          </div>
        );
    }
  };

  const isCrm = pathname.startsWith('/crm') || pathname.startsWith('/demandes');

  if (isCrm) {
    return (
      <div className="min-h-screen bg-slate-950 text-[#0F172A] selection:bg-[#0082CA]/20 selection:text-[#0082CA]">
        <RouteSeo />
        <Suspense fallback={<div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-mono">Chargement du CRM We Move Premium...</div>}>
          <CrmPage />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A] selection:bg-[#0082CA]/15 selection:text-[#0082CA]">
      {/* Persistent Global Header */}
      <RouteSeo />
      <Header />

      {/* Breadcrumb Navigation Bar directly under Header */}
      <Breadcrumb />

      {/* Dynamic Page Content with bottom padding on mobile for MobileQuickBar */}
      <main id="main-content" tabIndex={-1} className={`flex-1 ${pathname === '/' ? '' : 'interior-page'}`}>
        <Suspense fallback={<div className="wm-container py-20" role="status">Préparation de votre page…</div>}>{renderCurrentPage()}</Suspense>{pathname !== '/' && <SeoContent pathname={pathname}/>}
      </main>

      {/* Persistent Global Footer */}
      <Footer />
      <CookieConsent />

      {/* Mobile Sticky Action Bar */}
      {pathname !== '/devis/' && pathname !== '/volume/' && <MobileQuickBar />}
    </div>
  );
}

export default function App({ initialPage }: { initialPage?: InitialPublicPage }) {
  return (
    <RouterProvider>
      <PageSwitch initialPage={initialPage} />
    </RouterProvider>
  );
}
