import React from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../utils/assets.js';

function AuthBrandHeader() {
  return (
    <div className="brand">
      <Link to="/" className="brand-header-row" style={{ textDecoration: 'none', color: 'inherit' }}>
        <div className="brand-logo">
          <img src={ASSETS.logoImg} alt="Sanjog Logo" className="brand-logo-img" />
          <span className="brand-name">Sanjog</span>
        </div>
        <span className="brand-divider">|</span>
        <span className="brand-tagline">Choose Your Forever</span>
      </Link>
    </div>
  );
}

export default AuthBrandHeader;
