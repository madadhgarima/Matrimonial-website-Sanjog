import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import logoImg from '../../loginimages/logo.jpeg';

/**
 * Navbar Component
 * Renders the top navigation bar with brand logo, navigation links,
 * mobile menu toggle, and dynamic login / user profile action buttons.
 */
function Navbar() {
  const { activeUser, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHomeRoute = location.pathname === '/' || location.pathname === '/index.html';
  const isProfileRoute =
    location.pathname === '/my-profile' || location.pathname.startsWith('/profile');
  const isFavoritesRoute =
    location.pathname === '/favorites' || location.pathname === '/shortlisted';

  const handleLogout = (e) => {
    if (e) e.preventDefault();
    setIsMenuOpen(false);
    logout();
    navigate('/login?msg=logged_out');
  };

  const firstName = activeUser?.name ? activeUser.name.split(' ')[0] : 'My Profile';

  return (
    <header className="navbar">
      <div className="container nav-container">
        {/* Sanjog Brand Identity (Logo Image + Romantic Serif Font) */}
        <Link
          to="/"
          className="brand-logo"
          aria-label="Sanjog Matrimonial Homepage"
          onClick={() => setIsMenuOpen(false)}
        >
          <img src={logoImg} alt="Sanjog Logo" className="brand-logo-img" />
          <div className="logo-text">
            <span className="logo-main">Sanjog</span>
            <span className="logo-tagline">Choose Your Forever</span>
          </div>
        </Link>

        {/* Pure CSS Mobile Hamburger Checkbox Toggle */}
        <input
          type="checkbox"
          id="nav-toggle"
          className="nav-toggle"
          checked={isMenuOpen}
          onChange={(e) => setIsMenuOpen(e.target.checked)}
        />
        <label htmlFor="nav-toggle" className="nav-toggle-label" aria-label="Toggle Navigation">
          <span></span>
        </label>

        {/* Main Navigation Links */}
        <nav className="nav-menu" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive || isHomeRoute ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Home
          </NavLink>
          <NavLink
            to="/find-matches"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Find Matches
          </NavLink>
          <NavLink
            to="/my-matches"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            My Matches
          </NavLink>
          <NavLink
            to="/shortlisted"
            className={({ isActive }) => `nav-link${isActive || isFavoritesRoute ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Favorites
          </NavLink>
          <NavLink
            to="/messages"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Messages
          </NavLink>
          <NavLink
            to="/notifications"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Notifications
          </NavLink>
          <NavLink
            to="/my-profile"
            className={({ isActive }) => `nav-link${isActive || isProfileRoute ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Profile
          </NavLink>
          <NavLink
            to="/help-support"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Help &amp; Support
          </NavLink>
        </nav>

        {/* Desktop Action Buttons */}
        <div className="nav-actions">
          {activeUser ? (
            <>
              <Link
                to="/my-profile"
                className="btn btn-outline btn-sm nav-user-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                title={`Signed in as ${activeUser.name} (${activeUser.email || ''})`}
                onClick={() => setIsMenuOpen(false)}
              >
                <span>👤</span>
                <span style={{ maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {firstName}
                </span>
              </Link>
              <button
                type="button"
                className="btn btn-primary btn-sm nav-logout-btn"
                onClick={handleLogout}
                style={{ cursor: 'pointer', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <span>Logout</span> <span>🚪</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setIsMenuOpen(false)}>
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm" onClick={() => setIsMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
