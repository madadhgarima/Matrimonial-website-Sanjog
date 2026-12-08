/**
 * REST API Integration Service (DummyJSON Public Users Endpoint)
 *
 * Clearly separated from Sanjog's local curated matrimonial demo profiles (`PROFILES`).
 * Limitation: External public REST APIs like dummyjson.com provide generic user directory
 * fields (name, age, city, company, university, portrait) and do NOT contain Indian
 * matrimonial domain attributes (Gotra, Manglik status, dietary/family preferences).
 */

const COMMUNITY_API_URL = 'https://dummyjson.com/users?limit=8';

export async function fetchCommunityDirectory({ signal } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(COMMUNITY_API_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Directory API responded with status ${response.status}`);
    }

    const payload = await response.json();
    const users = Array.isArray(payload?.users) ? payload.users : [];

    return users.map((user) => ({
      id: `api-${user.id}`,
      isExternalApi: true,
      name: `${user.firstName} ${user.lastName}`.trim(),
      age: user.age || 26,
      gender: user.gender === 'male' ? 'groom' : 'bride',
      ageGroup: (user.age || 26) <= 25 ? '21-25' : (user.age || 26) <= 30 ? '26-30' : '31-35',
      location: (user.address?.city || 'remote').toLowerCase(),
      cityDisplay: [user.address?.city, user.address?.state].filter(Boolean).join(', ') || 'Global Member',
      profession: 'api',
      professionDisplay: `${user.company?.title || 'Professional'} (${user.company?.name || 'Member'})`,
      image: user.image,
      isPremium: false,
      bio: `Educated at ${user.university || 'University'}. Verified via external community directory REST API.`,
      degree: user.university || 'Graduate',
      email: user.email
    }));
  } finally {
    clearTimeout(timeoutId);
  }
}
