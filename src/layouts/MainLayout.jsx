import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

// Full-screen routes that have their own split-screen / splash layout (no site navbar).
const STANDALONE_ROUTES = ['/login', '/login.html', '/signup', '/signup.html', '/welcome'];

/**
 * MainLayout Component
 * Shared application shell rendering the persistent Navbar above active route content.
 * Inner routes receive the `.sanjog-inner-page` stationery background while `/` preserves
 * the homepage hero untouched. Auth and welcome screens render without the navbar,
 * exactly like their original standalone HTML pages.
 */
function MainLayout() {
  const location = useLocation();
  const path = location.pathname;
  const isHomeRoute = path === '/' || path === '/index.html';
  const isStandalone = STANDALONE_ROUTES.includes(path);

  if (isStandalone) {
    return <Outlet />;
  }

  return (
    <>
      <Navbar />
      {isHomeRoute ? (
        <Outlet />
      ) : (
        <div className="sanjog-inner-page">
          <Outlet />
        </div>
      )}
    </>
  );
}

export default MainLayout;

