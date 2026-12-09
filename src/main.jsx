import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { MatrimonialProvider } from './context/MatrimonialContext.jsx';

// Existing Sanjog design (reused, not redesigned)
import './styles/home.css';
import './styles/site-scoped.css';
import './styles/inner-pages.css';
import './styles/auth.css';
import './styles/welcome.css';

/**
 * React entry point for Sanjog Matrimonial.
 * Provider order matters: Toast -> Auth (uses toasts) -> Matrimonial (uses auth + toasts).
 */
const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <BrowserRouter>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <MatrimonialProvider>
                <App />
              </MatrimonialProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </BrowserRouter>
    </React.StrictMode>
  );
}
