import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { AuthContext } from './AuthContext.jsx';
import { ToastContext } from './ToastContext.jsx';
import {
  getFavorites,
  saveFavorites,
  getInterests,
  saveInterests,
  getUserProfile,
  saveUserProfile,
  removeUserProfile,
  getSavedMessages,
  saveMessages,
  getSavedNotifications,
  saveNotifications
} from '../services/storageService.js';
import { readImageFileAsDataUrl } from '../services/fileService.js';
import { INITIAL_CHAT_THREADS, INITIAL_NOTIFICATIONS } from '../data/initialData.js';
import { PROFILES } from '../data/profiles.js';
import { STORAGE_KEYS } from '../data/demoSeed.js';

export const MatrimonialContext = createContext(null);

const DEFAULT_AVATAR_PATH = 'images/default-avatar.svg';

export function MatrimonialProvider({ children }) {
  const authCtx = useContext(AuthContext);
  const activeUser = authCtx?.activeUser || null;
  const updateActiveUserName = authCtx?.updateActiveUserName;

  const toastCtx = useContext(ToastContext);
  const showToast = toastCtx?.showToast;

  const [favorites, setFavorites] = useState(() => getFavorites());
  const [interests, setInterests] = useState(() => getInterests());
  const [userProfile, setUserProfile] = useState(() => getUserProfile(activeUser));
  const [threads, setThreads] = useState(() => getSavedMessages(INITIAL_CHAT_THREADS));
  const [notifications, setNotifications] = useState(() => getSavedNotifications(INITIAL_NOTIFICATIONS));

  // Sync userProfile whenever activeUser changes
  useEffect(() => {
    setUserProfile(getUserProfile(activeUser));
  }, [activeUser]);

  const toggleFavorite = useCallback(
    (id, nameOverride) => {
      const targetId = String(id);
      const profile = PROFILES.find((p) => p.id === targetId);
      const displayName = nameOverride || profile?.name || 'Candidate';

      const exists = favorites.includes(targetId);
      const next = exists ? favorites.filter((item) => item !== targetId) : [...favorites, targetId];
      setFavorites(next);
      saveFavorites(next);
      if (showToast) {
        showToast(
          exists ? `Removed ${displayName} from your Shortlist` : `Added ${displayName} to your Shortlist! ❤`,
          exists ? 'info' : 'success'
        );
      }
    },
    [favorites, showToast]
  );

  const sendInterest = useCallback(
    (id, nameOverride) => {
      const targetId = String(id);
      const profile = PROFILES.find((p) => p.id === targetId);
      const displayName = nameOverride || profile?.name || 'Candidate';

      if (interests.includes(targetId)) {
        if (showToast) {
          showToast(`Interest already sent to ${displayName}.`, 'info');
        }
        return;
      }
      const next = [...interests, targetId];
      setInterests(next);
      saveInterests(next);
      if (showToast) {
        showToast(`Interest invitation sent to ${displayName}! 💌`, 'success');
      }
    },
    [interests, showToast]
  );

  const withdrawInterest = useCallback(
    (id, nameOverride) => {
      const targetId = String(id);
      const profile = PROFILES.find((p) => p.id === targetId);
      const displayName = nameOverride || profile?.name || 'Candidate';

      const next = interests.filter((item) => item !== targetId);
      setInterests(next);
      saveInterests(next);
      if (showToast) {
        showToast(`Withdrew interest invitation for ${displayName}.`, 'info');
      }
    },
    [interests, showToast]
  );

  const saveProfile = useCallback(
    (profileData) => {
      saveUserProfile(profileData, activeUser);
      setUserProfile(profileData);
      if (profileData.fullname && updateActiveUserName) {
        updateActiveUserName(profileData.fullname);
      }
      try {
        localStorage.setItem(
          STORAGE_KEYS.LEGACY_USER,
          JSON.stringify({
            name: profileData.fullname,
            email: profileData.email,
            phone: profileData.phone
          })
        );
        localStorage.setItem(STORAGE_KEYS.LEGACY_LOGGED_IN, 'true');
      } catch {
        // Ignore
      }
    },
    [activeUser, updateActiveUserName]
  );

  const resetProfile = useCallback(() => {
    removeUserProfile(activeUser);
    setUserProfile(null);
    if (showToast) {
      showToast('Profile reset to clean state.', 'info');
    }
  }, [activeUser, showToast]);

  const uploadUserPhoto = useCallback(
    async (file) => {
      const photoData = await readImageFileAsDataUrl(file);
      let current = getUserProfile(activeUser);
      if (!current && activeUser) {
        current = {
          profileId: `SJ-${Math.floor(10000 + Math.random() * 90000)}`,
          fullname: activeUser.name || 'Member',
          email: activeUser.email || '',
          username: activeUser.username || ''
        };
      }
      if (!current) return null;

      const existingPhoto = current.photo || '';
      const isDefault = !existingPhoto || existingPhoto === DEFAULT_AVATAR_PATH;

      let updated;
      if (isDefault) {
        const cleanedGallery = (current.gallery || []).filter(
          (p) => p && p !== photoData && p !== DEFAULT_AVATAR_PATH
        );
        updated = { ...current, photo: photoData, gallery: cleanedGallery };
      } else if (existingPhoto === photoData) {
        updated = { ...current };
      } else {
        const currentGallery = Array.isArray(current.gallery) ? current.gallery : [];
        const nextGallery = currentGallery.includes(photoData) ? currentGallery : [...currentGallery, photoData];
        updated = { ...current, gallery: nextGallery };
      }

      saveUserProfile(updated, activeUser);
      setUserProfile(updated);
      if (showToast) {
        showToast('Photo uploaded successfully! 📷', 'success');
      }
      return updated;
    },
    [activeUser, showToast]
  );

  const deleteGalleryPhoto = useCallback(
    (photoUrl) => {
      if (!userProfile) return;
      const nextGallery = (userProfile.gallery || []).filter((p) => p !== photoUrl);
      const updated = { ...userProfile, gallery: nextGallery };
      saveUserProfile(updated, activeUser);
      setUserProfile(updated);
      if (showToast) {
        showToast('Photo removed from album.', 'info');
      }
    },
    [userProfile, activeUser, showToast]
  );

  const sendMessage = useCallback((contactName, text) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: `msg-${Date.now()}`,
      type: 'sent',
      text: trimmed,
      time: timeStr
    };
    setThreads((prev) => {
      const existing = prev[contactName] || [];
      const next = { ...prev, [contactName]: [...existing, newMsg] };
      saveMessages(next);
      return next;
    });
  }, []);

  const shareNotificationChart = useCallback(
    (notifId) => {
      setNotifications((prev) => {
        const next = prev.map((n) =>
          n.id === notifId ? { ...n, chartShared: true, isUnread: false, actionLabel: '✔ Chart Shared' } : n
        );
        saveNotifications(next);
        return next;
      });
      if (showToast) {
        showToast('Horoscope chart shared with Rohan Mehta! 📜', 'success');
      }
    },
    [showToast]
  );

  const dismissNotification = useCallback(
    (notifId) => {
      setNotifications((prev) => {
        const next = prev.filter((n) => n.id !== notifId);
        saveNotifications(next);
        return next;
      });
      if (showToast) {
        showToast('Notification dismissed.', 'info');
      }
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, isUnread: false }));
      saveNotifications(next);
      return next;
    });
    if (showToast) {
      showToast('All notifications marked as read.', 'info');
    }
  }, [showToast]);

  return (
    <MatrimonialContext.Provider
      value={{
        favorites,
        toggleFavorite,
        interests,
        sendInterest,
        withdrawInterest,
        userProfile,
        saveProfile,
        resetProfile,
        uploadUserPhoto,
        deleteGalleryPhoto,
        threads,
        sendMessage,
        notifications,
        shareNotificationChart,
        dismissNotification,
        markAllNotificationsRead
      }}
    >
      {children}
    </MatrimonialContext.Provider>
  );
}
