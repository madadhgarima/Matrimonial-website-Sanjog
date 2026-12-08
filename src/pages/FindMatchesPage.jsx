import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PROFILES } from '../data/profiles.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import { useToast } from '../hooks/useToast.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { fetchCommunityDirectory } from '../services/apiService.js';
import ProfileCard from '../components/ProfileCard.jsx';
import Modal from '../components/Modal.jsx';
import '../../find-matches.css';

function FindMatchesPage() {
  const { favorites, toggleFavorite, interests, sendInterest, userProfile } = useMatrimonial();
  const { showToast } = useToast();

  // Filter & Search States
  const [sourceMode, setSourceMode] = useState('local'); // 'local' | 'api'
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 250);
  const [genderFilter, setGenderFilter] = useState('all');
  const [ageFilter, setAgeFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [profFilter, setProfFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  // External REST API Directory States
  const [apiProfiles, setApiProfiles] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [apiModalProfile, setApiModalProfile] = useState(null);

  const loadApiDirectory = useCallback(async () => {
    setApiLoading(true);
    setApiError(null);
    try {
      const data = await fetchCommunityDirectory();
      setApiProfiles(data);
    } catch (err) {
      setApiError(err?.message || 'Unable to load community directory right now.');
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sourceMode === 'api' && apiProfiles.length === 0 && !apiLoading && !apiError) {
      loadApiDirectory();
    }
  }, [sourceMode, apiProfiles.length, apiLoading, apiError, loadApiDirectory]);

  const activeDataset = sourceMode === 'local' ? PROFILES : apiProfiles;

  const filteredProfiles = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const matched = activeDataset.filter((profile) => {
      const matchGender = genderFilter === 'all' || profile.gender === genderFilter;
      const matchAge = ageFilter === 'all' || profile.ageGroup === ageFilter;
      const matchCity =
        cityFilter === 'all' ||
        profile.location === cityFilter ||
        (profile.cityDisplay || '').toLowerCase().includes(cityFilter);
      const matchProf =
        profFilter === 'all' ||
        profile.profession === profFilter ||
        (profile.professionDisplay || '').toLowerCase().includes(profFilter);

      const matchQuery =
        !query ||
        profile.name.toLowerCase().includes(query) ||
        (profile.cityDisplay || '').toLowerCase().includes(query) ||
        (profile.professionDisplay || '').toLowerCase().includes(query) ||
        (profile.bio || '').toLowerCase().includes(query);

      return matchGender && matchAge && matchCity && matchProf && matchQuery;
    });

    if (sortBy === 'age-asc') {
      return [...matched].sort((a, b) => a.age - b.age);
    }
    if (sortBy === 'age-desc') {
      return [...matched].sort((a, b) => b.age - a.age);
    }
    if (sortBy === 'name-asc') {
      return [...matched].sort((a, b) => a.name.localeCompare(b.name));
    }
    return matched;
  }, [activeDataset, debouncedSearch, genderFilter, ageFilter, cityFilter, profFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setGenderFilter('all');
    setAgeFilter('all');
    setCityFilter('all');
    setProfFilter('all');
    setSortBy('relevance');
    showToast('Filters cleared. Showing all verified profiles.', 'info');
  };

  const handleApplyClick = (e) => {
    e.preventDefault();
    showToast('Search filters applied!', 'info');
  };

  const firstName = userProfile?.fullname ? userProfile.fullname.split(' ')[0] : null;

  return (
    <main className="main-content container">
      {/* Source Mode Switcher: Curated Matrimonial Demo Data vs External REST API */}
      <div className="source-tabs" role="tablist" aria-label="Profile Directory Source">
        <button
          type="button"
          role="tab"
          aria-selected={sourceMode === 'local'}
          className={`btn btn-sm ${sourceMode === 'local' ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderRadius: '20px' }}
          onClick={() => setSourceMode('local')}
        >
          💍 Sanjog Verified Profiles ({PROFILES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sourceMode === 'api'}
          className={`btn btn-sm ${sourceMode === 'api' ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderRadius: '20px' }}
          onClick={() => setSourceMode('api')}
        >
          🌐 Live Community Directory (REST API)
        </button>
      </div>

      {sourceMode === 'api' && (
        <div
          style={{
            background: '#FFF9F3',
            border: '1px solid #D4A373',
            borderRadius: 'var(--radius-md)',
            padding: '12px 18px',
            marginBottom: '20px',
            fontSize: '13px',
            color: 'var(--text-dark)'
          }}
        >
          <strong>REST API Integration Notice:</strong> These community preview profiles are fetched live via{' '}
          <code>fetch()</code> + <code>async/await</code> from <code>dummyjson.com/users</code>. Because external public
          directories do not provide matrimonial fields (Gotra, Manglik status, or family details), curated Sanjog
          matrimonial matches are kept separate under <em>Sanjog Verified Profiles</em>.
        </div>
      )}

      {/* Filter Bar Header */}
      <div className="filter-bar">
        <form className="filter-form" onSubmit={handleApplyClick}>
          <div className="form-group">
            <label className="form-label" htmlFor="f-search">
              Search Name / City / Skill
            </label>
            <input
              id="f-search"
              type="search"
              className="form-input"
              placeholder="e.g. Priya, Mumbai, IIT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="f-gender">
              Looking for
            </label>
            <select
              id="f-gender"
              name="gender"
              className="form-select"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
            >
              <option value="all">All (Brides &amp; Grooms)</option>
              <option value="bride">A Bride (Female)</option>
              <option value="groom">A Groom (Male)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="f-age">
              Age Range
            </label>
            <select
              id="f-age"
              name="age"
              className="form-select"
              value={ageFilter}
              onChange={(e) => setAgeFilter(e.target.value)}
            >
              <option value="all">All Age Groups</option>
              <option value="21-25">21 - 25 Yrs</option>
              <option value="26-30">26 - 30 Yrs</option>
              <option value="31-35">31 - 35 Yrs</option>
              <option value="36-40">36 - 40 Yrs</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="f-city">
              Location
            </label>
            <select
              id="f-city"
              name="city"
              className="form-select"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
            >
              <option value="all">All Locations</option>
              <option value="delhi">Delhi NCR</option>
              <option value="gurugram">Gurugram, Haryana</option>
              <option value="mumbai">Mumbai, Maharashtra</option>
              <option value="ahmedabad">Ahmedabad, Gujarat</option>
              <option value="chandigarh">Chandigarh / Patiala</option>
              <option value="hyderabad">Hyderabad, Telangana</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="f-prof">
              Profession
            </label>
            <select
              id="f-prof"
              name="profession"
              className="form-select"
              value={profFilter}
              onChange={(e) => setProfFilter(e.target.value)}
            >
              <option value="all">All Professions</option>
              <option value="doctor">Doctor &amp; Healthcare</option>
              <option value="software">Software Engineer (IT)</option>
              <option value="design">Lead UI/UX Designer</option>
              <option value="ca">Chartered Accountant (CA)</option>
              <option value="psychologist">Clinical Psychologist</option>
              <option value="ai">AI / Data Science Engineer</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="f-sort">
              Sort By
            </label>
            <select
              id="f-sort"
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="relevance">Relevance</option>
              <option value="age-asc">Age: Youngest First</option>
              <option value="age-desc">Age: Oldest First</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>

          <div>
            <button type="submit" className="btn btn-primary btn-block">
              Filter Results
            </button>
          </div>
        </form>
      </div>

      {/* Results Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          Showing{' '}
          <strong style={{ color: 'var(--text-dark)' }}>
            {filteredProfiles.length} {sourceMode === 'local' ? 'Verified Matches' : 'Community Profiles'}
          </strong>{' '}
          matching your criteria
        </p>
        <span style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600 }}>
          {firstName
            ? `Personalized for ${firstName} • Matches & Preferences`
            : 'Sorted by: Relevance & Mutual Preferences'}
        </span>
      </div>

      {/* REST API Loading / Error States */}
      {sourceMode === 'api' && apiLoading && (
        <div className="api-status-box" role="status">
          <div className="api-spinner"></div>
          <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-dark)', marginBottom: '6px' }}>
            Fetching Live Community Directory...
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Connecting to external REST endpoint via fetch().
          </p>
        </div>
      )}

      {sourceMode === 'api' && !apiLoading && apiError && (
        <div className="api-status-box" role="alert">
          <div style={{ fontSize: '2.2rem', marginBottom: '10px' }}>⚠️</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-dark)', marginBottom: '8px' }}>
            Could Not Load External Directory
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '18px' }}>{apiError}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={loadApiDirectory}>
            ↻ Retry API Request
          </button>
        </div>
      )}

      {/* Profiles Grid or Empty State */}
      {!(sourceMode === 'api' && (apiLoading || apiError)) && (
        <>
          {filteredProfiles.length === 0 ? (
            <div
              id="no-matches-msg"
              style={{
                textAlign: 'center',
                padding: '50px 20px',
                background: '#fff',
                border: '1.5px solid #D4A373',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-sm)',
                marginBottom: '40px'
              }}
            >
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🔍</div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', color: 'var(--text-dark)', marginBottom: '8px' }}>
                No Profiles Match Your Selected Filters
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
                Try expanding your age, location, search term, or profession preferences to discover more matches.
              </p>
              <button type="button" id="btn-reset-filters" className="btn btn-primary btn-sm" onClick={handleResetFilters}>
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="profile-grid">
              {filteredProfiles.map((profile) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  isFavorite={favorites.includes(profile.id)}
                  hasInterest={interests.includes(profile.id)}
                  onToggleFavorite={toggleFavorite}
                  onSendInterest={sendInterest}
                  onQuickPreview={(p) => setApiModalProfile(p)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal for External API Directory Profile Preview */}
      <Modal
        isOpen={Boolean(apiModalProfile)}
        onClose={() => setApiModalProfile(null)}
        title={apiModalProfile ? `${apiModalProfile.name} (REST API Preview)` : ''}
      >
        {apiModalProfile && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <img
                src={apiModalProfile.image}
                alt={apiModalProfile.name}
                style={{ width: '76px', height: '76px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-dark)' }}>
                  {apiModalProfile.name}, {apiModalProfile.age} Yrs
                </div>
                <div style={{ color: 'var(--text-muted)' }}>📍 {apiModalProfile.cityDisplay}</div>
                <div style={{ color: 'var(--primary)', fontWeight: 500 }}>💼 {apiModalProfile.professionDisplay}</div>
              </div>
            </div>
            <p style={{ color: 'var(--text-dark)', background: 'var(--bg-cream)', padding: '12px', borderRadius: '8px' }}>
              {apiModalProfile.bio}
            </p>
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              <strong>Education:</strong> {apiModalProfile.degree} • <strong>Email:</strong> {apiModalProfile.email}
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}

export default FindMatchesPage;
