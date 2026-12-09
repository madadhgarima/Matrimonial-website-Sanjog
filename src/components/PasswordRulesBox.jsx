import React from 'react';

function PasswordRulesBox({
  id = 'password-rules-box',
  password,
  rules,
  variant = 'login'
}) {
  const isSignup = variant === 'signup';

  return (
    <div className="password-rules-box" id={id}>
      {isSignup ? (
        <div style={{ fontWeight: 600, marginBottom: '6px', color: 'var(--text-body)' }}>Password must contain:</div>
      ) : (
        <span style={{ fontWeight: 600, color: 'var(--primary)', display: 'block', marginBottom: '5px' }}>
          Password Requirements:
        </span>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
        <span className={`rule-item ${password ? (rules.len ? 'rule-valid' : 'rule-invalid') : ''}`}>
          {password ? (rules.len ? '✓' : '✗') : '⚪'} At least 8 characters
        </span>
        <span className={`rule-item ${password ? (rules.upper ? 'rule-valid' : 'rule-invalid') : ''}`}>
          {password ? (rules.upper ? '✓' : '✗') : '⚪'} Uppercase letter (A–Z)
        </span>
        <span className={`rule-item ${password ? (rules.lower ? 'rule-valid' : 'rule-invalid') : ''}`}>
          {password ? (rules.lower ? '✓' : '✗') : '⚪'} Lowercase letter (a–z)
        </span>
        <span className={`rule-item ${password ? (rules.num ? 'rule-valid' : 'rule-invalid') : ''}`}>
          {password ? (rules.num ? '✓' : '✗') : '⚪'} Number (0–9)
        </span>
        <span
          className={`rule-item ${password ? (rules.special ? 'rule-valid' : 'rule-invalid') : ''}`}
          style={isSignup ? undefined : { gridColumn: 'span 2' }}
        >
          {password ? (rules.special ? '✓' : '✗') : '⚪'}{' '}
          {isSignup ? 'Special character (@#$%!...)' : 'Special char (@, #, $, !, etc.)'}
        </span>
        {isSignup && (
          <span className={`rule-item ${password ? (rules.noSpace ? 'rule-valid' : 'rule-invalid') : ''}`}>
            {password ? (rules.noSpace ? '✓' : '✗') : '⚪'} No spaces
          </span>
        )}
      </div>
    </div>
  );
}

export default PasswordRulesBox;
