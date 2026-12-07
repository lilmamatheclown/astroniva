import type { ScreenId } from '../types/cosmic';

export type GlossaryCategory =
  | 'astrology'
  | 'numbers'
  | 'timing'
  | 'home'
  | 'mind'
  | 'platform';

export interface GlossaryEntry {
  id: string;
  term: string;
  alsoKnownAs?: string[];
  category: GlossaryCategory;
  shortMeaning: string;
  everydayExample: string;
}

export const GLOSSARY_TERMS: GlossaryEntry[] = [
  {
    id: 'lagna',
    term: 'Rising Sign (Lagna)',
    alsoKnownAs: ['Lagna', 'Ascendant'],
    category: 'astrology',
    shortMeaning: 'The zodiac sign rising on the eastern horizon at your exact birth time.',
    everydayExample:
      'Think of it as your outer style and starting point — how you naturally meet new people and situations.',
  },
  {
    id: 'rashi',
    term: 'Moon Sign (Rashi)',
    alsoKnownAs: ['Rashi', 'Chandra Rashi'],
    category: 'astrology',
    shortMeaning: 'The zodiac sign where the Moon was placed when you were born.',
    everydayExample:
      'Often reflects how you feel inside, process emotions, and find comfort.',
  },
  {
    id: 'nakshatra',
    term: 'Birth Star (Nakshatra)',
    alsoKnownAs: ['Nakshatra', 'Janma Nakshatra'],
    category: 'astrology',
    shortMeaning: 'One of 27 smaller star sections along the Moon’s path in traditional Indian astronomy.',
    everydayExample:
      'Like a fine-grained neighborhood inside a larger zodiac sign used for naming traditions and timing.',
  },
  {
    id: 'pada',
    term: 'Quarter (Pada)',
    alsoKnownAs: ['Pada'],
    category: 'astrology',
    shortMeaning: 'Each of the 27 birth stars is divided into 4 smaller quarters called Padas.',
    everydayExample: 'Helps fine-tune traditional chart placements and birth-name sounds.',
  },
  {
    id: 'dasha',
    term: 'Life Chapter (Dasha)',
    alsoKnownAs: ['Dasha', 'Mahadasha', 'Vimshottari Dasha'],
    category: 'astrology',
    shortMeaning: 'A long multi-year chapter of focus in traditional Vedic timekeeping.',
    everydayExample:
      'Similar to seasons in life — one chapter may highlight study and growth, another highlights career or family.',
  },
  {
    id: 'antardasha',
    term: 'Sub-Chapter (Antardasha)',
    alsoKnownAs: ['Antardasha', 'Bhukti'],
    category: 'astrology',
    shortMeaning: 'A shorter phase inside your main multi-year Dasha life chapter.',
    everydayExample: 'Like a specific month or semester inside a multi-year school program.',
  },
  {
    id: 'ayanamsa',
    term: 'Sky Alignment (Ayanamsa)',
    alsoKnownAs: ['Ayanamsa', 'Lahiri', 'Raman', 'KP'],
    category: 'astrology',
    shortMeaning: 'The slight shift between seasonal calendars and fixed backdrop stars.',
    everydayExample:
      'Astroniva uses the standard Lahiri alignment by default, and Advanced users can compare Raman or KP.',
  },
  {
    id: 'mangal_dosha',
    term: 'Mars Placement Note (Mangal)',
    alsoKnownAs: ['Mangal Dosha', 'Kuja Dosha'],
    category: 'astrology',
    shortMeaning: 'A traditional check on where Mars sits in a birth chart.',
    everydayExample:
      'Often discussed around energy, assertiveness, and patience in partnerships — many charts naturally balance it.',
  },
  {
    id: 'ashtakoota',
    term: '8-Point Match (Ashtakoota)',
    alsoKnownAs: ['Ashtakoota', 'Guna Milan'],
    category: 'astrology',
    shortMeaning: 'A traditional 36-point scorecard comparing two birth charts across 8 everyday themes.',
    everydayExample:
      'Looks at communication, temperament, and shared values as a conversation starter — never a final verdict.',
  },
  {
    id: 'tithi',
    term: 'Lunar Day (Tithi)',
    alsoKnownAs: ['Tithi'],
    category: 'timing',
    shortMeaning: 'A day counted by the changing angle between the Sun and the Moon.',
    everydayExample: 'Used in daily calendars to mark festivals, fasting days, and calm planning windows.',
  },
  {
    id: 'paksha',
    term: 'Moon Half (Paksha)',
    alsoKnownAs: ['Paksha', 'Shukla', 'Krishna'],
    category: 'timing',
    shortMeaning: 'The 15-day growing (Shukla) or shrinking (Krishna) half of the Moon cycle.',
    everydayExample: 'Shukla Paksha runs from New Moon to Full Moon; Krishna Paksha runs back to New Moon.',
  },
  {
    id: 'muhurat',
    term: 'Good Time Window (Muhurat)',
    alsoKnownAs: ['Muhurat', 'Abhijit Muhurat'],
    category: 'timing',
    shortMeaning: 'A calm, well-rated window of time chosen for starting something meaningful.',
    everydayExample:
      'For example, Abhijit Muhurat is a short midday window often picked for new beginnings or signing plans.',
  },
  {
    id: 'choghadiya',
    term: 'Daily Time Blocks (Choghadiya)',
    alsoKnownAs: ['Choghadiya'],
    category: 'timing',
    shortMeaning: 'Eight daytime blocks showing whether a stretch of hours feels steady, active, or slow.',
    everydayExample: 'Useful when picking a practical hour for travel, study, or an important call.',
  },
  {
    id: 'rahu_kaal',
    term: 'Quiet Pause Window (Rahu Kaal)',
    alsoKnownAs: ['Rahu Kaal', 'Rahu Kalam'],
    category: 'timing',
    shortMeaning: 'A ~90-minute daily window traditionally kept for routine work instead of brand-new launches.',
    everydayExample: 'A great time to finish ongoing chores or take a break rather than start a major deal.',
  },
  {
    id: 'lo_shu',
    term: 'Number Grid (Lo Shu)',
    alsoKnownAs: ['Lo Shu', 'Lo Shu Grid'],
    category: 'numbers',
    shortMeaning: 'A simple 3×3 square showing which digits (1–9) appear in your birth date.',
    everydayExample: 'Highlights natural strengths you lean on often and areas you can build on intentionally.',
  },
  {
    id: 'brahmasthan',
    term: 'Home Center (Brahmasthan)',
    alsoKnownAs: ['Brahmasthan'],
    category: 'home',
    shortMeaning: 'The middle area of your home or workspace.',
    everydayExample:
      'In Vastu, keeping the center open, bright, and clutter-free helps a home feel airy and peaceful.',
  },
  {
    id: 'ishanya',
    term: 'North-East Corner (Ishanya)',
    alsoKnownAs: ['Ishanya'],
    category: 'home',
    shortMeaning: 'The North-East side of a room or home, linked with morning sunlight and calm focus.',
    everydayExample: 'Often kept tidy and well-lit for study corners, reading, or quiet reflection.',
  },
  {
    id: 'pakka_ghar',
    term: 'Strong House (Pakka Ghar)',
    alsoKnownAs: ['Pakka Ghar'],
    category: 'home',
    shortMeaning: 'In Lal Kitab, a natural anchor spot where a planet’s symbolism feels settled.',
    everydayExample: 'Used to suggest simple, zero-cost everyday habits rather than big interventions.',
  },
  {
    id: 'upaya',
    term: 'Helpful Habit (Upaya)',
    alsoKnownAs: ['Upaya', 'Remedy'],
    category: 'mind',
    shortMeaning: 'A practical, harmless daily habit or gesture of goodwill suggested for balance.',
    everydayExample: 'Examples include keeping promises, helping someone in need, journaling, or tidying your desk.',
  },
  {
    id: 'big_five',
    term: 'Personality Traits (Big Five)',
    alsoKnownAs: ['Big Five', 'OCEAN'],
    category: 'mind',
    shortMeaning: 'Five research-backed traits describing how open, organized, social, kind, or calm we feel.',
    everydayExample: 'Used in psychology to reflect your current work and habit style — not a label that traps you.',
  },
  {
    id: 'sankalpa',
    term: 'Clear Intention (Sankalpa)',
    alsoKnownAs: ['Sankalpa'],
    category: 'mind',
    shortMeaning: 'A short, honest promise or goal you set for yourself in plain words.',
    everydayExample: 'Writing one small doable step like "I will spend 15 quiet minutes planning tomorrow."',
  },
  {
    id: 'three_lens',
    term: '3 Clear Views (Three-Lens)',
    alsoKnownAs: ['Three-Lens', 'Three Lenses'],
    category: 'platform',
    shortMeaning: 'Astroniva separates facts calculated, traditional ideas, and what science/evidence says.',
    everydayExample: 'Helps you always tell the difference between real math, cultural heritage, and personal reflection.',
  },
];

export function findGlossaryEntry(query: string): GlossaryEntry | undefined {
  const norm = query.trim().toLowerCase();
  if (!norm) return undefined;
  return GLOSSARY_TERMS.find(
    (entry) =>
      entry.id.toLowerCase() === norm ||
      entry.term.toLowerCase() === norm ||
      entry.term.toLowerCase().includes(norm) ||
      entry.alsoKnownAs?.some((alias) => alias.toLowerCase() === norm || alias.toLowerCase().includes(norm))
  );
}

export interface CityPreset {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  region: string;
}

export const CITY_CATALOG: CityPreset[] = [
  { city: 'Varanasi, India', country: 'India', latitude: 25.3176, longitude: 82.9739, timezoneOffsetHours: 5.5, region: 'North India' },
  { city: 'New Delhi, India', country: 'India', latitude: 28.6139, longitude: 77.209, timezoneOffsetHours: 5.5, region: 'North India' },
  { city: 'Mumbai, India', country: 'India', latitude: 19.076, longitude: 72.8777, timezoneOffsetHours: 5.5, region: 'West India' },
  { city: 'Bengaluru, India', country: 'India', latitude: 12.9716, longitude: 77.5946, timezoneOffsetHours: 5.5, region: 'South India' },
  { city: 'Chennai, India', country: 'India', latitude: 13.0827, longitude: 80.2707, timezoneOffsetHours: 5.5, region: 'South India' },
  { city: 'Hyderabad, India', country: 'India', latitude: 17.385, longitude: 78.4867, timezoneOffsetHours: 5.5, region: 'South India' },
  { city: 'Kolkata, India', country: 'India', latitude: 22.5726, longitude: 88.3639, timezoneOffsetHours: 5.5, region: 'East India' },
  { city: 'Pune, India', country: 'India', latitude: 18.5204, longitude: 73.8567, timezoneOffsetHours: 5.5, region: 'West India' },
  { city: 'Jaipur, India', country: 'India', latitude: 26.9124, longitude: 75.7873, timezoneOffsetHours: 5.5, region: 'North India' },
  { city: 'Ahmedabad, India', country: 'India', latitude: 23.0225, longitude: 72.5714, timezoneOffsetHours: 5.5, region: 'West India' },
  { city: 'Lucknow, India', country: 'India', latitude: 26.8467, longitude: 80.9462, timezoneOffsetHours: 5.5, region: 'North India' },
  { city: 'Patna, India', country: 'India', latitude: 25.5941, longitude: 85.1376, timezoneOffsetHours: 5.5, region: 'East India' },
  { city: 'Bhopal, India', country: 'India', latitude: 23.2599, longitude: 77.4126, timezoneOffsetHours: 5.5, region: 'Central India' },
  { city: 'Kochi, India', country: 'India', latitude: 9.9312, longitude: 76.2673, timezoneOffsetHours: 5.5, region: 'South India' },
  { city: 'Chandigarh, India', country: 'India', latitude: 30.7333, longitude: 76.7794, timezoneOffsetHours: 5.5, region: 'North India' },
  { city: 'Guwahati, India', country: 'India', latitude: 26.1445, longitude: 91.7362, timezoneOffsetHours: 5.5, region: 'North-East India' },
  { city: 'Kathmandu, Nepal', country: 'Nepal', latitude: 27.7172, longitude: 85.324, timezoneOffsetHours: 5.75, region: 'South Asia' },
  { city: 'London, UK', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, timezoneOffsetHours: 0, region: 'Europe' },
  { city: 'New York, USA', country: 'United States', latitude: 40.7128, longitude: -74.006, timezoneOffsetHours: -5, region: 'North America' },
  { city: 'San Francisco, USA', country: 'United States', latitude: 37.7749, longitude: -122.4194, timezoneOffsetHours: -8, region: 'North America' },
  { city: 'Toronto, Canada', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezoneOffsetHours: -5, region: 'North America' },
  { city: 'Dubai, UAE', country: 'UAE', latitude: 25.2048, longitude: 55.2708, timezoneOffsetHours: 4, region: 'Middle East' },
  { city: 'Singapore', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, timezoneOffsetHours: 8, region: 'Asia-Pacific' },
  { city: 'Sydney, Australia', country: 'Australia', latitude: -33.8688, longitude: 151.2093, timezoneOffsetHours: 10, region: 'Asia-Pacific' },
  { city: 'Tokyo, Japan', country: 'Japan', latitude: 35.6762, longitude: 139.6503, timezoneOffsetHours: 9, region: 'Asia-Pacific' },
];

export function searchCities(query: string): CityPreset[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITY_CATALOG.slice(0, 12);
  return CITY_CATALOG.filter(
    (c) =>
      c.city.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q)
  );
}

export interface ExploreCategoryItem {
  id: string;
  title: string;
  plainDescription: string;
  screen: ScreenId;
  goalId?: string;
  badge?: string;
}

export interface ExploreCategoryGroup {
  id: string;
  title: string;
  subtitle: string;
  items: ExploreCategoryItem[];
}

export const EXPLORE_CATEGORIES: ExploreCategoryGroup[] = [
  {
    id: 'myself',
    title: 'Myself',
    subtitle: 'Understand your strengths, habits, birth chart, and numbers in simple words.',
    items: [
      {
        id: 'self-chart',
        title: 'My Birth Chart',
        plainDescription: 'See your Rising sign, Moon sign, and current life chapter explained clearly.',
        screen: 'astrology',
        badge: 'Popular',
      },
      {
        id: 'self-numbers',
        title: 'My Numbers (Numerology)',
        plainDescription: 'Discover your Life Path, Name numbers, and 3×3 birthday grid.',
        screen: 'numerology',
      },
      {
        id: 'self-psych',
        title: 'Personality & Daily Habits',
        plainDescription: 'Reflect on how you work best and build one calm daily routine.',
        screen: 'psychology',
      },
      {
        id: 'self-palms',
        title: 'Palm & Posture Self-Check',
        plainDescription: 'Guided educational self-observation checklist — no camera needed unless you choose.',
        screen: 'samudrika',
      },
    ],
  },
  {
    id: 'mylife',
    title: 'My Life, Career & Relationships',
    subtitle: 'Step-by-step guidance for work decisions, relationships, and next life steps.',
    items: [
      {
        id: 'life-career',
        title: 'Career & Work Guidance',
        plainDescription: 'Combine your profile, timing, and practical work strengths into one clear report.',
        screen: 'studio',
        goalId: 'career_growth',
        badge: 'Guided',
      },
      {
        id: 'life-match',
        title: 'Relationship Compatibility',
        plainDescription: 'Compare two profiles side-by-side with clear communication takeaways.',
        screen: 'compatibility',
      },
      {
        id: 'life-lalkitab',
        title: 'Simple Everyday Habits (Lal Kitab)',
        plainDescription: 'Practical, zero-cost ways to bring steadiness to your daily routine.',
        screen: 'lalkitab',
      },
      {
        id: 'life-remedies',
        title: 'Gemstones & Calm Remedies',
        plainDescription: 'Honest safety facts first, plus free everyday practices that work for anyone.',
        screen: 'gemstones',
      },
    ],
  },
  {
    id: 'myhome',
    title: 'My Home and Place',
    subtitle: 'Make your living space or study desk feel brighter, calmer, and easier to work in.',
    items: [
      {
        id: 'home-vastu',
        title: 'Home & Room Layout (Vastu)',
        plainDescription: 'Interactive 8-direction compass with practical no-renovation ideas.',
        screen: 'vastu',
        badge: 'No Demolition',
      },
      {
        id: 'home-guided',
        title: 'Guided Home & Space Report',
        plainDescription: 'Get a simple checklist for your home, desk, or new move.',
        screen: 'studio',
        goalId: 'home_vastu',
      },
    ],
  },
  {
    id: 'mytime',
    title: 'Time and Planning',
    subtitle: 'Check today’s calm hours or look ahead for a good date to begin something new.',
    items: [
      {
        id: 'time-panchang',
        title: 'Today’s Time Guide & Event Dates',
        plainDescription: 'See good hours today, quiet pause windows, and scan 10 upcoming days.',
        screen: 'panchang',
        badge: 'Updated Daily',
      },
      {
        id: 'time-year',
        title: 'Yearly Life Chapter Forecast',
        plainDescription: 'Understand what this season of life highlights in plain English.',
        screen: 'studio',
        goalId: 'timing_year_ahead',
      },
    ],
  },
  {
    id: 'knowledge',
    title: 'Ancient Knowledge',
    subtitle: 'Read timeless texts and verses in plain words, or ask a question with real citations.',
    items: [
      {
        id: 'know-ask',
        title: 'Ask a Question',
        plainDescription: 'Type or speak a question and get a calm answer with source verses.',
        screen: 'ask',
        badge: 'Q&A',
      },
      {
        id: 'know-library',
        title: 'Read Ancient Texts Library',
        plainDescription: 'Browse verified passages from Bhagavad Gita, Brihat Parashara, and more.',
        screen: 'explore',
      },
    ],
  },
];

export interface HelpTopic {
  id: string;
  title: string;
  summary: string;
  steps: string[];
  actionScreen?: ScreenId;
  actionLabel?: string;
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'start-easy',
    title: 'How to start if you are brand new to astrology',
    summary: 'You do not need to know any Sanskrit or astrology words to use Astroniva.',
    steps: [
      'Stay in Easy Mode (shown at the top of the screen).',
      'Go to Home and type your question, or tap one of the 6 starter cards like "Understand Myself" or "Career & Work".',
      'Follow the 4 short steps in the Guided Report builder — you can skip anything you do not know.',
    ],
    actionScreen: 'studio',
    actionLabel: 'Open Guided Report Builder',
  },
  {
    id: 'birth-time',
    title: 'What if I do not know my exact birth time?',
    summary: 'You can still use almost every part of Astroniva without an exact minute.',
    steps: [
      'Choose "Approximate" or "I don’t know" when entering your details.',
      'Your Sun sign, Numerology, Personality reflection, Today’s Time Guide, Home layout, and Ancient Knowledge still work accurately.',
      'Astroniva will clearly tell you which parts (like exact Rising Sign) depend on exact birth time so nothing misleads you.',
    ],
    actionScreen: 'workspace',
    actionLabel: 'Check My Saved Details',
  },
  {
    id: 'text-size',
    title: 'How to make text bigger or easier to read',
    summary: 'You can increase text size or listen to answers read out loud.',
    steps: [
      'Use the "A" text-size button in the top bar (choose Normal, Large, or Extra Large).',
      'Tap the Light / Cosmic Dark button to pick the background easiest on your eyes.',
      'Look for the "Read aloud" button on Home, Reports, Ask, and Library pages to hear summaries spoken clearly.',
    ],
    actionScreen: 'settings',
    actionLabel: 'Open Display Settings',
  },
  {
    id: 'saved-reports',
    title: 'Where do my saved reports and profiles go?',
    summary: 'Everything you save lives under My Reports & Details.',
    steps: [
      'Open "My Details & Saved" from the left menu (or Reports tab on phones).',
      'Switch between your Saved Reports, Bookmarked Verses, Habit Notes, and Family/Project Profiles.',
      'To add another person (like a partner or child), tap "Add Person or Profile".',
    ],
    actionScreen: 'workspace',
    actionLabel: 'Go to My Saved Items',
  },
  {
    id: 'easy-vs-advanced',
    title: 'What is the difference between Easy Mode and Advanced Mode?',
    summary: 'Both use the exact same engines — Advanced Mode simply shows every technical tool up front.',
    steps: [
      'Easy Mode hides technical formulas, sky coordinates, and engine hashes so screens stay calm and clear.',
      'Advanced Mode unlocks all 10 domain links directly in the sidebar plus full Ayanamsa, Julian Day, and export tools.',
      'Switch anytime using the Easy / Advanced toggle at the top of the screen.',
    ],
  },
  {
    id: 'trust-limits',
    title: 'Are readings guaranteed predictions or medical/financial advice?',
    summary: 'No. Astroniva separates math, cultural tradition, and practical guidance.',
    steps: [
      'Astronomical math and dates are calculated deterministically — never guessed.',
      'Traditional astrology and texts offer cultural reflection, not medical, legal, or guaranteed financial verdicts.',
      'Read our plain-English Trust & Honesty Charter anytime.',
    ],
    actionScreen: 'trust',
    actionLabel: 'Read Trust & Honesty Charter',
  },
];

export interface HelpAssistantAnswer {
  answer: string;
  steps: string[];
  actionScreen?: ScreenId;
  actionLabel?: string;
  matchedGlossary?: GlossaryEntry;
}

export function answerAppHelpQuestion(rawQuery: string): HelpAssistantAnswer {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      answer: 'Ask me where anything is in Astroniva, what a word means, or how to get started.',
      steps: [
        'Try asking: "Where are my saved reports?"',
        'Try asking: "What does Nakshatra mean?"',
        'Try asking: "How do I check a good date?"',
      ],
    };
  }

  // Check glossary match first if asking "what is / meaning / explain"
  if (q.includes('what is') || q.includes('what does') || q.includes('mean') || q.includes('explain')) {
    const cleaned = q
      .replace(/what (is|does|are)/g, '')
      .replace(/mean\??/g, '')
      .replace(/explain/g, '')
      .replace(/\b(a|an|the)\b/g, '')
      .trim();
    const entry = findGlossaryEntry(cleaned) || GLOSSARY_TERMS.find((g) => q.includes(g.id.replace('_', ' ')) || g.alsoKnownAs?.some((a) => q.includes(a.toLowerCase())));
    if (entry) {
      return {
        answer: `${entry.term}: ${entry.shortMeaning}`,
        steps: [entry.everydayExample],
        matchedGlossary: entry,
      };
    }
  }

  // Direct glossary word match even without "what is"
  const directGlossary = GLOSSARY_TERMS.find(
    (g) =>
      q === g.id ||
      q.includes(g.term.toLowerCase()) ||
      g.alsoKnownAs?.some((a) => q.includes(a.toLowerCase()))
  );
  if (directGlossary && q.split(/\s+/).length <= 4) {
    return {
      answer: `${directGlossary.term}: ${directGlossary.shortMeaning}`,
      steps: [directGlossary.everydayExample],
      matchedGlossary: directGlossary,
    };
  }

  if (q.includes('report') || q.includes('saved') || q.includes('bookmark') || q.includes('history')) {
    return {
      answer: 'Your saved reports, bookmarks, and saved people live in "My Details & Saved".',
      steps: [
        'Open My Details & Saved from the menu.',
        'Pick "Saved Reports" to re-read or export past guidance.',
      ],
      actionScreen: 'workspace',
      actionLabel: 'Open My Details & Saved',
    };
  }

  if (q.includes('birth') || q.includes('profile') || q.includes('time') || q.includes('city') || q.includes('person')) {
    return {
      answer: 'You can add or edit birth details anytime — and you can skip exact birth time if you do not know it.',
      steps: [
        'Open My Details & Saved and choose "Edit Profile" or "Add Person".',
        'Pick a city from the simple search list — no map coordinates needed.',
      ],
      actionScreen: 'workspace',
      actionLabel: 'Edit My Details',
    };
  }

  if (q.includes('date') || q.includes('good day') || q.includes('panchang') || q.includes('today') || q.includes('time')) {
    return {
      answer: 'Today’s Time Guide shows good hours today and scans the next 10 days for upcoming events.',
      steps: [
        'Open Time & Planning (Today’s Time Guide).',
        'Look for Green windows for starting things and Red pause windows for rest.',
      ],
      actionScreen: 'panchang',
      actionLabel: 'Open Today’s Time Guide',
    };
  }

  if (q.includes('home') || q.includes('house') || q.includes('room') || q.includes('vastu') || q.includes('desk')) {
    return {
      answer: 'The Home & Room Layout guide gives simple, zero-demolition suggestions based on room directions.',
      steps: [
        'Open Explore -> Home & Room Layout (Vastu).',
        'Pick your main door or room direction to see easy lighting and tidy-up tips.',
      ],
      actionScreen: 'vastu',
      actionLabel: 'Open Home Layout Guide',
    };
  }

  if (q.includes('big') || q.includes('font') || q.includes('size') || q.includes('dark') || q.includes('read aloud') || q.includes('voice')) {
    return {
      answer: 'You can enlarge text, switch Light/Dark colors, and have pages read aloud.',
      steps: [
        'Click the "A" button in the top bar for Normal, Large, or Extra Large text.',
        'Look for the speaker "Read aloud" button on Home, Reports, and Ask.',
      ],
      actionScreen: 'settings',
      actionLabel: 'Open Display & Mode Settings',
    };
  }

  if (q.includes('advanced') || q.includes('easy') || q.includes('mode') || q.includes('expert')) {
    return {
      answer: 'Use the Easy / Advanced toggle at the top of the screen anytime.',
      steps: [
        'Easy Mode keeps menus simple and hides technical jargon.',
        'Advanced Mode shows every module, chart setting, and source hash.',
      ],
      actionScreen: 'settings',
      actionLabel: 'View Mode Settings',
    };
  }

  if (q.includes('career') || q.includes('job') || q.includes('work') || q.includes('guided') || q.includes('start')) {
    return {
      answer: 'The Guided Report Builder walks you through 4 quick steps for career, life direction, or timing.',
      steps: [
        'Choose your main goal or question.',
        'Confirm your birth details (or skip what you do not know) and get a clear step-by-step report.',
      ],
      actionScreen: 'studio',
      actionLabel: 'Start a Guided Report',
    };
  }

  if (q.includes('support') || q.includes('bug') || q.includes('contact') || q.includes('ticket')) {
    return {
      answer: 'You can send a private question or issue report from the Support page.',
      steps: [
        'Open Support & Contact to write a short message to the team.',
      ],
      actionScreen: 'support',
      actionLabel: 'Open Support & Contact',
    };
  }

  return {
    answer: 'I can help you navigate Astroniva or explain any term simply. Try choosing one of these quick destinations:',
    steps: [
      'Home: Ask a question or pick one of 6 clear starting cards.',
      'Explore: Browse Myself, My Life, Home, Time, or Ancient Texts.',
      'Guided Report: Create a complete step-by-step plan in plain English.',
    ],
    actionScreen: 'explore',
    actionLabel: 'Browse Explore Hub',
  };
}

export interface FriendlyErrorDisplay {
  title: string;
  whatHappened: string;
  whatItMeans: string;
  whatYouCanDo: string;
}

export function formatFriendlyError(raw: unknown): FriendlyErrorDisplay {
  const text =
    typeof raw === 'string'
      ? raw
      : raw instanceof Error
      ? raw.message
      : 'Something unexpected interrupted this step.';
  const lower = text.toLowerCase();

  if (lower.includes('401') || lower.includes('unauthorized') || lower.includes('sign in') || lower.includes('session')) {
    return {
      title: 'Please sign in first',
      whatHappened: 'This action needs an active signed-in account.',
      whatItMeans: 'Your saved details are protected and nothing has been lost.',
      whatYouCanDo: 'Open Sign In from the top bar, sign in or create an account, and try again.',
    };
  }

  if (lower.includes('403') || lower.includes('permission') || lower.includes('forbidden') || lower.includes('role')) {
    return {
      title: 'This area is restricted',
      whatHappened: 'Your current account does not have permission for this tool.',
      whatItMeans: 'Regular everyday features and reports remain completely available to you.',
      whatYouCanDo: 'Return Home or sign in with an authorized team account if you manage this site.',
    };
  }

  if (lower.includes('429') || lower.includes('quota') || lower.includes('rate')) {
    return {
      title: 'Too many requests in a short moment',
      whatHappened: 'The service is pausing briefly to stay responsive.',
      whatItMeans: 'Everything you typed is safe — no data was changed.',
      whatYouCanDo: 'Wait about 15–30 seconds and click try again.',
    };
  }

  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('offline')) {
    return {
      title: 'Could not reach the server just now',
      whatHappened: 'Your connection dipped or the local service is still starting up.',
      whatItMeans: 'Calculations you already see on screen are unaffected.',
      whatYouCanDo: 'Check your connection and click Try Again.',
    };
  }

  if (lower.includes('date') || lower.includes('invalid') || lower.includes('required')) {
    return {
      title: 'A detail needs a quick check',
      whatHappened: text.length < 140 ? text : 'One of the fields entered does not match the expected format.',
      whatItMeans: 'No report or saved profile was changed.',
      whatYouCanDo: 'Double-check your name, birth date, or city selection and submit again.',
    };
  }

  return {
    title: 'We could not finish that step right now',
    whatHappened: text.length > 0 && text.length < 120 && !text.includes('Error:') ? text : 'A temporary glitch interrupted this request.',
    whatItMeans: 'Your profile and previously saved reports remain safe.',
    whatYouCanDo: 'Try again in a moment, or switch to another tool from Home.',
  };
}
