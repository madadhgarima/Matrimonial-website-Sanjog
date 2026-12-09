import React from 'react';
import { Link } from 'react-router-dom';

/**
 * NotFound Component (404 Page)
 * Displays an on-brand Sanjog fallback view when no route matches.
 */
function NotFound() {
  return (
    <main className="section section-light" style={{ minHeight: 'calc(100vh - 74px)', display: 'flex', alignItems: 'center' }}>
      <div className="container">
        <div
          className="section-header"
          style={{
            background: 'var(--surface)',
            border: '1.5px solid #D4A373',
            borderRadius: '16px',
            padding: '48px 32px',
            boxShadow: '0 8px 28px rgba(141, 63, 80, 0.08)',
            marginBottom: 0,
            position: 'relative',
            zIndex: 2
          }}
        >
          <span className="section-subtitle">404 • Page Not Found</span>
          <h1 className="section-title">We Couldn&apos;t Find That Page</h1>
          <p className="section-description" style={{ marginBottom: '28px' }}>
            The page you are looking for may have moved or does not exist. Let us guide you back to Sanjog Matrimonial.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              Return to Home
            </Link>
            <Link to="/find-matches" className="btn btn-outline">
              Explore Matches
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default NotFound;

