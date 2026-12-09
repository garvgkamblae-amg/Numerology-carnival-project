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
      ? `Here is ${report.recipientLabel}'s Guru Kripa ${report.tier === 'mini_report' ? 'Mini-Report' : 'Lucky Number'} Keepsake Card!`
      : `Here is your Guru Kripa Home Entrance Vastu ${report.tier === 'mini_report' ? 'Mini-Report' : 'Harmony'} Card!`;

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
    `${settings.practitionerName || 'Guru Kripa'} — Ancient wisdom. Modern clarity.`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function composeBookingConfirmationMessage(
  booking: Pick<Booking, 'parentName' | 'serviceName' | 'preferredDate' | 'preferredSlot'>,
  settings: StallSettings,
  direction: 'parent_to_stall' | 'stall_to_parent'
): string {
  if (direction === 'parent_to_stall') {
    return [
      `Namaste Guru Kripa,`,
      `I would love to book a ${booking.serviceName} session.`,
      `Name: ${booking.parentName}`,
      booking.preferredDate ? `Preferred Date: ${booking.preferredDate}` : '',
      booking.preferredSlot ? `Preferred Time: ${booking.preferredSlot}` : '',
      `Shared via the ${settings.carnivalName} QR page.`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `Namaste ${booking.parentName} ji,`,
    `Thank you for booking a ${booking.serviceName} session with Guru Kripa!`,
    booking.preferredDate
      ? `We have noted your slot for ${booking.preferredDate}${booking.preferredSlot ? ` (${booking.preferredSlot})` : ''}.`
      : `Let's confirm a comfortable time slot that works best for your family.`,
    '',
    `Warm regards,`,
    `${settings.practitionerName || 'Guru Kripa'}`,
  ].join('\n');
}

export type FollowUpStage = 'day0' | '48h' | 'day7';

export function composeFollowUpMessage(
  lead: Lead,
  stage: FollowUpStage,
  settings: StallSettings
): string {
  const name = lead.parentName || 'there';
  const subject = lead.childName
    ? `${lead.childName}'s Lucky Number ${lead.luckyNumber || ''}`.trim()
    : lead.entranceDirection
      ? `your ${lead.entranceDirection} Home Entrance Vastu check`
      : 'your quick reading';

  const reportLine = lead.reportId
    ? `\nHere is your keepsake link again in case you'd like to save it: ${getReportShareUrl(lead.reportId)}`
    : '';

  if (stage === 'day0') {
    return [
      `Namaste ${name} ji,`,
      `It was such a pleasure meeting you at ${settings.carnivalName} today!`,
      `Thank you for stopping by the Guru Kripa stall for ${subject}.`,
      reportLine,
      '',
      `Wishing your family calm clarity and joy ahead.`,
      `— ${settings.practitionerName || 'Guru Kripa'}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (stage === '48h') {
    const offerNote =
      lead.stage === 'mini_report'
        ? `Hope you've enjoyed applying the simple study & harmony tips from your mini-report! Whenever you'd like a deeper 1-on-1 Numerology or Home Vastu session, just reply here.`
        : `If you'd like to explore ${lead.childName ? `${lead.childName}'s Study-Zone Direction, Lucky Color & full Mini-Report` : 'your full Home Entrance Vastu Mini-Report'}, I'd be happy to prepare it for you right on WhatsApp.`;
    return [
      `Namaste ${name} ji,`,
      `Checking in warmly after ${settings.carnivalName} regarding ${subject}.`,
      offerNote,
      '',
      `No rush at all—always happy to help.`,
      `— ${settings.practitionerName || 'Guru Kripa'}`,
    ].join('\n');
  }

  return [
    `Namaste ${name} ji,`,
    `Hope your week has been peaceful and bright!`,
    `As a thank-you to families we met at ${settings.carnivalName}, we're holding a few priority slots this month for full Name Analysis, Numerology & Home Vastu consultations.`,
    `Simply reply "YES" if you'd like to see available timings.`,
    '',
    `Warmly,`,
    `${settings.practitionerName || 'Guru Kripa'} — Ancient wisdom. Modern clarity.`,
  ].join('\n');
}
