import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_STALL_SETTINGS,
  type Booking,
  type KeepsakeReport,
  type Lead,
  type StallSettings,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OWNER_EMAIL = 'garvgkamblae@gmail.com';
export const AUTHORIZED_STAFF_EMAILS = [
  'garvgkamblae@gmail.com',
  'geethakamblae@gmail.com',
  'vleenajain79@gmail.com',
];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export function generateUnguessableId(prefix = 'gk'): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^0-9+\-\s]/g, '').trim().slice(0, 24);
}

export function isValidPhoneInput(raw: string): boolean {
  const clean = sanitizePhoneInput(raw);
  const digits = clean.replace(/\D/g, '');
  return clean.length >= 7 && clean.length <= 24 && digits.length >= 7;
}

export async function signInStaffWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutStaff(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAuthorizedStaff(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  const email = user.email?.toLowerCase() || '';
  if (AUTHORIZED_STAFF_EMAILS.some((allowed) => allowed.toLowerCase() === email)) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchStallSettings(): Promise<StallSettings> {
  const path = 'settings/stall';
  try {
    const snap = await getDoc(doc(db, 'settings', 'stall'));
    if (!snap.exists()) {
      return DEFAULT_STALL_SETTINGS;
    }
    const data = snap.data() as Partial<StallSettings>;
    const legacyPlaceholders = new Set([
      'Meera Kulkarni',
      'Rohan & Priya Deshmukh',
      'Ananya Mehta',
    ]);
    const cleanedTestimonials = Array.isArray(data.testimonials)
      ? data.testimonials.filter(
          (item) =>
            item &&
            typeof item.parentName === 'string' &&
            !legacyPlaceholders.has(item.parentName.trim()) &&
            typeof item.quote === 'string' &&
            item.quote.trim().length > 0
        )
      : [];

    const resolvedEventDate =
      data.eventDate && data.eventDate.trim() && data.eventDate.trim() !== 'Upcoming Event Date'
        ? data.eventDate
        : DEFAULT_STALL_SETTINGS.eventDate;

    const resolvedWhatsapp =
      data.whatsappNumber && data.whatsappNumber.trim()
        ? data.whatsappNumber
        : DEFAULT_STALL_SETTINGS.whatsappNumber;

    const resolvedPractitionerName = (
      data.practitionerName && data.practitionerName.trim()
        ? data.practitionerName
        : DEFAULT_STALL_SETTINGS.practitionerName
    ).replace(/Guru\s+Kripa/gi, 'Guru Krupa');

    const resolvedCarnivalName = (
      data.carnivalName && data.carnivalName.trim()
        ? data.carnivalName
        : DEFAULT_STALL_SETTINGS.carnivalName
    ).replace(/Guru\s+Kripa/gi, 'Guru Krupa');

    return {
      ...DEFAULT_STALL_SETTINGS,
      ...data,
      carnivalName: resolvedCarnivalName,
      practitionerName: resolvedPractitionerName,
      eventDate: resolvedEventDate,
      whatsappNumber: resolvedWhatsapp,
      testimonials: cleanedTestimonials,
    };
  } catch (error) {
    console.warn('Falling back to default stall settings:', error);
    return DEFAULT_STALL_SETTINGS;
  }
}

export async function saveStallSettings(settings: StallSettings): Promise<void> {
  const path = 'settings/stall';
  const payload = {
    carnivalName: settings.carnivalName.trim().slice(0, 120) || 'Guru Krupa Carnival Stall',
    eventDate: (settings.eventDate || '').trim().slice(0, 60),
    stallLocation: (settings.stallLocation || '').trim().slice(0, 120),
    stallFee: Math.max(0, Math.min(1000000, Number(settings.stallFee) || 0)),
    whatsappNumber: sanitizePhoneInput(settings.whatsappNumber || ''),
    practitionerName: settings.practitionerName.trim().slice(0, 80) || 'Guru Krupa',
    childReportPrice: Math.max(0, Math.min(50000, Number(settings.childReportPrice) || 0)),
    vastuReportPrice: Math.max(0, Math.min(50000, Number(settings.vastuReportPrice) || 0)),
    consultationPrice: Math.max(0, Math.min(200000, Number(settings.consultationPrice) || 0)),
    showPricesPublicly: Boolean(settings.showPricesPublicly),
    priceDisplayLabel: (settings.priceDisplayLabel || '').trim().slice(0, 80),
    targetContacts: Math.max(1, Math.min(10000, Number(settings.targetContacts) || 40)),
    targetMiniReports: Math.max(1, Math.min(5000, Number(settings.targetMiniReports) || 5)),
    targetBookings: Math.max(1, Math.min(5000, Number(settings.targetBookings) || 2)),
    logoDataUrl:
      settings.logoDataUrl &&
      /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(settings.logoDataUrl)
        ? settings.logoDataUrl.slice(0, 150000)
        : '',
    testimonials: (settings.testimonials || []).slice(0, 6).map((t, idx) => ({
      id: (t.id || `t${idx + 1}`).slice(0, 32),
      parentName: (t.parentName || '').trim().slice(0, 80),
      context: (t.context || '').trim().slice(0, 80),
      quote: (t.quote || '').trim().slice(0, 320),
    })),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'stall'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createKeepsakeReport(
  report: Omit<KeepsakeReport, 'id' | 'createdAt'>,
  forcedId?: string
): Promise<string> {
  const id = forcedId || generateUnguessableId('gkr');
  const path = `reports/${id}`;
  const payload = {
    reportType: report.reportType,
    tier: report.tier,
    recipientLabel: report.recipientLabel.trim().slice(0, 80),
    headlineValue: report.headlineValue.trim().slice(0, 40),
    archetypeTitle: report.archetypeTitle.trim().slice(0, 80),
    traits: report.traits.slice(0, 5).map((t) => t.trim().slice(0, 60)),
    learningOrHarmonyNote: (report.learningOrHarmonyNote || '').trim().slice(0, 300),
    studyOrEntranceTip: (report.studyOrEntranceTip || '').trim().slice(0, 300),
    luckyColorName: (report.luckyColorName || '').trim().slice(0, 40),
    luckyColorHex: (report.luckyColorHex || '').trim().slice(0, 16),
    luckyDay: (report.luckyDay || '').trim().slice(0, 40),
    affirmation: report.affirmation.trim().slice(0, 240),
    practitionerNote: (report.practitionerNote || '').trim().slice(0, 300),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reports', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchKeepsakeReport(reportId: string): Promise<KeepsakeReport | null> {
  const path = `reports/${reportId}`;
  try {
    const snap = await getDoc(doc(db, 'reports', reportId));
    if (!snap.exists()) return null;
    return {
      id: snap.id,
      ...(snap.data() as Omit<KeepsakeReport, 'id'>),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createLeadRecord(
  lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>,
  forcedId?: string
): Promise<string> {
  const id = forcedId || generateUnguessableId('gkl');
  const path = `leads/${id}`;
  const payload = {
    parentName: lead.parentName.trim().slice(0, 100),
    whatsapp: sanitizePhoneInput(lead.whatsapp),
    source: lead.source,
    checkType: lead.checkType,
    childName: (lead.childName || '').trim().slice(0, 80),
    childDob: (lead.childDob || '').trim().slice(0, 20),
    luckyNumber: Math.max(0, Math.min(99, Number(lead.luckyNumber) || 0)),
    entranceDirection: lead.entranceDirection || '',
    stage: lead.stage,
    paymentStatus: lead.paymentStatus,
    amountPaid: Math.max(0, Math.min(500000, Number(lead.amountPaid) || 0)),
    reportId: (lead.reportId || '').trim().slice(0, 64),
    notes: (lead.notes || '').trim().slice(0, 500),
    followUpDay0SentAt: (lead.followUpDay0SentAt || '').slice(0, 40),
    followUp48hSentAt: (lead.followUp48hSentAt || '').slice(0, 40),
    followUpDay7SentAt: (lead.followUpDay7SentAt || '').slice(0, 40),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leads', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function extractDobAndRemainingNotes(notes?: string): { dob: string; rest: string } {
  if (!notes) return { dob: '', rest: '' };
  const dobMatch = notes.match(/DOB:\s*([^|]+)/i);
  const dob = dobMatch ? dobMatch[1].trim().slice(0, 20) : '';
  const rest = notes
    .replace(/DOB:\s*[^|]+/i, '')
    .replace(/\s*\|\s*\|/g, ' |')
    .replace(/^\s*\|\s*|\s*\|\s*$/g, '')
    .trim();
  return { dob, rest };
}

export async function syncBookingToLead(
  booking: Booking,
  existingLeads: Lead[]
): Promise<string | null> {
  if (booking.leadId) return booking.leadId;

  const { dob, rest } = extractDobAndRemainingNotes(booking.notes);
  const bookingDigits = booking.whatsapp.replace(/\D/g, '').slice(-10);
  const normalizedName = booking.parentName.trim().toLowerCase();

  const matchedLead = existingLeads.find((lead) => {
    const leadDigits = lead.whatsapp.replace(/\D/g, '').slice(-10);
    return (
      bookingDigits.length >= 7 &&
      leadDigits === bookingDigits &&
      lead.parentName.trim().toLowerCase() === normalizedName
    );
  });

  if (matchedLead) {
    const leadUpdates: Partial<Omit<Lead, 'id' | 'source' | 'createdAt' | 'updatedAt'>> = {};
    if (matchedLead.stage !== 'booked') leadUpdates.stage = 'booked';
    if (!matchedLead.childDob && dob) leadUpdates.childDob = dob;
    if (Object.keys(leadUpdates).length > 0) {
      await updateLeadRecord(matchedLead.id, leadUpdates);
    }
    await updateBookingRecord(booking.id, { leadId: matchedLead.id });
    return matchedLead.id;
  }

  const derivedLeadId = `gkl_${booking.id.replace(/^gkb_/, '')}`
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);

  const existingDoc = await getDoc(doc(db, 'leads', derivedLeadId));
  if (!existingDoc.exists()) {
    const scheduleParts = [
      booking.preferredDate ? `Preferred: ${booking.preferredDate}` : '',
      booking.preferredSlot || '',
    ].filter(Boolean);
    const noteSegments = [
      `Service: ${booking.serviceName}`,
      scheduleParts.length > 0 ? scheduleParts.join(' · ') : '',
      rest,
    ].filter(Boolean);

    await createLeadRecord(
      {
        parentName: booking.parentName,
        whatsapp: booking.whatsapp,
        source: 'qr_self_serve',
        checkType: booking.serviceName.toLowerCase().includes('vastu') ? 'vastu' : 'numerology',
        childName: '',
        childDob: dob,
        luckyNumber: 0,
        entranceDirection: '',
        stage: 'booked',
        paymentStatus: 'pending',
        amountPaid: 0,
        reportId: '',
        notes: noteSegments.join(' | ').slice(0, 500),
      },
      derivedLeadId
    );
  }

  await updateBookingRecord(booking.id, { leadId: derivedLeadId });
  return derivedLeadId;
}

export async function updateLeadRecord(
  leadId: string,
  updates: Partial<Omit<Lead, 'id' | 'source' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `leads/${leadId}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.parentName !== undefined) clean.parentName = updates.parentName.trim().slice(0, 100);
  if (updates.whatsapp !== undefined) clean.whatsapp = sanitizePhoneInput(updates.whatsapp);
  if (updates.checkType !== undefined) clean.checkType = updates.checkType;
  if (updates.childName !== undefined) clean.childName = updates.childName.trim().slice(0, 80);
  if (updates.childDob !== undefined) clean.childDob = updates.childDob.trim().slice(0, 20);
  if (updates.luckyNumber !== undefined) clean.luckyNumber = Math.max(0, Math.min(99, Number(updates.luckyNumber) || 0));
  if (updates.entranceDirection !== undefined) clean.entranceDirection = updates.entranceDirection;
  if (updates.stage !== undefined) clean.stage = updates.stage;
  if (updates.paymentStatus !== undefined) clean.paymentStatus = updates.paymentStatus;
  if (updates.amountPaid !== undefined) clean.amountPaid = Math.max(0, Math.min(500000, Number(updates.amountPaid) || 0));
  if (updates.reportId !== undefined) clean.reportId = updates.reportId.trim().slice(0, 64);
  if (updates.notes !== undefined) clean.notes = updates.notes.trim().slice(0, 500);
  if (updates.followUpDay0SentAt !== undefined) clean.followUpDay0SentAt = updates.followUpDay0SentAt.slice(0, 40);
  if (updates.followUp48hSentAt !== undefined) clean.followUp48hSentAt = updates.followUp48hSentAt.slice(0, 40);
  if (updates.followUpDay7SentAt !== undefined) clean.followUpDay7SentAt = updates.followUpDay7SentAt.slice(0, 40);

  try {
    await updateDoc(doc(db, 'leads', leadId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLeadRecord(leadId: string): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await deleteDoc(doc(db, 'leads', leadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createBookingRecord(
  booking: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = generateUnguessableId('gkb');
  const path = `bookings/${id}`;
  const payload = {
    parentName: booking.parentName.trim().slice(0, 100),
    whatsapp: sanitizePhoneInput(booking.whatsapp),
    serviceName: booking.serviceName.trim().slice(0, 100),
    preferredDate: (booking.preferredDate || '').trim().slice(0, 30),
    preferredSlot: (booking.preferredSlot || '').trim().slice(0, 40),
    notes: (booking.notes || '').trim().slice(0, 500),
    status: booking.status,
    leadId: (booking.leadId || '').trim().slice(0, 64),
    feeAmount: Math.max(0, Math.min(500000, Number(booking.feeAmount) || 0)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'bookings', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookingRecord(
  bookingId: string,
  updates: Partial<Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `bookings/${bookingId}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.parentName !== undefined) clean.parentName = updates.parentName.trim().slice(0, 100);
  if (updates.whatsapp !== undefined) clean.whatsapp = sanitizePhoneInput(updates.whatsapp);
  if (updates.serviceName !== undefined) clean.serviceName = updates.serviceName.trim().slice(0, 100);
  if (updates.preferredDate !== undefined) clean.preferredDate = updates.preferredDate.trim().slice(0, 30);
  if (updates.preferredSlot !== undefined) clean.preferredSlot = updates.preferredSlot.trim().slice(0, 40);
  if (updates.notes !== undefined) clean.notes = updates.notes.trim().slice(0, 500);
  if (updates.status !== undefined) clean.status = updates.status;
  if (updates.leadId !== undefined) clean.leadId = updates.leadId.trim().slice(0, 64);
  if (updates.feeAmount !== undefined) clean.feeAmount = Math.max(0, Math.min(500000, Number(updates.feeAmount) || 0));

  try {
    await updateDoc(doc(db, 'bookings', bookingId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBookingRecord(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await deleteDoc(doc(db, 'bookings', bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToLeads(
  onData: (leads: Lead[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Lead[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Lead, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'leads');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeToBookings(
  onData: (bookings: Booking[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Booking[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Booking, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}
