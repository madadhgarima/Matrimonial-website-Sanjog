/**
 * Initial dataset for My Matches compatibility view, Messaging threads, and Notifications.
 */

export const COMPATIBILITY_MATCHES = [
  {
    profileId: '1',
    compatibilityScore: 94,
    photoCount: 5,
    headlineSummary: 'New Delhi • Doctor (MBBS, MD) • Hindu - Brahmin',
    breakdown: 'Values: 98% • Lifestyle: 92% • Education: 95%',
    categories: ['daily', 'mutual', 'near', 'high']
  },
  {
    profileId: '3',
    compatibilityScore: 91,
    photoCount: 3,
    headlineSummary: 'Mumbai • UI/UX Product Designer • Hindu - Khatri',
    breakdown: 'Values: 94% • Interests: 95% • Career: 92%',
    categories: ['daily', 'mutual', 'high']
  },
  {
    profileId: '5',
    compatibilityScore: 88,
    photoCount: 4,
    headlineSummary: 'Chandigarh • Clinical Psychologist (M.Sc) • Hindu - Arora',
    breakdown: 'Values: 90% • Career: 92% • Lifestyle: 94%',
    categories: ['daily', 'near']
  },
  {
    profileId: '2',
    compatibilityScore: 89,
    photoCount: 4,
    headlineSummary: 'Gurugram • Software Architect (Google) • Hindu - Bania',
    breakdown: 'Values: 91% • Career: 94% • Location: 96%',
    categories: ['mutual', 'near']
  },
  {
    profileId: '4',
    compatibilityScore: 85,
    photoCount: 2,
    headlineSummary: 'Ahmedabad • Chartered Accountant • Hindu - Kshatriya',
    breakdown: 'Values: 88% • Family: 92% • Stability: 90%',
    categories: ['mutual']
  },
  {
    profileId: '6',
    compatibilityScore: 87,
    photoCount: 3,
    headlineSummary: 'Hyderabad • AI Research Scientist • Hindu - Khatri',
    breakdown: 'Values: 89% • Career: 95% • Education: 94%',
    categories: ['near']
  }
];

export const CHAT_CONTACTS = [
  {
    name: 'Dr. Priya Sharma',
    profileId: '1',
    image: 'images/profile1.jpg',
    lastTime: '10:42 AM',
    status: 'Active now • Verified Member'
  },
  {
    name: 'Ananya Joshi',
    profileId: '3',
    image: 'images/profile3.jpg',
    lastTime: 'Yesterday',
    status: 'Active 1h ago • Verified Member'
  },
  {
    name: 'Rohan Mehta',
    profileId: '2',
    image: 'images/profile2.jpg',
    lastTime: 'Sep 11',
    status: 'Verified Member'
  }
];

export const INITIAL_CHAT_THREADS = {
  'Dr. Priya Sharma': [
    {
      id: 'm1',
      type: 'received',
      text: 'Namaste! I reviewed your profile on Sanjog. Our family values, education, and career aspirations seem very compatible. 😊',
      time: '10:35 AM'
    },
    {
      id: 'm2',
      type: 'sent',
      text: 'Namaste Priya! Thank you so much for reaching out. I also shared your biodata with my parents and they were very pleased with the horoscope match.',
      time: '10:38 AM'
    },
    {
      id: 'm3',
      type: 'received',
      text: 'That is wonderful! My family is based in South Delhi. Would you be comfortable with an introductory phone call or video meeting this Sunday?',
      time: '10:42 AM'
    }
  ],
  'Ananya Joshi': [
    {
      id: 'm4',
      type: 'received',
      text: 'Hello! Liked your profile and educational background. Shared your details with my parents.',
      time: 'Yesterday'
    },
    {
      id: 'm5',
      type: 'sent',
      text: 'Hi Ananya! Pleasure connecting. Your UI/UX work in Mumbai looks truly impressive.',
      time: 'Yesterday'
    }
  ],
  'Rohan Mehta': [
    {
      id: 'm6',
      type: 'received',
      text: "Namaste! Are you currently based in Delhi NCR? Let's plan a family meeting this weekend.",
      time: 'Sep 11'
    }
  ]
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    icon: '💌',
    title: 'Dr. Priya Sharma accepted your interest invitation',
    description: "You can now chat directly and view each other's contact details.",
    time: '10 minutes ago',
    isUnread: true,
    actionType: 'reply',
    actionLabel: 'Reply',
    targetRoute: '/messages?contact=Dr.%20Priya%20Sharma'
  },
  {
    id: 'n2',
    icon: '✔',
    title: 'Government ID Verification Approved',
    description: 'Your Aadhaar and educational credentials have been successfully validated with a green Verified badge.',
    time: '1 hour ago',
    isUnread: false,
    actionType: 'badge',
    actionLabel: 'Verified'
  },
  {
    id: 'n3',
    icon: '🌟',
    title: 'New Compatibility Match: Meera Singhania',
    description: 'Meera matches 88% of your lifestyle and education preferences in Chandigarh.',
    time: '3 hours ago',
    isUnread: true,
    actionType: 'view_match',
    actionLabel: 'View Match',
    targetRoute: '/profile/5'
  },
  {
    id: 'n4',
    icon: '📜',
    title: 'Match Interest Request from Rohan Mehta',
    description: "Rohan's family has requested birth chart details for horoscope alignment.",
    time: 'Yesterday',
    isUnread: true,
    actionType: 'share_chart',
    actionLabel: 'Share Chart',
    chartShared: false
  }
];
