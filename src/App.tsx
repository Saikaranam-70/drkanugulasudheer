import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from './components/PublicLayout';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { AppointmentConfirmationPage } from './pages/AppointmentConfirmationPage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { ConsultationsPage } from './pages/ConsultationsPage';
import { ContactPage } from './pages/ContactPage';
import { DeleteAccountPage } from './pages/DeleteAccountPage';
import { HealthResourcesPage } from './pages/HealthResourcesPage';
import { HomePage } from './pages/HomePage';
import { PricingPage } from './pages/PricingPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { RefundPolicyPage } from './pages/RefundPolicyPage';
import { SpecialitiesPage } from './pages/SpecialitiesPage';
import { TermsPage } from './pages/TermsPage';
import { VideoConsultationPage } from './pages/VideoConsultationPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <SiteConfigProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Website Shell */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/specialities" element={<SpecialitiesPage />} />
            <Route path="/specialities/:slug" element={<SpecialitiesPage />} />
            <Route path="/consultations" element={<ConsultationsPage />} />
            <Route path="/book-appointment" element={<BookAppointmentPage />} />
            <Route path="/video-consultation" element={<VideoConsultationPage />} />
            <Route path="/video-room/:roomCode" element={<VideoConsultationPage />} />
            <Route path="/health-resources" element={<HealthResourcesPage />} />
            <Route path="/health-resources/:slug" element={<HealthResourcesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/appointment-confirmation" element={<AppointmentConfirmationPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/delete-account" element={<DeleteAccountPage />} />
          </Route>

          {/* Separate Admin Dashboard */}
          <Route path="/admin" element={<AdminPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SiteConfigProvider>
  );
};

export default App;
