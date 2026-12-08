import React from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetPath } from '../utils/assets.js';

function ProfileCard({
  profile,
  isFavorite = false,
  hasInterest = false,
  onToggleFavorite,
  onSendInterest,
  onQuickPreview,
  variant = 'match'
}) {
  const imgSrc = resolveAssetPath(profile.image || profile.photo);
  const isApi = Boolean(profile.isExternalApi);

  return (
    <article className="profile-card" data-id={profile.id}>
      <div className="profile-card-img-wrap">
        <img src={imgSrc} alt={profile.name} className="profile-card-img" loading="lazy" />
        <div className="profile-card-badges">
          {isApi ? (
            <span className="badge badge-premium">REST API Directory</span>
          ) : (
            <>
              <span className="badge badge-verified">✔ Verified</span>
              {profile.isPremium && <span className="badge badge-premium">Premium</span>}
            </>
          )}
        </div>

        {!isApi && onToggleFavorite && (
          <button
            type="button"
            className={`profile-fav-btn${isFavorite ? ' active' : ''}`}
            title={isFavorite ? 'Remove from Shortlist' : 'Add to Shortlist'}
            aria-label={isFavorite ? `Remove ${profile.name} from Shortlist` : `Add ${profile.name} to Shortlist`}
            onClick={() => onToggleFavorite(profile.id, profile.name)}
            style={{ border: 'none', cursor: 'pointer' }}
          >
            {isFavorite ? '❤️' : '❤'}
          </button>
        )}
      </div>

      <div className="profile-card-body">
        <div className="profile-name-row">
          <h3 className="profile-name">{profile.name}</h3>
          <span className="profile-age">{profile.age} Yrs</span>
        </div>
        <div className="profile-location">📍 {profile.cityDisplay}</div>
        <div className="profile-profession">💼 {profile.professionDisplay}</div>

        {variant === 'favorite' ? (
          <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: '8px 0' }}>
            Status: <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Shortlisted by You</span>
          </p>
        ) : (
          <p className="profile-bio">{profile.bio}</p>
        )}

        <div className="profile-card-actions" style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
          {isApi ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ flex: 1, textAlign: 'center' }}
              onClick={() => onQuickPreview && onQuickPreview(profile)}
            >
              Inspect API Profile
            </button>
          ) : variant === 'favorite' ? (
            <>
              <Link
                to={`/messages?contact=${encodeURIComponent(profile.name)}`}
                className="btn btn-primary btn-sm"
                style={{ flex: 1, textAlign: 'center' }}
              >
                💬 Send Note
              </Link>
              <Link
                to={`/profile/${profile.id}`}
                className="btn btn-outline btn-sm"
                style={{ flex: 1, textAlign: 'center' }}
              >
                View Biodata
              </Link>
            </>
          ) : (
            <>
              <Link
                to={`/profile/${profile.id}`}
                className="btn btn-outline btn-sm"
                style={{ flex: 1, textAlign: 'center' }}
              >
                View Profile
              </Link>
              <button
                type="button"
                className={`btn btn-primary btn-sm${hasInterest ? ' btn-interest-sent' : ''}`}
                style={{ flex: 1, textAlign: 'center' }}
                onClick={() => onSendInterest && onSendInterest(profile.id, profile.name)}
              >
                {hasInterest ? '✔ Interest Sent' : '💌 Send Interest'}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProfileCard;
