import React, { useEffect } from 'react';

function Modal({ isOpen, onClose, title, children, maxWidth = '500px' }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="sanjog-modal-overlay active"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="sanjog-modal-card" style={{ maxWidth }}>
        <button
          type="button"
          className="sanjog-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>
        {title && (
          <h3
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.35rem',
              color: 'var(--primary)',
              marginBottom: '14px',
              paddingRight: '32px'
            }}
          >
            {title}
          </h3>
        )}
        {children}
      </div>
    </div>
  );
}

export default Modal;
