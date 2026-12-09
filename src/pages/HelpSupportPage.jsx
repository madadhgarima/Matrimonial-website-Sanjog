import React, { useState, useRef } from 'react';
import { validateEmailFormat } from '../utils/validators.js';
import { useToast } from '../hooks/useToast.js';
import '../styles/help-support.css';

function HelpSupportPage() {
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('verification');
  const [message, setMessage] = useState('');
  const [statusFeedback, setStatusFeedback] = useState(null);
  const [invalidField, setInvalidField] = useState('');

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const msgRef = useRef(null);

  const showFeedback = (msg, isSuccess, fieldKey, ref) => {
    setStatusFeedback({ msg, isSuccess });
    setInvalidField(isSuccess ? '' : fieldKey);
    if (!isSuccess && ref?.current) {
      ref.current.focus();
    }
    showToast(msg, isSuccess ? 'success' : 'info');
  };

  const handleInquirySubmit = (e) => {
    e.preventDefault();

    if (!name.trim() || name.trim().length < 2) {
      showFeedback('Please enter your full name.', false, 'name', nameRef);
      return;
    }

    const emailCheck = validateEmailFormat(email.trim(), false);
    if (!emailCheck.valid) {
      showFeedback('Please enter a valid email address (e.g. name@example.com).', false, 'email', emailRef);
      return;
    }

    const digitsOnly = phone.replace(/[^0-9]/g, '');
    if (!phone.trim() || digitsOnly.length < 7) {
      showFeedback('Please enter a valid phone number (at least 7 to 10 digits).', false, 'phone', phoneRef);
      return;
    }

    if (!message.trim() || message.trim().length < 5) {
      showFeedback('Please describe your requirement or query in the message box.', false, 'message', msgRef);
      return;
    }

    setName('');
    setEmail('');
    setPhone('');
    setSubject('verification');
    setMessage('');
    showFeedback('Your inquiry has been submitted successfully! Our team will get back to you soon.', true, '', null);
  };

  return (
    <main className="main-content container">
      {/* Hero / Intro Header */}
      <div
        className="support-intro-card"
        style={{
          textAlign: 'center',
          marginBottom: '40px',
          background: 'var(--surface)',
          border: '1.5px solid #D4A373',
          borderRadius: 'var(--radius-lg)',
          padding: '36px 32px',
          boxShadow: '0 6px 24px rgba(212, 163, 115, 0.12)'
        }}
      >
        <span
          style={{
            color: 'var(--primary)',
            fontSize: '13px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}
        >
          Sanjog Help &amp; Support
        </span>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.6rem', color: 'var(--text-dark)', margin: '8px 0 16px 0' }}>
          Meet. Connect. Find Your Sanjog.
        </h1>
        <div className="wedding-divider"></div>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', lineHeight: 1.7, maxWidth: '760px', margin: '0 auto' }}>
          Founded on the timeless principle that marriage is not merely the union of two individuals, but the sacred
          blending of two families, values, and traditions. We are here to support every step of your matrimonial
          journey.
        </p>
      </div>

      {/* Section 1: The Sanjog Story Card */}
      <article className="story-card">
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', color: 'var(--primary)', marginBottom: '16px' }}>
          The Sanjog Story
        </h2>
        <p style={{ color: 'var(--text-dark)', marginBottom: '16px' }}>
          In a digital era crowded with casual dating apps and superficial swipe mechanisms,{' '}
          <strong>Sanjog Matrimonial</strong> was crafted to provide an oasis of authenticity, trust, and reverence for
          traditional Indian matchmaking.
        </p>
        <p style={{ color: 'var(--text-dark)', marginBottom: '16px' }}>
          We believe that finding a life companion requires understanding core personal values, lifestyle habits,
          intellectual wavelength, family heritage, and shared life goals. Sanjog combines manual verification and
          compatibility principles to help families connect with dignity and confidence.
        </p>
        <blockquote
          style={{
            borderLeft: '4px solid var(--primary)',
            paddingLeft: '20px',
            fontStyle: 'italic',
            color: 'var(--primary-dark)',
            fontFamily: 'var(--font-brand)',
            fontSize: '1.25rem',
            margin: '24px 0'
          }}
        >
          &quot;Where meaningful connections turn into beautiful beginnings. Where hearts unite and families celebrate
          eternal beginnings.&quot;
        </blockquote>
      </article>

      {/* Section 2: Our Core Pillars */}
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--text-dark)', textAlign: 'center', marginBottom: '24px' }}>
          Our Core Pillars
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
          <div className="pillar-card">
            <div style={{ fontSize: '2.2rem', marginBottom: '12px' }}>🛡️</div>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', marginBottom: '8px' }}>
              100% Manually Verified
            </h4>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Strict government ID check and phone authentication before profiles can initiate contact.
            </p>
          </div>

          <div className="pillar-card">
            <div style={{ fontSize: '2.2rem', marginBottom: '12px' }}>🔒</div>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', marginBottom: '8px' }}>
              Strict Privacy Control
            </h4>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Granular photo blurring and contact reveal preferences protect candidate dignity.
            </p>
          </div>

          <div className="pillar-card">
            <div style={{ fontSize: '2.2rem', marginBottom: '12px' }}>🕉️</div>
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', marginBottom: '8px' }}>
              Cultural &amp; Compatibility Match
            </h4>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Traditional values alignment paired with career, education, and lifestyle synergy.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Contact & Counselor Support */}
      <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 30px auto' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--text-dark)', marginBottom: '8px' }}>
          Get in Touch &amp; Counselor Assistance
        </h2>
        <p style={{ fontSize: '15px', color: 'var(--text-muted)' }}>
          Have questions about matchmaking, profile verification, or reporting an issue? Our counselors are here to help
          your family.
        </p>
      </div>

      <div className="contact-grid">
        <div className="contact-card">
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', color: 'var(--text-dark)', marginBottom: '12px' }}>
            Send an Inquiry
          </h3>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '24px' }}>
            Our matchmaking counselors respond within 4 working hours.
          </p>

          <form id="contact-form" onSubmit={handleInquirySubmit} noValidate>
            {statusFeedback && (
              <div
                id="contact-status-msg"
                role="alert"
                style={{
                  display: 'block',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '14px',
                  marginBottom: '16px',
                  fontWeight: 500,
                  background: statusFeedback.isSuccess ? 'var(--success-bg)' : 'var(--primary-tint)',
                  color: statusFeedback.isSuccess ? 'var(--success)' : '#E57373',
                  border: statusFeedback.isSuccess ? '1px solid var(--success)' : '1px solid rgba(229, 115, 115, 0.45)',
                }}
              >
                {statusFeedback.isSuccess ? '✔ ' : '⚠️ '}
                {statusFeedback.msg}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label" htmlFor="c-name">
                Your Full Name
              </label>
              <input
                ref={nameRef}
                type="text"
                id="c-name"
                name="name"
                className="form-input"
                placeholder="e.g. Rajesh Mehra"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (invalidField === 'name') setInvalidField('');
                }}
                style={invalidField === 'name' ? { borderColor: '#D32F2F' } : undefined}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label" htmlFor="c-email">
                Email Address
              </label>
              <input
                ref={emailRef}
                type="email"
                id="c-email"
                name="email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (invalidField === 'email') setInvalidField('');
                }}
                style={invalidField === 'email' ? { borderColor: '#D32F2F' } : undefined}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label" htmlFor="c-phone">
                Phone Number
              </label>
              <input
                ref={phoneRef}
                type="tel"
                id="c-phone"
                name="phone"
                className="form-input"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (invalidField === 'phone') setInvalidField('');
                }}
                style={invalidField === 'phone' ? { borderColor: '#D32F2F' } : undefined}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label" htmlFor="c-subject">
                Assistance Needed
              </label>
              <select
                id="c-subject"
                name="subject"
                className="form-select"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="verification">Profile Verification Inquiry</option>
                <option value="compatibility">Compatibility &amp; Preference Matching</option>
                <option value="counselor">Dedicated Matchmaker Consultation</option>
                <option value="technical">Technical Account Support</option>
                <option value="report">Report an Issue / Safety Concern</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label" htmlFor="c-message">
                Your Message / Query
              </label>
              <textarea
                ref={msgRef}
                id="c-message"
                name="message"
                className="form-input"
                rows="4"
                placeholder="Describe your requirement, issue, or question in detail..."
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (invalidField === 'message') setInvalidField('');
                }}
                style={invalidField === 'message' ? { borderColor: '#D32F2F' } : undefined}
                required
              ></textarea>
            </div>

            <button type="submit" id="contact-submit-btn" className="btn btn-primary btn-block btn-lg">
              Submit Inquiry
            </button>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="contact-card" style={{ padding: '26px' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', color: 'var(--text-dark)', marginBottom: '16px' }}>
              Campus &amp; Corporate Offices
            </h3>

            <div style={{ marginBottom: '16px' }}>
              <strong style={{ color: 'var(--primary)', fontSize: '14px' }}>
                📍 Chitkara University Innovation Desk
              </strong>
              <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Chandigarh-Patiala National Highway (NH-64), Village Jhansla, Rajpura, Punjab 140401
              </p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <strong style={{ color: 'var(--primary)', fontSize: '14px' }}>
                📍 Regional Corporate Office (Delhi NCR)
              </strong>
              <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Statesman House, Barakhamba Road, Connaught Place, New Delhi - 110001
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
              <p style={{ fontSize: '13.5px', marginBottom: '6px' }}>
                📞 <strong>Helpline:</strong> +91 98765 43210 / 01762-507084
              </p>
              <p style={{ fontSize: '13.5px' }}>
                ✉ <strong>Email:</strong> support@sanjog.in / counselors@sanjog.in
              </p>
            </div>
          </div>

          <div className="contact-card" style={{ background: 'var(--bg-cream)', padding: '24px' }}>
            <h4 style={{ fontSize: '15px', color: 'var(--primary)', marginBottom: '8px' }}>
              Safety, Trust &amp; Reporting Issues
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--text-dark)', lineHeight: 1.6, marginBottom: '10px' }}>
              We maintain strict family values and zero tolerance for fake profiles or inappropriate conduct. If you
              encounter an unverified member, suspicious communication, or a technical glitch, please submit an inquiry
              or email our grievance desk directly at <strong>support@sanjog.in</strong>.
            </p>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
              All reports are investigated confidentially by our compliance team within 24 hours.
            </p>
          </div>
        </div>
      </div>

      {/* Section 4: FAQ */}
      <section id="faq" style={{ maxWidth: '800px', margin: '0 auto 50px auto' }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--text-dark)', textAlign: 'center', marginBottom: '24px' }}>
          Frequently Asked Questions
        </h3>

        <details className="faq-item" open>
          <summary className="faq-summary">How does Sanjog verify profiles?</summary>
          <div className="faq-content">
            Every profile on Sanjog undergoes a multi-step verification process including Government ID check
            (Aadhaar/Passport/Driving License), contact number OTP verification, and educational degree validation.
            Profiles that complete all verifications receive our green Verified Badge.
          </div>
        </details>

        <details className="faq-item">
          <summary className="faq-summary">Is my photograph and phone number private?</summary>
          <div className="faq-content">
            Absolutely. Sanjog provides complete photo and contact privacy controls. You can choose to blur your photo to
            unregistered visitors, reveal your telephone number only to accepted interests, or keep your details private
            upon request.
          </div>
        </details>

        <details className="faq-item">
          <summary className="faq-summary">Can parents create and manage a profile?</summary>
          <div className="faq-content">
            Yes! Over 45% of Sanjog profiles are managed by loving parents and siblings. During signup, you can simply
            select &quot;Creating profile for Daughter/Son&quot; and provide candidate details alongside parent contact
            numbers.
          </div>
        </details>

        <details className="faq-item">
          <summary className="faq-summary">What is Compatibility Matching on Sanjog?</summary>
          <div className="faq-content">
            Our platform integrates personality, lifestyle, education, family values, and preferences to calculate
            compatibility for lifelong harmony and mutual respect.
          </div>
        </details>
      </section>
    </main>
  );
}

export default HelpSupportPage;
