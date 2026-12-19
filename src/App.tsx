import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { CoursesPage } from './pages/CoursesPage';
import { PlansPage } from './pages/PlansPage';
import { DownloadPage } from './pages/DownloadPage';
import { FranchisePage, PlacementPage, PolicyPage } from './pages/FranchisePlacementPolicy';
import { BlogPage } from './pages/BlogPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { StudentZonePage } from './pages/StudentZonePage';
import { TrainerPortalPage } from './pages/TrainerPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppShell: React.FC = () => {
  const { route, siteSettings, navigate } = useApp();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const sanitizedWhatsapp = siteSettings.whatsapp.replace(/[^0-9]/g, '');
  const hasRealWhatsapp = sanitizedWhatsapp.length >= 10;

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'about':
        return <AboutPage />;
      case 'courses':
        return <CoursesPage />;
      case 'plans':
        return <PlansPage />;
      case 'student-zone':
        return <StudentZonePage />;
      case 'download':
        return <DownloadPage />;
      case 'franchise':
        return <FranchisePage />;
      case 'placement':
        return <PlacementPage />;
      case 'policy':
        return <PolicyPage />;
      case 'blog':
        return <BlogPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'login':
        return <LoginPage />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'trainer-portal':
        return <TrainerPortalPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-white">
      {mapsQuotaExceeded && (
        <div className="bg-[#111111] border-b border-[#E50920] text-white px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[60]">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-[#E50920] hover:text-white"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />

      {/* Mobile Fixed WhatsApp Contact Button (320px–767px) */}
      {hasRealWhatsapp ? (
        <a
          href={`https://wa.me/${sanitizedWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact DHANBAD GYM on WhatsApp"
          className="md:hidden fixed bottom-4 right-4 z-40 min-h-[48px] px-4 bg-[#E50920] hover:bg-[#A80016] border border-white/25 text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 shadow-2xl transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={() => navigate('contact')}
          aria-label="Contact DHANBAD GYM on WhatsApp or Contact Desk"
          className="md:hidden fixed bottom-4 right-4 z-40 min-h-[48px] px-4 bg-[#E50920] hover:bg-[#A80016] border border-white/25 text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 shadow-2xl transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp</span>
        </button>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
