import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

/**
 * Route guard mirroring js/navigation.js enforcePageAccess().
 * Redirects unauthenticated visitors to /login with ?msg=login_required&redirect=...
 */
function ProtectedRoute() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    const returnUrl = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?msg=login_required&redirect=${returnUrl}`} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
