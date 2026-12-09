import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import { useToast } from '../hooks/useToast.js';
import { readImageFileAsDataUrl } from '../services/fileService.js';
import { calculateAge } from '../utils/dateUtils.js';
import { resolveAssetPath } from '../utils/assets.js';
import '../styles/register.css';

const RELIGION_LABELS = {
  hindu: 'Hindu',
  sikh: 'Sikh',
  jain: 'Jain',
  christian: 'Christian',
  muslim: 'Muslim'
};

const MANGLIK_LABELS = {
  'non-manglik': 'Non-Manglik',
  manglik: 'Manglik',
  anshik: 'Anshik Manglik',
  'dont-know': "Don't Know"
};

const INCOME_LABELS = {
  '5-10': '₹5 - 10 Lakhs',
  '10-15': '₹10 - 15 Lakhs',
  '15-25': '₹15 - 25 Lakhs',
  '25-50': '₹25 - 50 Lakhs',
  '50+': '₹50+ Lakhs'
};

function matchOption(options, val) {
  if (!val) return '';
  if (options.includes(val)) return val;
  const lower = String(val).toLowerCase().trim();
  const found = options.find((opt) => {
    const o = opt.toLowerCase().trim();
    return o === lower || (lower.length > 3 && (o.includes(lower) || lower.includes(o)));
  });
  return found || options[0];
}

function RegisterProfilePage() {
  const { activeUser } = useAuth();
  const { userProfile, saveProfile } = useMatrimonial();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isEditParam = searchParams.get('edit') === '1';
  const hasSavedDetails = Boolean(
    userProfile && (userProfile.dob || userProfile.gender || userProfile.degree)
  );
  const isEditMode = isEditParam || hasSavedDetails;

  const [formState, setFormState] = useState(() => {
    const prefs = userProfile?.partnerPreferences || {};
    return {
      profileFor: userProfile?.profileFor || 'myself',
      fullname: userProfile?.fullname || activeUser?.name || '',
      email: userProfile?.email || activeUser?.email || '',
      password: '',
      phone: userProfile?.phone || '',
      gender: userProfile?.gender || 'female',
      dob: userProfile?.dob || '',
      religionKey: matchOption(Object.keys(RELIGION_LABELS), userProfile?.religionKey || userProfile?.religion) || 'hindu',
      caste: userProfile?.caste || '',
      manglikKey:
        matchOption(Object.keys(MANGLIK_LABELS), userProfile?.manglikKey || userProfile?.manglik) || 'non-manglik',
      degree: userProfile?.degree || '',
      occupation: userProfile?.occupation || '',
      incomeKey: matchOption(Object.keys(INCOME_LABELS), userProfile?.incomeKey || userProfile?.income) || '15-25',
      location: userProfile?.location || '',
      hobbies: userProfile?.hobbies || '',
      diet: userProfile?.diet || 'Vegetarian',
      about: userProfile?.about || '',
      photo: userProfile?.photo || '',
      // Partner Preferences
      prefAgeMin: prefs.ageMin || '21',
      prefAgeMax: prefs.ageMax || '30',
      prefHeightMin: prefs.heightMin || '',
      prefHeightMax: prefs.heightMax || '',
      prefLocation: prefs.location || '',
      prefProfession: prefs.profession || 'No Preference',
      prefEducation: prefs.education || 'No Preference',
      prefReligion: prefs.religion || 'No Preference',
      prefCaste: prefs.caste || '',
      prefDiet: prefs.diet || 'No Preference',
      prefDrinking: prefs.drinking || 'No Preference',
      prefSmoking: prefs.smoking || 'No Preference',
      prefOther: prefs.other || '',
      prefAboutPartner: prefs.aboutPartner || '',
      terms: isEditMode
    };
  });

  const [invalidFields, setInvalidFields] = useState({});
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (location.hash === '#partner-preferences') {
      const timer = setTimeout(() => {
        const el = document.getElementById('partner-preferences');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 250);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [location.hash]);

  const handleFieldChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormState((prev) => ({ ...prev, [field]: value }));
    setInvalidFields((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setFormState((prev) => ({ ...prev, photo: dataUrl }));
      showToast('Profile photo preview updated! 📷', 'info');
    } catch (err) {
      showToast(err.message || 'Could not read image file.', 'info');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const requiredChecks = [
      ['profileFor', 'r-profile-for'],
      ['fullname', 'r-fullname'],
      ['email', 'r-email'],
      ['phone', 'r-phone'],
      ['gender', 'r-gender'],
      ['dob', 'r-dob'],
      ['religionKey', 'r-religion'],
      ['caste', 'r-caste'],
      ['manglikKey', 'r-manglik'],
      ['degree', 'r-degree'],
      ['occupation', 'r-occupation'],
      ['incomeKey', 'r-income'],
      ['location', 'r-location'],
      ['hobbies', 'r-hobbies'],
      ['diet', 'r-diet'],
      ['about', 'r-about'],
      ['prefAgeMin', 'pref-age-min'],
      ['prefAgeMax', 'pref-age-max'],
      ['prefProfession', 'pref-profession'],
      ['prefEducation', 'pref-education'],
      ['prefReligion', 'pref-religion'],
      ['prefDiet', 'pref-diet'],
      ['prefAboutPartner', 'pref-about-partner']
    ];

    if (!activeUser && !isEditMode) {
      requiredChecks.push(['password', 'r-password']);
    }

    const errors = {};
    let firstElementId = null;

    requiredChecks.forEach(([key, domId]) => {
      const val = String(formState[key] ?? '').trim();
      if (!val) {
        errors[key] = true;
        if (!firstElementId) firstElementId = domId;
      }
    });

    if (!formState.terms) {
      errors.terms = true;
      if (!firstElementId) firstElementId = 'r-terms';
    }

    if (Object.keys(errors).length > 0) {
      setInvalidFields(errors);
      showToast('Please fill all required fields and accept terms before saving your profile.', 'error');
      const targetEl = document.getElementById(firstElementId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.focus();
      }
      return;
    }

    const finalPhoto = formState.photo || userProfile?.photo || 'images/default-avatar.svg';
    const existingGallery = Array.isArray(userProfile?.gallery) ? userProfile.gallery : [];
    const cleanGallery = existingGallery.filter((p) => p && p !== finalPhoto && p !== 'images/default-avatar.svg');

    const profileData = {
      profileId: userProfile?.profileId || `SJ-${Math.floor(10000 + Math.random() * 90000)}`,
      profileFor: formState.profileFor.trim(),
      fullname: formState.fullname.trim(),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      gender: formState.gender.trim(),
      dob: formState.dob.trim(),
      age: calculateAge(formState.dob),
      religion: RELIGION_LABELS[formState.religionKey] || formState.religionKey,
      religionKey: formState.religionKey,
      caste: formState.caste.trim(),
      manglik: MANGLIK_LABELS[formState.manglikKey] || formState.manglikKey,
      manglikKey: formState.manglikKey,
      degree: formState.degree.trim(),
      occupation: formState.occupation.trim(),
      income: INCOME_LABELS[formState.incomeKey] || formState.incomeKey,
      incomeKey: formState.incomeKey,
      location: formState.location.trim(),
      hobbies: formState.hobbies.trim(),
      diet: formState.diet.trim(),
      about: formState.about.trim(),
      photo: finalPhoto,
      partnerPreferences: {
        ageMin: String(formState.prefAgeMin).trim(),
        ageMax: String(formState.prefAgeMax).trim(),
        heightMin: formState.prefHeightMin.trim(),
        heightMax: formState.prefHeightMax.trim(),
        location: formState.prefLocation.trim(),
        profession: formState.prefProfession.trim(),
        education: formState.prefEducation.trim(),
        religion: formState.prefReligion.trim(),
        caste: formState.prefCaste.trim(),
        diet: formState.prefDiet.trim(),
        drinking: formState.prefDrinking.trim(),
        smoking: formState.prefSmoking.trim(),
        aboutPartner: formState.prefAboutPartner.trim(),
        other: formState.prefOther.trim()
      },
      gallery: cleanGallery,
      createdAt: userProfile?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saveProfile(profileData);
    setSavedSuccess(true);
    showToast(
      isEditMode
        ? 'Profile updated successfully! ✔'
        : `Welcome to Sanjog, ${profileData.fullname}! Profile created successfully. 🎉`,
      'success'
    );

    setTimeout(() => {
      navigate('/my-profile');
    }, 900);
  };

  const previewSrc = resolveAssetPath(formState.photo || 'images/default-avatar.svg');

  return (
    <main className="main-content container">
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <span style={{ color: 'var(--primary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
          Begin Your Sacred Journey
        </span>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.3rem', color: 'var(--text-dark)', margin: '6px 0 10px 0' }}>
          {isEditMode ? 'Edit Your Sanjog Profile' : 'Create Your Sanjog Profile'}
        </h1>
        <div className="wedding-divider"></div>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          {isEditMode
            ? 'Update your biodata details, partner expectations, and verified photo.'
            : 'Over 50,000+ verified prospective brides and grooms are waiting to connect. 100% free registration.'}
        </p>
      </div>

      <form id="register-form" onSubmit={handleSubmit} noValidate>
        {/* SECTION 1: PERSONAL DETAILS */}
        <div
          className="form-part-header"
          style={{
            background: 'linear-gradient(135deg, var(--bg-cream) 0%, var(--surface) 100%)',
            borderLeft: '5px solid var(--primary)',
            padding: '18px 24px',
            marginBottom: '24px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div>
            <span style={{ fontSize: '11.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: 'var(--primary)' }}>
              Section 1 of 2
            </span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', color: 'var(--text-dark)', margin: '2px 0 0 0' }}>
              👤 Personal Details
            </h2>
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', background: 'var(--surface)', padding: '5px 14px', borderRadius: '20px', border: '1px solid var(--border)' }}>
            Your Biodata &amp; Background
          </span>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">1.1 Account &amp; Profile Ownership</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-profile-for">
                Creating Profile For
              </label>
              <select
                id="r-profile-for"
                className="form-select"
                value={formState.profileFor}
                onChange={handleFieldChange('profileFor')}
                style={invalidFields.profileFor ? { borderColor: '#D32F2F' } : undefined}
              >
                <option value="myself">Self</option>
                <option value="daughter">Daughter</option>
                <option value="son">Son</option>
                <option value="sister">Sister</option>
                <option value="brother">Brother</option>
                <option value="relative">Relative / Friend</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-fullname">
                Full Name
              </label>
              <input
                type="text"
                id="r-fullname"
                className="form-input"
                placeholder="e.g. Dr. Priya Sharma"
                value={formState.fullname}
                onChange={handleFieldChange('fullname')}
                style={invalidFields.fullname ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-email">
                Email Address
              </label>
              <input
                type="email"
                id="r-email"
                className="form-input"
                placeholder="priya@example.com"
                value={formState.email}
                onChange={handleFieldChange('email')}
                style={invalidFields.email ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-password">
                Create Password
              </label>
              <input
                type="password"
                id="r-password"
                className="form-input"
                placeholder={activeUser || isEditMode ? 'Leave blank to keep existing password' : 'At least 8 characters'}
                value={formState.password}
                onChange={handleFieldChange('password')}
                style={invalidFields.password ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-phone">
                Mobile Number (for OTP verification)
              </label>
              <input
                type="tel"
                id="r-phone"
                className="form-input"
                placeholder="+91 98765 43210"
                value={formState.phone}
                onChange={handleFieldChange('phone')}
                style={invalidFields.phone ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-gender">
                Gender
              </label>
              <select
                id="r-gender"
                className="form-select"
                value={formState.gender}
                onChange={handleFieldChange('gender')}
                style={invalidFields.gender ? { borderColor: '#D32F2F' } : undefined}
              >
                <option value="female">Female (Bride)</option>
                <option value="male">Male (Groom)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">2. Personal &amp; Community Background</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-dob">
                Date of Birth
              </label>
              <input
                type="date"
                id="r-dob"
                className="form-input"
                value={formState.dob}
                onChange={handleFieldChange('dob')}
                style={invalidFields.dob ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-religion">
                Religion
              </label>
              <select
                id="r-religion"
                className="form-select"
                value={formState.religionKey}
                onChange={handleFieldChange('religionKey')}
              >
                <option value="hindu">Hindu</option>
                <option value="sikh">Sikh</option>
                <option value="jain">Jain</option>
                <option value="christian">Christian</option>
                <option value="muslim">Muslim</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-caste">
                Caste / Community
              </label>
              <input
                type="text"
                id="r-caste"
                className="form-input"
                placeholder="e.g. Brahmin, Khatri, Arora"
                value={formState.caste}
                onChange={handleFieldChange('caste')}
                style={invalidFields.caste ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-manglik">
                Manglik Status
              </label>
              <select id="r-manglik" className="form-select" value={formState.manglikKey} onChange={handleFieldChange('manglikKey')}>
                <option value="non-manglik">Non-Manglik</option>
                <option value="manglik">Manglik</option>
                <option value="anshik">Anshik Manglik</option>
                <option value="dont-know">Don&apos;t Know</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">3. Education &amp; Career</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-degree">
                Highest Degree
              </label>
              <input
                type="text"
                id="r-degree"
                className="form-input"
                placeholder="e.g. MBBS, B.Tech, MBA"
                value={formState.degree}
                onChange={handleFieldChange('degree')}
                style={invalidFields.degree ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-occupation">
                Occupation / Job Title
              </label>
              <input
                type="text"
                id="r-occupation"
                className="form-input"
                placeholder="e.g. Consultant Physician, Software Engineer"
                value={formState.occupation}
                onChange={handleFieldChange('occupation')}
                style={invalidFields.occupation ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-income">
                Annual Income
              </label>
              <select id="r-income" className="form-select" value={formState.incomeKey} onChange={handleFieldChange('incomeKey')}>
                <option value="5-10">₹5 - 10 Lakhs</option>
                <option value="10-15">₹10 - 15 Lakhs</option>
                <option value="15-25">₹15 - 25 Lakhs</option>
                <option value="25-50">₹25 - 50 Lakhs</option>
                <option value="50+">₹50+ Lakhs</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-location">
                Current City of Residence
              </label>
              <input
                type="text"
                id="r-location"
                className="form-input"
                placeholder="e.g. Delhi NCR, Chandigarh"
                value={formState.location}
                onChange={handleFieldChange('location')}
                style={invalidFields.location ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">4. About You, Lifestyle &amp; Profile Photo</h3>

          <div className="form-row" style={{ alignItems: 'center' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="r-photo">
                Upload Profile Photo
              </label>
              <input type="file" id="r-photo" className="form-input" accept="image/*" onChange={handlePhotoUpload} />
              <small style={{ color: 'var(--text-muted)', fontSize: '12px', display: 'block', marginTop: '4px' }}>
                Recommended: Clear, high-resolution portrait (JPG or PNG).
              </small>
            </div>

            <div className="form-group" style={{ textAlign: 'center' }}>
              <div
                id="photo-preview-wrap"
                style={{
                  display: 'inline-block',
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  border: '3px solid var(--primary)',
                  overflow: 'hidden',
                  background: 'var(--bg-cream)',
                  boxShadow: 'var(--shadow-sm)',
                  verticalAlign: 'middle'
                }}
              >
                <img
                  id="photo-preview"
                  src={previewSrc}
                  alt="Photo Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <span style={{ display: 'block', fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Photo Preview
              </span>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="r-hobbies">
                Hobbies &amp; Interests
              </label>
              <input
                type="text"
                id="r-hobbies"
                className="form-input"
                placeholder="e.g. Classical Dance, Reading, Travel, Yoga, Photography"
                value={formState.hobbies}
                onChange={handleFieldChange('hobbies')}
                style={invalidFields.hobbies ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-diet">
                Diet / Food Habits
              </label>
              <select id="r-diet" className="form-select" value={formState.diet} onChange={handleFieldChange('diet')}>
                <option value="Pure Vegetarian / Teetotaler">Pure Vegetarian / Teetotaler</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Eggetarian">Eggetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="r-about">
              About Yourself / Biodata Summary
            </label>
            <textarea
              id="r-about"
              className="form-input"
              rows="3"
              placeholder="Tell prospective matches and families about your personality, values, career aspirations, and what you cherish in a partner..."
              value={formState.about}
              onChange={handleFieldChange('about')}
              style={invalidFields.about ? { borderColor: '#D32F2F' } : undefined}
            ></textarea>
          </div>
        </div>

        {/* SECTION 2: PARTNER PREFERENCES */}
        <div
          className="form-part-header"
          id="partner-preferences"
          style={{
            background: 'linear-gradient(135deg, var(--bg-cream) 0%, var(--surface) 100%)',
            borderLeft: '5px solid var(--secondary)',
            padding: '18px 24px',
            margin: '36px 0 24px 0',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div>
            <span style={{ fontSize: '11.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: 'var(--secondary)' }}>
              Section 2 of 2
            </span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', color: 'var(--text-dark)', margin: '2px 0 0 0' }}>
              💍 Partner Preferences
            </h2>
          </div>
          <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', background: 'var(--surface)', padding: '5px 14px', borderRadius: '20px', border: '1px solid var(--border)' }}>
            Qualities &amp; Expectations in Ideal Match
          </span>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">2.1 Age, Height &amp; Location Preferences</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pref-age-min">
                Preferred Age (Minimum)
              </label>
              <input
                type="number"
                id="pref-age-min"
                className="form-input"
                min="18"
                max="75"
                value={formState.prefAgeMin}
                onChange={handleFieldChange('prefAgeMin')}
                style={invalidFields.prefAgeMin ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-age-max">
                Preferred Age (Maximum)
              </label>
              <input
                type="number"
                id="pref-age-max"
                className="form-input"
                min="18"
                max="75"
                value={formState.prefAgeMax}
                onChange={handleFieldChange('prefAgeMax')}
                style={invalidFields.prefAgeMax ? { borderColor: '#D32F2F' } : undefined}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pref-height-min">
                Preferred Height (Minimum)
              </label>
              <select id="pref-height-min" className="form-select" value={formState.prefHeightMin} onChange={handleFieldChange('prefHeightMin')}>
                <option value="">No Preference / Any Height</option>
                <option value={'4\'8" (142 cm)'}>4&apos;8&quot; (142 cm)</option>
                <option value={'4\'10" (147 cm)'}>4&apos;10&quot; (147 cm)</option>
                <option value={'5\'0" (152 cm)'}>5&apos;0&quot; (152 cm)</option>
                <option value={'5\'2" (157 cm)'}>5&apos;2&quot; (157 cm)</option>
                <option value={'5\'4" (162 cm)'}>5&apos;4&quot; (162 cm)</option>
                <option value={'5\'6" (167 cm)'}>5&apos;6&quot; (167 cm)</option>
                <option value={'5\'8" (172 cm)'}>5&apos;8&quot; (172 cm)</option>
                <option value={'5\'10" (178 cm)'}>5&apos;10&quot; (178 cm)</option>
                <option value={'6\'0" (183 cm)'}>6&apos;0&quot; (183 cm)</option>
                <option value={'6\'2" (188 cm)'}>6&apos;2&quot; (188 cm)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-height-max">
                Preferred Height (Maximum)
              </label>
              <select id="pref-height-max" className="form-select" value={formState.prefHeightMax} onChange={handleFieldChange('prefHeightMax')}>
                <option value="">No Preference / Any Height</option>
                <option value={'5\'2" (157 cm)'}>5&apos;2&quot; (157 cm)</option>
                <option value={'5\'4" (162 cm)'}>5&apos;4&quot; (162 cm)</option>
                <option value={'5\'6" (167 cm)'}>5&apos;6&quot; (167 cm)</option>
                <option value={'5\'8" (172 cm)'}>5&apos;8&quot; (172 cm)</option>
                <option value={'5\'10" (178 cm)'}>5&apos;10&quot; (178 cm)</option>
                <option value={'6\'0" (183 cm)'}>6&apos;0&quot; (183 cm)</option>
                <option value={'6\'2" (188 cm)'}>6&apos;2&quot; (188 cm)</option>
                <option value={'6\'4"+ (193+ cm)'}>6&apos;4&quot;+ (193+ cm)</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="pref-location">
              Preferred Location / Cities
            </label>
            <input
              type="text"
              id="pref-location"
              className="form-input"
              placeholder="e.g. Delhi NCR, Mumbai, Bangalore (or No Preference)"
              value={formState.prefLocation}
              onChange={handleFieldChange('prefLocation')}
            />
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">2.2 Education, Profession &amp; Religious Preferences</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pref-profession">
                Preferred Profession / Career Field
              </label>
              <select id="pref-profession" className="form-select" value={formState.prefProfession} onChange={handleFieldChange('prefProfession')}>
                <option value="No Preference">No Preference</option>
                <option value="IT / Software">IT / Software</option>
                <option value="Doctor / Healthcare">Doctor / Healthcare</option>
                <option value="Engineering">Engineering</option>
                <option value="Business / Entrepreneur">Business / Entrepreneur</option>
                <option value="Government Job">Government Job</option>
                <option value="Banking / Finance">Banking / Finance</option>
                <option value="Teaching / Education">Teaching / Education</option>
                <option value="Law">Law</option>
                <option value="Design / Creative">Design / Creative</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-education">
                Preferred Educational Qualification
              </label>
              <select id="pref-education" className="form-select" value={formState.prefEducation} onChange={handleFieldChange('prefEducation')}>
                <option value="No Preference">No Preference</option>
                <option value="High School">High School</option>
                <option value="Diploma">Diploma</option>
                <option value="Bachelor's Degree">Bachelor&apos;s Degree</option>
                <option value="Master's Degree">Master&apos;s Degree</option>
                <option value="PhD / Doctorate">PhD / Doctorate</option>
                <option value="Professional Degree">Professional Degree</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pref-religion">
                Preferred Religion
              </label>
              <select id="pref-religion" className="form-select" value={formState.prefReligion} onChange={handleFieldChange('prefReligion')}>
                <option value="No Preference">No Preference / Open to All Religions</option>
                <option value="Hindu">Hindu</option>
                <option value="Sikh">Sikh</option>
                <option value="Jain">Jain</option>
                <option value="Muslim">Muslim</option>
                <option value="Christian">Christian</option>
                <option value="Buddhist">Buddhist</option>
                <option value="Parsi / Jewish / Other">Parsi / Jewish / Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-caste">
                Preferred Community / Caste
              </label>
              <input
                type="text"
                id="pref-caste"
                className="form-input"
                placeholder="e.g. Brahmin, Agarwal, or No Preference"
                value={formState.prefCaste}
                onChange={handleFieldChange('prefCaste')}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-section-title">2.3 Lifestyle Preferences &amp; Ideal Partner Qualities</h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pref-diet">
                Diet / Food Habits Preference
              </label>
              <select id="pref-diet" className="form-select" value={formState.prefDiet} onChange={handleFieldChange('prefDiet')}>
                <option value="No Preference">No Preference / Any Diet</option>
                <option value="Pure Vegetarian">Pure Vegetarian</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Eggetarian">Eggetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-drinking">
                Drinking Preference
              </label>
              <select id="pref-drinking" className="form-select" value={formState.prefDrinking} onChange={handleFieldChange('prefDrinking')}>
                <option value="No Preference">No Preference / Any</option>
                <option value="Never">Never</option>
                <option value="Non-Drinker / Teetotaler Only">Non-Drinker / Teetotaler Only</option>
                <option value="Occasional / Social Drinker">Occasional / Social Drinker</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pref-smoking">
                Smoking Preference
              </label>
              <select id="pref-smoking" className="form-select" value={formState.prefSmoking} onChange={handleFieldChange('prefSmoking')}>
                <option value="No Preference">No Preference / Any</option>
                <option value="Never">Never</option>
                <option value="Non-Smoker Only">Non-Smoker Only</option>
                <option value="Occasional Smoker">Occasional Smoker</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-other">
                Other Preferences / Specific Requirements
              </label>
              <input
                type="text"
                id="pref-other"
                className="form-input"
                placeholder="e.g. Willing to relocate abroad, horoscope matching, etc."
                value={formState.prefOther}
                onChange={handleFieldChange('prefOther')}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="pref-about-partner">
              About My Ideal Partner
            </label>
            <textarea
              id="pref-about-partner"
              className="form-input"
              rows="3"
              placeholder="Describe the character, values, personality, and qualities you cherish in a life companion..."
              value={formState.prefAboutPartner}
              onChange={handleFieldChange('prefAboutPartner')}
              style={invalidFields.prefAboutPartner ? { borderColor: '#D32F2F' } : undefined}
            ></textarea>
          </div>
        </div>

        {/* Terms and Submit */}
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: '30px'
          }}
        >
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '20px' }}>
            <input
              type="checkbox"
              id="r-terms"
              checked={formState.terms}
              onChange={handleFieldChange('terms')}
              style={{
                marginTop: '4px',
                outline: invalidFields.terms ? '2px solid red' : undefined
              }}
            />
            <label htmlFor="r-terms" style={{ fontSize: '13px', color: 'var(--text-dark)' }}>
              I agree to Sanjog&apos;s <Link to="/help-support" style={{ color: 'var(--primary)' }}>Terms of Use</Link>,{' '}
              <Link to="/help-support" style={{ color: 'var(--primary)' }}>Privacy Policy</Link>, and confirm that all
              details provided are authentic and intended solely for marriage.
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            style={savedSuccess ? { background: '#2E7D32', borderColor: '#2E7D32' } : undefined}
          >
            {savedSuccess
              ? isEditMode
                ? 'Profile Updated! Redirecting... ✔'
                : 'Profile Created! Redirecting... ✔'
              : isEditMode
                ? 'Save Changes & Update Profile ✔'
                : 'Save Changes & Create Profile ✔'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '16px' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign in to your Sanjog account
            </Link>
          </p>
        </div>
      </form>
    </main>
  );
}

export default RegisterProfilePage;
