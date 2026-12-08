import React from 'react';
import { useToast } from '../hooks/useToast.js';

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="sanjog-toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`sanjog-toast ${toast.type} show`}
          role="status"
          onClick={() => removeToast(toast.id)}
          style={{ cursor: 'pointer' }}
        >
          <span style={{ fontSize: '1.1rem' }}>{toast.icon}</span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
