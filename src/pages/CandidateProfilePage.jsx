import React, { useMemo, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { PROFILES } from '../data/profiles.js';
import { findStoredCandidateProfile } from '../services/storageService.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import { resolveAssetPath } from '../utils/assets.js';
import Modal from '../components/Modal.jsx';
import '../styles/profile.css';

const DEFAULT_AVATAR_PATH = 'images/default-avatar.svg';

function CandidateProfilePage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const queryId = searchParams.get('id');
  const resolvedId = paramId || queryId;

  const { favorites, toggleFavorite, interests, sendInterest, withdrawInterest, userProfile } = useMatrimonial();
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const profile = useMemo(() => {
    if (resolvedId) {
      const fromDataset = PROFILES.find((p) => String(p.id) === String(resolvedId));
      if (fromDataset) return fromDataset;
      if (userProfile && userProfile.profileId === resolvedId) return userProfile;
      const fromStorage = findStoredCandidateProfile(resolvedId);
      if (fromStorage) return fromStorage;
    }
    return PROFILES[0];
  }, [resolvedId, userProfile]);

  const displayName = profile.fullname || profile.name || 'Candidate Profile';
  const rawPhoto =
    (profile.image && profile.image.trim()) ||
    (profile.photo && profile.photo.trim()) ||
    DEFAULT_AVATAR_PATH;
  const candidatePhoto = resolveAssetPath(rawPhoto);

  const gender = (profile.gender || '').toLowerCase();
  const isGroom = gender === 'groom' || gender === 'male';
  const heightLabel = isGroom ? '5\'11" (180 cm)' : '5\'5" (165 cm)';

  const photosList = useMemo(() => {
    const list = [
      {
        url: candidatePhoto,
        label: rawPhoto === DEFAULT_AVATAR_PATH ? 'Default Avatar' : 'Primary Portrait',
        isPrimary: true
      }
    ];
    if (Array.isArray(profile.gallery) && profile.gallery.length > 0) {
      profile.gallery.forEach((url, i) => {
        if (url && url !== rawPhoto) {
          list.push({
            url: resolveAssetPath(url),
            label: `Photo ${i + 2}`,
            isPrimary: false
          });
        }
      });
    }
    return list;
  }, [candidatePhoto, rawPhoto, profile.gallery]);

  const profileKeyId = String(profile.id || profile.profileId || '1');
  const isFav = favorites.includes(profileKeyId);
  const hasInterest = interests.includes(profileKeyId);
  const firstName = displayName.split(' ')[0];

  // Hooks above must always run; redirect only after all hooks have been called.
  if (resolvedId === 'me') {
    return <Navigate to="/my-profile" replace />;
  }

  return (
    <main className="main-content container biodata-wrapper">
      {/* TOP SECTION: RESUME-STYLE HEADER CARD */}
      <div className="biodata-top-card">
        <div className="biodata-photo-wrap">
          <img id="candidate-avatar" src={candidatePhoto} alt={displayName} className="biodata-photo" />
          <span className="biodata-badge-verified">✔ Verified</span>
          <span id="candidate-photo-count" className="biodata-badge-count">
            {rawPhoto === DEFAULT_AVATAR_PATH
              ? '📷 Default Avatar'
              : `📷 ${photosList.length} Photo${photosList.length > 1 ? 's' : ''}`}
          </span>
        </div>

        <div className="biodata-header-content">
          <div className="biodata-name-row">
            <h1 id="candidate-fullname" className="biodata-name">
              {displayName}
            </h1>
          </div>

          <div id="candidate-profession" className="biodata-profession">
            {profile.professionDisplay || profile.occupation || 'Professional / Healthcare Specialist'}
          </div>

          <div id="candidate-headline" className="biodata-meta-line">
            {`${profile.age || '—'} Yrs • ${heightLabel} • ${profile.religion || 'Hindu'}${profile.caste ? ` - ${profile.caste}` : ''}`}
          </div>

          <div className="biodata-about-box">
            <div className="biodata-about-label">About Candidate</div>
            <p id="candidate-bio" className="biodata-about-text">
              {profile.about || profile.bio || 'Compassionate and family-oriented candidate seeking a compatible life partner.'}
            </p>
          </div>

          <div className="biodata-actions">
            {hasInterest ? (
              <button
                type="button"
                id="candidate-express-btn"
                className="btn btn-primary btn-sm btn-interest-sent"
                onClick={() => withdrawInterest(profileKeyId, displayName)}
                title="Click to withdraw interest"
              >
                ✔ Interest Expressed
              </button>
            ) : (
              <button
                type="button"
                id="candidate-express-btn"
                className="btn btn-primary btn-sm"
                onClick={() => sendInterest(profileKeyId, displayName)}
              >
                💌 Express Interest
              </button>
            )}

            <Link
              to={`/messages?contact=${encodeURIComponent(displayName)}`}
              id="candidate-message-btn"
              className="btn btn-outline btn-sm"
            >
              💬 Send Message
            </Link>

            <button
              type="button"
              id="candidate-shortlist-btn"
              className={`btn btn-secondary btn-sm${isFav ? ' active' : ''}`}
              onClick={() => toggleFavorite(profileKeyId, displayName)}
            >
              {isFav ? '❤️ Shortlisted' : '❤ Shortlist'}
            </button>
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
                  <td className="value">{profile.degree || "Bachelor's Degree"}</td>
                </tr>
                <tr>
                  <td className="label">College / University:</td>
                  <td className="value">{profile.college || 'Premier University'}</td>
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
                  <td className="label">Profession / Role:</td>
                  <td className="value">{profile.professionDisplay || profile.occupation || 'Professional'}</td>
                </tr>
                <tr>
                  <td className="label">Organization:</td>
                  <td className="value">
                    {profile.hospital || profile.company || profile.organization || (isGroom ? 'Corporate Headquarters' : 'Apollo Hospitals')}
                  </td>
                </tr>
                <tr>
                  <td className="label">Annual Income:</td>
                  <td className="value">{profile.income || '₹15 - 25 Lakhs / Year'}</td>
                </tr>
                <tr>
                  <td className="label">Work Location:</td>
                  <td className="value">{profile.cityDisplay || profile.location || 'Delhi NCR'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">🥗</span> Lifestyle &amp; Habits
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Diet / Eating Habits:</td>
                  <td className="value">{profile.diet || 'Vegetarian'}</td>
                </tr>
                <tr>
                  <td className="label">Manglik Status:</td>
                  <td className="value">{profile.manglik || 'Non-Manglik'}</td>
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
                  <td className="label">Age &amp; Date of Birth:</td>
                  <td className="value">{`${profile.age || '—'} Yrs (${profile.dob || 'Not specified'})`}</td>
                </tr>
                <tr>
                  <td className="label">Religion / Caste:</td>
                  <td className="value">
                    {profile.religion ? `${profile.religion}${profile.caste ? ` / ${profile.caste}` : ''}` : 'Hindu'}
                  </td>
                </tr>
                <tr>
                  <td className="label">Gotra:</td>
                  <td className="value">{profile.gotra || 'Kashyap'}</td>
                </tr>
                <tr>
                  <td className="label">Current City:</td>
                  <td className="value">{profile.cityDisplay || profile.location || 'Delhi NCR'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">👨‍👩‍👧</span> Family Background
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Father&apos;s Occupation:</td>
                  <td className="value">{isGroom ? 'Senior Executive / Business Director' : 'Retd. Government Officer (Class 1)'}</td>
                </tr>
                <tr>
                  <td className="label">Mother&apos;s Occupation:</td>
                  <td className="value">{isGroom ? 'Homemaker / Family Pillar' : 'Professor of Literature'}</td>
                </tr>
                <tr>
                  <td className="label">Siblings:</td>
                  <td className="value">1 Sibling (Well settled)</td>
                </tr>
                <tr>
                  <td className="label">Family Values:</td>
                  <td className="value">Moderate &amp; Traditional Family Values</td>
                </tr>
                <tr>
                  <td className="label">Native Place:</td>
                  <td className="value">{profile.cityDisplay || profile.location || 'India'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="biodata-card">
            <div className="biodata-card-header">
              <h2 className="biodata-card-title">
                <span className="icon">💍</span> Partner Preferences
              </h2>
            </div>
            <table className="biodata-table">
              <tbody>
                <tr>
                  <td className="label">Age Preference:</td>
                  <td className="value">{isGroom ? '23 to 27 Yrs' : '26 to 31 Yrs'}</td>
                </tr>
                <tr>
                  <td className="label">Height Preference:</td>
                  <td className="value">{isGroom ? '5\'2" to 5\'7"' : '5\'8" to 6\'2"'}</td>
                </tr>
                <tr>
                  <td className="label">Education:</td>
                  <td className="value">Graduate / Post-Graduate</td>
                </tr>
                <tr>
                  <td className="label">Preferred Cities:</td>
                  <td className="value">{profile.cityDisplay || profile.location || 'Delhi NCR'}</td>
                </tr>
                <tr>
                  <td className="label">Expectations / Values:</td>
                  <td className="value">
                    {isGroom ? 'Educated, family-oriented, understanding companion' : 'Ambitious, respectful, cultured professional'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Verified Photo Album & Gallery */}
      <section className="biodata-gallery-section">
        <div className="biodata-gallery-header">
          <div>
            <h2 id="candidate-album-title" className="biodata-gallery-title">
              {`📷 ${firstName}'s Verified Photo Album (${photosList.length} Photo${photosList.length > 1 ? 's' : ''})`}
            </h2>
            <p className="biodata-gallery-desc">Verified authentic photos • Click on any photo to view</p>
          </div>
          <Link to="/find-matches" className="btn btn-outline btn-sm">
            ← Back to Matches
          </Link>
        </div>

        <div id="candidate-gallery-grid" className="biodata-gallery-grid">
          {photosList.map((item, idx) => (
            <div
              key={idx}
              className={`biodata-gallery-item ${item.isPrimary ? 'primary' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setLightboxPhoto({ url: item.url, label: `${displayName} — ${item.label}` })}
            >
              <img src={item.url} alt={`${displayName} - ${item.label}`} className="biodata-gallery-img" />
              {item.isPrimary && <span className="biodata-gallery-tag">★ Primary</span>}
              <span className="biodata-gallery-caption">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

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
    </main>
  );
}

export default CandidateProfilePage;
