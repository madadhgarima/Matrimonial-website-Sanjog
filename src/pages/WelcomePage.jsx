import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ASSETS } from '../utils/assets.js';

function WelcomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login', { replace: true });
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="welcome-page-scope">
      <div className="circle circle-one"></div>
      <div className="circle circle-two"></div>
      <div className="decor decor-left">✦</div>
      <div className="decor decor-right">✦</div>

      <main className="welcome-container">
        <p className="welcome-text">WELCOME TO</p>

        <div className="logo-wrapper">
          <img src={ASSETS.logoImg} alt="Sanjog Logo" className="logo" />
        </div>

        <h1>Sanjog</h1>
        <p className="tagline">Choose Your Forever</p>

        <div className="divider">
          <span></span>
          <div className="diamond">◆</div>
          <span></span>
        </div>

        <h2>
          Meet. Connect. Find
          <br />
          <span>Your Sanjog.</span>
        </h2>

        <p className="description">
          Where meaningful connections turn into beautiful beginnings.
        </p>

        <div className="loading-section">
          <p className="loading-text">Preparing your journey</p>
          <div className="loading-background">
            <div className="loading-bar"></div>
          </div>
          <div style={{ marginTop: '18px' }}>
            <Link
              to="/login"
              style={{
                color: '#f8eee7',
                fontFamily: 'Poppins, sans-serif',
                fontSize: '12px',
                textDecoration: 'underline',
                opacity: 0.85
              }}
            >
              Continue now →
            </Link>
          </div>
        </div>
      </main>

      <div className="bottom-text">
        <span>♥</span>
        Meaningful Connections · Beautiful Beginnings
        <span>♥</span>
      </div>
    </div>
  );
}

export default WelcomePage;
