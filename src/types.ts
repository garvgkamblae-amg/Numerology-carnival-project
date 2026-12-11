import type { Timestamp } from 'firebase/firestore';

export type CompassDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
export type LeadSource = 'qr_self_serve' | 'stall_walkup';
export type CheckType = 'numerology' | 'vastu' | 'both';
export type LeadStage = 'new' | 'free_check' | 'mini_report' | 'booked';
export type PaymentStatus = 'free' | 'pending' | 'paid_upi' | 'paid_cash';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'rescheduled';

export interface TestimonialItem {
  id: string;
  parentName: string;
  context: string;
  quote: string;
}

export interface StallSettings {
  carnivalName: string;
  eventDate: string;
  stallLocation: string;
  stallFee: number;
  whatsappNumber: string;
  practitionerName: string;
  childReportPrice: number;
  vastuReportPrice: number;
  consultationPrice: number;
  showPricesPublicly: boolean;
  priceDisplayLabel: string;
  targetContacts: number;
  targetMiniReports: number;
  targetBookings: number;
  logoDataUrl?: string;
  testimonials: TestimonialItem[];
  updatedAt?: Timestamp | Date | null;
}

export interface Lead {
  id: string;
  parentName: string;
  whatsapp: string;
  source: LeadSource;
  checkType: CheckType;
  childName?: string;
  childDob?: string;
  luckyNumber?: number;
  entranceDirection?: CompassDirection | '';
  stage: LeadStage;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  reportId?: string;
  notes?: string;
  followUpDay0SentAt?: string;
  followUp48hSentAt?: string;
  followUpDay7SentAt?: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface Booking {
  id: string;
  parentName: string;
  whatsapp: string;
  serviceName: string;
  preferredDate?: string;
  preferredSlot?: string;
  notes?: string;
  status: BookingStatus;
  leadId?: string;
  feeAmount?: number;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface KeepsakeReport {
  id: string;
  reportType: 'numerology' | 'vastu';
  tier: 'free' | 'mini_report';
  recipientLabel: string;
  headlineValue: string;
  archetypeTitle: string;
  traits: string[];
  learningOrHarmonyNote?: string;
  studyOrEntranceTip?: string;
  luckyColorName?: string;
  luckyColorHex?: string;
  luckyDay?: string;
  affirmation: string;
  practitionerNote?: string;
  createdAt?: Timestamp | Date | null;
}

export interface ServiceOffering {
  id: string;
  number: string;
  title: string;
  category: 'core' | 'deeper';
  tagline: string;
  description: string;
  bestFor: string;
}

export interface ExpertProfile {
  id: string;
  name: string;
  specialty: string;
  phone: string;
  email: string;
}

export const GURU_KRIPA_EXPERTS: ExpertProfile[] = [
  {
    id: 'geetha-sree',
    name: 'Geitasre',
    specialty: 'Numerology · Name Analysis · Tarot Reading',
    phone: '+91 78160 83125',
    email: 'geethakamblae@gmail.com',
  },
  {
    id: 'leena-jain',
    name: 'Leena Jain',
    specialty: 'Tarot Reading · Vastu Energy Science · Holistic Guidance',
    phone: '+91 92814 23125',
    email: 'vleenajain79@gmail.com',
  },
];

export const DEFAULT_STALL_SETTINGS: StallSettings = {
  carnivalName: 'Annual School Carnival',
  eventDate: '12th December 2026',
  stallLocation: 'Main Courtyard Stall',
  stallFee: 0,
  whatsappNumber: '+91 78160 83125',
  practitionerName: 'Guru Krupa',
  childReportPrice: 149,
  vastuReportPrice: 149,
  consultationPrice: 1100,
  showPricesPublicly: false,
  priceDisplayLabel: 'Introductory Carnival Offer — Ask at Stall',
  targetContacts: 40,
  targetMiniReports: 5,
  targetBookings: 2,
  logoDataUrl: '',
  testimonials: [],
};

export interface LeadTriageResult {
  readinessScore: number;
  readinessRaw: number;
  readinessConfidence: number;
  bestService: string;
  bestServiceConfidence: number;
  expertRoute: 'geetha_sree' | 'leena_jain' | 'either_expert' | string;
  expertConfidence: number;
  sameDayPriority: number;
  sameDayConfidence: number;
}

export interface ToneCheckResult {
  isPositiveOnly: boolean;
  positiveProbability: number;
  plainLanguageProbability: number;
  warmthScore: number;
  warmthConfidence: number;
}

export interface EntrancePhotoResult {
  brightLightingProb: number;
  clutterFreeProb: number;
  naturalWarmthProb: number;
  harmonyScore: number;
  harmonyConfidence: number;
}

export const GURU_KRIPA_SERVICES: ServiceOffering[] = [
  {
    id: 'numerology',
    number: '01',
    title: 'Numerology',
    category: 'core',
    tagline: 'Life Path & Personal Strengths Blueprint',
    description:
      'Plain-language guidance based on birth date and personal numbers to understand natural talents, communication style, and ideal rhythms for growth.',
    bestFor: 'Parents, students & personal clarity',
  },
  {
    id: 'name-analysis',
    number: '02',
    title: 'Name Analysis',
    category: 'core',
    tagline: 'Child & Adult Name Harmony',
    description:
      'Discover the uplifting qualities carried by a name’s vibration—ideal for celebrating your child’s strengths or harmonizing a new baby or personal name.',
    bestFor: 'Children, newborns & milestones',
  },
  {
    id: 'business-numerology',
    number: '03',
    title: 'Business Numerology',
    category: 'core',
    tagline: 'Brand Naming & Venture Alignment',
    description:
      'Align brand names, launch dates, and founder numbers so your venture starts with clear positioning and grounded momentum.',
    bestFor: 'Entrepreneurs & family businesses',
  },
  {
    id: 'vastu-energy-science',
    number: '09',
    title: 'Vastu Energy Science Experts',
    category: 'core',
    tagline: 'Home & Workspace Spatial Harmony',
    description:
      'Practical, non-structural home and study-room harmony checks focusing on light, flow, entrance warmth, and calm daily routines.',
    bestFor: 'Family homes, study zones & offices',
  },
  {
    id: 'zibu-symbols',
    number: '04',
    title: 'Zibu Symbols',
    category: 'deeper',
    tagline: 'Gentle Affirmation Symbols',
    description:
      'Graceful symbolic affirmations chosen to nurture peace, family warmth, gratitude, and emotional balance.',
    bestFor: 'Daily calm & thoughtful gifting',
  },
  {
    id: 'sigils',
    number: '05',
    title: 'Sigils',
    category: 'deeper',
    tagline: 'Personalized Intention Artwork',
    description:
      'Custom geometric intention emblems crafted for focus, gratitude, and calm reminders in your study or workspace.',
    bestFor: 'Mindful focus & personal goals',
  },
  {
    id: 'crystals',
    number: '06',
    title: 'Crystals',
    category: 'deeper',
    tagline: 'Mindful Crystal Selection & Placement',
    description:
      'Thoughtfully matched natural stones to support calm study corners, restful bedrooms, and welcoming workspaces.',
    bestFor: 'Study focus & home serenity',
  },
  {
    id: 'tarot-cards',
    number: '07',
    title: 'Tarot Reading',
    category: 'core',
    tagline: 'Reflective Tarot Card Clarity Sessions',
    description:
      'Compassionate, positive-framed tarot card readings designed for thoughtful reflection when navigating transitions, relationships, or key decisions.',
    bestFor: 'Life crossroads, clarity & reflection',
  },
  {
    id: 'signature-analysis',
    number: '08',
    title: 'Signature Analysis',
    category: 'core',
    tagline: 'Personal & Professional Signature Alignment',
    description:
      'Subtle, practical adjustments to signature flow and balance to reinforce confidence, clarity, and professional presence.',
    bestFor: 'Professionals & entrepreneurs',
  },
  {
    id: 'yantras',
    number: '10',
    title: 'Yantras',
    category: 'deeper',
    tagline: 'Sacred Geometry for Peace & Focus',
    description:
      'Traditional balanced geometric diagrams thoughtfully selected to harmonize a meditation corner, study desk, or workspace.',
    bestFor: 'Home sanctuary & study focus',
  },
  {
    id: 'healing-codes',
    number: '11',
    title: 'Healing Codes',
    category: 'deeper',
    tagline: 'Gentle Numeric Affirmation Sequences',
    description:
      'Simple, uplifting numeric intention codes paired with mindful breathing and positive daily habits.',
    bestFor: 'Emotional calm & daily balance',
  },
  {
    id: 'switch-words',
    number: '12',
    title: 'Switch Words',
    category: 'deeper',
    tagline: 'Positive Focus & Mindset Words',
    description:
      'Curated single-word mindset anchors to encourage calm concentration, creative flow, and cheerful family routines.',
    bestFor: 'Confidence, focus & study mindset',
  },
];

export const BRAND_IMAGES = {
  logo: '/assets/aistudio/Screenshot_2026-12-10_at_11.29.46_PM_78fa35f6.png',
  hero: '/src/assets/images/hero_lotus_sanctuary_1796851448240.jpg',
  vastu: '/src/assets/images/vastu_home_harmony_1796851448033.jpg',
  study: '/src/assets/images/child_study_focus_1796851449091.jpg',
  backdropArt: '/src/assets/images/guru_kripa_backdrop_art_1796930059816.jpg',
  menuCardArt: '/src/assets/images/guru_kripa_menu_art_1796930060189.jpg',
  backdropMaster: '/src/assets/images/guru_kripa_vendor_backdrop_geitasre.jpg',
  backdropVendorPng: '/assets/guru-kripa-vendor-backdrop-3200x1800.png',
  menuCardMaster: '/src/assets/images/guru_kripa_menu_geitasre_1796990447175.jpg',
  stallMockup: '/src/assets/images/guru_kripa_mockup_geitasre_1796990445950.jpg',
} as const;
