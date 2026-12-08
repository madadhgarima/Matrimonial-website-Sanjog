import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import {
  seedDemoAuthData,
  getAccounts,
  saveAccounts,
  getActiveUser,
  setActiveSession,
  clearActiveSession
} from '../services/storageService.js';
import { STORAGE_KEYS } from '../data/demoSeed.js';
import { ToastContext } from './ToastContext.jsx';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toastCtx = useContext(ToastContext);
  const showToast = toastCtx?.showToast;

  const [activeUser, setActiveUser] = useState(() => {
    seedDemoAuthData();
    return getActiveUser();
  });

  useEffect(() => {
    seedDemoAuthData();
    setActiveUser(getActiveUser());
  }, []);

  const login = useCallback((identifier, password, remember = false) => {
    const rawIdentifier = (identifier || '').trim();
    const accounts = getAccounts();
    const enteredLower = rawIdentifier.toLowerCase();

    const existingAccount = accounts.find((acc) => {
      if (!acc) return false;
      const accEmail = (acc.email || '').toLowerCase().trim();
      const emailPrefix = accEmail.includes('@') ? accEmail.split('@')[0] : '';
      const accUsername = (acc.username || '').toLowerCase().trim();
      const accName = (acc.name || '').toLowerCase().trim();
      const accNameNoSpace = accName.replace(/\s+/g, '');
      return (
        (accEmail && enteredLower === accEmail) ||
        (emailPrefix && enteredLower === emailPrefix) ||
        (accUsername && enteredLower === accUsername) ||
        (accName && enteredLower === accName) ||
        (accNameNoSpace && enteredLower === accNameNoSpace)
      );
    });

    if (!existingAccount) {
      return { ok: false, reason: 'not_found', identifier: rawIdentifier };
    }

    if (existingAccount.password !== password) {
      return { ok: false, reason: 'wrong_password' };
    }

    const sessionUser = setActiveSession(existingAccount, remember);
    setActiveUser(sessionUser);
    return { ok: true, user: sessionUser, account: existingAccount };
  }, []);

  const signup = useCallback(({ name, email, password }) => {
    const accounts = getAccounts();
    const emailLower = email.trim().toLowerCase();
    const usernameFromEmail = emailLower.split('@')[0];

    const duplicate = accounts.find((acc) => {
      if (!acc) return false;
      const accEmail = (acc.email || '').toLowerCase().trim();
      const accUsername = (acc.username || '').toLowerCase().trim();
      return accEmail === emailLower || accUsername === usernameFromEmail;
    });

    if (duplicate) {
      return { ok: false, reason: 'duplicate', email };
    }

    const newAccount = {
      name: name.trim(),
      username: usernameFromEmail,
      email: emailLower,
      password,
      createdAt: new Date().toISOString()
    };

    saveAccounts([...accounts, newAccount]);

    const accountProfileKey = `${STORAGE_KEYS.PROFILE_KEY_PREFIX}${emailLower}`;
    try {
      if (!localStorage.getItem(accountProfileKey)) {
        localStorage.setItem(
          accountProfileKey,
          JSON.stringify({
            profileId: `SJ-${Math.floor(10000 + Math.random() * 90000)}`,
            fullname: name.trim(),
            email: emailLower,
            username: usernameFromEmail,
            createdAt: new Date().toISOString()
          })
        );
      }
    } catch {
      // Ignore storage error
    }

    return { ok: true, account: newAccount, emailLower };
  }, []);

  const logout = useCallback(() => {
    clearActiveSession();
    setActiveUser(null);
    if (showToast) {
      showToast('You have logged out safely. 👋', 'info');
    }
  }, [showToast]);

  const loginWithGoogle = useCallback((googleProfile = {}) => {
    const accounts = getAccounts();
    const name = (googleProfile?.name || 'Garima Sharma').trim();
    const email = (googleProfile?.email || 'garima.google@sanjog.com').trim().toLowerCase();
    const username = email.split('@')[0].replace(/[^a-z0-9_]/gi, '_') || 'google_user';
    const picture = googleProfile?.picture || '';

    let googleAccount = accounts.find(
      (acc) => acc && (acc.email || '').toLowerCase().trim() === email
    );

    if (googleAccount) {
      googleAccount = {
        ...googleAccount,
        name,
        picture: picture || googleAccount.picture,
        provider: 'google'
      };
      const updatedAccounts = accounts.map((acc) =>
        acc && (acc.email || '').toLowerCase().trim() === email ? googleAccount : acc
      );
      saveAccounts(updatedAccounts);
    } else {
      googleAccount = {
        name,
        username,
        email,
        picture,
        provider: 'google',
        createdAt: new Date().toISOString()
      };
      saveAccounts([...accounts, googleAccount]);
    }

    const sessionUser = setActiveSession(googleAccount, true);
    setActiveUser(sessionUser);
    return { ok: true, user: sessionUser, account: googleAccount };
  }, []);

  const updateActiveUserName = useCallback((fullname) => {
    if (!fullname) return;
    setActiveUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, name: fullname };
      try {
        sessionStorage.setItem(STORAGE_KEYS.ACTIVE_USER_KEY, JSON.stringify(updated));
        if (localStorage.getItem(STORAGE_KEYS.REMEMBERED_USER_KEY)) {
          localStorage.setItem(STORAGE_KEYS.REMEMBERED_USER_KEY, JSON.stringify(updated));
        }
        const accounts = getAccounts();
        const idx = accounts.findIndex(
          (a) =>
            (a.email && a.email.toLowerCase() === prev.email?.toLowerCase()) ||
            (a.username && a.username.toLowerCase() === prev.username?.toLowerCase())
        );
        if (idx >= 0) {
          accounts[idx].name = fullname;
          saveAccounts(accounts);
        }
      } catch {
        // Ignore
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.getActiveUser = () => activeUser || getActiveUser();
      window.logoutUser = logout;
    }
  }, [activeUser, logout]);

  return (
    <AuthContext.Provider
      value={{
        activeUser,
        isLoggedIn: Boolean(activeUser),
        login,
        loginWithGoogle,
        signup,
        logout,
        updateActiveUserName
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
