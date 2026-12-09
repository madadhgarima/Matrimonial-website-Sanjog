import { useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './useAuth.js';
import { useToast } from './useToast.js';
import { preloadGoogleOAuth, triggerGoogleOAuth } from '../services/googleAuthService.js';

export function useGoogleAuth() {
  const { loginWithGoogle } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const handleGoogleSuccess = useCallback(
    (googleProfile) => {
      const res = loginWithGoogle(googleProfile);
      showToast(`Signed in with Google as ${res.account.name}!`, 'success');
      const targetPath = redirectTarget ? decodeURIComponent(redirectTarget) : '/';
      const safeTarget = targetPath.startsWith('/') ? targetPath : '/';
      navigate(safeTarget, { replace: true });
    },
    [loginWithGoogle, navigate, redirectTarget, showToast]
  );

  useEffect(() => {
    return preloadGoogleOAuth({
      onSuccess: handleGoogleSuccess,
      showToast
    });
  }, [handleGoogleSuccess, showToast]);

  const handleGoogleLogin = useCallback(() => {
    triggerGoogleOAuth({
      onSuccess: handleGoogleSuccess,
      showToast
    });
  }, [handleGoogleSuccess, showToast]);

  return { handleGoogleLogin };
}
