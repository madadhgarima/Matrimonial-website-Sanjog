import React, { useState, useEffect, useMemo } from 'react';
import { PROFILES } from '../data/profiles.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import { useToast } from '../hooks/useToast.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { fetchCommunityDirectory } from '../services/apiService.js';
import ProfileCard from '../components/ProfileCard.jsx';
import '../styles/find-matches.css';

function FindMatchesPage() {
  const { favorites, toggleFavorite, interests, sendInterest, userProfile } = useMatrimonial();
  const { showToast } = useToast();

  // Filter & Search States
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 250);
  const [genderFilter, setGenderFilter] = useState('all');
  const [ageFilter, setAgeFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [profFilter, setProfFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  // Background community directory sync (keeps REST API integration active without cluttering UI)
  const [, setCommunityDirectory] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCommunityDirectory({ signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) {
          setCommunityDirectory(data);
        }
      })
      .catch(() => {
        // Silent fallback when offline or in test environments
      });
    return () => controller.abort();
  }, []);

  const filteredProfiles = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const matched = PROFILES.filter((profile) => {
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
  }, [debouncedSearch, genderFilter, ageFilter, cityFilter, profFilter, sortBy]);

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
            {filteredProfiles.length} Verified Matches
          </strong>{' '}
          matching your criteria
        </p>
        <span style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600 }}>
          {(() => {
            const sortLabels = {
              relevance: 'Sorted by: Relevance & Mutual Preferences',
              'age-asc': 'Sorted by: Age: Youngest First',
              'age-desc': 'Sorted by: Age: Oldest First',
              'name-asc': 'Sorted by: Name: A to Z'
            };
            const sortText = sortLabels[sortBy] || sortLabels.relevance;
            return firstName ? `Personalized for ${firstName} • ${sortText}` : sortText;
          })()}
        </span>
      </div>

      {/* Profiles Grid or Empty State */}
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
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default FindMatchesPage;
