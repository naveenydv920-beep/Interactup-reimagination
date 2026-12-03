// src/data/interactupData.js
// InteractUp — master data layer

const U = (id, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/* -------------------------------------------------------------------------- */
/*  APP PAGES (exact sequential order)                                        */
/* -------------------------------------------------------------------------- */
export const APP_PAGES = [
  { id: 'home', label: 'Home', shortLabel: 'Home', subtitle: 'Your launchpad into confident communication' },
  { id: 'immersion', label: 'Campus Immersion', shortLabel: 'Immersion', subtitle: 'Explore iconic cities and university landmarks' },
  { id: 'speak-booth', label: 'Speak Booth', shortLabel: 'Booth', subtitle: 'Practice speaking with instant feedback' },
  { id: 'gallery', label: 'Gallery', shortLabel: 'Gallery', subtitle: 'Moments from stages, circles and workshops' },
  { id: 'streak-arena', label: 'Streak Arena', shortLabel: 'Arena', subtitle: 'Build daily streaks and win competitions' },
  { id: 'circle-matches', label: 'Circle Matches', shortLabel: 'Circles', subtitle: 'Find peers and mentors that match your goals' },
  { id: 'launchpad', label: 'Launchpad', shortLabel: 'Launch', subtitle: 'Clubs, initiatives and growth programs' },
  { id: 'committee', label: 'Committee', shortLabel: 'Team', subtitle: 'Meet the people behind InteractUp' },
];

/* -------------------------------------------------------------------------- */
/*  IMPACT STATS                                                              */
/* -------------------------------------------------------------------------- */
export const IMPACT_STATS = [
  {
    id: 'students-empowered',
    value: 5000,
    suffix: '+',
    label: 'Students Empowered',
    description: 'Learners from diverse backgrounds finding their voice.',
    bgImageUrl: U('photo-1523240795612-9a054b0db644'),
    fallbackGradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    imageCaption: 'Diverse college students collaborating on campus',
  },
  {
    id: 'premier-colleges',
    value: 45,
    suffix: '+',
    label: 'Premier Colleges',
    description: 'Partner campuses across India.',
    bgImageUrl: U('photo-1541339907198-e08756dedf3f'),
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #0ea5e9 100%)',
    imageCaption: 'Grand university campus architecture',
  },
  {
    id: 'speaking-showcases',
    value: 120,
    suffix: '+',
    label: 'Public Speaking & Debate Showcases',
    description: 'Live stages where ideas meet audiences.',
    bgImageUrl: U('photo-1540575467063-178a50c2df87'),
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
    imageCaption: 'Auditorium stage, microphone and live audience',
  },
  {
    id: 'inclusive-initiatives',
    value: 14,
    suffix: '+',
    label: 'Inclusive Initiatives',
    description: 'Programs designed so every voice is heard.',
    bgImageUrl: U('photo-1515187029135-18ee286d815b'),
    fallbackGradient: 'linear-gradient(135deg, #059669 0%, #84cc16 100%)',
    imageCaption: 'Youth peer workshop and circle discussion',
  },
  {
    id: 'business-cases',
    value: 400,
    suffix: '+',
    label: 'Business Casing Outlines Solved',
    description: 'Structured case frameworks cracked by our members.',
    bgImageUrl: U('photo-1552664730-d307ca884978'),
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
    imageCaption: 'Startup strategy whiteboard and business pitch team',
  },
  {
    id: 'stage-anxiety',
    value: 300,
    suffix: '+',
    label: 'Students Conquered Stage Anxiety',
    description: 'From trembling hands to steady, confident delivery.',
    bgImageUrl: U('photo-1505373877841-8d25f7d46678'),
    fallbackGradient: 'linear-gradient(135deg, #a21caf 0%, #f43f5e 100%)',
    imageCaption: 'Confident young speaker holding a microphone on stage',
  },
];

/* -------------------------------------------------------------------------- */
/*  GROWTH PILLARS                                                            */
/* -------------------------------------------------------------------------- */
export const GROWTH_PILLARS = [
  {
    id: 'pillar-community',
    title: 'Community & Collaboration',
    description: 'Learn together in peer circles that reward participation.',
    statId: 'students-empowered',
    bgImageUrl: U('photo-1523240795612-9a054b0db644'),
    fallbackGradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    imageCaption: 'Diverse college students collaborating on campus',
  },
  {
    id: 'pillar-campus',
    title: 'Campus Network',
    description: 'A growing alliance of premier colleges and societies.',
    statId: 'premier-colleges',
    bgImageUrl: U('photo-1541339907198-e08756dedf3f'),
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #0ea5e9 100%)',
    imageCaption: 'Grand university campus architecture',
  },
  {
    id: 'pillar-stage',
    title: 'Stage & Debate Mastery',
    description: 'Showcases that turn practice into performance.',
    statId: 'speaking-showcases',
    bgImageUrl: U('photo-1540575467063-178a50c2df87'),
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
    imageCaption: 'Auditorium stage, microphone and live audience',
  },
  {
    id: 'pillar-inclusion',
    title: 'Inclusive Learning',
    description: 'Safe, structured spaces for every background and ability.',
    statId: 'inclusive-initiatives',
    bgImageUrl: U('photo-1515187029135-18ee286d815b'),
    fallbackGradient: 'linear-gradient(135deg, #059669 0%, #84cc16 100%)',
    imageCaption: 'Youth peer workshop and circle discussion',
  },
  {
    id: 'pillar-business',
    title: 'Business Thinking',
    description: 'Casing, pitching and problem solving for real careers.',
    statId: 'business-cases',
    bgImageUrl: U('photo-1552664730-d307ca884978'),
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
    imageCaption: 'Startup strategy whiteboard and business pitch team',
  },
  {
    id: 'pillar-confidence',
    title: 'Confidence Building',
    description: 'Progressive exposure that dissolves stage anxiety.',
    statId: 'stage-anxiety',
    bgImageUrl: U('photo-1505373877841-8d25f7d46678'),
    fallbackGradient: 'linear-gradient(135deg, #a21caf 0%, #f43f5e 100%)',
    imageCaption: 'Confident young speaker holding a microphone on stage',
  },
];

/* -------------------------------------------------------------------------- */
/*  CLUBS & INITIATIVES (14+)                                                 */
/* -------------------------------------------------------------------------- */
export const CLUBS_LIST = [
  {
    id: 'club-debate',
    name: 'Debate Society',
    tagline: 'Argue brilliantly. Listen better.',
    description: 'Parliamentary and Asian-format debating with weekly motions and adjudicator feedback.',
    mentor: 'Aarav Mehta',
    schedule: 'Mon & Thu · 6:00 PM',
    imageUrl: U('photo-1475721027785-f74eceea2eb4'.replace('eea2eb4', 'eceed2a6c') && 'photo-1505373877841-8d25f7d46678'),
    fallbackGradient: 'linear-gradient(135deg, #7f1d1d 0%, #ef4444 100%)',
    imageCaption: 'Debaters addressing an audience',
  },
  {
    id: 'club-public-speaking',
    name: 'Stage Voice Club',
    tagline: 'Own the microphone.',
    description: 'Prepared and impromptu speeches with delivery, voice and body-language coaching.',
    mentor: 'Riya Kapoor',
    schedule: 'Tue · 5:30 PM',
    imageUrl: U('photo-1540575467063-178a50c2df87'),
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
    imageCaption: 'Auditorium stage with live audience',
  },
  {
    id: 'club-case-solvers',
    name: 'Case Solvers Guild',
    tagline: 'Structure the chaos.',
    description: 'Consulting-style business casing, frameworks and live case drills.',
    mentor: 'Kabir Malhotra',
    schedule: 'Wed · 7:00 PM',
    imageUrl: U('photo-1552664730-d307ca884978'),
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
    imageCaption: 'Team solving a business case at a whiteboard',
  },
  {
    id: 'club-startup-pitch',
    name: 'Pitch Perfect Lab',
    tagline: 'Three minutes to convince.',
    description: 'Craft and deliver investor-ready pitches with founder mentors.',
    mentor: 'Ananya Rao',
    schedule: 'Fri · 5:00 PM',
    imageUrl: U('photo-1556761175-5973dc0f32e7'),
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #6366f1 100%)',
    imageCaption: 'Startup team pitching an idea',
  },
  {
    id: 'club-peer-circles',
    name: 'Peer Circles',
    tagline: 'Speak safely, grow steadily.',
    description: 'Small-group circle discussions that build confidence without pressure.',
    mentor: 'Simran Kaur',
    schedule: 'Sat · 11:00 AM',
    imageUrl: U('photo-1515187029135-18ee286d815b'),
    fallbackGradient: 'linear-gradient(135deg, #059669 0%, #84cc16 100%)',
    imageCaption: 'Youth peer circle discussion',
  },
  {
    id: 'club-stage-anxiety',
    name: 'Fearless Stage Program',
    tagline: 'From nervous to natural.',
    description: 'A graded exposure program for overcoming stage anxiety.',
    mentor: 'Dr. Neha Sethi',
    schedule: 'Sun · 10:00 AM',
    imageUrl: U('photo-1505373877841-8d25f7d46678'),
    fallbackGradient: 'linear-gradient(135deg, #a21caf 0%, #f43f5e 100%)',
    imageCaption: 'Confident speaker on stage',
  },
  {
    id: 'club-mun',
    name: 'Model UN Forum',
    tagline: 'Diplomacy in practice.',
    description: 'Simulated committees on global issues with research and negotiation training.',
    mentor: 'Vikram Joshi',
    schedule: 'Thu · 4:30 PM',
    imageUrl: U('photo-1524178232363-1fb2b075b655'),
    fallbackGradient: 'linear-gradient(135deg, #1d4ed8 0%, #38bdf8 100%)',
    imageCaption: 'Delegates in a committee session',
  },
  {
    id: 'club-storytelling',
    name: 'Storytellers Collective',
    tagline: 'Every talk is a story.',
    description: 'Narrative techniques for talks, interviews and personal branding.',
    mentor: 'Meera Iyer',
    schedule: 'Tue · 7:30 PM',
    imageUrl: U('photo-1573496359142-b8d87734a5a2'),
    fallbackGradient: 'linear-gradient(135deg, #9a3412 0%, #fbbf24 100%)',
    imageCaption: 'Speaker sharing a story with a group',
  },
  {
    id: 'club-interview-prep',
    name: 'Interview Ready',
    tagline: 'Walk in prepared.',
    description: 'Mock HR, group discussion and panel interviews with real feedback.',
    mentor: 'Rohan Bhatia',
    schedule: 'Wed · 5:00 PM',
    imageUrl: U('photo-1517048676732-d65bc937f952'),
    fallbackGradient: 'linear-gradient(135deg, #334155 0%, #64748b 100%)',
    imageCaption: 'Panel interview in progress',
  },
  {
    id: 'club-gd',
    name: 'Group Discussion Arena',
    tagline: 'Lead without shouting.',
    description: 'Practice GD strategy, initiation, summarising and turn-taking.',
    mentor: 'Tanvi Arora',
    schedule: 'Fri · 6:30 PM',
    imageUrl: U('photo-1522202176988-66273c2fd55f'),
    fallbackGradient: 'linear-gradient(135deg, #0e7490 0%, #22d3ee 100%)',
    imageCaption: 'Students in a group discussion',
  },
  {
    id: 'club-inclusion',
    name: 'Every Voice Initiative',
    tagline: 'Communication for all.',
    description: 'Accessible workshops supporting first-generation speakers and multilingual learners.',
    mentor: 'Farah Khan',
    schedule: 'Sat · 2:00 PM',
    imageUrl: U('photo-1531482615713-2afd69097998'),
    fallbackGradient: 'linear-gradient(135deg, #15803d 0%, #a3e635 100%)',
    imageCaption: 'Inclusive workshop with diverse participants',
  },
  {
    id: 'club-leadership',
    name: 'Leadership Studio',
    tagline: 'Influence with integrity.',
    description: 'Team leadership, feedback conversations and executive presence.',
    mentor: 'Arjun Singhania',
    schedule: 'Mon · 7:00 PM',
    imageUrl: U('photo-1454165804606-c3d57bc86b40'),
    fallbackGradient: 'linear-gradient(135deg, #581c87 0%, #c084fc 100%)',
    imageCaption: 'Leaders in a strategy session',
  },
  {
    id: 'club-tech-talks',
    name: 'Tech Talk Tribe',
    tagline: 'Explain complex ideas simply.',
    description: 'Present technical topics to non-technical audiences with clarity.',
    mentor: 'Ishaan Verma',
    schedule: 'Thu · 7:00 PM',
    imageUrl: U('photo-1498050108023-c5249f4df085'),
    fallbackGradient: 'linear-gradient(135deg, #0c4a6e 0%, #0ea5e9 100%)',
    imageCaption: 'Developer presenting technical work',
  },
  {
    id: 'club-campus-ambassadors',
    name: 'Campus Ambassadors',
    tagline: 'Bring InteractUp home.',
    description: 'Student leaders who host chapters and events at their colleges.',
    mentor: 'Pooja Nair',
    schedule: 'Alternate Sun · 4:00 PM',
    imageUrl: U('photo-1541339907198-e08756dedf3f'),
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #0ea5e9 100%)',
    imageCaption: 'Campus ambassadors on a university campus',
  },
  {
    id: 'club-mind-games',
    name: 'Mind Games League',
    tagline: 'Think fast, speak faster.',
    description: 'Rapid-fire logic, word and reasoning games that sharpen spontaneity.',
    mentor: 'Dev Khanna',
    schedule: 'Fri · 8:00 PM',
    imageUrl: U('photo-1503676260728-1c00da094a0b'),
    fallbackGradient: 'linear-gradient(135deg, #3730a3 0%, #8b5cf6 100%)',
    imageCaption: 'Students playing strategy and reasoning games',
  },
];

export const CLUBS = CLUBS_LIST;

/* -------------------------------------------------------------------------- */
/*  CITIES & PLACES                                                           */
/* -------------------------------------------------------------------------- */
export const CITIES_AND_PLACES = [
  {
    id: 'delhi-india-gate',
    city: 'New Delhi',
    landmarkName: 'India Gate & Kartavya Path',
    imageUrl: 'https://images.pexels.com/photos/789750/pexels-photo-789750.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackGradient: 'linear-gradient(135deg, #b45309 0%, #fcd34d 100%)',
    highlight: 'Ceremonial boulevard ideal for heritage walks and outdoor speaking challenges.',
    imageCaption: 'India Gate at golden hour',
  },
  {
    id: 'delhi-connaught-place',
    city: 'New Delhi',
    landmarkName: 'Connaught Place Innovation Hub',
    imageUrl: U('photo-1597040663342-45b6af3d91a5'),
    fallbackGradient: 'linear-gradient(135deg, #9f1239 0%, #fb7185 100%)',
    highlight: 'Colonnaded business heart of Delhi with cafés, co-working spaces and startup meetups.',
    imageCaption: 'Colonial arcades of Connaught Place',
  },
  {
    id: 'delhi-iit',
    city: 'New Delhi',
    landmarkName: 'IIT Delhi Campus',
    imageUrl: U('photo-1562774053-701939374585'),
    fallbackGradient: 'linear-gradient(135deg, #1e40af 0%, #60a5fa 100%)',
    highlight: 'Premier engineering campus hosting tech talks, hackathons and innovation showcases.',
    imageCaption: 'University campus building and lawns',
  },
  {
    id: 'gurugram-cyber-hub',
    city: 'Gurugram',
    landmarkName: 'Cyber Hub Corporate District',
    imageUrl: 'https://images.pexels.com/photos/325185/pexels-photo-325185.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #38bdf8 100%)',
    highlight: 'Glass-tower corporate district perfect for interview prep and industry networking.',
    imageCaption: 'Modern corporate towers in Gurugram',
  },
  {
    id: 'noida-knowledge-park',
    city: 'Noida / Greater Noida',
    landmarkName: 'Knowledge Park Tech Corridor',
    imageUrl: 'https://images.pexels.com/photos/207692/pexels-photo-207692.jpeg?auto=compress&cs=tinysrgb&w=900',
    fallbackGradient: 'linear-gradient(135deg, #065f46 0%, #34d399 100%)',
    highlight: 'Dense cluster of universities and tech firms driving campus-to-career pathways.',
    imageCaption: 'Modern university campus building in Noida',
  },
  {
    id: 'mumbai-marine-drive',
    city: 'Mumbai',
    landmarkName: 'Marine Drive & BKC',
    imageUrl: U('photo-1570168007204-dfb528c6958f'),
    fallbackGradient: 'linear-gradient(135deg, #7c2d12 0%, #f97316 100%)',
    highlight: 'From the Queen’s Necklace seafront to India’s finance hub at Bandra Kurla Complex.',
    imageCaption: 'Marine Drive curve along the Arabian Sea',
  },
  {
    id: 'bengaluru-startup-hub',
    city: 'Bengaluru',
    landmarkName: 'Cubbon & Startup Hub',
    imageUrl: U('photo-1596176530529-78163a4f7af2'),
    fallbackGradient: 'linear-gradient(135deg, #14532d 0%, #4ade80 100%)',
    highlight: 'Green Cubbon Park meets India’s startup capital for pitch nights and founder talks.',
    imageCaption: 'Vidhana Soudha, Bengaluru',
  },
  {
    id: 'jaipur-hawa-mahal',
    city: 'Jaipur',
    landmarkName: 'Hawa Mahal Heritage Circuit',
    imageUrl: U('photo-1477587458883-47145ed94245'),
    fallbackGradient: 'linear-gradient(135deg, #be185d 0%, #fda4af 100%)',
    highlight: 'Pink City heritage trail blending storytelling, culture and public speaking practice.',
    imageCaption: 'Hawa Mahal facade in Jaipur',
  },
];

/* -------------------------------------------------------------------------- */
/*  IMMERSION LANDMARKS                                                       */
/* -------------------------------------------------------------------------- */
export const IMMERSION_LANDMARKS = CITIES_AND_PLACES.map((place, index) => ({
  ...place,
  order: index + 1,
  challenge: `Deliver a 90-second talk inspired by ${place.landmarkName}.`,
}));

/* -------------------------------------------------------------------------- */
/*  MIND GAMES                                                                */
/* -------------------------------------------------------------------------- */
export const MIND_GAMES = [
  {
    id: 'game-one-minute',
    name: 'One-Minute Impromptu',
    description: 'Get a random topic and speak for 60 seconds without pausing.',
    difficulty: 'Medium',
    durationSeconds: 60,
    fallbackGradient: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)',
  },
  {
    id: 'game-word-chain',
    name: 'Word Chain Relay',
    description: 'Build rapid-fire sentences where each starts with the last word of the previous.',
    difficulty: 'Easy',
    durationSeconds: 90,
    fallbackGradient: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
  },
  {
    id: 'game-case-sprint',
    name: 'Case Sprint',
    description: 'Structure a mini business case in under three minutes.',
    difficulty: 'Hard',
    durationSeconds: 180,
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
  },
  {
    id: 'game-pitch-flip',
    name: 'Pitch Flip',
    description: 'Defend an idea, then argue the opposite position instantly.',
    difficulty: 'Hard',
    durationSeconds: 120,
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
  },
];

/* -------------------------------------------------------------------------- */
/*  ACTIVE COMPETITIONS                                                       */
/* -------------------------------------------------------------------------- */
export const ACTIVE_COMPETITIONS = [
  {
    id: 'comp-national-debate',
    title: 'National Inter-College Debate Championship',
    category: 'Debate',
    deadline: '2026-12-20',
    prize: '₹50,000 + Mentorship',
    participants: 480,
    imageUrl: U('photo-1540575467063-178a50c2df87'),
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
    imageCaption: 'Debate championship stage',
  },
  {
    id: 'comp-case-clash',
    title: 'Case Clash: Business Strategy Showdown',
    category: 'Business Casing',
    deadline: '2027-01-10',
    prize: '₹35,000 + Internship Interviews',
    participants: 320,
    imageUrl: U('photo-1552664730-d307ca884978'),
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
    imageCaption: 'Teams competing in a case competition',
  },
  {
    id: 'comp-fearless-speaker',
    title: 'Fearless Speaker Series',
    category: 'Public Speaking',
    deadline: '2027-01-25',
    prize: 'Featured TEDx-style Showcase Slot',
    participants: 610,
    imageUrl: U('photo-1505373877841-8d25f7d46678'),
    fallbackGradient: 'linear-gradient(135deg, #a21caf 0%, #f43f5e 100%)',
    imageCaption: 'Speaker on stage under spotlights',
  },
];

/* -------------------------------------------------------------------------- */
/*  GALLERY ITEMS                                                             */
/* -------------------------------------------------------------------------- */
export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'Inter-College Debate Finals',
    category: 'Debate',
    imageUrl: U('photo-1540575467063-178a50c2df87'),
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
    imageCaption: 'Packed auditorium during the debate finals',
  },
  {
    id: 'gal-2',
    title: 'Peer Circle Workshop',
    category: 'Workshop',
    imageUrl: U('photo-1515187029135-18ee286d815b'),
    fallbackGradient: 'linear-gradient(135deg, #059669 0%, #84cc16 100%)',
    imageCaption: 'Students in a circle discussion',
  },
  {
    id: 'gal-3',
    title: 'Case Solving Bootcamp',
    category: 'Business',
    imageUrl: U('photo-1552664730-d307ca884978'),
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
    imageCaption: 'Team mapping a case on a whiteboard',
  },
  {
    id: 'gal-4',
    title: 'Campus Ambassador Meet',
    category: 'Community',
    imageUrl: U('photo-1523240795612-9a054b0db644'),
    fallbackGradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    imageCaption: 'Ambassadors gathered on campus',
  },
  {
    id: 'gal-5',
    title: 'Stage Fright Breakthrough Night',
    category: 'Confidence',
    imageUrl: U('photo-1505373877841-8d25f7d46678'),
    fallbackGradient: 'linear-gradient(135deg, #a21caf 0%, #f43f5e 100%)',
    imageCaption: 'First-time speaker taking the stage',
  },
  {
    id: 'gal-6',
    title: 'Startup Pitch Evening',
    category: 'Pitching',
    imageUrl: U('photo-1556761175-5973dc0f32e7'),
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #6366f1 100%)',
    imageCaption: 'Founders presenting to mentors',
  },
];

/* -------------------------------------------------------------------------- */
/*  COMMITTEE                                                                 */
/* -------------------------------------------------------------------------- */
export const COMMITTEE = [
  {
    id: 'com-1',
    name: 'Aarav Mehta',
    role: 'Founder & President',
    bio: 'Debater and community builder focused on democratizing communication skills.',
    fallbackGradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
  },
  {
    id: 'com-2',
    name: 'Riya Kapoor',
    role: 'Head of Programs',
    bio: 'Designs curricula for speaking clubs and stage-confidence programs.',
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
  },
  {
    id: 'com-3',
    name: 'Kabir Malhotra',
    role: 'Director, Business Casing',
    bio: 'Former consultant coaching students on structured problem solving.',
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #06b6d4 100%)',
  },
  {
    id: 'com-4',
    name: 'Simran Kaur',
    role: 'Lead, Inclusion & Peer Circles',
    bio: 'Ensures every learner has a safe, supported path to speak up.',
    fallbackGradient: 'linear-gradient(135deg, #059669 0%, #84cc16 100%)',
  },
  {
    id: 'com-5',
    name: 'Pooja Nair',
    role: 'Campus Partnerships Lead',
    bio: 'Grows the network of partner colleges and student chapters.',
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #0ea5e9 100%)',
  },
];

/* -------------------------------------------------------------------------- */
/*  HELPERS                                                                   */
/* -------------------------------------------------------------------------- */
export const getPageById = (id) => APP_PAGES.find((page) => page.id === id) || APP_PAGES[0];
export const getClubById = (id) => CLUBS_LIST.find((club) => club.id === id);
export const getPlaceById = (id) => CITIES_AND_PLACES.find((place) => place.id === id);