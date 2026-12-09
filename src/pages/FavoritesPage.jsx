import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PROFILES } from '../data/profiles.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import ProfileCard from '../components/ProfileCard.jsx';

function FavoritesPage() {
  const { favorites, toggleFavorite } = useMatrimonial();

  const shortlistedProfiles = useMemo(
    () => PROFILES.filter((p) => favorites.includes(p.id)),
    [favorites]
  );

  return (
    <main className="main-content container">
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--text-dark)' }}>
          Your Shortlisted Profiles
        </h2>
        <div className="wedding-divider left"></div>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          You have saved <strong>{shortlistedProfiles.length} Profiles Saved</strong> to review with your family.
        </p>
      </div>

      <div className="favorites-grid">
        {shortlistedProfiles.length === 0 ? (
          <div
            style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ fontSize: '2.8rem', marginBottom: '12px' }}>🤍</div>
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.6rem',
                color: 'var(--text-dark)',
                marginBottom: '8px'
              }}
            >
              No Shortlisted Profiles Yet
            </h3>
            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '14px',
                marginBottom: '24px',
                maxWidth: '460px',
                marginLeft: 'auto',
                marginRight: 'auto'
              }}
            >
              Explore verified matches and click the heart icon (❤) on any profile to save them here for quick family
              review.
            </p>
            <Link to="/find-matches" className="btn btn-primary btn-sm">
              Browse Verified Matches →
            </Link>
          </div>
        ) : (
          shortlistedProfiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              isFavorite={true}
              variant="favorite"
              onToggleFavorite={toggleFavorite}
            />
          ))
        )}
      </div>
    </main>
  );
}

export default FavoritesPage;
