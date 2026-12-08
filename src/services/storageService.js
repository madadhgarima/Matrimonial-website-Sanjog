import { DEFAULT_DEMO_ACCOUNTS, DEFAULT_GARIMA_PROFILE, STORAGE_KEYS } from '../data/demoSeed.js';

/**
 * Storage service preserving all original localStorage and sessionStorage keys from js/storage.js.
 */

export function seedDemoAuthData() {
  try {
    let accounts = [];
    const rawAccounts = localStorage.getItem(STORAGE_KEYS.ACCOUNTS_KEY);
    if (rawAccounts) {
      try {
        accounts = JSON.parse(rawAccounts);
      } catch {
        accounts = [];
      }
    }
    const garimaIdx = accounts.findIndex(
      (a) => a && a.email && a.email.toLowerCase() === 'garima@example.com'
    );
    if (garimaIdx >= 0) {
      accounts[garimaIdx].name = 'Garima Madadh';
      accounts[garimaIdx].username = accounts[garimaIdx].username || 'garima';
      accounts[garimaIdx].password = 'Garima@123';
    } else {
      accounts.unshift({ ...DEFAULT_DEMO_ACCOUNTS[0] });
    }
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS_KEY, JSON.stringify(accounts));

    const garimaEmailKey = `${STORAGE_KEYS.PROFILE_KEY_PREFIX}garima@example.com`;
    if (!localStorage.getItem(garimaEmailKey)) {
      localStorage.setItem(garimaEmailKey, JSON.stringify(DEFAULT_GARIMA_PROFILE));
    }
    const garimaUserKey = `${STORAGE_KEYS.PROFILE_KEY_PREFIX}garima`;
    if (!localStorage.getItem(garimaUserKey)) {
      localStorage.setItem(garimaUserKey, JSON.stringify(DEFAULT_GARIMA_PROFILE));
    }
  } catch (err) {
    console.warn('Could not seed demo accounts', err);
  }
}

export function getAccounts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [...DEFAULT_DEMO_ACCOUNTS];
  } catch {
    return [...DEFAULT_DEMO_ACCOUNTS];
  }
}

export function saveAccounts(accounts) {
  try {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveUser() {
  try {
    let session = sessionStorage.getItem(STORAGE_KEYS.ACTIVE_USER_KEY);
    if (!session) {
      session = localStorage.getItem(STORAGE_KEYS.REMEMBERED_USER_KEY);
      if (session) {
        sessionStorage.setItem(STORAGE_KEYS.ACTIVE_USER_KEY, session);
      }
    }
    return session ? JSON.parse(session) : null;
  } catch {
    return null;
  }
}

export function setActiveSession(user, remember = false) {
  try {
    const userEmail = (user.email || '').toLowerCase().trim();
    const userUsername = (
      user.username ||
      (userEmail.includes('@') ? userEmail.split('@')[0] : userEmail) ||
      ''
    )
      .toLowerCase()
      .trim();
    const sessionObj = {
      name: user.name || 'Member',
      email: userEmail,
      username: userUsername
    };
    const sessionData = JSON.stringify(sessionObj);
    sessionStorage.setItem(STORAGE_KEYS.ACTIVE_USER_KEY, sessionData);
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.REMEMBERED_USER_KEY, sessionData);
    } else {
      localStorage.removeItem(STORAGE_KEYS.REMEMBERED_USER_KEY);
    }
    localStorage.setItem(STORAGE_KEYS.LEGACY_LOGGED_IN, 'true');
    localStorage.setItem(STORAGE_KEYS.LEGACY_USER, sessionData);
    return sessionObj;
  } catch {
    return null;
  }
}

export function clearActiveSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_USER_KEY);
    localStorage.removeItem(STORAGE_KEYS.REMEMBERED_USER_KEY);
    localStorage.removeItem(STORAGE_KEYS.LEGACY_LOGGED_IN);
    localStorage.removeItem(STORAGE_KEYS.LEGACY_USER);
  } catch {
    // Ignore
  }
}

export function getFavorites() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FAVORITES_KEY);
    return data ? JSON.parse(data) : ['1', '2', '3'];
  } catch {
    return ['1', '2', '3'];
  }
}

export function saveFavorites(arr) {
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES_KEY, JSON.stringify(arr));
  } catch {
    // Ignore
  }
}

export function getInterests() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.INTERESTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveInterests(arr) {
  try {
    localStorage.setItem(STORAGE_KEYS.INTERESTS_KEY, JSON.stringify(arr));
  } catch {
    // Ignore
  }
}

export function getUserProfile(activeUserOverride) {
  try {
    const active = activeUserOverride !== undefined ? activeUserOverride : getActiveUser();
    if (active) {
      const idKey = (active.email || active.username || '').toLowerCase().trim();
      if (idKey) {
        const raw = localStorage.getItem(`${STORAGE_KEYS.PROFILE_KEY_PREFIX}${idKey}`);
        if (raw) return JSON.parse(raw);
        if (active.username) {
          const rawByName = localStorage.getItem(
            `${STORAGE_KEYS.PROFILE_KEY_PREFIX}${active.username.toLowerCase().trim()}`
          );
          if (rawByName) return JSON.parse(rawByName);
        }
      }
      return null;
    }
    const legacy = localStorage.getItem(STORAGE_KEYS.LEGACY_PROFILE);
    return legacy ? JSON.parse(legacy) : null;
  } catch {
    return null;
  }
}

export function saveUserProfile(profile, activeUserOverride) {
  try {
    const active = activeUserOverride !== undefined ? activeUserOverride : getActiveUser();
    if (active) {
      if (active.email) {
        localStorage.setItem(
          `${STORAGE_KEYS.PROFILE_KEY_PREFIX}${active.email.toLowerCase().trim()}`,
          JSON.stringify(profile)
        );
      }
      if (active.username) {
        localStorage.setItem(
          `${STORAGE_KEYS.PROFILE_KEY_PREFIX}${active.username.toLowerCase().trim()}`,
          JSON.stringify(profile)
        );
      }
    }
    localStorage.setItem(STORAGE_KEYS.LEGACY_PROFILE, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}

export function removeUserProfile(activeUserOverride) {
  try {
    const active = activeUserOverride !== undefined ? activeUserOverride : getActiveUser();
    if (active) {
      if (active.email) {
        localStorage.removeItem(`${STORAGE_KEYS.PROFILE_KEY_PREFIX}${active.email.toLowerCase().trim()}`);
      }
      if (active.username) {
        localStorage.removeItem(`${STORAGE_KEYS.PROFILE_KEY_PREFIX}${active.username.toLowerCase().trim()}`);
      }
    }
    localStorage.removeItem(STORAGE_KEYS.LEGACY_PROFILE);
  } catch {
    // Ignore
  }
}

export function findStoredCandidateProfile(profileId) {
  if (!profileId) return null;
  const accounts = getAccounts();
  for (const acc of accounts) {
    if (!acc?.email) continue;
    try {
      const raw = localStorage.getItem(`${STORAGE_KEYS.PROFILE_KEY_PREFIX}${acc.email.toLowerCase().trim()}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.profileId === profileId || String(parsed.id) === String(profileId))) {
          return parsed;
        }
      }
    } catch {
      // Ignore malformed profile JSON
    }
  }
  return null;
}

export function getSavedMessages(fallbackThreads) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES_KEY);
    return raw ? JSON.parse(raw) : fallbackThreads;
  } catch {
    return fallbackThreads;
  }
}

export function saveMessages(threads) {
  try {
    localStorage.setItem(STORAGE_KEYS.MESSAGES_KEY, JSON.stringify(threads));
  } catch {
    // Ignore
  }
}

export function getSavedNotifications(fallbackList) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS_KEY);
    return raw ? JSON.parse(raw) : fallbackList;
  } catch {
    return fallbackList;
  }
}

export function saveNotifications(notifications) {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS_KEY, JSON.stringify(notifications));
  } catch {
    // Ignore
  }
}
