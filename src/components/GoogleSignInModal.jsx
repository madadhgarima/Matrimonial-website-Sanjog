import React, { useState, useEffect } from 'react';

const DEMO_GOOGLE_ACCOUNTS = [
  {
    name: 'Garima Sharma',
    email: 'garima.google@sanjog.com',
    initials: 'GS',
    bg: '#8D3F50'
  },
  {
    name: 'Aarav Verma',
    email: 'aarav.verma@gmail.com',
    initials: 'AV',
    bg: '#1A73E8'
  }
];

function getGoogleClientId() {
  if (typeof __VITE_GOOGLE_CLIENT_ID__ !== 'undefined' && __VITE_GOOGLE_CLIENT_ID__) {
    return __VITE_GOOGLE_CLIENT_ID__;
  }
  if (typeof process !== 'undefined' && process.env?.VITE_GOOGLE_CLIENT_ID) {
    return process.env.VITE_GOOGLE_CLIENT_ID;
  }
  return '';
}

function GoogleSignInModal({ isOpen, onClose, onSuccess }) {
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customError, setCustomError] = useState('');
  const [oauthStatus, setOauthStatus] = useState('idle'); // 'idle' | 'loading' | 'error'
  const [oauthError, setOauthError] = useState('');

  const googleClientId = getGoogleClientId();

  useEffect(() => {
    if (!isOpen) {
      setShowCustomForm(false);
      setCustomError('');
      setOauthStatus('idle');
      setOauthError('');
      return undefined;
    }

    if (!googleClientId) {
      return undefined;
    }

    let cancelled = false;

    const triggerOAuth = () => {
      if (cancelled || !window.google?.accounts?.oauth2) return;
      try {
        setOauthStatus('loading');
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: 'openid email profile',
          callback: async (tokenResponse) => {
            if (cancelled) return;
            if (!tokenResponse?.access_token) {
              setOauthStatus('error');
              setOauthError('Google sign-in was cancelled or blocked.');
              return;
            }
            try {
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
              });
              if (!res.ok) throw new Error('Failed to fetch Google profile.');
              const profile = await res.json();
              onSuccess({
                name: profile.name || profile.email?.split('@')[0] || 'Google User',
                email: profile.email,
                picture: profile.picture || ''
              });
            } catch (err) {
              setOauthStatus('error');
              setOauthError(err?.message || 'Unable to load Google profile.');
            }
          }
        });
        tokenClient.requestAccessToken();
      } catch (err) {
        setOauthStatus('error');
        setOauthError(err?.message || 'Google Identity Services unavailable.');
      }
    };

    if (window.google?.accounts?.oauth2) {
      triggerOAuth();
    } else {
      setOauthStatus('loading');
      const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existingScript) {
        existingScript.addEventListener('load', triggerOAuth);
      } else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = triggerOAuth;
        script.onerror = () => {
          if (!cancelled) {
            setOauthStatus('error');
            setOauthError('Could not load Google Identity Services.');
          }
        };
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, googleClientId, onSuccess]);

  if (!isOpen) return null;

  const handleSelectAccount = (account) => {
    onSuccess({ name: account.name, email: account.email, picture: '' });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = customEmail.trim();
    const trimmedName = customName.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setCustomError('Please enter a valid Google email address.');
      return;
    }
    const resolvedName = trimmedName || trimmedEmail.split('@')[0];
    onSuccess({ name: resolvedName, email: trimmedEmail, picture: '' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-chooser-title"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(32, 33, 36, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 9999
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '410px',
          background: '#FFFFFF',
          borderRadius: '12px',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.22)',
          overflow: 'hidden',
          fontFamily: "'Roboto', 'Poppins', sans-serif",
          color: '#202124'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid #E8EAED'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
              alt="Google"
              style={{ width: '20px', height: '20px' }}
            />
            <span style={{ fontSize: '14px', fontWeight: 500, color: '#5F6368' }}>
              Sign in with Google
            </span>
          </div>
          <button
            type="button"
            aria-label="Close Google sign-in"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '18px',
              color: '#5F6368',
              cursor: 'pointer',
              padding: '2px 6px'
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '22px 24px 24px' }}>
          <h3
            id="google-chooser-title"
            style={{
              fontSize: '20px',
              fontWeight: 500,
              margin: '0 0 4px',
              color: '#202124',
              textAlign: 'center'
            }}
          >
            Choose an account
          </h3>
          <p style={{ fontSize: '13.5px', color: '#5F6368', margin: '0 0 18px', textAlign: 'center' }}>
            to continue to <strong style={{ color: '#8D3F50' }}>Sanjog</strong>
          </p>

          {googleClientId && oauthStatus === 'loading' && (
            <div style={{ textAlign: 'center', padding: '16px 0', fontSize: '13.5px', color: '#5F6368' }}>
              Connecting to Google Identity Services...
            </div>
          )}

          {googleClientId && oauthStatus === 'error' && oauthError && (
            <div
              style={{
                background: '#FCE8E6',
                color: '#C5221F',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '12.5px',
                marginBottom: '14px'
              }}
            >
              {oauthError} Choose a demo Google account below to continue.
            </div>
          )}

          {!showCustomForm ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DEMO_GOOGLE_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleSelectAccount(acc)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '10px 12px',
                    background: '#FFFFFF',
                    border: '1px solid #DADCE0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background-color 0.15s ease'
                  }}
                >
                  <span
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: acc.bg,
                      color: '#FFFFFF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '13px',
                      flexShrink: 0
                    }}
                  >
                    {acc.initials}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#202124' }}>{acc.name}</span>
                    <span style={{ fontSize: '12.5px', color: '#5F6368' }}>{acc.email}</span>
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setShowCustomForm(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '10px 12px',
                  background: '#F8F9FA',
                  border: '1px dashed #DADCE0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '13.5px',
                  fontWeight: 500,
                  color: '#3C4043',
                  marginTop: '4px'
                }}
              >
                <span
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#E8EAED',
                    color: '#5F6368',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                    flexShrink: 0
                  }}
                >
                  +
                </span>
                <span>Use another Google account</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label
                  htmlFor="google-custom-name"
                  style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, marginBottom: '4px' }}
                >
                  Full Name
                </label>
                <input
                  id="google-custom-name"
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #DADCE0',
                    borderRadius: '6px',
                    fontSize: '13.5px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="google-custom-email"
                  style={{ display: 'block', fontSize: '12.5px', fontWeight: 500, marginBottom: '4px' }}
                >
                  Google Email
                </label>
                <input
                  id="google-custom-email"
                  type="email"
                  placeholder="e.g. priya.sharma@gmail.com"
                  value={customEmail}
                  onChange={(e) => {
                    setCustomEmail(e.target.value);
                    setCustomError('');
                  }}
                  required
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #DADCE0',
                    borderRadius: '6px',
                    fontSize: '13.5px',
                    boxSizing: 'border-box'
                  }}
                />
                {customError && (
                  <p style={{ color: '#C5221F', fontSize: '12px', margin: '4px 0 0' }}>{customError}</p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '6px',
                    border: '1px solid #DADCE0',
                    background: '#FFFFFF',
                    color: '#3C4043',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '8px 16px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#1A73E8',
                    color: '#FFFFFF',
                    fontWeight: 500,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Continue
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default GoogleSignInModal;
