import type { Booking, KeepsakeReport, Lead, StallSettings } from '../types';

export function cleanWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = cleanWhatsAppDigits(phone);
  const encoded = encodeURIComponent(message);
  if (!digits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function getPublicAppBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
}

export function getReportShareUrl(reportId: string): string {
  return `${getPublicAppBaseUrl()}#report/${encodeURIComponent(reportId)}`;
}

export function composeReportDeliveryMessage(
  report: KeepsakeReport,
  parentName: string,
  settings: StallSettings
): string {
  const shareUrl = getReportShareUrl(report.id);
  const greeting = parentName ? `Namaste ${parentName} ji,` : 'Namaste,';
  const heading =
    report.reportType === 'numerology'
      ? `Here is ${report.recipientLabel}'s Guru Krupa ${report.tier === 'mini_report' ? 'Mini-Report' : 'Lucky Number'} Keepsake Card!`
      : `Here is your Guru Krupa Home Entrance Vastu ${report.tier === 'mini_report' ? 'Mini-Report' : 'Harmony'} Card!`;

  const lines = [
    greeting,
    '',
    heading,
    `• ${report.headlineValue} — ${report.archetypeTitle}`,
    `• Positive Strengths: ${report.traits.join(' · ')}`,
    report.tier === 'mini_report' && report.studyOrEntranceTip
      ? `• Key Harmony Tip: ${report.studyOrEntranceTip}`
      : '',
    '',
    `View & save your full branded keepsake card here:`,
    shareUrl,
    '',
    `With warmth,`,
    `GK Consultation & Services (${settings.practitionerName || 'Guru Krupa'}) — Ancient wisdom. Modern clarity.`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function composeBookingConfirmationMessage(
  booking: Pick<Booking, 'parentName' | 'serviceName' | 'preferredDate' | 'preferredSlot'> & {
    dob?: string;
  },
  settings: StallSettings,
  direction: 'parent_to_stall' | 'stall_to_parent'
): string {
  if (direction === 'parent_to_stall') {
    return [
      `Namaste GK Consultation & Services (Guru Krupa),`,
      `I would love to book a ${booking.serviceName} session.`,
      `Name: ${booking.parentName}`,
      booking.dob ? `Date of Birth: ${booking.dob}` : '',
      booking.preferredDate ? `Preferred Date: ${booking.preferredDate}` : '',
      booking.preferredSlot ? `Preferred Time: ${booking.preferredSlot}` : '',
      `Shared via the ${settings.carnivalName} QR page.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `Namaste ${booking.parentName} ji,`,
    `Thank you for booking a ${booking.serviceName} session with GK Consultation & Services (Guru Krupa)!`,
    booking.preferredDate
      ? `We have noted your slot for ${booking.preferredDate}${booking.preferredSlot ? ` (${booking.preferredSlot})` : ''}.`
      : `Let's confirm a comfortable time slot that works best for your family.`,
    '',
    `Warm regards,`,
    `GK Consultation & Services · ${settings.practitionerName || 'Guru Krupa'}`,
  ].join('\n');
}

export function validateHttpUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function extractNeumerologyReportUrl(notes?: string): string {
  if (!notes) return '';
  const match = notes.match(/https?:\/\/[^\s|]+/i);
  return match ? validateHttpUrl(match[0]) : '';
}

export type FollowUpStage = 'day0' | '48h' | 'day7';

export function composeFollowUpMessage(
  lead: Lead,
  stage: FollowUpStage,
  settings: StallSettings
): string {
  const name = lead.parentName || 'there';
  const externalReportUrl = extractNeumerologyReportUrl(lead.notes);
  const serviceMatch = lead.notes?.match(/Service:\s*([^|]+)/i);
  const serviceLabel = serviceMatch ? serviceMatch[1].trim() : 'your consultation inquiry';

  const reportLine = externalReportUrl
    ? `\nHere is your private Guru Krupa report link: ${externalReportUrl}`
    : lead.reportId
      ? `\nHere is your Guru Krupa keepsake link: ${getReportShareUrl(lead.reportId)}`
      : '';

  if (stage === 'day0') {
    return [
      `Namaste ${name} ji,`,
      `It was wonderful connecting with you at ${settings.carnivalName} today!`,
      `Thank you for reaching out to GK Consultation & Services (Guru Krupa) regarding ${serviceLabel}.`,
      reportLine,
      '',
      `Wishing your family calm clarity and joy ahead.`,
      `— GK Consultation & Services · ${settings.practitionerName || 'Guru Krupa'}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (stage === '48h') {
    const offerNote = externalReportUrl
      ? `Hope you've had a chance to go through your personalized report! Whenever you'd like to discuss any part of it with Geitasre or Leena Jain, just reply here.`
      : `Whenever you're ready to receive your personalized report or schedule a 1-on-1 session with Geitasre & Leena Jain, simply reply here and we'll arrange a comfortable time.`;
    return [
      `Namaste ${name} ji,`,
      `Checking in warmly after ${settings.carnivalName} regarding ${serviceLabel}.`,
      offerNote,
      '',
      `No rush at all—always happy to help.`,
      `— GK Consultation & Services · ${settings.practitionerName || 'Guru Krupa'}`,
    ].join('\n');
  }

  return [
    `Namaste ${name} ji,`,
    `Hope your week has been peaceful and bright!`,
    `As a thank-you to families we met at ${settings.carnivalName}, Geitasre & Leena Jain are holding a few priority slots this month for personalized Numerology, Name Analysis, and consultation sessions.`,
    `Simply reply "YES" if you'd like to see available timings.`,
    '',
    `Warmly,`,
    `GK Consultation & Services (${settings.practitionerName || 'Guru Krupa'}) — Ancient wisdom. Modern clarity.`,
  ].join('\n');
}
