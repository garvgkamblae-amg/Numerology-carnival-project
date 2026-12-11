export type TarotFocusKey = 'daily' | 'family' | 'career' | 'peace';

export interface TarotFocusOption {
  id: TarotFocusKey;
  label: string;
  prompt: string;
}

export const TAROT_FOCUS_OPTIONS: TarotFocusOption[] = [
  {
    id: 'daily',
    label: "Today's Guidance",
    prompt: 'What energy supports my day best right now?',
  },
  {
    id: 'family',
    label: 'Family & Parenting',
    prompt: 'How can I nurture warmth and patience at home?',
  },
  {
    id: 'career',
    label: 'Career & Clarity',
    prompt: 'Where should I place my focus for steady growth?',
  },
  {
    id: 'peace',
    label: 'Inner Peace',
    prompt: 'What gentle reminder brings calm to my mind today?',
  },
];

export interface TarotCardData {
  id: string;
  numeral: string;
  title: string;
  element: string;
  theme: string;
  luckyColor: string;
  luckyHex: string;
  insights: Record<TarotFocusKey, string>;
  practicalStep: string;
  affirmation: string;
}

export const GURU_KRIPA_TAROT_DECK: TarotCardData[] = [
  {
    id: 'the-sun',
    numeral: 'XIX',
    title: 'The Sun',
    element: 'Fire',
    theme: 'Radiant Clarity & Joy',
    luckyColor: 'Warm Amber',
    luckyHex: '#D4A843',
    insights: {
      daily:
        'Today carries uncomplicated warmth and clear light. Keep your plans simple, say yes to genuine cheerfulness, and trust that what feels honest and bright is the right step forward.',
      family:
        'Shared laughter and unhurried presence matter far more than perfection today. Celebrate one small milestone or effort your child or family member made this week.',
      career:
        'Visibility works in your favor right now. Present your ideas plainly and confidently—people respond warmly to your sincerity and enthusiasm.',
      peace:
        'Step into natural morning sunlight for five quiet minutes and let go of overthinking. Simplicity is your doorway to calm today.',
    },
    practicalStep: 'Express genuine appreciation to one person before the evening ends.',
    affirmation: 'I welcome warmth, honest clarity, and quiet joy into every room I enter.',
  },
  {
    id: 'the-star',
    numeral: 'XVII',
    title: 'The Star',
    element: 'Air',
    theme: 'Renewed Hope & Serenity',
    luckyColor: 'Soft Indigo',
    luckyHex: '#463F90',
    insights: {
      daily:
        'A calm sense of renewal surrounds you today. Even if recent weeks felt busy, small pieces are quietly aligning into a smoother rhythm behind the scenes.',
      family:
        'Gentle listening heals more than advice today. Give your loved ones space to share their dreams, and remind them how steady your belief in them is.',
      career:
        'Lift your gaze from urgent tasks to your longer horizon. One thoughtful, creative idea you plant today will grow steadily over the coming months.',
      peace:
        'Drink a glass of water slowly and release the need to solve every question at once. Clarity arrives most easily when your spirit is unhurried.',
    },
    practicalStep: 'Write down one hopeful intention for the month ahead and keep it visible.',
    affirmation: 'I trust the steady unfolding of my path and welcome calm inspiration.',
  },
  {
    id: 'the-empress',
    numeral: 'III',
    title: 'The Empress',
    element: 'Earth',
    theme: 'Nurture, Grace & Abundance',
    luckyColor: 'Sage Gold',
    luckyHex: '#8C7A3E',
    insights: {
      daily:
        'Abundance flows through care and patience today. Tend to the spaces, meals, and conversations that make everyday life feel grounded and welcoming.',
      family:
        'Your nurturing presence is the anchor of your home. Create a cozy, screen-free pocket of time together—simple warmth leaves lasting memories.',
      career:
        'Projects flourish when nurtured with steady attention rather than rushed force. Refine the details of what you have already started.',
      peace:
        'Offer yourself the same kindness you freely give everyone else. A restful pause or time near plants restores your natural balance.',
    },
    practicalStep: 'Refresh one corner of your home or desk so it feels calm and inviting.',
    affirmation: 'Everything I tend with patience, care, and gratitude flourishes naturally.',
  },
  {
    id: 'the-magician',
    numeral: 'I',
    title: 'The Magician',
    element: 'Air',
    theme: 'Focused Intention & Skill',
    luckyColor: 'Royal Violet',
    luckyHex: '#3A1F6D',
    insights: {
      daily:
        'You already hold the skills and resourcefulness needed for today’s priorities. Channel your energy into one clear goal instead of scattering it across five.',
      family:
        'Turn an ordinary routine into a playful learning moment. Encouraging curiosity helps children discover their own quiet confidence.',
      career:
        'This is an ideal day to initiate a conversation, draft a proposal, or put a long-considered skill into practical motion.',
      peace:
        'Notice how much calmer your mind feels the moment you choose one single focus and set distractions aside for twenty minutes.',
    },
    practicalStep: 'Complete one meaningful task you have been postponing—start with just ten minutes.',
    affirmation: 'My thoughts, words, and actions work together with ease and purpose.',
  },
  {
    id: 'high-priestess',
    numeral: 'II',
    title: 'The High Priestess',
    element: 'Water',
    theme: 'Quiet Intuition & Wisdom',
    luckyColor: 'Moonlit Plum',
    luckyHex: '#2F1758',
    insights: {
      daily:
        'Pause before rushing into a quick answer today. Your quiet first instinct already senses what feels balanced and what deserves a little more time.',
      family:
        'Notice unspoken moods with gentle empathy. Sometimes a calm hug or reassuring tone says everything that needs to be said.',
      career:
        'Gather facts calmly and observe the whole picture before committing. Thoughtful timing is one of your strongest advantages.',
      peace:
        'Give yourself ten minutes of quiet without notifications today. Stillness sharpens your inner compass effortlessly.',
    },
    practicalStep: 'Before saying yes to a new request, take one quiet breath and check how it feels.',
    affirmation: 'I honor my quiet inner wisdom and move at a calm, unhurried pace.',
  },
  {
    id: 'the-lovers',
    numeral: 'VI',
    title: 'The Lovers',
    element: 'Air',
    theme: 'Harmony & Aligned Choices',
    luckyColor: 'Rose Gold',
    luckyHex: '#B68A62',
    insights: {
      daily:
        'Meaningful connections brighten your day. Choose what aligns with your deepest values rather than mere habit or obligation.',
      family:
        'Lead with mutual respect and shared understanding. Asking “what would feel supportive for both of us?” opens gentle harmony immediately.',
      career:
        'Partnerships and collaborative conversations thrive on honesty today. Seek arrangements where everyone walks away feeling respected.',
      peace:
        'When your daily choices match what truly matters to your heart, inner tension softens on its own.',
    },
    practicalStep: 'Reach out warmly to a friend, partner, or family member just to check in.',
    affirmation: 'I choose harmony, honest connection, and actions aligned with my heart.',
  },
  {
    id: 'the-chariot',
    numeral: 'VII',
    title: 'The Chariot',
    element: 'Water',
    theme: 'Steady Momentum & Courage',
    luckyColor: 'Deep Sapphire',
    luckyHex: '#2B3A7A',
    insights: {
      daily:
        'Forward progress is strongly supported today. Set a clear direction this morning and move steadily—consistent small steps carry you far.',
      family:
        'Clear, cheerful routines bring peace to busy family schedules. Guide transitions with calm structure and encouraging words.',
      career:
        'Step into leadership with composure. Organizing your priorities clearly turns an ambitious week into an achievable plan.',
      peace:
        'Confidence grows from keeping one small promise to yourself. Focus on what is within your hands and release the rest.',
    },
    practicalStep: 'Pick your top priority for the day and finish its first milestone before noon.',
    affirmation: 'I move forward with calm focus, steady courage, and clear direction.',
  },
  {
    id: 'strength',
    numeral: 'VIII',
    title: 'Strength',
    element: 'Fire',
    theme: 'Gentle Courage & Patience',
    luckyColor: 'Burnished Gold',
    luckyHex: '#C9A84C',
    insights: {
      daily:
        'True strength today looks soft, patient, and composed. Kind firmness achieves far more than urgency or pressure ever could.',
      family:
        'Your calm voice sets the emotional weather of the room. Responding with steady patience teaches resilience by example.',
      career:
        'Stay poised through any minor delay—your grace under pressure earns lasting trust and opens smoother conversations.',
      peace:
        'Place a hand over your heart and take three slow exhales. You have weathered busy seasons before with grace, and you carry that same steadiness now.',
    },
    practicalStep: 'Meet one tricky moment today with a slower breath and a gentler tone.',
    affirmation: 'My calm presence, patience, and kindness are my greatest sources of strength.',
  },
  {
    id: 'the-hermit',
    numeral: 'IX',
    title: 'The Hermit',
    element: 'Earth',
    theme: 'Reflective Clarity & Insight',
    luckyColor: 'Warm Ochre',
    luckyHex: '#A6833A',
    insights: {
      daily:
        'A brief pocket of solitude brings surprising clarity today. Step back from outside noise long enough to hear your own thoughtful perspective.',
      family:
        'Respect everyone’s need for quiet recharge time, including your own. A well-rested parent or partner brings deeper warmth back to the table.',
      career:
        'Focused independent work shines today. Review your notes, refine your craft, and let quality speak softly for itself.',
      peace:
        'You only need enough light for the very next step—not the entire staircase. Rest easy in what you already know.',
    },
    practicalStep: 'Take a quiet ten-minute walk or tea break without checking your phone.',
    affirmation: 'In quiet reflection, my next wise step becomes unmistakably clear.',
  },
  {
    id: 'wheel-of-fortune',
    numeral: 'X',
    title: 'Wheel of Fortune',
    element: 'Fire',
    theme: 'Fortunate Turning Points',
    luckyColor: 'Amethyst Violet',
    luckyHex: '#5B3A9E',
    insights: {
      daily:
        'Welcoming a small shift in routine invites pleasant surprises today. Stay flexible—an unexpected conversation or timing change may work quietly in your favor.',
      family:
        'Every phase of family life brings its own hidden gift. Embrace today’s season with curiosity rather than wishing it hurried past.',
      career:
        'A timely opening or helpful introduction could appear through an everyday channel. Stay open, prepared, and quick to follow up.',
      peace:
        'Like the turning of seasons, busy cycles always soften into calmer ones. Anchor yourself in the steady center of the wheel.',
    },
    practicalStep: 'Say yes to one small positive change in your usual daily routine.',
    affirmation: 'I welcome fortunate turning points and trust the generous rhythm of life.',
  },
  {
    id: 'temperance',
    numeral: 'XIV',
    title: 'Temperance',
    element: 'Fire',
    theme: 'Balance, Flow & Harmony',
    luckyColor: 'Champagne Gold',
    luckyHex: '#C5A044',
    insights: {
      daily:
        'Harmony comes from blending effort with ease today. Balance work with rest, speaking with listening, and planning with gentle presence.',
      family:
        'Blending structure with warmth creates a peaceful home rhythm. Look for the middle path where everyone feels heard.',
      career:
        'Combining two different ideas or skills produces your best result today. Measured pacing prevents burnout and elevates quality.',
      peace:
        'Nothing needs to be rushed to be meaningful. Let today unfold at a steady, graceful tempo.',
    },
    practicalStep: 'Pair every focused work block today with a brief stretch and sip of water.',
    affirmation: 'My life flows in calm balance, steady grace, and harmonious timing.',
  },
  {
    id: 'the-world',
    numeral: 'XXI',
    title: 'The World',
    element: 'Earth',
    theme: 'Completion & Grateful Fulfillment',
    luckyColor: 'Deep Royal Indigo',
    luckyHex: '#241145',
    insights: {
      daily:
        'A meaningful chapter is rounding into wholeness. Pause to recognize how far you have come before immediately rushing toward the next milestone.',
      family:
        'Celebrate the shared sense of belonging inside your home. Gratitude for what is already whole multiplies everyday happiness.',
      career:
        'Tie up loose ends with pride today—finishing a lingering piece clears space for a fresh, expansive opportunity.',
      peace:
        'You are already whole right here in this moment. Let a quiet sense of completion settle over your shoulders today.',
    },
    practicalStep: 'Write down three small wins from the past month and acknowledge your effort.',
    affirmation: 'I honor how far I have come and step into my next chapter with gratitude.',
  },
];

const DAILY_STORAGE_KEY = 'guru_kripa_daily_tarot_v1';

export interface SavedDailyTarot {
  dateKey: string;
  cardId: string;
  focus: TarotFocusKey;
  spreadIds: string[];
  pickedSlot: number;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function pickThreeDistinctCards(excludeIds: string[] = []): TarotCardData[] {
  const pool = GURU_KRIPA_TAROT_DECK.filter((c) => !excludeIds.includes(c.id));
  const source = pool.length >= 3 ? [...pool] : [...GURU_KRIPA_TAROT_DECK];
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [source[i], source[j]] = [source[j], source[i]];
  }
  return source.slice(0, 3);
}

export function loadSavedDailyTarot(): SavedDailyTarot | null {
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDailyTarot;
    if (parsed.dateKey !== getTodayDateKey()) return null;
    if (!GURU_KRIPA_TAROT_DECK.some((c) => c.id === parsed.cardId)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDailyTarot(entry: SavedDailyTarot): void {
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore private-browsing storage quota errors
  }
}

export function clearSavedDailyTarot(): void {
  try {
    window.localStorage.removeItem(DAILY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
