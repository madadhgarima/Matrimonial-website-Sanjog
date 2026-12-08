import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { MatrimonialProvider } from '../context/MatrimonialContext.jsx';

function renderApp(initialPath) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <AuthProvider>
          <MatrimonialProvider>
            <App />
          </MatrimonialProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Public routes', () => {
  test('/ renders the homepage with navbar, hero and Why Choose Sanjog', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /Meet\. Connect\. Find Your Sanjog\./i })).toBeInTheDocument();
    expect(screen.getByText(/Why Choose Sanjog/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Login/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Register/i })).toBeInTheDocument();
  });

  test('/index.html also renders the homepage', () => {
    renderApp('/index.html');
    expect(screen.getByRole('heading', { name: /Meet\. Connect\. Find Your Sanjog\./i })).toBeInTheDocument();
  });

  test('/home redirects to the homepage', () => {
    renderApp('/home');
    expect(screen.getByRole('heading', { name: /Meet\. Connect\. Find Your Sanjog\./i })).toBeInTheDocument();
  });

  test('unknown routes render the 404 page', async () => {
    renderApp('/this-page-does-not-exist');
    expect(await screen.findByText(/We Couldn't Find That Page/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Return to Home/i })).toBeInTheDocument();
  });

  test('/help-support (and the /about alias) render the Help & Support page', async () => {
    const { unmount } = renderApp('/help-support');
    expect(await screen.findByText(/The Sanjog Story/i)).toBeInTheDocument();
    unmount();
    renderApp('/about');
    expect(await screen.findByText(/The Sanjog Story/i)).toBeInTheDocument();
  });
});

describe('ProtectedRoute', () => {
  test('unauthenticated users are redirected from /find-matches to the login page', async () => {
    renderApp('/find-matches');
    expect(await screen.findByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument();
    expect(screen.getByText(/Login Required/i)).toBeInTheDocument();
    expect(screen.queryByText(/Verified Matches/i)).not.toBeInTheDocument();
  });

  test.each(['/my-profile', '/messages', '/notifications', '/shortlisted', '/register'])(
    '%s redirects unauthenticated users to /login',
    async (path) => {
      renderApp(path);
      expect(await screen.findByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument();
    }
  );

  test('authenticated users can open a protected route', async () => {
    sessionStorage.setItem(
      'sanjog_active_user',
      JSON.stringify({ name: 'Garima Madadh', email: 'garima@example.com', username: 'garima' })
    );
    renderApp('/find-matches');
    expect(await screen.findByText(/Dr\. Priya Sharma/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Welcome Back/i })).not.toBeInTheDocument();
  });

  test('dynamic /profile/:id renders the matching candidate for authenticated users', async () => {
    sessionStorage.setItem(
      'sanjog_active_user',
      JSON.stringify({ name: 'Garima Madadh', email: 'garima@example.com', username: 'garima' })
    );
    renderApp('/profile/2');
    expect(await screen.findByRole('heading', { name: /Rohan Mehta/i })).toBeInTheDocument();
  });
});
