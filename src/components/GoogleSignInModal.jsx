export function getGoogleClientId() {
  if (typeof __VITE_GOOGLE_CLIENT_ID__ !== 'undefined' && __VITE_GOOGLE_CLIENT_ID__) {
    return __VITE_GOOGLE_CLIENT_ID__;
  }
  if (typeof process !== 'undefined' && process.env?.VITE_GOOGLE_CLIENT_ID) {
    return process.env.VITE_GOOGLE_CLIENT_ID;
  }
  return '';
}

export function triggerGoogleOAuth({ onSuccess, showToast }) {
  const googleClientId = getGoogleClientId();

  if (!googleClientId) {
    if (showToast) {
      showToast('Add VITE_GOOGLE_CLIENT_ID to your .env file to sign in with Google', 'info');
    }
    return;
  }

  const startTokenFlow = () => {
    if (!window.google?.accounts?.oauth2) {
      if (showToast) {
        showToast('Google Identity Services failed to initialize.', 'error');
      }
      return;
    }

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: googleClientId,
      scope: 'openid email profile',
      callback: async (tokenResponse) => {
        if (!tokenResponse?.access_token) {
          if (showToast) {
            showToast('Google sign-in was cancelled or blocked.', 'info');
          }
          return;
        }
        try {
          const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
          });
          if (!res.ok) {
            throw new Error('Failed to fetch Google user profile.');
          }
          const profile = await res.json();
          onSuccess({
            name: profile.name || profile.email?.split('@')[0] || 'Google User',
            email: profile.email,
            picture: profile.picture || ''
          });
        } catch (err) {
          if (showToast) {
            showToast(err?.message || 'Unable to load Google profile.', 'error');
          }
        }
      }
    });

    tokenClient.requestAccessToken();
  };

  if (window.google?.accounts?.oauth2) {
    startTokenFlow();
    return;
  }

  const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
  if (existingScript) {
    existingScript.addEventListener('load', startTokenFlow, { once: true });
    return;
  }

  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.async = true;
  script.defer = true;
  script.onload = startTokenFlow;
  script.onerror = () => {
    if (showToast) {
      showToast('Could not load Google Identity Services.', 'error');
    }
  };
  document.head.appendChild(script);
}

export default function GoogleSignInModal() {
  return null;
}
