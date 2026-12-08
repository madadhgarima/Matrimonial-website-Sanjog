import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { useAuth } from '../hooks/useAuth.js';

function wrapper({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>{children}</AuthProvider>
    </ToastProvider>
  );
}

describe('AuthContext', () => {
  test('starts logged out and seeds the demo account without breaking storage keys', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.isLoggedIn).toBe(false);
    expect(result.current.activeUser).toBeNull();

    const accounts = JSON.parse(localStorage.getItem('sanjog_accounts'));
    expect(accounts.some((a) => a.email === 'garima@example.com')).toBe(true);
    expect(localStorage.getItem('sanjog_profile_garima@example.com')).not.toBeNull();
  });

  test('demo login succeeds and stores the session in the existing keys', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let res;
    act(() => {
      res = result.current.login('garima@example.com', 'Garima@123', true);
    });

    expect(res.ok).toBe(true);
    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.activeUser).toMatchObject({ name: 'Garima Madadh', email: 'garima@example.com' });
    expect(JSON.parse(sessionStorage.getItem('sanjog_active_user')).email).toBe('garima@example.com');
    // "Remember me" persists the session
    expect(localStorage.getItem('sanjog_remembered_user')).not.toBeNull();
  });

  test('login also accepts the username and rejects wrong password / unknown account', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let res;
    act(() => {
      res = result.current.login('garima', 'wrong-password');
    });
    expect(res).toMatchObject({ ok: false, reason: 'wrong_password' });
    expect(result.current.isLoggedIn).toBe(false);

    act(() => {
      res = result.current.login('nobody@example.com', 'Whatever@1');
    });
    expect(res).toMatchObject({ ok: false, reason: 'not_found' });

    act(() => {
      res = result.current.login('garima', 'Garima@123');
    });
    expect(res.ok).toBe(true);
  });

  test('signup creates an account + profile skeleton and blocks duplicates', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let res;
    act(() => {
      res = result.current.signup({ name: 'Test User', email: 'Test.User@gmail.com', password: 'Str0ng!Pass' });
    });
    expect(res.ok).toBe(true);
    expect(res.emailLower).toBe('test.user@gmail.com');

    const accounts = JSON.parse(localStorage.getItem('sanjog_accounts'));
    expect(accounts.some((a) => a.email === 'test.user@gmail.com' && a.username === 'test.user')).toBe(true);
    expect(JSON.parse(localStorage.getItem('sanjog_profile_test.user@gmail.com')).fullname).toBe('Test User');

    act(() => {
      res = result.current.signup({ name: 'Test User 2', email: 'test.user@gmail.com', password: 'Str0ng!Pass' });
    });
    expect(res).toMatchObject({ ok: false, reason: 'duplicate' });

    // The newly registered account can log in
    act(() => {
      res = result.current.login('test.user@gmail.com', 'Str0ng!Pass');
    });
    expect(res.ok).toBe(true);
  });

  test('logout clears session storage and returns to the logged-out state', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.login('garima@example.com', 'Garima@123', true);
    });
    expect(result.current.isLoggedIn).toBe(true);

    act(() => {
      result.current.logout();
    });
    expect(result.current.isLoggedIn).toBe(false);
    expect(result.current.activeUser).toBeNull();
    expect(sessionStorage.getItem('sanjog_active_user')).toBeNull();
    expect(localStorage.getItem('sanjog_remembered_user')).toBeNull();
    // Registered accounts are preserved after logout
    expect(JSON.parse(localStorage.getItem('sanjog_accounts')).length).toBeGreaterThan(0);
  });

  test('loginWithGoogle signs in the demo Google account and persists session', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let res;
    act(() => {
      res = result.current.loginWithGoogle();
    });

    expect(res.ok).toBe(true);
    expect(res.account).toMatchObject({
      name: 'Garima Sharma',
      username: 'garima_google',
      email: 'garima.google@sanjog.com',
      provider: 'google'
    });
    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.activeUser).toMatchObject({
      name: 'Garima Sharma',
      email: 'garima.google@sanjog.com'
    });

    const accounts = JSON.parse(localStorage.getItem('sanjog_accounts'));
    expect(accounts.some((a) => a.email === 'garima.google@sanjog.com' && a.provider === 'google')).toBe(true);
    expect(JSON.parse(sessionStorage.getItem('sanjog_active_user')).email).toBe('garima.google@sanjog.com');
    expect(localStorage.getItem('sanjog_remembered_user')).not.toBeNull();
  });

  test('loginWithGoogle accepts custom OAuth / chooser profile details', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let res;
    act(() => {
      res = result.current.loginWithGoogle({
        name: 'Aarav Verma',
        email: 'aarav.verma@gmail.com',
        picture: 'https://example.com/aarav.jpg'
      });
    });

    expect(res.ok).toBe(true);
    expect(res.account).toMatchObject({
      name: 'Aarav Verma',
      email: 'aarav.verma@gmail.com',
      picture: 'https://example.com/aarav.jpg',
      provider: 'google'
    });
    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.activeUser).toMatchObject({
      name: 'Aarav Verma',
      email: 'aarav.verma@gmail.com'
    });
  });
});
