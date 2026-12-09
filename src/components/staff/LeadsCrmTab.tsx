import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  ExternalLink,
  Gauge,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  Booking,
  KeepsakeReport,
  Lead,
  LeadStage,
  LeadTriageResult,
  PaymentStatus,
  StallSettings,
} from '../../types';
import {
  createKeepsakeReport,
  deleteLeadRecord,
  fetchKeepsakeReport,
  updateLeadRecord,
} from '../../lib/firebase';
import {
  buildNumerologyReportDraft,
  buildVastuReportDraft,
} from '../../lib/numerologyVastu';
import { buildWhatsAppUrl } from '../../lib/whatsapp';
import {
  formatDecisionServiceLabel,
  formatExpertRouteLabel,
  scoreLeadWithDecisions,
} from '../../lib/decisionsClient';

interface LeadsCrmTabProps {
  leads: Lead[];
  bookings: Booking[];
  settings: StallSettings;
  onOpenDelivery: (report: KeepsakeReport, parentName: string, whatsapp: string) => void;
  onQuickBookLead: (lead: Lead) => void;
}

function formatShortTime(ts: Lead['createdAt']): string {
  if (!ts) return 'Just now';
  const date = ts instanceof Date ? ts : 'toDate' in ts ? ts.toDate() : new Date();
  const diffMin = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export const LeadsCrmTab: React.FC<LeadsCrmTabProps> = ({
  leads,
  bookings,
  settings,
  onOpenDelivery,
  onQuickBookLead,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | LeadStage | 'qr'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [triageMap, setTriageMap] = useState<Record<string, LeadTriageResult>>({});
  const [scoringId, setScoringId] = useState<string | null>(null);
  const [triageErrorMap, setTriageErrorMap] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const totalContacts = leads.length;
    const miniReports = leads.filter(
      (l) => l.stage === 'mini_report' || l.stage === 'booked'
    ).length;
    const totalBookings = bookings.length;
    const revenue =
      leads.reduce((sum, l) => sum + (Number(l.amountPaid) || 0), 0) +
      bookings
        .filter((b) => b.status === 'confirmed' || b.status === 'completed')
        .reduce((sum, b) => sum + (Number(b.feeAmount) || 0), 0);
    return { totalContacts, miniReports, totalBookings, revenue };
  }, [leads, bookings]);

  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return leads.filter((lead) => {
      if (stageFilter === 'qr' && lead.source !== 'qr_self_serve') return false;
      if (stageFilter !== 'all' && stageFilter !== 'qr' && lead.stage !== stageFilter)
        return false;
      if (!q) return true;
      return (
        lead.parentName.toLowerCase().includes(q) ||
        lead.whatsapp.toLowerCase().includes(q) ||
        (lead.childName || '').toLowerCase().includes(q)
      );
    });
  }, [leads, searchTerm, stageFilter]);

  const handleStageChange = async (lead: Lead, stage: LeadStage) => {
    setBusyId(lead.id);
    try {
      const updates: Partial<Lead> = { stage };
      if (stage === 'mini_report' && lead.paymentStatus === 'free') {
        updates.paymentStatus = 'paid_upi';
        updates.amountPaid =
          lead.checkType === 'vastu'
            ? settings.vastuReportPrice || 149
            : settings.childReportPrice || 149;
      }
      await updateLeadRecord(lead.id, updates);
    } finally {
      setBusyId(null);
    }
  };

  const handlePaymentChange = async (lead: Lead, paymentStatus: PaymentStatus) => {
    setBusyId(lead.id);
    try {
      const defaultPrice =
        lead.checkType === 'vastu'
          ? settings.vastuReportPrice || 149
          : settings.childReportPrice || 149;
      const amountPaid =
        paymentStatus === 'free' || paymentStatus === 'pending'
          ? 0
          : lead.amountPaid > 0
            ? lead.amountPaid
            : defaultPrice;
      await updateLeadRecord(lead.id, { paymentStatus, amountPaid });
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenOrGenerateKeepsake = async (lead: Lead) => {
    setBusyId(lead.id);
    try {
      if (lead.reportId) {
        const existing = await fetchKeepsakeReport(lead.reportId);
        if (existing) {
          onOpenDelivery(existing, lead.parentName, lead.whatsapp);
          return;
        }
      }
      const tier = lead.stage === 'mini_report' || lead.stage === 'booked' ? 'mini_report' : 'free';
      const draft =
        lead.checkType === 'vastu' && lead.entranceDirection
          ? buildVastuReportDraft(
              lead.entranceDirection,
              `${lead.parentName}’s Home`,
              tier,
              lead.notes || ''
            )
          : buildNumerologyReportDraft(
              lead.childName || lead.parentName,
              lead.childDob,
              tier,
              lead.notes || ''
            );
      const reportId = await createKeepsakeReport(draft);
      await updateLeadRecord(lead.id, { reportId });
      onOpenDelivery({ id: reportId, ...draft }, lead.parentName, lead.whatsapp);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (leadId: string) => {
    setBusyId(leadId);
    try {
      await deleteLeadRecord(leadId);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleScoreLead = async (lead: Lead) => {
    setScoringId(lead.id);
    setTriageErrorMap((prev) => {
      const next = { ...prev };
      delete next[lead.id];
      return next;
    });
    try {
      const result = await scoreLeadWithDecisions(lead);
      setTriageMap((prev) => ({ ...prev, [lead.id]: result }));
    } catch (err) {
      setTriageErrorMap((prev) => ({
        ...prev,
        [lead.id]:
          err instanceof Error ? err.message : 'Unable to score lead right now.',
      }));
    } finally {
      setScoringId(null);
    }
  };

  const pct = (val: number, target: number) =>
    Math.min(100, Math.round((val / Math.max(1, target)) * 100));

  return (
    <div className="space-y-6">
      {/* Carnival Funnel Progress KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-4">
          <p className="text-xs text-[#7D5A3C]">Contacts Captured</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#2F1758] tabular-nums">
            {stats.totalContacts}{' '}
            <span className="text-sm font-sans font-normal text-[#7D5A3C]">
              / {settings.targetContacts}
            </span>
          </p>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#7D5A3C]/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2F1758]"
              style={{ width: `${pct(stats.totalContacts, settings.targetContacts)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-4">
          <p className="text-xs text-[#7D5A3C]">Mini-Reports Issued</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#2F1758] tabular-nums">
            {stats.miniReports}{' '}
            <span className="text-sm font-sans font-normal text-[#7D5A3C]">
              / {settings.targetMiniReports}
            </span>
          </p>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#7D5A3C]/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C9A84C]"
              style={{ width: `${pct(stats.miniReports, settings.targetMiniReports)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-4">
          <p className="text-xs text-[#7D5A3C]">Consultations Booked</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#2F1758] tabular-nums">
            {stats.totalBookings}{' '}
            <span className="text-sm font-sans font-normal text-[#7D5A3C]">
              / {settings.targetBookings}
            </span>
          </p>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#7D5A3C]/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#7B4FC4]"
              style={{ width: `${pct(stats.totalBookings, settings.targetBookings)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-4">
          <p className="text-xs text-[#7D5A3C]">Recorded Revenue</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#2F1758] tabular-nums">
            ₹{stats.revenue.toLocaleString('en-IN')}
          </p>
          <p className="mt-2 text-xs text-[#7D5A3C] tabular-nums">
            {settings.stallFee > 0
              ? `Net vs ₹${settings.stallFee} fee: ₹${(stats.revenue - settings.stallFee).toLocaleString('en-IN')}`
              : 'Set stall fee in Settings for ROI'}
          </p>
        </div>
      </div>

      {/* Search & Interactive Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D5A3C]" />
          <input
            type="search"
            placeholder="Search parent, child name, or WhatsApp..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-[#FAF7F2] pl-10 pr-4 text-sm focus:border-[#7B4FC4] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#FAF7F2] p-1 border border-[#7D5A3C]/15">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'free_check', label: 'Free Check' },
              { id: 'mini_report', label: 'Mini-Report' },
              { id: 'booked', label: 'Booked' },
              { id: 'qr', label: 'QR Scans' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStageFilter(tab.id)}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                stageFilter === tab.id
                  ? 'bg-[#2F1758] text-[#F5EFE6]'
                  : 'text-[#7D5A3C] hover:text-[#1A1A2E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Leads List */}
      {filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#7D5A3C]/30 bg-[#FAF7F2] p-10 text-center">
          <p className="font-display text-2xl font-bold text-[#2F1758]">No contacts match yet</p>
          <p className="mt-1 text-sm text-[#7D5A3C]">
            Use the Quick Check tab at your stall—or let parents scan your QR code—and leads will appear here live.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#7D5A3C]/15 rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2]">
          {filteredLeads.map((lead) => {
            const isBusy = busyId === lead.id;
            const readingSummary =
              lead.checkType === 'vastu'
                ? `${lead.entranceDirection || 'Home'} Entrance Vastu`
                : lead.childName
                  ? `${lead.childName}${lead.luckyNumber ? ` · #${lead.luckyNumber}` : ''}`
                  : 'Numerology Check';

            return (
              <div
                key={lead.id}
                className="p-4 sm:p-5 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="text-base font-semibold text-[#1A1A2E]">
                      {lead.parentName}
                    </h3>
                    <span className="text-xs text-[#7D5A3C] tabular-nums">
                      {lead.whatsapp}
                    </span>
                  </div>
                  <p className="text-xs text-[#7D5A3C] tabular-nums">
                    {readingSummary} · {lead.source === 'qr_self_serve' ? 'QR Self-Serve' : 'Stall Walk-Up'} · {formatShortTime(lead.createdAt)}
                    {lead.amountPaid > 0 ? ` · ₹${lead.amountPaid}` : ''}
                  </p>
                  {lead.notes && (
                    <p className="text-xs text-[#1A1A2E]/75 italic">“{lead.notes}”</p>
                  )}
                  {triageErrorMap[lead.id] && (
                    <p className="text-xs text-red-700">{triageErrorMap[lead.id]}</p>
                  )}
                  {triageMap[lead.id] && (
                    <p className="text-xs text-[#2F1758] tabular-nums pt-0.5">
                      <strong className="font-semibold">
                        Priority {triageMap[lead.id].readinessScore}/100
                      </strong>{' '}
                      · Suggested: {formatDecisionServiceLabel(triageMap[lead.id].bestService)} ·
                      Route: {formatExpertRouteLabel(triageMap[lead.id].expertRoute)}
                      {triageMap[lead.id].sameDayPriority >= 0.65
                        ? ` · Same-Day Follow-Up (${Math.round(triageMap[lead.id].sameDayPriority * 100)}%)`
                        : ''}
                    </p>
                  )}
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Stage for ${lead.parentName}`}
                    disabled={isBusy}
                    value={lead.stage}
                    onChange={(e) => handleStageChange(lead, e.target.value as LeadStage)}
                    className="min-h-[40px] rounded-xl border border-[#7D5A3C]/25 bg-white px-2.5 text-xs font-medium text-[#2F1758]"
                  >
                    <option value="new">New Lead</option>
                    <option value="free_check">Free Check</option>
                    <option value="mini_report">Mini-Report</option>
                    <option value="booked">Booked</option>
                  </select>

                  <select
                    aria-label={`Payment for ${lead.parentName}`}
                    disabled={isBusy}
                    value={lead.paymentStatus}
                    onChange={(e) =>
                      handlePaymentChange(lead, e.target.value as PaymentStatus)
                    }
                    className="min-h-[40px] rounded-xl border border-[#7D5A3C]/25 bg-white px-2.5 text-xs text-[#1A1A2E]"
                  >
                    <option value="free">Free</option>
                    <option value="pending">Pending ₹</option>
                    <option value="paid_upi">Paid UPI</option>
                    <option value="paid_cash">Paid Cash</option>
                  </select>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleOpenOrGenerateKeepsake(lead)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2F1758] px-3 text-xs font-medium text-[#F5EFE6] whitespace-nowrap disabled:opacity-50"
                  >
                    <QrCode className="h-3.5 w-3.5 text-[#C9A84C]" />
                    Deliver Card
                  </button>

                  <button
                    type="button"
                    disabled={scoringId === lead.id}
                    onClick={() => handleScoreLead(lead)}
                    title="Score lead readiness and suggested expert"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C9A84C]/55 bg-white px-3 text-xs font-medium text-[#2F1758] hover:bg-[#F5EFE6] disabled:opacity-50 whitespace-nowrap"
                  >
                    <Gauge className="h-3.5 w-3.5 text-[#7B4FC4]" />
                    {scoringId === lead.id ? 'Scoring...' : 'Score Priority'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onQuickBookLead(lead)}
                    title="Create booking for this parent"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-xs font-medium text-[#2F1758] hover:bg-[#F5EFE6] whitespace-nowrap"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Book
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      lead.whatsapp,
                      `Namaste ${lead.parentName} ji! Warm regards from Guru Kripa.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Message ${lead.parentName} on WhatsApp`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#7D5A3C]/25 bg-white text-[#2F1758] hover:bg-[#F5EFE6]"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>

                  {confirmDeleteId === lead.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(lead.id)}
                        className="min-h-[40px] rounded-xl bg-red-700 px-3 text-xs font-medium text-white"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[40px] rounded-xl border border-[#7D5A3C]/25 px-2.5 text-xs text-[#7D5A3C]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(lead.id)}
                      aria-label={`Remove ${lead.parentName}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#7D5A3C] hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
