import type { CompassDirection, KeepsakeReport } from '../types';

// Traditional Chaldean numerology letter map (widely trusted in Indian name numerology)
const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

export interface NumerologyProfile {
  number: number;
  compoundTotal: number;
  birthHarmonyNumber?: number;
  archetypeTitle: string;
  traits: [string, string, string];
  learningStyle: string;
  studyZoneTip: string;
  luckyColorName: string;
  luckyColorHex: string;
  luckyDay: string;
  affirmation: string;
}

const NUMEROLOGY_PROFILES: Record<number, Omit<NumerologyProfile, 'number' | 'compoundTotal' | 'birthHarmonyNumber'>> = {
  1: {
    archetypeTitle: 'The Bright Trailblazer',
    traits: ['Natural Initiative', 'Quiet Courage', 'Original Ideas'],
    learningStyle:
      'Thrives when given small ownership choices—like picking which subject to start first or explaining a concept back to you.',
    studyZoneTip:
      'Face East while studying to welcome morning clarity. Keep the desk uncluttered with one warm gold or sunlit yellow stationery accent.',
    luckyColorName: 'Sunlit Gold',
    luckyColorHex: '#C9A84C',
    luckyDay: 'Sunday',
    affirmation: 'I lead with kindness, curiosity, and joyful confidence every day.',
  },
  2: {
    archetypeTitle: 'The Gentle Harmonizer',
    traits: ['Deep Empathy', 'Creative Imagination', 'Graceful Teamwork'],
    learningStyle:
      'Learns best in calm, encouraging conversations, storytelling, music, and warm routines free from rushed pressure.',
    studyZoneTip:
      'A peaceful North-East or East-facing study spot with soft ivory tones and a glass of fresh water nearby boosts focus.',
    luckyColorName: 'Pearl Ivory',
    luckyColorHex: '#D8CFC0',
    luckyDay: 'Monday',
    affirmation: 'My gentle heart and clear mind help me learn with ease and joy.',
  },
  3: {
    archetypeTitle: 'The Joyful Communicator',
    traits: ['Expressive Wit', 'Curious Mind', 'Inspiring Optimism'],
    learningStyle:
      'Absorbs concepts rapidly through drawing, speaking aloud, group activities, and colorful mind-maps.',
    studyZoneTip:
      'Position the study chair facing North-East with a neat pinboard for achievements and soft saffron or lotus-violet notebooks.',
    luckyColorName: 'Lotus Violet',
    luckyColorHex: '#7B4FC4',
    luckyDay: 'Thursday',
    affirmation: 'My curiosity lights up every room, and my ideas blossom effortlessly.',
  },
  4: {
    archetypeTitle: 'The Thoughtful Builder',
    traits: ['Steady Focus', 'Practical Wisdom', 'Dependable Spirit'],
    learningStyle:
      'Shines with clear step-by-step checklists, hands-on projects, puzzles, and predictable study rhythms.',
    studyZoneTip:
      'Face North or East at a sturdy wooden desk; a small healthy green desk plant keeps energy fresh and grounded.',
    luckyColorName: 'Sage Sky',
    luckyColorHex: '#5B8291',
    luckyDay: 'Saturday',
    affirmation: 'Every steady step I take builds something wonderful and lasting.',
  },
  5: {
    archetypeTitle: 'The Quick Explorer',
    traits: ['Sharp Adaptability', 'Playful Curiosity', 'Vibrant Energy'],
    learningStyle:
      'Loves short, engaging study sprints (20 minutes focus + 5 minute stretch), experiments, and real-world examples.',
    studyZoneTip:
      'Face North near natural window light to channel lively energy into crisp concentration, using fresh emerald-green accents.',
    luckyColorName: 'Emerald Leaf',
    luckyColorHex: '#3D8B68',
    luckyDay: 'Wednesday',
    affirmation: 'My bright mind explores new ideas with focus, wonder, and balance.',
  },
  6: {
    archetypeTitle: 'The Warm Creator',
    traits: ['Artistic Grace', 'Caring Leadership', 'Balanced Judgment'],
    learningStyle:
      'Blooms in tidy, aesthetically pleasing spaces where effort is praised warmly and creativity connects with academics.',
    studyZoneTip:
      'Keep the study desk neat and inviting, facing East or North, accented with soft pastel rose, cream, or warm sandalwood tones.',
    luckyColorName: 'Warm Rose Quartz',
    luckyColorHex: '#C27D82',
    luckyDay: 'Friday',
    affirmation: 'I create beauty, harmony, and proud results in everything I do.',
  },
  7: {
    archetypeTitle: 'The Wise Observer',
    traits: ['Reflective Depth', 'Analytical Clarity', 'Peaceful Intuition'],
    learningStyle:
      'Enjoys quiet uninterrupted reading, deep "why" questions, science, and calm solo discovery before sharing answers.',
    studyZoneTip:
      'Create a quiet North-East study nook with soft warm lighting and muted lavender or sandalwood accents for deep comprehension.',
    luckyColorName: 'Deep Amethyst',
    luckyColorHex: '#5B3A8C',
    luckyDay: 'Monday',
    affirmation: 'My quiet focus helps me understand deeply and shine in my own way.',
  },
  8: {
    archetypeTitle: 'The Confident Achiever',
    traits: ['Resilient Drive', 'Fair Leadership', 'Big-Picture Vision'],
    learningStyle:
      'Motivated by clear goals, friendly milestones, and seeing how today’s learning builds real-world capability.',
    studyZoneTip:
      'A well-organized North-facing desk with a solid backrest chair and midnight-blue or antique-gold stationery nurtures poise.',
    luckyColorName: 'Midnight Indigo',
    luckyColorHex: '#2E3A6E',
    luckyDay: 'Saturday',
    affirmation: 'With patience and fairness, I achieve every dream I set my heart on.',
  },
  9: {
    archetypeTitle: 'The Compassionate Visionary',
    traits: ['Generous Heart', 'Bold Creativity', 'Inspiring Purpose'],
    learningStyle:
      'Excels when learning feels meaningful—connecting stories, nature, art, and helping others with everyday subjects.',
    studyZoneTip:
      'Face East in bright morning light with warm terracotta or coral accents to channel big-hearted enthusiasm into steady completion.',
    luckyColorName: 'Warm Terracotta',
    luckyColorHex: '#B85D43',
    luckyDay: 'Tuesday',
    affirmation: 'My generous spirit and bright imagination make the world better every day.',
  },
};

export function reduceToSingleDigit(total: number): number {
  let n = Math.abs(Math.floor(total));
  while (n > 9) {
    n = String(n)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return n === 0 ? 1 : n;
}

export function calculateChildNumerology(childName: string, dob?: string): NumerologyProfile {
  const letters = childName.toUpperCase().replace(/[^A-Z]/g, '');
  let compoundTotal = 0;
  for (const ch of letters) {
    compoundTotal += CHALDEAN_MAP[ch] ?? 1;
  }
  const number = reduceToSingleDigit(compoundTotal || 1);

  let birthHarmonyNumber: number | undefined;
  if (dob) {
    const digits = dob.replace(/\D/g, '');
    if (digits.length >= 6) {
      const sum = digits.split('').reduce((acc, d) => acc + Number(d), 0);
      birthHarmonyNumber = reduceToSingleDigit(sum);
    }
  }

  const profile = NUMEROLOGY_PROFILES[number] ?? NUMEROLOGY_PROFILES[1];
  return {
    number,
    compoundTotal: compoundTotal || 1,
    birthHarmonyNumber,
    ...profile,
  };
}

export interface VastuEntranceProfile {
  direction: CompassDirection;
  fullLabel: string;
  energySignature: string;
  traits: [string, string, string];
  harmonyStrength: string;
  gentleEnhancementTip: string;
  accentColorName: string;
  accentColorHex: string;
  favorableAccent: string;
  affirmation: string;
}

export const VASTU_ENTRANCES: Record<CompassDirection, VastuEntranceProfile> = {
  N: {
    direction: 'N',
    fullLabel: 'North Entrance',
    energySignature: 'Flow of Opportunity & Fresh Clarity',
    traits: ['Fresh Momentum', 'Career & Learning Flow', 'Cool Calmness'],
    harmonyStrength:
      'A North-facing threshold naturally invites fresh perspectives, clarity in learning, and smooth everyday progress for the household.',
    gentleEnhancementTip:
      'Keep the entry threshold bright and clutter-free; a neat nameplate in silver, brass, or deep blue tones paired with a thriving green plant amplifies welcoming flow.',
    accentColorName: 'Serene Aqua Blue',
    accentColorHex: '#3B7A8C',
    favorableAccent: 'Lush indoor money plant & crisp white lighting',
    affirmation: 'Our home welcomes fresh opportunities, clarity, and joyful abundance.',
  },
  NE: {
    direction: 'NE',
    fullLabel: 'North-East Entrance',
    energySignature: 'Sanctuary of Peace & Wisdom',
    traits: ['Serene Atmosphere', 'Academic Clarity', 'Warm Hospitality'],
    harmonyStrength:
      'Celebrated in Vastu as the direction of morning grace, a North-East entrance naturally fosters calm conversations and clear thinking.',
    gentleEnhancementTip:
      'Let soft daylight stream in and keep shoes neatly tucked away in a closed cabinet; a small brass bell or fresh flowers keep the foyer radiant.',
    accentColorName: 'Ivory & Antique Gold',
    accentColorHex: '#C9A84C',
    favorableAccent: 'Warm brass accent & open airy threshold',
    affirmation: 'Peace, wisdom, and warm morning light bless everyone who enters our home.',
  },
  E: {
    direction: 'E',
    fullLabel: 'East Entrance',
    energySignature: 'Vitality, Growth & Social Warmth',
    traits: ['Morning Vitality', 'Vibrant Connections', 'Confident Energy'],
    harmonyStrength:
      'An East-facing front door welcomes sunrise vitality—supporting children’s enthusiasm, healthy routines, and joyful family gatherings.',
    gentleEnhancementTip:
      'Highlight the entrance with warm wooden textures, a welcoming toran or leafy planter, and soft amber evening lighting.',
    accentColorName: 'Warm Sandalwood',
    accentColorHex: '#8C6239',
    favorableAccent: 'Teak wood warmth & fresh green foliage',
    affirmation: 'Each sunrise fills our home with vitality, warmth, and bright new beginnings.',
  },
  SE: {
    direction: 'SE',
    fullLabel: 'South-East Entrance',
    energySignature: 'Creative Spark & Active Prosperity',
    traits: ['Lively Initiative', 'Creative Warmth', 'Dedicated Drive'],
    harmonyStrength:
      'Connected to the gentle element of warmth and action, a South-East entrance supports energetic households and motivated endeavors.',
    gentleEnhancementTip:
      'Balance active warmth with soothing ivory walls, warm pastel terracotta accents, and a calm soft-glow foyer lamp at dusk.',
    accentColorName: 'Soft Peach Ivory',
    accentColorHex: '#C87D63',
    favorableAccent: 'Warm copper/brass touch & soft cream mat',
    affirmation: 'Warmth, creativity, and harmonious energy flourish gracefully in our home.',
  },
  S: {
    direction: 'S',
    fullLabel: 'South Entrance',
    energySignature: 'Grounded Strength & Recognition',
    traits: ['Steady Resilience', 'Strong Leadership', 'Protective Warmth'],
    harmonyStrength:
      'Contrary to old myths, a thoughtfully balanced South entrance brings remarkable steadiness, visibility, and quiet confidence to the family.',
    gentleEnhancementTip:
      'Welcome guests with rich natural wood, a clean warm-ivory doormat, soft bright entryway lighting, and vibrant green plants flanking the door.',
    accentColorName: 'Earthy Terracotta',
    accentColorHex: '#A85842',
    favorableAccent: 'Warm wood door, bright light & lush planters',
    affirmation: 'Our home stands strong in warmth, respect, and peaceful stability.',
  },
  SW: {
    direction: 'SW',
    fullLabel: 'South-West Entrance',
    energySignature: 'Deep Roots & Family Stability',
    traits: ['Lasting Bonds', 'Grounded Calm', 'Generational Warmth'],
    harmonyStrength:
      'South-West carries the anchoring energy of earth—nurturing loyalty, lasting family bonds, and steady long-term foundations.',
    gentleEnhancementTip:
      'Use warm golden-beige or sandalwood tones around the doorway, ensure a sturdy well-oiled door hinge, and add a warm brass or ceramic accent.',
    accentColorName: 'Antique Ochre Gold',
    accentColorHex: '#B68D40',
    favorableAccent: 'Solid brass hardware & warm earthy ceramic pot',
    affirmation: 'Our home is deeply rooted in love, harmony, and enduring stability.',
  },
  W: {
    direction: 'W',
    fullLabel: 'West Entrance',
    energySignature: 'Fulfillment, Gains & Creative Joy',
    traits: ['Rewarding Outcomes', 'Family Celebration', 'Artistic Flair'],
    harmonyStrength:
      'A West-facing entrance shines with evening warmth—supporting fruitful completion of goals, academic rewards, and cozy family evenings.',
    gentleEnhancementTip:
      'Keep the entry clean with crisp white, soft silver, or muted lotus-violet accents and warm golden evening illumination.',
    accentColorName: 'Soft Pearl & Violet',
    accentColorHex: '#7B4FC4',
    favorableAccent: 'Warm evening sconce & clean metallic nameplate',
    affirmation: 'Our efforts blossom into joyful rewards and peaceful evenings together.',
  },
  NW: {
    direction: 'NW',
    fullLabel: 'North-West Entrance',
    energySignature: 'Supportive Networks & Fresh Journeys',
    traits: ['Helpful Connections', 'Adaptable Spirit', 'Travel & Growth'],
    harmonyStrength:
      'North-West brings graceful movement and supportive friendships—wonderful for socially active families, learners, and growing ventures.',
    gentleEnhancementTip:
      'Keep the entryway airy with crisp ivory, gentle silver accents, and a melodious soft chime or fresh aromatic touch.',
    accentColorName: 'Mist Silver & Ivory',
    accentColorHex: '#6F7D8C',
    favorableAccent: 'Airy light palette & subtle metallic chime',
    affirmation: 'Supportive friendships, joyful journeys, and fresh harmony flow to our door.',
  },
};

export const COMPASS_DIRECTIONS: CompassDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function buildNumerologyReportDraft(
  childName: string,
  dob: string | undefined,
  tier: 'free' | 'mini_report',
  practitionerNote = ''
): Omit<KeepsakeReport, 'id' | 'createdAt'> {
  const result = calculateChildNumerology(childName, dob);
  const firstName = childName.trim().split(/\s+/)[0] || childName.trim() || 'Your Child';
  return {
    reportType: 'numerology',
    tier,
    recipientLabel: firstName,
    headlineValue: `Number ${result.number}`,
    archetypeTitle: result.archetypeTitle,
    traits: [...result.traits],
    learningOrHarmonyNote: result.learningStyle,
    studyOrEntranceTip: result.studyZoneTip,
    luckyColorName: result.luckyColorName,
    luckyColorHex: result.luckyColorHex,
    luckyDay: result.luckyDay,
    affirmation: result.affirmation,
    practitionerNote: practitionerNote.trim(),
  };
}

export function buildVastuReportDraft(
  direction: CompassDirection,
  homeLabel: string,
  tier: 'free' | 'mini_report',
  practitionerNote = ''
): Omit<KeepsakeReport, 'id' | 'createdAt'> {
  const profile = VASTU_ENTRANCES[direction];
  return {
    reportType: 'vastu',
    tier,
    recipientLabel: homeLabel.trim() || 'Your Home Sanctuary',
    headlineValue: profile.fullLabel,
    archetypeTitle: profile.energySignature,
    traits: [...profile.traits],
    learningOrHarmonyNote: profile.harmonyStrength,
    studyOrEntranceTip: profile.gentleEnhancementTip,
    luckyColorName: profile.accentColorName,
    luckyColorHex: profile.accentColorHex,
    luckyDay: profile.favorableAccent,
    affirmation: profile.affirmation,
    practitionerNote: practitionerNote.trim(),
  };
}
