import React, { createContext, useState, useCallback, useEffect } from 'react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    let icon = '✔';
    if (type === 'info') icon = 'ℹ';
    if (type === 'error') icon = '⚠️';
    if (message.includes('❤') || message.includes('Shortlist')) icon = '❤';
    if (message.includes('💌') || message.includes('Interest')) icon = '💌';
    if (message.includes('📞') || message.includes('Call')) icon = '📞';
    if (message.includes('🎉')) icon = '🎉';

    setToasts((prev) => [...prev, { id, message, type, icon }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.showToast = showToast;
    }
  }, [showToast]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}
