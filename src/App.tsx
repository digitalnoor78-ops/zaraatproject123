/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { SiteDataProvider } from './contexts/SiteDataContext';
import { HomePage } from './pages/public/HomePage';

const AdminDashboardLayout = lazy(() =>
  import('./pages/admin/AdminDashboardLayout').then((m) => ({ default: m.AdminDashboardLayout }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignUpPage = lazy(() =>
  import('./pages/auth/SignUpPage').then((m) => ({ default: m.SignUpPage }))
);
const FarmerDashboardPage = lazy(() =>
  import('./pages/farmer/FarmerDashboardPage').then((m) => ({ default: m.FarmerDashboardPage }))
);
const UserProfilePage = lazy(() =>
  import('./pages/farmer/UserProfilePage').then((m) => ({ default: m.UserProfilePage }))
);
const AboutPage = lazy(() =>
  import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const AIAssistantPage = lazy(() =>
  import('./pages/public/AIAssistantPage').then((m) => ({ default: m.AIAssistantPage }))
);
const CallAgronomistPage = lazy(() =>
  import('./pages/public/CallAgronomistPage').then((m) => ({ default: m.CallAgronomistPage }))
);
const ContactPage = lazy(() =>
  import('./pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const CropCalendarPage = lazy(() =>
  import('./pages/public/CropCalendarPage').then((m) => ({ default: m.CropCalendarPage }))
);
const CropDetailPage = lazy(() =>
  import('./pages/public/CropDetailPage').then((m) => ({ default: m.CropDetailPage }))
);
const CropGalleryPage = lazy(() =>
  import('./pages/public/CropGalleryPage').then((m) => ({ default: m.CropGalleryPage }))
);
const CropLibraryPage = lazy(() =>
  import('./pages/public/CropLibraryPage').then((m) => ({ default: m.CropLibraryPage }))
);
const CropManagementPage = lazy(() =>
  import('./pages/public/CropManagementPage').then((m) => ({ default: m.CropManagementPage }))
);
const DiseaseDetectionPage = lazy(() =>
  import('./pages/public/DiseaseDetectionPage').then((m) => ({ default: m.DiseaseDetectionPage }))
);
const FarmingVideosPage = lazy(() =>
  import('./pages/public/FarmingVideosPage').then((m) => ({ default: m.FarmingVideosPage }))
);
const FertilizerCalculatorPage = lazy(() =>
  import('./pages/public/FertilizerCalculatorPage').then((m) => ({ default: m.FertilizerCalculatorPage }))
);
const FertilizerManagementPage = lazy(() =>
  import('./pages/public/FertilizerManagementPage').then((m) => ({ default: m.FertilizerManagementPage }))
);
const KnowledgeArticlePage = lazy(() =>
  import('./pages/public/KnowledgeArticlePage').then((m) => ({ default: m.KnowledgeArticlePage }))
);
const KnowledgeCenterPage = lazy(() =>
  import('./pages/public/KnowledgeCenterPage').then((m) => ({ default: m.KnowledgeCenterPage }))
);
const VoiceGuidePage = lazy(() =>
  import('./pages/public/VoiceGuidePage').then((m) => ({ default: m.VoiceGuidePage }))
);
const WaterManagementPage = lazy(() =>
  import('./pages/public/WaterManagementPage').then((m) => ({ default: m.WaterManagementPage }))
);
const WeatherAdvisoryPage = lazy(() =>
  import('./pages/public/WeatherAdvisoryPage').then((m) => ({ default: m.WeatherAdvisoryPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] bg-[#EDE6D6] flex items-center justify-center px-4">
      <div className="w-8 h-8 rounded-full border-2 border-[#173F32]/25 border-t-[#173F32] animate-spin" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <SiteDataProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  {/* Admin Routes (Isolated Chrome) */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin/*" element={<AdminDashboardLayout />} />

                  {/* Public & Farmer Portal Routes */}
                  <Route
                    path="/"
                    element={
                      <PublicLayout>
                        <HomePage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/about"
                    element={
                      <PublicLayout>
                        <AboutPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/crops"
                    element={
                      <PublicLayout>
                        <CropLibraryPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/crops/:slug"
                    element={
                      <PublicLayout>
                        <CropDetailPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/gallery"
                    element={
                      <PublicLayout>
                        <CropGalleryPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/disease-detection"
                    element={
                      <PublicLayout>
                        <DiseaseDetectionPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/ai-assistant"
                    element={
                      <PublicLayout>
                        <AIAssistantPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/videos"
                    element={
                      <PublicLayout>
                        <FarmingVideosPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/voice-guide"
                    element={
                      <PublicLayout>
                        <VoiceGuidePage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/call-agronomist"
                    element={
                      <PublicLayout>
                        <CallAgronomistPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/knowledge-center"
                    element={
                      <PublicLayout>
                        <KnowledgeCenterPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/knowledge-center/:slug"
                    element={
                      <PublicLayout>
                        <KnowledgeArticlePage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/crop-calendar"
                    element={
                      <PublicLayout>
                        <CropCalendarPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/water-management"
                    element={
                      <PublicLayout>
                        <WaterManagementPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/fertilizer-management"
                    element={
                      <PublicLayout>
                        <FertilizerManagementPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/crop-management"
                    element={
                      <PublicLayout>
                        <CropManagementPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/calculator"
                    element={
                      <PublicLayout>
                        <FertilizerCalculatorPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/weather"
                    element={
                      <PublicLayout>
                        <WeatherAdvisoryPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/contact"
                    element={
                      <PublicLayout>
                        <ContactPage />
                      </PublicLayout>
                    }
                  />

                  {/* Farmer Authentication & Account Routes */}
                  <Route
                    path="/signup"
                    element={
                      <PublicLayout>
                        <SignUpPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/login"
                    element={
                      <PublicLayout>
                        <LoginPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/forgot-password"
                    element={
                      <PublicLayout>
                        <ForgotPasswordPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <PublicLayout>
                        <FarmerDashboardPage />
                      </PublicLayout>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <PublicLayout>
                        <UserProfilePage />
                      </PublicLayout>
                    }
                  />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </SiteDataProvider>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
