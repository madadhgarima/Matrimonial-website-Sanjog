import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { validateEmailFormat, validatePasswordRequirements } from '../utils/validators.js';
import { ASSETS } from '../utils/assets.js';
import GoogleSignInModal, { preloadGoogleOAuth, triggerGoogleOAuth } from '../components/GoogleSignInModal.jsx';

function SignupPage() {
  const { activeUser, signup, loginWithGoogle, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRulesBox, setShowRulesBox] = useState(false);

  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [isCreated, setIsCreated] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passRef = useRef(null);
  const confirmRef = useRef(null);

  const passwordRules = validatePasswordRequirements(password).rules;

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
    setErrors({});
    setBanner(null);

    if (!name.trim()) {
      setErrors({ name: 'Please enter your full name.' });
      setBanner({ type: 'error', text: '⚠️ Please enter your full name.' });
      nameRef.current?.focus();
      return;
    }

    const emailCheck = validateEmailFormat(email, true);
    if (!emailCheck.valid) {
      setErrors({ email: emailCheck.message });
      setBanner({ type: 'error', text: `⚠️ ${emailCheck.message}` });
      emailRef.current?.focus();
      return;
    }

    const passCheck = validatePasswordRequirements(password);
    if (!passCheck.valid) {
      setShowRulesBox(true);
      setErrors({ password: passCheck.message });
      setBanner({ type: 'error', text: `⚠️ ${passCheck.message}` });
      passRef.current?.focus();
      return;
    }

    if (!confirmPassword) {
      setErrors({ confirm: 'Please confirm your password.' });
      setBanner({ type: 'error', text: '⚠️ Please confirm your password.' });
      confirmRef.current?.focus();
      return;
    }

    if (password !== confirmPassword) {
      setErrors({ confirm: 'Passwords do not match.' });
      setBanner({ type: 'error', text: '❌ Passwords do not match. Please verify and re-type your password.' });
      confirmRef.current?.focus();
      return;
    }

    if (!termsAccepted) {
      setBanner({ type: 'error', text: '⚠️ Please accept the Terms of Service to create your account.' });
      return;
    }

    const res = signup({ name, email, password });
    if (!res.ok) {
      setErrors({ email: 'Email already registered.' });
      setBanner({ type: 'error', duplicateEmail: email });
      emailRef.current?.focus();
      return;
    }

    setIsCreated(true);
    setBanner({
      type: 'success',
      text: `🎉 Account Created Successfully! Welcome to Sanjog, ${name.trim()}. Redirecting to Login...`
    });
    showToast(`Account registered for ${name.trim()}! Please sign in. ✔`, 'success');

    setTimeout(() => {
      navigate(`/login?msg=registered&email=${encodeURIComponent(res.emailLower)}`);
    }, 1000);
  };

  return (
    <div className="auth-page-scope">
      <div className="login-container">
        <section className="left-section">
          <div className="left-content">
            <div className="badge">✨ Verified &amp; Trusted Matrimonial Network</div>
            <div className="hero-text">
              <h1>Begin Your Sacred Journey</h1>
              <p>Where hearts connect, traditions unite, and families celebrate eternal beginnings.</p>
            </div>
            <div className="features-list">
              <p>✓ 100% Free Registration</p>
              <p>🔒 Strict Privacy Controls</p>
              <p>❤️ Personalized Matches</p>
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

            <h2>Create Account</h2>
            <p className="subtitle">Register in seconds to discover verified life matches</p>

            {activeUser && !banner && (
              <div className="auth-msg-banner auth-msg-info" role="alert">
                ℹ️ You are currently signed in as <strong>{activeUser.name}</strong> ({activeUser.email}).{' '}
                <Link to="/my-profile" style={{ color: '#8D3F50', fontWeight: 600 }}>
                  Go to Profile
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
              </div>
            )}

            {banner && (
              <div className={`auth-msg-banner auth-msg-${banner.type}`} role="alert">
                {banner.duplicateEmail ? (
                  <>
                    ❌ An account with <strong>{banner.duplicateEmail}</strong> already exists. Please{' '}
                    <Link
                      to={`/login?email=${encodeURIComponent(banner.duplicateEmail)}`}
                      style={{ color: '#8D3F50', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      sign in here
                    </Link>
                    .
                  </>
                ) : (
                  banner.text
                )}
              </div>
            )}

            <form id="signup-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <label htmlFor="reg-fullname">Full Name</label>
                  {errors.name && (
                    <span id="reg-name-error" className="field-error-msg" role="alert">
                      {errors.name}
                    </span>
                  )}
                </div>
                <input
                  ref={nameRef}
                  type="text"
                  id="reg-fullname"
                  name="fullname"
                  placeholder="e.g. Dr. Priya Sharma"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  className={errors.name ? 'input-invalid' : ''}
                  required
                  autoComplete="name"
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <label htmlFor="reg-email">Gmail Address</label>
                  {errors.email && (
                    <span id="reg-email-error" className="field-error-msg" role="alert">
                      {errors.email}
                    </span>
                  )}
                </div>
                <input
                  ref={emailRef}
                  type="email"
                  id="reg-email"
                  name="email"
                  placeholder="e.g. priya.sharma@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  className={errors.email ? 'input-invalid' : ''}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <label htmlFor="reg-password">Password</label>
                  {errors.password && (
                    <span id="reg-password-error" className="field-error-msg" role="alert">
                      {errors.password}
                    </span>
                  )}
                </div>
                <div className="password-wrapper">
                  <input
                    ref={passRef}
                    type={showPassword ? 'text' : 'password'}
                    id="reg-password"
                    name="password"
                    placeholder="Create a secure password"
                    value={password}
                    onFocus={() => setShowRulesBox(true)}
                    onChange={(e) => {
                      setShowRulesBox(true);
                      setPassword(e.target.value);
                      setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    className={errors.password ? 'input-invalid' : ''}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    id="toggle-reg-password"
                    title="Show or hide password"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                {showRulesBox && (
                  <div id="reg-password-rules" className="password-rules-box">
                    <div style={{ fontWeight: 600, marginBottom: '6px', color: '#49393C' }}>Password must contain:</div>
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
                      <span className={`rule-item ${password ? (passwordRules.special ? 'rule-valid' : 'rule-invalid') : ''}`}>
                        {password ? (passwordRules.special ? '✓' : '✗') : '⚪'} Special character (@#$%!...)
                      </span>
                      <span className={`rule-item ${password ? (passwordRules.noSpace ? 'rule-valid' : 'rule-invalid') : ''}`}>
                        {password ? (passwordRules.noSpace ? '✓' : '✗') : '⚪'} No spaces
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                  <label htmlFor="reg-confirm-password">Confirm Password</label>
                  {errors.confirm && (
                    <span id="reg-confirm-error" className="field-error-msg" role="alert">
                      {errors.confirm}
                    </span>
                  )}
                </div>
                <div className="password-wrapper">
                  <input
                    ref={confirmRef}
                    type={showConfirm ? 'text' : 'password'}
                    id="reg-confirm-password"
                    name="confirmPassword"
                    placeholder="Re-enter password to confirm"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrors((prev) => ({ ...prev, confirm: '' }));
                    }}
                    className={errors.confirm ? 'input-invalid' : ''}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    id="toggle-reg-confirm"
                    title="Show or hide password"
                    aria-label="Toggle confirm password visibility"
                    onClick={() => setShowConfirm((prev) => !prev)}
                  >
                    {showConfirm ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <div className="remember-me">
                  <input
                    type="checkbox"
                    id="reg-terms"
                    name="terms"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    required
                  />
                  <label htmlFor="reg-terms">
                    I agree to Sanjog&apos;s <Link to="/help-support" style={{ color: '#8D3F50' }}>Terms</Link> &amp;{' '}
                    <Link to="/help-support" style={{ color: '#8D3F50' }}>Privacy Policy</Link>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                id="btn-reg-submit"
                className="btn-login"
                disabled={isCreated}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'center',
                  border: 'none',
                  cursor: 'pointer',
                  background: isCreated ? '#2E7D32' : undefined
                }}
              >
                {isCreated ? 'Account Created! Redirecting... ✔' : 'Register Account'}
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
                <span>Sign up with Google</span>
              </button>

              <p className="signup-text">
                Already have an account? <Link to="/login" id="link-to-login">Login</Link>
              </p>

              <p className="terms-text">
                Sanjog Matrimonial strictly preserves privacy and never shares your details without explicit consent.
              </p>
            </form>
          </div>
        </section>
      </div>
      <GoogleSignInModal />
    </div>
  );
}

export default SignupPage;
