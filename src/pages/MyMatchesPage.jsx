import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PROFILES } from '../data/profiles.js';
import { COMPATIBILITY_MATCHES } from '../data/initialData.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import { resolveAssetPath } from '../utils/assets.js';

const FILTER_TABS = [
  { id: 'daily', label: 'Daily Recommendations' },
  { id: 'mutual', label: 'Mutual Matches' },
  { id: 'near', label: 'Near Me' },
  { id: 'high', label: 'High Compatibility' }
];

function MyMatchesPage() {
  const { favorites, toggleFavorite, interests, sendInterest } = useMatrimonial();
  const [activeTab, setActiveTab] = useState('daily');

  const countsByTab = useMemo(() => {
    const map = {};
    FILTER_TABS.forEach((tab) => {
      map[tab.id] = COMPATIBILITY_MATCHES.filter((m) => m.categories.includes(tab.id)).length;
    });
    return map;
  }, []);

  const visibleMatches = useMemo(() => {
    return COMPATIBILITY_MATCHES.filter((m) => m.categories.includes(activeTab))
      .map((match) => {
        const profile = PROFILES.find((p) => p.id === match.profileId);
        return profile ? { ...match, profile } : null;
      })
      .filter(Boolean);
  }, [activeTab]);

  return (
    <main className="main-content container">
      {/* Filter Tabs Row (Interactive React State Filtering) */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', overflowX: 'auto', paddingBottom: '6px' }}>
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: '20px', whiteSpace: 'nowrap' }}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label} ({countsByTab[tab.id] || 0})
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {visibleMatches.map(({ profile, compatibilityScore, photoCount, headlineSummary, breakdown }) => {
          const isFav = favorites.includes(profile.id);
          const hasInterest = interests.includes(profile.id);

          return (
            <article key={profile.id} className="my-match-card">
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <img
                  src={resolveAssetPath(profile.image)}
                  alt={profile.name}
                  style={{
                    width: 'clamp(96px, 12vw, 132px)',
                    height: 'clamp(96px, 12vw, 132px)',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    objectPosition: '50% 15%',
                    border: '3px solid var(--primary)',
                    boxShadow: '0 4px 12px rgba(141,63,80,0.15)'
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '4px',
                    right: '4px',
                    background: 'var(--success)',
                    color: '#fff',
                    borderRadius: '12px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
                  }}
                >
                  ✔ Verified
                </span>
                <span
                  style={{
                    position: 'absolute',
                    top: '4px',
                    left: '4px',
                    background: 'rgba(0,0,0,0.6)',
                    color: '#fff',
                    borderRadius: '12px',
                    padding: '2px 7px',
                    fontSize: '10.5px',
                    fontWeight: 500
                  }}
                >
                  📷 {photoCount} Photos
                </span>
              </div>

              <div style={{ flex: 1, minWidth: '260px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '8px'
                  }}
                >
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', color: 'var(--text-dark)' }}>
                    {profile.name}, {profile.age}
                  </h3>
                  <span className="match-tag">🔥 {compatibilityScore}% Compatibility Match</span>
                </div>

                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '12px' }}>
                  📍 {headlineSummary}
                </p>

                <div
                  style={{
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-body)',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '13px',
                    marginBottom: '16px'
                  }}
                >
                  <strong style={{ color: 'var(--text-dark)' }}>Compatibility Breakdown:</strong> {breakdown}
                </div>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`btn btn-primary btn-sm${hasInterest ? ' btn-interest-sent' : ''}`}
                    onClick={() => sendInterest(profile.id, profile.name)}
                  >
                    {hasInterest ? '✔ Interest Sent' : '💬 Connect Now'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => toggleFavorite(profile.id, profile.name)}
                  >
                    {isFav ? '❤️ Shortlisted' : '❤ Shortlist'}
                  </button>
                  <Link to={`/profile/${profile.id}`} className="btn btn-secondary btn-sm">
                    Full Biodata
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

export default MyMatchesPage;
