let cachedTokenClient = null;
let cachedCallbacks = { onSuccess: null, showToast: null };

export function getGoogleClientId() {
  if (typeof __VITE_GOOGLE_CLIENT_ID__ !== 'undefined' && __VITE_GOOGLE_CLIENT_ID__) {
    return __VITE_GOOGLE_CLIENT_ID__;
  }
  if (typeof process !== 'undefined' && process.env?.VITE_GOOGLE_CLIENT_ID) {
    return process.env.VITE_GOOGLE_CLIENT_ID;
  }
  return '';
}

function ensureGsiScript() {
  if (typeof document === 'undefined') return;
  if (window.google?.accounts?.oauth2) return;
  const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
  if (existingScript) return;

  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
}

function initTokenClientIfReady() {
  const googleClientId = getGoogleClientId();
  if (!googleClientId || typeof window === 'undefined' || !window.google?.accounts?.oauth2) {
    return null;
  }
  if (cachedTokenClient) {
    return cachedTokenClient;
  }

  cachedTokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: googleClientId,
    scope: 'openid email profile',
    callback: async (tokenResponse) => {
      const { onSuccess, showToast } = cachedCallbacks;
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
        if (onSuccess) {
          onSuccess({
            name: profile.name || profile.email?.split('@')[0] || 'Google User',
            email: profile.email,
            picture: profile.picture || ''
          });
        }
      } catch (err) {
        if (showToast) {
          showToast(err?.message || 'Unable to load Google profile.', 'error');
        }
      }
    }
  });

  return cachedTokenClient;
}

export function preloadGoogleOAuth({ onSuccess, showToast } = {}) {
  cachedCallbacks = { onSuccess: onSuccess || null, showToast: showToast || null };
  const googleClientId = getGoogleClientId();
  if (!googleClientId || typeof window === 'undefined') return () => {};

  ensureGsiScript();
  if (initTokenClientIfReady()) return () => {};

  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (initTokenClientIfReady() || attempts >= 50) {
      window.clearInterval(timer);
    }
  }, 100);

  return () => window.clearInterval(timer);
}

export function triggerGoogleOAuth({ onSuccess, showToast }) {
  const googleClientId = getGoogleClientId();

  if (!googleClientId) {
    if (showToast) {
      showToast('Add VITE_GOOGLE_CLIENT_ID to your .env file to sign in with Google', 'info');
    }
    return;
  }

  cachedCallbacks = { onSuccess, showToast };
  ensureGsiScript();

  const readyClient = initTokenClientIfReady();
  if (readyClient) {
    readyClient.requestAccessToken();
    return;
  }

  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    const client = initTokenClientIfReady();
    if (client) {
      window.clearInterval(timer);
      client.requestAccessToken();
    } else if (attempts >= 30) {
      window.clearInterval(timer);
      if (showToast) {
        showToast('Google Identity Services is still loading. Please try again.', 'info');
      }
    }
  }, 100);
}

export default function GoogleSignInModal() {
  return null;
}
