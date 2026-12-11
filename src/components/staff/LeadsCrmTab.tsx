import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  Gauge,
  Link2,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  Booking,
  Lead,
  LeadStage,
  LeadTriageResult,
  PaymentStatus,
  StallSettings,
} from '../../types';
import { deleteLeadRecord, updateLeadRecord } from '../../lib/firebase';
import {
  buildWhatsAppUrl,
  extractNeumerologyReportUrl,
  validateHttpUrl,
} from '../../lib/whatsapp';
import {
  formatDecisionServiceLabel,
  formatExpertRouteLabel,
  scoreLeadWithDecisions,
} from '../../lib/decisionsClient';

interface LeadsCrmTabProps {
  leads: Lead[];
  bookings: Booking[];
  settings: StallSettings;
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
  onQuickBookLead,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | LeadStage>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [linkDraft, setLinkDraft] = useState('');
  const [linkError, setLinkError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [triageMap, setTriageMap] = useState<Record<string, LeadTriageResult>>({});
  const [scoringId, setScoringId] = useState<string | null>(null);
  const [triageErrorMap, setTriageErrorMap] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const totalContacts = leads.length;
    const reportsIssued = leads.filter(
      (l) => l.stage === 'mini_report' || l.stage === 'booked'
    ).length;
    const totalBookings = bookings.length;
    const revenue =
      leads.reduce((sum, l) => sum + (Number(l.amountPaid) || 0), 0) +
      bookings
        .filter((b) => b.status === 'confirmed' || b.status === 'completed')
        .reduce((sum, b) => sum + (Number(b.feeAmount) || 0), 0);
    return { totalContacts, reportsIssued, totalBookings, revenue };
  }, [leads, bookings]);

  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return leads.filter((lead) => {
      if (stageFilter !== 'all' && lead.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        lead.parentName.toLowerCase().includes(q) ||
        lead.whatsapp.toLowerCase().includes(q) ||
        (lead.childName || '').toLowerCase().includes(q) ||
        (lead.notes || '').toLowerCase().includes(q)
      );
    });
  }, [leads, searchTerm, stageFilter]);

  const handleStageChange = async (lead: Lead, stage: LeadStage) => {
    setBusyId(lead.id);
    try {
      const updates: Partial<Lead> = { stage };
      if (stage === 'mini_report' && lead.paymentStatus === 'free') {
        updates.paymentStatus = 'paid_upi';
        updates.amountPaid = settings.childReportPrice || 149;
      }
      await updateLeadRecord(lead.id, updates);
    } finally {
      setBusyId(null);
    }
  };

  const handlePaymentChange = async (lead: Lead, paymentStatus: PaymentStatus) => {
    setBusyId(lead.id);
    try {
      const defaultPrice = settings.childReportPrice || 149;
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

  const handleSaveReportLink = async (lead: Lead) => {
    const trimmed = linkDraft.trim();
    const safeUrl = trimmed ? validateHttpUrl(trimmed) : '';
    if (trimmed && !safeUrl) {
      setLinkError('Please enter a valid https:// report link.');
      return;
    }
    setLinkError('');
    setBusyId(lead.id);
    try {
      const cleanedNotes = (lead.notes || '')
        .replace(/Report:\s*https?:\/\/\S+/gi, '')
        .replace(/\s*\|\s*\|/g, ' |')
        .replace(/^\s*\|\s*|\s*\|\s*$/g, '')
        .trim();
      const nextNotes = safeUrl
        ? [cleanedNotes, `Report: ${safeUrl}`].filter(Boolean).join(' | ').slice(0, 500)
        : cleanedNotes;
      await updateLeadRecord(lead.id, { notes: nextNotes });
      setLinkingId(null);
      setLinkDraft('');
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyForNeumerology = async (lead: Lead) => {
    const text = [
      `Client: ${lead.parentName}`,
      lead.childName ? `Subject: ${lead.childName}` : '',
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
      // Ignore clipboard failures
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Client Directory</p>
          <h2 className="mt-1 font-display text-3xl font-light text-[#1b1a17]">
            Clients &amp; Carnival Leads
          </h2>
          <p className="text-xs text-zinc-500 tabular-nums">
            {stats.totalContacts} contacts · {stats.reportsIssued} reports · {stats.totalBookings} bookings · ₹{stats.revenue.toLocaleString('en-IN')} recorded
          </p>
        </div>
      </div>

      {/* Search & Stage Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            placeholder="Search client, subject name, WhatsApp, or notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-h-[42px] rounded-full border border-zinc-300 bg-white pl-10 pr-4 text-sm focus:border-[#463f90] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-zinc-200 bg-white p-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'new', label: 'New' },
              { id: 'mini_report', label: 'Report Ordered' },
              { id: 'booked', label: 'Booked' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStageFilter(tab.id)}
              className={`min-h-[34px] rounded-full px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                stageFilter === tab.id
                  ? 'bg-[#463f90] text-white'
                  : 'text-zinc-600 hover:text-[#1b1a17]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <p className="font-display text-2xl font-light text-[#1b1a17]">
            No clients match yet
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Add walk-in contacts from Overview and attach their Neumerology report links here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/90 bg-white">
          {filteredLeads.map((lead) => {
            const isBusy = busyId === lead.id;
            const reportUrl = extractNeumerologyReportUrl(lead.notes);
            const displayNotes = (lead.notes || '')
              .replace(/Report:\s*https?:\/\/\S+/gi, '')
              .replace(/\s*\|\s*$/g, '')
              .trim();

            return (
              <div
                key={lead.id}
                className="p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h3 className="text-base font-medium text-[#1b1a17]">
                        {lead.parentName}
                      </h3>
                      <span className="text-xs text-zinc-500 tabular-nums">
                        {lead.whatsapp}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 tabular-nums">
                      {lead.childName ? `Subject: ${lead.childName}` : 'Client Inquiry'}
                      {lead.childDob ? ` · DOB ${lead.childDob}` : ''}
                      {' · '}
                      {formatShortTime(lead.createdAt)}
                      {lead.amountPaid > 0 ? ` · ₹${lead.amountPaid}` : ''}
                    </p>
                    {displayNotes && (
                      <p className="text-xs text-zinc-600">{displayNotes}</p>
                    )}
                    {reportUrl && (
                      <p className="text-xs text-[#463f90] truncate">
                        Neumerology Report:{' '}
                        <a
                          href={reportUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          {reportUrl}
                        </a>
                      </p>
                    )}
                    {triageErrorMap[lead.id] && (
                      <p className="text-xs text-red-700">{triageErrorMap[lead.id]}</p>
                    )}
                    {triageMap[lead.id] && (
                      <p className="text-xs text-[#463f90] tabular-nums pt-0.5">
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
                      className="min-h-[38px] rounded-full border border-zinc-300 bg-[#fafafa] px-3 text-xs font-medium text-[#1b1a17]"
                    >
                      <option value="new">New Lead</option>
                      <option value="free_check">Contacted</option>
                      <option value="mini_report">Report Ordered</option>
                      <option value="booked">Booked</option>
                    </select>

                    <select
                      aria-label={`Payment for ${lead.parentName}`}
                      disabled={isBusy}
                      value={lead.paymentStatus}
                      onChange={(e) =>
                        handlePaymentChange(lead, e.target.value as PaymentStatus)
                      }
                      className="min-h-[38px] rounded-full border border-zinc-300 bg-[#fafafa] px-3 text-xs text-[#1b1a17]"
                    >
                      <option value="free">Inquiry</option>
                      <option value="pending">Pending ₹</option>
                      <option value="paid_upi">Paid UPI</option>
                      <option value="paid_cash">Paid Cash</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleCopyForNeumerology(lead)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-[#463f90] hover:text-[#463f90] whitespace-nowrap"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedId === lead.id ? 'Copied' : 'Copy'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLinkError('');
                        if (linkingId === lead.id) {
                          setLinkingId(null);
                        } else {
                          setLinkingId(lead.id);
                          setLinkDraft(reportUrl || '');
                        }
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-[#463f90] hover:border-[#463f90] whitespace-nowrap"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      {reportUrl ? 'Edit Link' : 'Attach Report'}
                    </button>

                    <button
                      type="button"
                      disabled={scoringId === lead.id}
                      onClick={() => handleScoreLead(lead)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#c99e1e]/55 bg-white px-3 text-xs font-medium text-[#1b1a17] hover:border-[#c99e1e] disabled:opacity-50 whitespace-nowrap"
                    >
                      <Gauge className="h-3.5 w-3.5 text-[#463f90]" />
                      {scoringId === lead.id ? 'Scoring...' : 'Priority'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onQuickBookLead(lead)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-[#1b1a17] hover:border-[#463f90] whitespace-nowrap"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Book
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        lead.whatsapp,
                        reportUrl
                          ? `Namaste ${lead.parentName} ji, here is your personalized Guru Krupa report from Geitasre & Leena Jain:\n${reportUrl}`
                          : `Namaste ${lead.parentName} ji! Warm regards from Guru Krupa.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Message ${lead.parentName} on WhatsApp`}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#463f90] px-3 text-xs font-medium text-white whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {reportUrl ? 'Send Report' : 'WhatsApp'}
                    </a>

                    {confirmDeleteId === lead.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(lead.id)}
                          className="min-h-[36px] rounded-full bg-red-700 px-3 text-xs font-medium text-white"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] rounded-full border border-zinc-300 px-2.5 text-xs text-zinc-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(lead.id)}
                        aria-label={`Remove ${lead.parentName}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Neumerology Report Link Drawer */}
                {linkingId === lead.id && (
                  <div className="space-y-2 rounded-2xl border border-zinc-200 bg-[#fafafa] p-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="url"
                        placeholder="Paste private report link from numerology-app-psi.vercel.app..."
                        value={linkDraft}
                        onChange={(e) => {
                          setLinkDraft(e.target.value);
                          if (linkError) setLinkError('');
                        }}
                        className="flex-1 min-h-[38px] rounded-full border border-zinc-300 bg-white px-4 text-xs focus:border-[#463f90] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSaveReportLink(lead)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#463f90] px-4 text-xs font-medium text-white whitespace-nowrap"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save Link
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLinkingId(null);
                            setLinkError('');
                          }}
                          className="min-h-[38px] rounded-full border border-zinc-300 px-3 text-xs text-zinc-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    {linkError && <p className="text-xs text-red-700 px-1">{linkError}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
