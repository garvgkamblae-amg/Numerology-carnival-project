import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {
  GURU_KRIPA_SERVICES,
  type Booking,
  type Lead,
  type PaymentStatus,
  type StallSettings,
  type ToneCheckResult,
} from '../../types';
import { createLeadRecord, isValidPhoneInput } from '../../lib/firebase';
import { checkPractitionerNoteTone } from '../../lib/decisionsClient';
import { buildWhatsAppUrl, validateHttpUrl } from '../../lib/whatsapp';
import {
  NEUMEROLOGY_INTAKE_FORM_URL,
  NEUMEROLOGY_WORKSPACE_URL,
} from '../NeumerologyIntakeEmbed';

export { NEUMEROLOGY_WORKSPACE_URL };

interface QuickCheckTabProps {
  leads: Lead[];
  bookings: Booking[];
  settings: StallSettings;
  onOpenClients: () => void;
  onOpenBookings: () => void;
}

export const QuickCheckTab: React.FC<QuickCheckTabProps> = ({
  leads,
  bookings,
  settings,
  onOpenClients,
  onOpenBookings,
}) => {
  const [parentName, setParentName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [serviceInterest, setServiceInterest] = useState('Numerology');
  const [subjectName, setSubjectName] = useState('');
  const [subjectDob, setSubjectDob] = useState('');
  const [orderType, setOrderType] = useState<'inquiry' | 'report'>('inquiry');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('free');
  const [amountPaid, setAmountPaid] = useState<string>('0');
  const [neumerologyReportUrl, setNeumerologyReportUrl] = useState('');
  const [practitionerNote, setPractitionerNote] = useState('');

  const [toneResult, setToneResult] = useState<ToneCheckResult | null>(null);
  const [toneChecking, setToneChecking] = useState(false);
  const [toneError, setToneError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [lastSaved, setLastSaved] = useState<{
    parentName: string;
    whatsapp: string;
    serviceInterest: string;
    reportUrl: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedIntakeLink, setCopiedIntakeLink] = useState(false);

  const stats = useMemo(() => {
    const totalContacts = leads.length;
    const reportsIssued = leads.filter(
      (l) => l.stage === 'mini_report' || l.stage === 'booked'
    ).length;
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
    const revenue =
      leads.reduce((sum, l) => sum + (Number(l.amountPaid) || 0), 0) +
      bookings
        .filter((b) => b.status === 'confirmed' || b.status === 'completed')
        .reduce((sum, b) => sum + (Number(b.feeAmount) || 0), 0);
    return { totalContacts, reportsIssued, totalBookings, pendingBookings, revenue };
  }, [leads, bookings]);

  const handleOrderTypeChange = (next: 'inquiry' | 'report') => {
    setOrderType(next);
    if (next === 'inquiry') {
      setPaymentStatus('free');
      setAmountPaid('0');
    } else {
      setPaymentStatus('paid_upi');
      setAmountPaid(String(settings.childReportPrice || 149));
    }
  };

  const handleCheckTone = async () => {
    const trimmed = practitionerNote.trim();
    if (!trimmed) return;
    setToneChecking(true);
    setToneError('');
    setToneResult(null);
    try {
      const result = await checkPractitionerNoteTone(trimmed);
      setToneResult(result);
    } catch (err) {
      setToneError(err instanceof Error ? err.message : 'Unable to check tone right now.');
    } finally {
      setToneChecking(false);
    }
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLastSaved(null);

    if (!parentName.trim()) {
      setError('Enter the client or parent name.');
      return;
    }
    if (!isValidPhoneInput(whatsapp)) {
      setError('Enter a valid WhatsApp number (at least 7 digits).');
      return;
    }

    const rawUrl = neumerologyReportUrl.trim();
    const cleanUrl = rawUrl ? validateHttpUrl(rawUrl) : '';
    if (rawUrl && !cleanUrl) {
      setError('Enter a valid https:// report link or leave it blank.');
      return;
    }
    const noteParts = [
      `Service: ${serviceInterest}`,
      cleanUrl ? `Report: ${cleanUrl}` : '',
      practitionerNote.trim(),
    ].filter(Boolean);

    const numericAmount =
      orderType === 'inquiry' || paymentStatus === 'free' || paymentStatus === 'pending'
        ? 0
        : Math.max(0, Number(amountPaid) || 0);

    setSubmitting(true);
    try {
      await createLeadRecord({
        parentName: parentName.trim(),
        whatsapp: whatsapp.trim(),
        source: 'stall_walkup',
        checkType: 'numerology',
        childName: subjectName.trim(),
        childDob: subjectDob.trim(),
        luckyNumber: 0,
        entranceDirection: '',
        stage: orderType === 'report' ? 'mini_report' : 'new',
        paymentStatus: orderType === 'inquiry' ? 'free' : paymentStatus,
        amountPaid: numericAmount,
        reportId: '',
        notes: noteParts.join(' | ').slice(0, 500),
      });

      setLastSaved({
        parentName: parentName.trim(),
        whatsapp: whatsapp.trim(),
        serviceInterest,
        reportUrl: cleanUrl,
      });

      setParentName('');
      setWhatsapp('');
      setSubjectName('');
      setSubjectDob('');
      setNeumerologyReportUrl('');
      setPractitionerNote('');
      setToneResult(null);
      setToneError('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save this client record. Check your connection.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyForNeumerology = async (lead: Lead) => {
    const text = [
      `Client: ${lead.parentName}`,
      lead.childName ? `Subject Name: ${lead.childName}` : '',
      lead.childDob ? `DOB: ${lead.childDob}` : '',
      `WhatsApp: ${lead.whatsapp}`,
      lead.notes ? `Notes: ${lead.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(lead.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const recentLeads = leads.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Calm Practice Overview Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Practice Overview</p>
          <h1 className="mt-1 font-display text-3xl font-light text-[#1b1a17]">
            {settings.carnivalName}
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Capture stall contacts &amp; bookings here · run readings &amp; generate reports inside your Neumerology workspace
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <a
            href={NEUMEROLOGY_INTAKE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#463f90]/40 bg-white px-4 py-2 text-xs font-medium text-[#463f90] hover:bg-[#463f90]/5 whitespace-nowrap"
          >
            Client Intake Form
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={NEUMEROLOGY_WORKSPACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-medium whitespace-nowrap"
          >
            Open Neumerology Software
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Overview Metric Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={onOpenClients}
          className="card-lift rounded-2xl border border-zinc-200/90 bg-white p-4 text-left"
        >
          <p className="text-xs text-zinc-500">Clients Captured</p>
          <p className="mt-1 font-display text-3xl font-light text-[#1b1a17] tabular-nums">
            {stats.totalContacts}{' '}
            <span className="font-sans text-xs text-zinc-400">/ {settings.targetContacts}</span>
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenClients}
          className="card-lift rounded-2xl border border-zinc-200/90 bg-white p-4 text-left"
        >
          <p className="text-xs text-zinc-500">Reports &amp; Orders</p>
          <p className="mt-1 font-display text-3xl font-light text-[#1b1a17] tabular-nums">
            {stats.reportsIssued}{' '}
            <span className="font-sans text-xs text-zinc-400">/ {settings.targetMiniReports}</span>
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenBookings}
          className="card-lift rounded-2xl border border-zinc-200/90 bg-white p-4 text-left"
        >
          <p className="text-xs text-zinc-500">Bookings</p>
          <p className="mt-1 font-display text-3xl font-light text-[#1b1a17] tabular-nums">
            {stats.totalBookings}{' '}
            <span className="font-sans text-xs text-zinc-400">
              {stats.pendingBookings > 0 ? `(${stats.pendingBookings} pending)` : `/ ${settings.targetBookings}`}
            </span>
          </p>
        </button>

        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4">
          <p className="text-xs text-zinc-500">Recorded Revenue</p>
          <p className="mt-1 font-display text-3xl font-light text-[#1b1a17] tabular-nums">
            ₹{stats.revenue.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Quick Walk-In Client Intake */}
        <form
          onSubmit={handleSaveClient}
          className="lg:col-span-7 rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 space-y-4"
        >
          <div className="border-b border-zinc-100 pb-4">
            <p className="eyebrow">Stall Intake</p>
            <h2 className="mt-1 font-display text-2xl font-normal text-[#1b1a17]">
              Add walk-in client or report request
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Save parent contact details, birth info for Neumerology, and optional report link in seconds.
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-zinc-600">
                Parent / Client Name *
              </label>
              <input
                type="text"
                required
                autoComplete="name"
                maxLength={100}
                placeholder="Full name"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="mt-1 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                inputMode="tel"
                required
                maxLength={24}
                placeholder="10-digit WhatsApp"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="mt-1 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-base sm:text-sm tabular-nums focus:border-[#463f90] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600">
                Date of Birth
              </label>
              <input
                type="date"
                value={subjectDob}
                onChange={(e) => setSubjectDob(e.target.value)}
                className="mt-1 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-base sm:text-sm tabular-nums focus:border-[#463f90] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-zinc-600">
                Service Interest
              </label>
              <select
                value={serviceInterest}
                onChange={(e) => setServiceInterest(e.target.value)}
                className="mt-1 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
              >
                {GURU_KRIPA_SERVICES.map((svc) => (
                  <option key={svc.id} value={svc.title}>
                    {svc.number}. {svc.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600">
                Child / Reading Subject Name
              </label>
              <input
                type="text"
                maxLength={80}
                placeholder="Optional (if reading is for child / family member)"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                className="mt-1 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Inquiry vs Paid Order */}
          <div className="rounded-2xl border border-zinc-200 bg-[#fafafa] p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleOrderTypeChange('inquiry')}
                className={`min-h-[44px] sm:min-h-[40px] rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  orderType === 'inquiry'
                    ? 'border-[#463f90] bg-[#463f90] text-white'
                    : 'border-zinc-300 bg-white text-zinc-700'
                }`}
              >
                Lead / Inquiry Only
              </button>
              <button
                type="button"
                onClick={() => handleOrderTypeChange('report')}
                className={`min-h-[44px] sm:min-h-[40px] rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  orderType === 'report'
                    ? 'border-[#c99e1e] bg-[#c99e1e] text-[#1b1a17]'
                    : 'border-zinc-300 bg-white text-zinc-700'
                }`}
              >
                Paid Report / Session
              </button>
            </div>

            {orderType === 'report' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-600">
                    Payment Method
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                    className="mt-1 w-full min-h-[46px] sm:min-h-[42px] rounded-2xl sm:rounded-full border border-zinc-300 bg-white px-3.5 text-base sm:text-sm"
                  >
                    <option value="paid_upi">Paid via UPI</option>
                    <option value="paid_cash">Paid in Cash</option>
                    <option value="pending">Payment Pending</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={500000}
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="mt-1 w-full min-h-[46px] sm:min-h-[42px] rounded-2xl sm:rounded-full border border-zinc-300 bg-white px-4 text-base sm:text-sm tabular-nums"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Optional Neumerology Private Report Link */}
          <div>
            <label className="block text-xs font-medium text-zinc-600">
              Neumerology Private Report Link <span className="font-normal text-zinc-400">(optional — paste after generating in your software)</span>
            </label>
            <div className="relative mt-1">
              <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="url"
                maxLength={240}
                placeholder="https://numerology-app-psi.vercel.app/..."
                value={neumerologyReportUrl}
                onChange={(e) => setNeumerologyReportUrl(e.target.value)}
                className="w-full min-h-[44px] rounded-full border border-zinc-300 bg-[#fafafa] pl-10 pr-4 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Practitioner Note + Positive-Only Tone Guard */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-medium text-zinc-600">
                Notes for Geitasre / Leena Jain
              </label>
              <button
                type="button"
                disabled={!practitionerNote.trim() || toneChecking}
                onClick={handleCheckTone}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 text-[11px] font-medium text-[#463f90] hover:border-[#463f90] disabled:opacity-45 whitespace-nowrap"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {toneChecking ? 'Checking...' : 'Check Positive Tone'}
              </button>
            </div>
            <input
              type="text"
              maxLength={250}
              placeholder="e.g., Interested in child name analysis + full PDF report"
              value={practitionerNote}
              onChange={(e) => {
                setPractitionerNote(e.target.value);
                if (toneResult) setToneResult(null);
                if (toneError) setToneError('');
              }}
              className="w-full min-h-[44px] rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
            />
            {toneError && <p className="text-xs text-red-700">{toneError}</p>}
            {toneResult && (
              <p className="text-xs text-[#1b1a17] tabular-nums">
                <strong className={toneResult.isPositiveOnly ? 'text-[#463f90]' : 'text-amber-700'}>
                  {toneResult.isPositiveOnly
                    ? 'Positive-Only Verified'
                    : 'Consider gentler wording'}
                </strong>{' '}
                · Positive {Math.round(toneResult.positiveProbability * 100)}% · Plain Language{' '}
                {Math.round(toneResult.plainLanguageProbability * 100)}% · Warmth{' '}
                {toneResult.warmthScore}/100
              </p>
            )}
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}

          {lastSaved && (
            <div className="rounded-2xl border border-[#c99e1e]/40 bg-[#fafafa] p-3.5 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#1b1a17]">
                <Check className="h-4 w-4 text-[#c99e1e]" />
                Saved {lastSaved.parentName} ({lastSaved.serviceInterest})
              </p>
              <a
                href={buildWhatsAppUrl(
                  lastSaved.whatsapp,
                  lastSaved.reportUrl
                    ? `Namaste ${lastSaved.parentName} ji, here is your personalized Guru Krupa report prepared by Geitasre & Leena Jain:\n${lastSaved.reportUrl}`
                    : `Namaste ${lastSaved.parentName} ji! Thank you for connecting with Guru Krupa regarding ${lastSaved.serviceInterest}. We will share your details shortly.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#463f90] px-3.5 text-xs font-medium text-white whitespace-nowrap"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {lastSaved.reportUrl ? 'Send Report on WhatsApp' : 'Say Hello on WhatsApp'}
              </a>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-accent w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium disabled:opacity-50 whitespace-nowrap"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Saving client...' : 'Save client to workspace'}
          </button>
        </form>

        {/* Right: Neumerology Workflow Bridge + Recent Clients */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3">
            <p className="eyebrow">Connected Workflow</p>
            <h3 className="font-display text-2xl font-normal text-[#1b1a17]">
              Neumerology Practice Bridge
            </h3>
            <p className="text-xs leading-relaxed text-zinc-600">
              1. Capture client name, DOB &amp; WhatsApp at the stall here.
              <br />
              2. Copy details with one tap and run the full reading inside{' '}
              <strong className="font-medium text-[#1b1a17]">Neumerology</strong>.
              <br />
              3. Paste the private report link back onto the client record to send via WhatsApp.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={NEUMEROLOGY_WORKSPACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-zinc-300 px-3.5 text-xs font-medium text-[#463f90] hover:border-[#463f90] transition-colors whitespace-nowrap"
              >
                Open Overview
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(NEUMEROLOGY_INTAKE_FORM_URL);
                    setCopiedIntakeLink(true);
                    setTimeout(() => setCopiedIntakeLink(false), 1800);
                  } catch {
                    // Ignore clipboard errors
                  }
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-zinc-300 px-3.5 text-xs font-medium text-zinc-700 hover:border-[#463f90] hover:text-[#463f90] transition-colors whitespace-nowrap"
              >
                {copiedIntakeLink ? <Check className="h-3.5 w-3.5 text-[#463f90]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedIntakeLink ? 'Intake Link Copied' : 'Copy Client Intake Link'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-normal text-[#1b1a17]">
                Recent Clients
              </h3>
              <button
                type="button"
                onClick={onOpenClients}
                className="text-xs font-medium text-[#463f90] hover:underline"
              >
                View all ({leads.length})
              </button>
            </div>

            {recentLeads.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                Clients you capture at the stall will appear here for 1-tap copy into Neumerology.
              </p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1b1a17] truncate">
                        {lead.parentName}
                      </p>
                      <p className="text-xs text-zinc-500 truncate tabular-nums">
                        {[
                          lead.childName || lead.whatsapp,
                          lead.childDob ? `DOB ${lead.childDob}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyForNeumerology(lead)}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full border border-zinc-200 px-3 text-[11px] font-medium text-zinc-700 hover:border-[#463f90] hover:text-[#463f90] whitespace-nowrap"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedId === lead.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
