import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { validatePasswordRequirements } from '../utils/validators.js';
import { ASSETS } from '../utils/assets.js';
import GoogleSignInModal, { preloadGoogleOAuth, triggerGoogleOAuth } from '../components/GoogleSignInModal.jsx';

function LoginPage() {
  const { activeUser, login, loginWithGoogle, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const msgType = searchParams.get('msg');
  const prefillEmail = searchParams.get('email');
  const redirectTarget = searchParams.get('redirect');

  const [identifier, setIdentifier] = useState(() =>
    prefillEmail ? decodeURIComponent(prefillEmail) : 'garima@example.com'
  );
  const [password, setPassword] = useState(() => (prefillEmail ? '' : 'Garima@123'));
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passError, setPassError] = useState('');
  const [banner, setBanner] = useState(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const emailRef = useRef(null);
  const passRef = useRef(null);

  useEffect(() => {
    if (prefillEmail && passRef.current) {
      passRef.current.focus();
    }
  }, [prefillEmail]);

  useEffect(() => {
    return preloadGoogleOAuth({
      onSuccess: (googleProfile) => {
        const res = loginWithGoogle(googleProfile);
        showToast(`Signed in with Google as ${res.account.name}!`, 'success');
        const targetPath = redirectTarget ? decodeURIComponent(redirectTarget) : '/';
        const safeTarget = targetPath.startsWith('/') ? targetPath : '/';
        navigate(safeTarget, { replace: true });
      },
      showToast
    });
  }, [loginWithGoogle, navigate, redirectTarget, showToast]);

  useEffect(() => {
    if (msgType === 'login_required') {
      setBanner({
        type: 'info',
        html: '🔒 <strong>Login Required:</strong> Please log in to access your Sanjog profile, matches, messages, and protected matrimonial features.'
      });
    } else if (msgType === 'registered') {
      setBanner({
        type: 'success',
        html: '🎉 <strong>Account Created Successfully!</strong> Please enter your password to sign in.'
      });
    } else if (msgType === 'logged_out') {
      setBanner({
        type: 'info',
        html: '👋 <strong>Logged Out:</strong> You have been signed out safely. Your saved profile data remains preserved.'
      });
    } else if (activeUser) {
      setBanner({
        type: 'info',
        activeSession: true
      });
    } else {
      setBanner(null);
    }
  }, [msgType, activeUser]);

  const passwordRules = validatePasswordRequirements(password).rules;

  const handleFillDemo = () => {
    setIdentifier('garima@example.com');
    setPassword('Garima@123');
    setEmailError('');
    setPassError('');
    showToast('Filled demo credentials for garima@example.com', 'info');
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (trimmed) {
      showToast(`Password reset link sent to ${trimmed}! ✉`, 'success');
    } else {
      showToast('Enter your email address above to receive reset instructions.', 'info');
      emailRef.current?.focus();
    }
  };

  const handleGoogleSuccess = (googleProfile) => {
    const res = loginWithGoogle(googleProfile);
    showToast(`Signed in with Google as ${res.account.name}!`, 'success');
    const targetPath = redirectTarget ? decodeURIComponent(redirectTarget) : '/';
    const safeTarget = targetPath.startsWith('/') ? targetPath : '/';
    navigate(safeTarget, { replace: true });
  };

  const handleGoogleLogin = () => {
    triggerGoogleOAuth({
      onSuccess: handleGoogleSuccess,
      showToast
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setEmailError('');
    setPassError('');

    const rawIdentifier = identifier.trim();
    const rawPassword = password;

    if (!rawIdentifier && !rawPassword.trim()) {
      setEmailError('Please enter your email or username.');
      setPassError('Please enter your password.');
      setBanner({ type: 'error', text: 'Please enter your email/username and password.' });
      showToast('Please enter your email/username and password.', 'error');
      emailRef.current?.focus();
      return;
    }

    if (!rawIdentifier) {
      setEmailError('Please enter your email or username.');
      setBanner({ type: 'error', text: 'Please enter your email or username.' });
      showToast('Please enter your email or username.', 'error');
      emailRef.current?.focus();
      return;
    }

    if (!rawPassword.trim()) {
      setPassError('Please enter your password.');
      setBanner({ type: 'error', text: 'Please enter your password.' });
      showToast('Please enter your password.', 'error');
      passRef.current?.focus();
      return;
    }

    const result = login(rawIdentifier, rawPassword, remember);
    if (!result.ok) {
      if (result.reason === 'not_found') {
        setEmailError('No account found for this identifier.');
        setBanner({ type: 'error', notFoundIdentifier: rawIdentifier });
        emailRef.current?.focus();
      } else {
        setPassError('Incorrect password.');
        setBanner({ type: 'error', text: '❌ Incorrect password. Please try again or use Forgot Password.' });
        passRef.current?.focus();
      }
      return;
    }

    setBanner({
      type: 'success',
      text: `✔ Welcome back, ${result.account.name}! Redirecting...`
    });
    showToast(`Welcome back, ${result.account.name}! Signed in successfully. ✔`, 'success');
    setIsRedirecting(true);

    const targetPath = redirectTarget ? decodeURIComponent(redirectTarget) : '/';
    const safeTarget = targetPath.startsWith('/') ? targetPath : '/';
    setTimeout(() => {
      navigate(safeTarget, { replace: true });
    }, 550);
  };

  return (
    <div className="auth-page-scope">
      <div className="login-container">
        <section className="left-section">
          <div className="left-content">
            <div className="badge">✨ Verified &amp; Trusted Matrimonial</div>
            <div className="hero-text">
              <h1>Meet. Connect. Find Your Sanjog.</h1>
              <p>Where meaningful connections turn into beautiful beginnings.</p>
            </div>
            <div className="features-list">
              <p>✓ 100% Verified Profiles</p>
              <p>🔒 Strict Privacy Control</p>
              <p>❤️ Thousands of Happily Married</p>
            </div>
          </div>
        </section>

        <section className="right-section">
          <div className="form-box">
            <div className="brand">
              <Link to="/" className="brand-header-row" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="brand-logo">
                  <img src={ASSETS.logoImg} alt="Sanjog Logo" className="brand-logo-img" />
                  <span className="brand-name">Sanjog</span>
                </div>
                <span className="brand-divider">|</span>
                <span className="brand-tagline">Choose Your Forever</span>
              </Link>
            </div>

            <h2>Welcome Back</h2>
            <p className="subtitle">Please enter your details to sign in</p>

            {banner && (
              <div className={`auth-msg-banner auth-msg-${banner.type}`} role="alert">
                {banner.activeSession && activeUser ? (
                  <>
                    ℹ️ You are currently signed in as <strong>{activeUser.name}</strong> ({activeUser.email}).{' '}
                    <Link to="/my-profile" style={{ color: '#8D3F50', fontWeight: 600, textDecoration: 'underline' }}>
                      View Profile
                    </Link>{' '}
                    or{' '}
                    <button
                      type="button"
                      onClick={logout}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: '#8D3F50',
                        fontWeight: 600,
                        textDecoration: 'underline',
                        cursor: 'pointer'
                      }}
                    >
                      Logout
                    </button>
                  </>
                ) : banner.notFoundIdentifier ? (
                  <>
                    ❌ No account found for &quot;<strong>{banner.notFoundIdentifier}</strong>&quot;. Please{' '}
                    <Link to="/signup" style={{ color: '#8D3F50', fontWeight: 600, textDecoration: 'underline' }}>
                      create an account first
                    </Link>
                    .
                  </>
                ) : banner.html ? (
                  <span dangerouslySetInnerHTML={{ __html: banner.html }} />
                ) : (
                  banner.text
                )}
              </div>
            )}

            <form id="login-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <label htmlFor="email">Email Address</label>
                  {emailError && (
                    <span id="email-error" className="field-error-msg" role="alert">
                      {emailError}
                    </span>
                  )}
                </div>
                <input
                  ref={emailRef}
                  type="email"
                  id="email"
                  name="email"
                  placeholder="garima@example.com"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setEmailError('');
                  }}
                  className={emailError ? 'input-invalid' : ''}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <label htmlFor="password">Password</label>
                  {passError && (
                    <span id="password-error" className="field-error-msg" role="alert">
                      {passError}
                    </span>
                  )}
                </div>
                <div className="password-wrapper">
                  <input
                    ref={passRef}
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPassError('');
                    }}
                    className={passError ? 'input-invalid' : ''}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    id="toggle-password"
                    title="Show or hide password"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                <div className="password-rules-box" id="password-rules-box">
                  <span style={{ fontWeight: 600, color: '#8D3F50', display: 'block', marginBottom: '5px' }}>
                    Password Requirements:
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                    <span className={`rule-item ${password ? (passwordRules.len ? 'rule-valid' : 'rule-invalid') : ''}`}>
                      {password ? (passwordRules.len ? '✓' : '✗') : '⚪'} At least 8 characters
                    </span>
                    <span className={`rule-item ${password ? (passwordRules.upper ? 'rule-valid' : 'rule-invalid') : ''}`}>
                      {password ? (passwordRules.upper ? '✓' : '✗') : '⚪'} Uppercase letter (A–Z)
                    </span>
                    <span className={`rule-item ${password ? (passwordRules.lower ? 'rule-valid' : 'rule-invalid') : ''}`}>
                      {password ? (passwordRules.lower ? '✓' : '✗') : '⚪'} Lowercase letter (a–z)
                    </span>
                    <span className={`rule-item ${password ? (passwordRules.num ? 'rule-valid' : 'rule-invalid') : ''}`}>
                      {password ? (passwordRules.num ? '✓' : '✗') : '⚪'} Number (0–9)
                    </span>
                    <span
                      className={`rule-item ${password ? (passwordRules.special ? 'rule-valid' : 'rule-invalid') : ''}`}
                      style={{ gridColumn: 'span 2' }}
                    >
                      {password ? (passwordRules.special ? '✓' : '✗') : '⚪'} Special char (@, #, $, !, etc.)
                    </span>
                  </div>
                </div>
              </div>

              <div className="form-options">
                <div className="remember-me">
                  <input
                    type="checkbox"
                    id="remember"
                    name="remember"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <label htmlFor="remember">Remember me</label>
                </div>
                <a href="#forgot" id="forgotLink" className="forgot-link" onClick={handleForgotPassword}>
                  Forgot Password?
                </a>
              </div>

              <button
                type="submit"
                id="btn-login-submit"
                className="btn-login"
                disabled={isRedirecting}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'center',
                  border: 'none',
                  cursor: 'pointer',
                  background: isRedirecting ? '#2E7D32' : undefined
                }}
              >
                {isRedirecting ? 'Redirecting to Home... ✔' : 'Login'}
              </button>

              <div className="divider">
                <span>OR</span>
              </div>

              <button type="button" className="btn-google" onClick={handleGoogleLogin}>
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
                  alt="Google Logo"
                  className="google-icon"
                />
                <span>Continue with Google</span>
              </button>

              <p className="signup-text">
                Don&apos;t have an account? <Link to="/signup">Create Account</Link>
              </p>

              <div className="demo-accounts-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <strong style={{ color: '#8D3F50' }}>🎓 College Evaluation Demo Account</strong>
                  <span style={{ fontSize: '10.5px', color: '#888' }}>Pre-filled for Evaluation</span>
                </div>
                <div className="demo-account-item">
                  <div>
                    <strong>Garima Madadh</strong>
                    <br />
                    <code style={{ color: '#8D3F50', fontSize: '11.5px' }}>garima@example.com</code> |{' '}
                    <code style={{ fontSize: '11.5px' }}>Garima@123</code>
                  </div>
                  <button type="button" className="demo-account-fill-btn" onClick={handleFillDemo}>
                    Fill ↗
                  </button>
                </div>
              </div>

              <p className="terms-text">
                By signing in, you agree to Sanjog&apos;s <Link to="/help-support">Terms of Service</Link> and{' '}
                <Link to="/help-support">Privacy Policy</Link>.
              </p>
            </form>
          </div>
        </section>
      </div>
      <GoogleSignInModal />
    </div>
  );
}

export default LoginPage;
