/**
 * Demo account and pre-configured profile seed data migrated from js/storage.js.
 */

export const STORAGE_KEYS = {
  ACCOUNTS_KEY: 'sanjog_accounts',
  ACTIVE_USER_KEY: 'sanjog_active_user',
  REMEMBERED_USER_KEY: 'sanjog_remembered_user',
  PROFILE_KEY_PREFIX: 'sanjog_profile_',
  FAVORITES_KEY: 'sanjog_favorites',
  INTERESTS_KEY: 'sanjog_interests',
  MESSAGES_KEY: 'sanjog_messages',
  NOTIFICATIONS_KEY: 'sanjog_notifications',
  LEGACY_LOGGED_IN: 'sanjog_logged_in',
  LEGACY_USER: 'sanjog_user',
  LEGACY_PROFILE: 'sanjog_user_profile'
};

export const DEFAULT_DEMO_ACCOUNTS = [
  {
    name: 'Garima Madadh',
    username: 'garima',
    email: 'garima@example.com',
    password: 'Garima@123',
    createdAt: '2026-01-15T10:00:00.000Z'
  }
];

export const DEFAULT_GARIMA_PROFILE = {
  profileId: 'SJ-98241',
  profileFor: 'myself',
  fullname: 'Garima Madadh',
  email: 'garima@example.com',
  phone: '+91 98765 43210',
  gender: 'female',
  dob: '2001-04-14',
  age: '24',
  religion: 'Hindu',
  religionKey: 'hindu',
  caste: 'Brahmin',
  manglik: 'Non-Manglik',
  manglikKey: 'non-manglik',
  degree: 'B.Tech / MCA',
  occupation: 'Software Engineer',
  income: '₹15 - 20 Lakhs / Year',
  incomeKey: '15-25',
  location: 'Delhi NCR, India',
  hobbies: 'Reading, Music, Traveling',
  diet: 'Vegetarian',
  about:
    'Educated, compassionate, and family-oriented professional seeking a compatible life partner who values traditions and mutual respect.',
  photo: 'images/profile1.jpg',
  partnerPreferences: {
    ageMin: '24',
    ageMax: '30',
    heightMin: '5\'7"',
    heightMax: '6\'2"',
    location: 'Delhi NCR, Mumbai, Bengaluru',
    profession: 'IT / Software',
    education: "Bachelor's Degree",
    religion: 'Hindu',
    caste: 'No Preference',
    diet: 'Vegetarian',
    drinking: 'Never',
    smoking: 'Never',
    aboutPartner: 'Seeking an educated, humble, and supportive life partner who respects family values.',
    other: 'Non-Manglik preferred'
  },
  gallery: [],
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z'
};
