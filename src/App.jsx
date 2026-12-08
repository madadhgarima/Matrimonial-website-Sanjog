import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import Home from './Home.jsx';

// Code-split pages (loaded on demand)
const WelcomePage = lazy(() => import('./pages/WelcomePage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const SignupPage = lazy(() => import('./pages/SignupPage.jsx'));
const HelpSupportPage = lazy(() => import('./pages/HelpSupportPage.jsx'));
const RegisterProfilePage = lazy(() => import('./pages/RegisterProfilePage.jsx'));
const FindMatchesPage = lazy(() => import('./pages/FindMatchesPage.jsx'));
const MyMatchesPage = lazy(() => import('./pages/MyMatchesPage.jsx'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage.jsx'));
const MessagesPage = lazy(() => import('./pages/MessagesPage.jsx'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage.jsx'));
const MyProfilePage = lazy(() => import('./pages/MyProfilePage.jsx'));
const CandidateProfilePage = lazy(() => import('./pages/CandidateProfilePage.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        color: 'var(--text-muted, #7A686B)',
        fontFamily: 'var(--font-body, Poppins, sans-serif)'
      }}
    >
      <div className="api-spinner"></div>
      <span>Loading…</span>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
}

/**
 * Top-level App Component
 * Configures React Router routes (public, protected, legacy .html redirects, 404)
 * inside the shared MainLayout, with lazy-loaded pages behind Suspense.
 */
function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<MainLayout />}>
            {/* Public routes */}
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/login.html" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/signup.html" element={<SignupPage />} />
            <Route path="/help-support" element={<HelpSupportPage />} />
            <Route path="/help-support.html" element={<HelpSupportPage />} />
            <Route path="/about" element={<HelpSupportPage />} />
            <Route path="/contact" element={<HelpSupportPage />} />

            {/* Protected routes (authenticated members only) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Home />} />
              <Route path="/index.html" element={<Home />} />
              <Route path="/home" element={<Navigate to="/" replace />} />
              <Route path="/home.html" element={<Navigate to="/" replace />} />

              <Route path="/register" element={<RegisterProfilePage />} />
              <Route path="/register.html" element={<Navigate to="/register" replace />} />

              <Route path="/find-matches" element={<FindMatchesPage />} />
              <Route path="/matches" element={<Navigate to="/find-matches" replace />} />
              <Route path="/find-matches.html" element={<Navigate to="/find-matches" replace />} />
              <Route path="/matches.html" element={<Navigate to="/find-matches" replace />} />

              <Route path="/my-matches" element={<MyMatchesPage />} />
              <Route path="/my-matches.html" element={<Navigate to="/my-matches" replace />} />

              <Route path="/shortlisted" element={<FavoritesPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/favourite.html" element={<Navigate to="/shortlisted" replace />} />
              <Route path="/shortlisted.html" element={<Navigate to="/shortlisted" replace />} />

              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/message.html" element={<Navigate to="/messages" replace />} />
              <Route path="/messages.html" element={<Navigate to="/messages" replace />} />

              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/notifications.html" element={<Navigate to="/notifications" replace />} />

              <Route path="/my-profile" element={<MyProfilePage />} />
              <Route path="/my-profile.html" element={<Navigate to="/my-profile" replace />} />

              <Route path="/profile" element={<CandidateProfilePage />} />
              <Route path="/profile.html" element={<Navigate to="/profile" replace />} />
              <Route path="/profile/:id" element={<CandidateProfilePage />} />
            </Route>

            {/* 404 fallback */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      <ToastContainer />
    </>
  );
}

export default App;
