import React, { useMemo, useState } from 'react';
import { Check, Clock, ExternalLink } from 'lucide-react';
import type { Lead, StallSettings } from '../../types';
import { updateLeadRecord } from '../../lib/firebase';
import {
  buildWhatsAppUrl,
  composeFollowUpMessage,
  type FollowUpStage,
} from '../../lib/whatsapp';

interface FollowUpQueueTabProps {
  leads: Lead[];
  settings: StallSettings;
}

function getHoursElapsed(ts: Lead['createdAt']): number {
  if (!ts) return 0;
  const date = ts instanceof Date ? ts : 'toDate' in ts ? ts.toDate() : new Date();
  return Math.max(0, (Date.now() - date.getTime()) / 3600000);
}

export const FollowUpQueueTab: React.FC<FollowUpQueueTabProps> = ({
  leads,
  settings,
}) => {
  const [selectedStage, setSelectedStage] = useState<FollowUpStage>('day0');
  const [busyId, setBusyId] = useState<string | null>(null);

  const stageCounts = useMemo(() => {
    const day0Pending = leads.filter((l) => !l.followUpDay0SentAt).length;
    const h48Pending = leads.filter((l) => !l.followUp48hSentAt).length;
    const day7Pending = leads.filter((l) => !l.followUpDay7SentAt).length;
    return { day0Pending, h48Pending, day7Pending };
  }, [leads]);

  const sortedLeads = useMemo(() => {
    return [...leads].sort((a, b) => {
      const aSent =
        selectedStage === 'day0'
          ? Boolean(a.followUpDay0SentAt)
          : selectedStage === '48h'
            ? Boolean(a.followUp48hSentAt)
            : Boolean(a.followUpDay7SentAt);
      const bSent =
        selectedStage === 'day0'
          ? Boolean(b.followUpDay0SentAt)
          : selectedStage === '48h'
            ? Boolean(b.followUp48hSentAt)
            : Boolean(b.followUpDay7SentAt);
      if (aSent !== bSent) return aSent ? 1 : -1;
      return getHoursElapsed(b.createdAt) - getHoursElapsed(a.createdAt);
    });
  }, [leads, selectedStage]);

  const handleMarkSent = async (lead: Lead, stage: FollowUpStage) => {
    setBusyId(`${lead.id}-${stage}`);
    const nowIso = new Date().toISOString();
    try {
      if (stage === 'day0') await updateLeadRecord(lead.id, { followUpDay0SentAt: nowIso });
      else if (stage === '48h') await updateLeadRecord(lead.id, { followUp48hSentAt: nowIso });
      else await updateLeadRecord(lead.id, { followUpDay7SentAt: nowIso });
    } finally {
      setBusyId(null);
    }
  };

  const stageMeta: Record<
    FollowUpStage,
    { label: string; subtitle: string; recommendedHours: number; pending: number }
  > = {
    day0: {
      label: 'Same Day (Day 0)',
      subtitle: 'Warm thank-you + private Neumerology report link or inquiry recap',
      recommendedHours: 0,
      pending: stageCounts.day0Pending,
    },
    '48h': {
      label: '48 Hours (Day 2)',
      subtitle: 'Helpful follow-up + gentle invite for report walkthrough or session',
      recommendedHours: 48,
      pending: stageCounts.h48Pending,
    },
    day7: {
      label: '7 Days (Week 1)',
      subtitle: 'Personal check-in + priority consultation slots with Geetha Sree & Leena Jain',
      recommendedHours: 168,
      pending: stageCounts.day7Pending,
    },
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2F1758]">
          WhatsApp Follow-Up Sequence
        </h2>
        <p className="text-xs text-[#7D5A3C]">
          Pre-personalized Day 0, 48-Hour, and 7-Day follow-ups—tap once to open WhatsApp and mark sent.
        </p>
      </div>

      {/* 3-Touch Sequence Selector */}
      <div className="grid gap-3 sm:grid-cols-3">
        {(['day0', '48h', 'day7'] as const).map((st) => {
          const meta = stageMeta[st];
          const active = selectedStage === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStage(st)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                  : 'border-[#7D5A3C]/20 bg-[#FAF7F2] text-[#1A1A2E] hover:border-[#7B4FC4]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{meta.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-[#C9A84C]' : 'text-[#7D5A3C]'
                  }`}
                >
                  {meta.pending} to send
                </span>
              </div>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  active ? 'text-[#F5EFE6]/80' : 'text-[#7D5A3C]'
                }`}
              >
                {meta.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {sortedLeads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#7D5A3C]/30 bg-[#FAF7F2] p-10 text-center">
          <p className="font-display text-2xl font-bold text-[#2F1758]">
            No leads in queue yet
          </p>
          <p className="mt-1 text-sm text-[#7D5A3C]">
            Every parent captured at the stall or via QR will appear here with personalized WhatsApp scripts.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#7D5A3C]/15 rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2]">
          {sortedLeads.map((lead) => {
            const sentAt =
              selectedStage === 'day0'
                ? lead.followUpDay0SentAt
                : selectedStage === '48h'
                  ? lead.followUp48hSentAt
                  : lead.followUpDay7SentAt;
            const elapsed = getHoursElapsed(lead.createdAt);
            const isDue = !sentAt && elapsed >= stageMeta[selectedStage].recommendedHours;
            const message = composeFollowUpMessage(lead, selectedStage, settings);
            const waHref = buildWhatsAppUrl(lead.whatsapp, message);
            const isBusy = busyId === `${lead.id}-${selectedStage}`;

            return (
              <div
                key={lead.id}
                className="p-4 sm:p-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1 min-w-0 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className="text-base font-semibold text-[#1A1A2E]">
                      {lead.parentName}
                    </h3>
                    <span className="text-xs text-[#7D5A3C] tabular-nums">
                      {lead.whatsapp}
                    </span>
                    <span className="text-xs text-[#7D5A3C]">·</span>
                    <span className="text-xs font-medium text-[#2F1758]">
                      {sentAt
                        ? 'Sent'
                        : isDue
                          ? 'Ready to send'
                          : `Scheduled in ${Math.max(1, Math.ceil(stageMeta[selectedStage].recommendedHours - elapsed))}h`}
                    </span>
                  </div>
                  <p className="text-xs text-[#7D5A3C] line-clamp-2">
                    {message.replace(/\n+/g, ' ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (!sentAt) {
                        void handleMarkSent(lead, selectedStage);
                      }
                    }}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-medium whitespace-nowrap ${
                      sentAt
                        ? 'border border-[#7D5A3C]/25 bg-white text-[#7D5A3C]'
                        : 'bg-[#2F1758] text-[#F5EFE6]'
                    }`}
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#C9A84C]" />
                    {sentAt ? 'Re-open WhatsApp' : 'Send on WhatsApp'}
                  </a>

                  {!sentAt ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleMarkSent(lead, selectedStage)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-xs font-medium text-[#2F1758] whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Sent
                    </button>
                  ) : (
                    <span className="inline-flex min-h-[42px] items-center gap-1 px-2 text-xs text-[#7D5A3C]">
                      <Clock className="h-3.5 w-3.5" />
                      Logged
                    </span>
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
