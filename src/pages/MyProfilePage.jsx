import React, { useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import { useToast } from '../hooks/useToast.js';
import { formatDate } from '../utils/dateUtils.js';
import { resolveAssetPath } from '../utils/assets.js';
import Modal from '../components/Modal.jsx';
import '../styles/profile.css';

const DEFAULT_AVATAR_PATH = 'images/default-avatar.svg';

function displayValue(val) {
  return val && String(val).trim() ? val : 'Not specified';
}

function MyProfilePage() {
  const { activeUser } = useAuth();
  const { userProfile, uploadUserPhoto, deleteGalleryPhoto, resetProfile } = useMatrimonial();
  const { showToast } = useToast();

  const fileInputRef = useRef(null);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const effectiveProfile = useMemo(() => {
    if (userProfile) return userProfile;
    if (activeUser) {
      return {
        profileId: `SJ-${Math.floor(10000 + Math.random() * 90000)}`,
        fullname: activeUser.name || 'Member',
        email: activeUser.email || '',
        username: activeUser.username || ''
      };
    }
    return null;
  }, [userProfile, activeUser]);

  const albumInfo = useMemo(() => {
    if (!effectiveProfile) {
      return { userPhoto: DEFAULT_AVATAR_PATH, hasCustomPhoto: false, cleanGallery: [], totalPhotos: 0 };
    }
    const rawPhoto = effectiveProfile.photo && effectiveProfile.photo.trim() ? effectiveProfile.photo : DEFAULT_AVATAR_PATH;
    const hasCustomPhoto = rawPhoto !== DEFAULT_AVATAR_PATH;
    const seen = new Set([rawPhoto, DEFAULT_AVATAR_PATH]);
    const cleanGallery = [];
    if (Array.isArray(effectiveProfile.gallery)) {
      effectiveProfile.gallery.forEach((url) => {
        if (url && !seen.has(url)) {
          seen.add(url);
          cleanGallery.push(url);
        }
      });
    }
    const totalPhotos = hasCustomPhoto ? 1 + cleanGallery.length : 0;
    return { userPhoto: rawPhoto, hasCustomPhoto, cleanGallery, totalPhotos };
  }, [effectiveProfile]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadUserPhoto(file);
    } catch (err) {
      showToast(err.message || 'Could not upload photo.', 'info');
    } finally {
      e.target.value = '';
    }
  };

  if (!effectiveProfile) {
    return (
      <main className="main-content container biodata-wrapper">
        <div
          id="no-profile-state"
          style={{
            background: 'var(--surface)',
            border: '2px dashed var(--primary)',
            borderRadius: 'var(--radius-lg)',
            padding: '50px 30px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-sm)',
            margin: '30px auto',
            maxWidth: '680px'
          }}
        >
          <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '14px' }}>🕊️</span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', color: 'var(--text-dark)', marginBottom: '10px' }}>
            No Profile Created Yet
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: 1.6, maxWidth: '520px', margin: '0 auto 26px auto' }}>
            Create your personalized Sanjog matrimonial profile to introduce yourself, share your biodata, upload
            verified photos, and connect with prospective life partners.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg" style={{ padding: '12px 32px', fontSize: '15px' }}>
            Create Your Profile Now →
          </Link>
        </div>
      </main>
    );
  }

  const g = (effectiveProfile.gender || '').toLowerCase().trim();
  const genderLabel =
    g === 'male' || g === 'groom' ? 'Male (Groom)' : g === 'female' || g === 'bride' ? 'Female (Bride)' : 'Not specified';
  const agePart = effectiveProfile.age ? `${effectiveProfile.age} Yrs` : 'Age: Not specified';
  const religionPart = effectiveProfile.religion
    ? `${effectiveProfile.religion}${effectiveProfile.caste ? ` - ${effectiveProfile.caste}` : ''}`
    : 'Community: Not specified';

  const ageDobVal =
    effectiveProfile.age && effectiveProfile.dob
      ? `${effectiveProfile.age} Yrs (${formatDate(effectiveProfile.dob)})`
      : effectiveProfile.age
        ? `${effectiveProfile.age} Yrs`
        : 'Not specified';

  const relCasteVal =
    effectiveProfile.religion && effectiveProfile.caste
      ? `${effectiveProfile.religion} / ${effectiveProfile.caste}`
      : effectiveProfile.religion || 'Not specified';

  const prefs = effectiveProfile.partnerPreferences || {};
  const prefGender =
    g === 'female' || g === 'bride' ? 'Groom (Male)' : g === 'male' || g === 'groom' ? 'Bride (Female)' : 'Not specified';
  const prefAgeStr =
    prefs.ageMin && prefs.ageMax
      ? `${prefs.ageMin} to ${prefs.ageMax} Yrs`
      : prefs.ageMin
        ? `${prefs.ageMin}+ Yrs`
        : 'Not specified';
  let prefHeightStr = 'Not specified';
  if (prefs.heightMin && prefs.heightMax) prefHeightStr = `${prefs.heightMin} to ${prefs.heightMax}`;
  else if (prefs.heightMin) prefHeightStr = `Min: ${prefs.heightMin}`;
  else if (prefs.heightMax) prefHeightStr = `Max: ${prefs.heightMax}`;

  const prefRelCaste =
    prefs.religion && prefs.caste ? `${prefs.religion} / ${prefs.caste}` : prefs.religion || 'Not specified';

  const firstName = (effectiveProfile.fullname || 'Your').split(' ')[0];
  const resolvedPrimaryImg = resolveAssetPath(albumInfo.userPhoto);

  return (
    <main className="main-content container biodata-wrapper">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handlePhotoChange}
      />

      {/* TOP SECTION: RESUME-STYLE HEADER CARD */}
      <div className="biodata-top-card">
        <div className="biodata-photo-wrap">
          <img
            id="user-avatar"
            src={resolvedPrimaryImg}
            alt={effectiveProfile.fullname ? `${effectiveProfile.fullname}'s Profile Photo` : 'User Profile Photo'}
            className="biodata-photo"
          />
          <span className="biodata-badge-verified">✔ Verified</span>
          <span id="user-photo-count" className="biodata-badge-count">
            {albumInfo.hasCustomPhoto
              ? `📷 ${albumInfo.totalPhotos} Photo${albumInfo.totalPhotos > 1 ? 's' : ''}`
              : '📷 Default Avatar'}
          </span>
        </div>

        <div className="biodata-header-content">
          <div className="biodata-name-row">
            <h1 id="user-fullname" className="biodata-name">
              {effectiveProfile.fullname || 'Your Profile'}
            </h1>
            <span id="user-profile-id" className="biodata-id-badge">
              Profile ID: {effectiveProfile.profileId || 'SJ-USER'}
            </span>
          </div>

          <div id="user-profession" className="biodata-profession">
            {effectiveProfile.occupation || 'Profession: Not specified'}
          </div>

          <div id="user-headline" className="biodata-meta-line">
            {`${agePart} • ${genderLabel} • ${religionPart}`}
          </div>

          <div className="biodata-about-box">
            <div className="biodata-about-label">About Me</div>
            <p id="user-bio" className="biodata-about-text">
              {displayValue(effectiveProfile.about)}
            </p>
          </div>

          <div className="biodata-actions">
            <Link to="/register?edit=1" className="btn btn-primary btn-sm">
              ✏️ Edit Profile
            </Link>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileInputRef.current?.click()}>
              📷 Upload Photo
            </button>
            <Link to="/find-matches" className="btn btn-secondary btn-sm">
              🔍 Find Matches
            </Link>
            {userProfile && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmResetOpen(true)}
                title="Reset saved biodata"
              >
                ↺ Reset Biodata
              </button>
            )}
          </div>
        </div>
      </div>

      {/* LOWER SECTION: BALANCED 2-COLUMN CARDS GRID */}
      <div className="biodata-grid">
        <div className="biodata-column">
          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">🎓</span> Education
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Highest Degree:</td>
                  <td id="bio-degree" className="value">
                    {displayValue(effectiveProfile.degree)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">💼</span> Career &amp; Experience
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Occupation:</td>
                  <td id="bio-occupation" className="value">
                    {displayValue(effectiveProfile.occupation)}
                  </td>
                </tr>
                <tr>
                  <td className="label">Annual Income:</td>
                  <td id="bio-income" className="value">
                    {displayValue(effectiveProfile.income)}
                  </td>
                </tr>
                <tr>
                  <td className="label">Work Location:</td>
                  <td id="bio-work-city" className="value">
                    {displayValue(effectiveProfile.location)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">🥗</span> Interests &amp; Lifestyle
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Hobbies &amp; Interests:</td>
                  <td id="bio-hobbies" className="value">
                    {displayValue(effectiveProfile.hobbies)}
                  </td>
                </tr>
                <tr>
                  <td className="label">Diet / Habits:</td>
                  <td id="bio-diet" className="value">
                    {displayValue(effectiveProfile.diet)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="biodata-column">
          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">🕉</span> Personal Details
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Age &amp; DOB:</td>
                  <td id="bio-age-dob" className="value">
                    {ageDobVal}
                  </td>
                </tr>
                <tr>
                  <td className="label">Religion / Caste:</td>
                  <td id="bio-religion-caste" className="value">
                    {relCasteVal}
                  </td>
                </tr>
                <tr>
                  <td className="label">Manglik Status:</td>
                  <td id="bio-manglik" className="value">
                    {displayValue(effectiveProfile.manglik)}
                  </td>
                </tr>
                <tr>
                  <td className="label">Current City:</td>
                  <td id="bio-city" className="value">
                    {displayValue(effectiveProfile.location)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">👨‍👩‍👧</span> Family &amp; Contact
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Profile Created For:</td>
                  <td id="bio-for" className="value">
                    {effectiveProfile.profileFor
                      ? effectiveProfile.profileFor.charAt(0).toUpperCase() + effectiveProfile.profileFor.slice(1)
                      : 'Not specified'}
                  </td>
                </tr>
                <tr>
                  <td className="label">Contact Phone:</td>
                  <td id="bio-phone" className="value">
                    {displayValue(effectiveProfile.phone)}
                  </td>
                </tr>
                <tr>
                  <td className="label">Contact Email:</td>
                  <td id="bio-email" className="value">
                    {displayValue(effectiveProfile.email)}
                  </td>
                </tr>
                <tr>
                  <td className="label">Account Status:</td>
                  <td className="value" style={{ color: 'var(--success)' }}>
                    Active &amp; Verified
                  </td>
                </tr>
                <tr>
                  <td className="label">Native Place:</td>
                  <td id="bio-native" className="value">
                    {displayValue(effectiveProfile.location)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">💍</span> Partner Preferences
              </h2>
              <Link
                to="/register?edit=1#partner-preferences"
                className="btn btn-outline btn-sm"
                style={{ padding: '2px 10px', fontSize: '11.5px' }}
              >
                ✏️ Edit
              </Link>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Looking For:</td>
                  <td id="pref-looking-for" className="value">
                    {prefGender}
                  </td>
                </tr>
                <tr>
                  <td className="label">Age Preference:</td>
                  <td id="pref-age" className="value">
                    {prefAgeStr}
                  </td>
                </tr>
                <tr>
                  <td className="label">Education:</td>
                  <td id="pref-summary-education" className="value">
                    {prefs.education || 'Not specified'}
                  </td>
                </tr>
                <tr>
                  <td className="label">Profession:</td>
                  <td id="pref-summary-profession" className="value">
                    {prefs.profession || 'Not specified'}
                  </td>
                </tr>
                <tr>
                  <td className="label">Preferred Cities:</td>
                  <td id="pref-cities" className="value">
                    {prefs.location || 'Not specified'}
                  </td>
                </tr>
                <tr>
                  <td className="label">Religion / Caste:</td>
                  <td id="pref-religion-caste" className="value">
                    {prefRelCaste}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detailed Partner Preferences Section */}
      <section id="partner-preferences-section" className="biodata-card" style={{ marginBottom: '28px' }}>
        <div className="biodata-card-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                color: 'var(--primary)'
              }}
            >
              Matching Criteria &amp; Expectations
            </span>
            <h2 className="biodata-card-title" style={{ fontSize: '1.45rem', marginTop: '2px' }}>
              <span className="icon">💍</span> Detailed Partner Preferences
            </h2>
          </div>
          <Link to="/register?edit=1#partner-preferences" className="btn btn-primary btn-sm" id="edit-preferences-btn">
            ✏️ Edit Preferences
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '20px'
          }}
        >
          <div style={{ background: 'var(--bg-cream)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '18px' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--primary)', margin: '0 0 12px 0', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '6px' }}>
              📏 Basic &amp; Physical
            </h3>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Preferred Age:</td>
                  <td className="value">{prefAgeStr}</td>
                </tr>
                <tr>
                  <td className="label">Preferred Height:</td>
                  <td className="value">{prefHeightStr}</td>
                </tr>
                <tr>
                  <td className="label">Preferred Location:</td>
                  <td className="value">{prefs.location || 'Not specified'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ background: 'var(--bg-cream)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '18px' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--primary)', margin: '0 0 12px 0', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '6px' }}>
              🎓 Career, Education &amp; Faith
            </h3>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Education:</td>
                  <td className="value">{prefs.education || 'Not specified'}</td>
                </tr>
                <tr>
                  <td className="label">Profession:</td>
                  <td className="value">{prefs.profession || 'Not specified'}</td>
                </tr>
                <tr>
                  <td className="label">Religion:</td>
                  <td className="value">{prefs.religion || 'Not specified'}</td>
                </tr>
                <tr>
                  <td className="label">Community / Caste:</td>
                  <td className="value">{prefs.caste || 'Not specified'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ background: 'var(--bg-cream)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '18px' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--primary)', margin: '0 0 12px 0', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '6px' }}>
              🥗 Lifestyle &amp; Habits
            </h3>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Diet Preference:</td>
                  <td className="value">{prefs.diet || 'Not specified'}</td>
                </tr>
                <tr>
                  <td className="label">Drinking Habit:</td>
                  <td className="value">{prefs.drinking || 'Not specified'}</td>
                </tr>
                <tr>
                  <td className="label">Smoking Habit:</td>
                  <td className="value">{prefs.smoking || 'Not specified'}</td>
                </tr>
                <tr>
                  <td className="label">Other Requirements:</td>
                  <td className="value">{prefs.other || 'Not specified'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="biodata-about-box" style={{ marginBottom: 0 }}>
          <div className="biodata-about-label">✨ About My Ideal Partner (Personal Words)</div>
          <p id="pref-view-about" className="biodata-about-text" style={{ fontStyle: 'italic' }}>
            {prefs.aboutPartner || 'Not specified'}
          </p>
        </div>
      </section>

      {/* Verified Photo Album Section */}
      <section className="biodata-gallery-section">
        <div className="biodata-gallery-header">
          <div>
            <h2 id="user-album-title" className="biodata-gallery-title">
              {albumInfo.hasCustomPhoto
                ? `📷 ${firstName}'s Verified Photo Album (${albumInfo.totalPhotos} Photo${albumInfo.totalPhotos > 1 ? 's' : ''})`
                : `📷 ${firstName}'s Photo Album (Default Avatar)`}
            </h2>
            <p className="biodata-gallery-desc">Verified authentic photos • Click on any photo to view</p>
          </div>
          <div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => fileInputRef.current?.click()}>
              + Upload New Photo
            </button>
          </div>
        </div>

        <div id="user-gallery-grid" className="biodata-gallery-grid">
          <div
            id="primary-photo-card"
            className="biodata-gallery-item primary"
            style={{ cursor: 'pointer' }}
            onClick={() => setLightboxPhoto({ url: resolvedPrimaryImg, label: 'Portrait Photo' })}
          >
            <img
              id="primary-gallery-img"
              src={resolvedPrimaryImg}
              alt="Primary Photo"
              className="biodata-gallery-img"
            />
            <span className="biodata-gallery-tag">★ Primary</span>
            <span className="biodata-gallery-caption">Portrait Photo</span>
          </div>

          {albumInfo.cleanGallery.map((photoUrl, idx) => (
            <div key={`${idx}-${photoUrl.slice(0, 24)}`} className="user-uploaded-photo biodata-gallery-item">
              <img
                src={resolveAssetPath(photoUrl)}
                alt={`Gallery Photo ${idx + 2}`}
                className="biodata-gallery-img"
                style={{ cursor: 'pointer' }}
                onClick={() => setLightboxPhoto({ url: resolveAssetPath(photoUrl), label: `Photo ${idx + 2}` })}
              />
              <button
                type="button"
                aria-label={`Delete Photo ${idx + 2}`}
                title="Remove photo"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteGalleryPhoto(photoUrl);
                }}
                style={{
                  position: 'absolute',
                  top: '6px',
                  right: '6px',
                  background: 'rgba(59, 41, 44, 0.8)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '22px',
                  height: '22px',
                  fontSize: '11px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
              <span className="biodata-gallery-caption">Photo {idx + 2}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox Photo Modal */}
      <Modal
        isOpen={Boolean(lightboxPhoto)}
        onClose={() => setLightboxPhoto(null)}
        title={lightboxPhoto?.label || 'Photo Preview'}
        maxWidth="560px"
      >
        {lightboxPhoto && (
          <div style={{ textAlign: 'center' }}>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.label}
              style={{ maxWidth: '100%', maxHeight: '65vh', borderRadius: 'var(--radius-md)', objectFit: 'contain' }}
            />
          </div>
        )}
      </Modal>

      {/* Confirm Reset Modal */}
      <Modal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset Profile Biodata?"
      >
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
          This will clear your saved matrimonial biodata fields for the active session so you can re-enter them fresh.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmResetOpen(false)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              resetProfile();
              setConfirmResetOpen(false);
            }}
          >
            Confirm Reset
          </button>
        </div>
      </Modal>
    </main>
  );
}

export default MyProfilePage;
