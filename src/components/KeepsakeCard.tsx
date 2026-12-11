import React from 'react';
import type { KeepsakeReport, StallSettings } from '../types';
import { LotusLogo } from './LotusLogo';

interface KeepsakeCardProps {
  report: KeepsakeReport;
  settings: StallSettings;
  compact?: boolean;
}

export const KeepsakeCard: React.FC<KeepsakeCardProps> = ({
  report,
  settings,
  compact = false,
}) => {
  const isMiniReport = report.tier === 'mini_report';
  const isNumerology = report.reportType === 'numerology';

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#2F1758] to-[#1A1A2E] p-3 sm:p-4 text-[#F5EFE6]">
      <div className="rounded-xl border border-[#C9A84C]/50 p-4 sm:p-6">
        {/* Top brand seal */}
        <div className="flex flex-col items-center text-center">
          <LotusLogo size={compact ? 42 : 52} logoDataUrl={settings.logoDataUrl} />
          <div className="mt-2 font-display text-xl sm:text-2xl font-bold tracking-wide text-[#F5EFE6]">
            GK Consultation &amp; Services
          </div>
          <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E7CB78]">
            By Guru Krupa
          </div>
          <div className="mt-0.5 text-xs font-light tracking-wide text-[#C9A84C]">
            Ancient wisdom. Modern clarity.
          </div>
        </div>

        {/* Inner Ivory Parchment Sheet */}
        <div className="mt-5 rounded-xl border border-[#C9A84C]/70 bg-[#F5EFE6] p-5 sm:p-6 text-[#1A1A2E]">
          <div className="text-center">
            <p className="text-xs font-medium tracking-wide text-[#7D5A3C]">
              {isMiniReport
                ? isNumerology
                  ? 'Personalized Child Mini-Report'
                  : 'Home Entrance Vastu Mini-Report'
                : isNumerology
                  ? 'Child Lucky Number Keepsake'
                  : 'Home Entrance Harmony Check'}
            </p>
            <h3 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#1A1A2E]">
              {report.recipientLabel}
            </h3>
            <p className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#2F1758] tabular-nums">
              {report.headlineValue} <span className="text-[#C9A84C]">·</span> {report.archetypeTitle}
            </p>
          </div>

          <div className="mx-auto my-4 h-px w-24 bg-[#C9A84C]/70" />

          {/* 3 Positive Traits */}
          <div className="text-center">
            <p className="text-xs text-[#7D5A3C]">Positive Strengths</p>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#2F1758]">
              {report.traits.join(' · ')}
            </p>
          </div>

          {/* Learning / Harmony Rhythm */}
          {report.learningOrHarmonyNote && (
            <div className="mt-5 border-t border-[#7D5A3C]/15 pt-4">
              <p className="text-xs font-medium text-[#7D5A3C]">
                {isNumerology ? 'Natural Learning Rhythm' : 'Entrance Energy Signature'}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#1A1A2E]/90">
                {report.learningOrHarmonyNote}
              </p>
            </div>
          )}

          {/* Mini-Report Deeper Guidance (Study Zone / Entrance Tip + Color) */}
          {isMiniReport ? (
            <>
              {report.studyOrEntranceTip && (
                <div className="mt-4 border-t border-[#7D5A3C]/15 pt-4">
                  <p className="text-xs font-medium text-[#7D5A3C]">
                    {isNumerology ? 'Study-Zone & Daily Harmony Tip' : 'Gentle Practical Enhancement'}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#1A1A2E]/90">
                    {report.studyOrEntranceTip}
                  </p>
                </div>
              )}

              {(report.luckyColorName || report.luckyDay) && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#2F1758]/[0.05] px-4 py-3 text-xs sm:text-sm">
                  {report.luckyColorName && (
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-4 w-4 rounded-full border border-[#1A1A2E]/20 shrink-0"
                        style={{ backgroundColor: report.luckyColorHex || '#C9A84C' }}
                        aria-hidden="true"
                      />
                      <span className="text-[#7D5A3C]">Color:</span>
                      <span className="font-medium text-[#1A1A2E]">{report.luckyColorName}</span>
                    </div>
                  )}
                  {report.luckyDay && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#7D5A3C]">
                        {isNumerology ? 'Favorable Day:' : 'Accent:'}
                      </span>
                      <span className="font-medium text-[#1A1A2E]">{report.luckyDay}</span>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-[#C9A84C]/80 bg-[#FAF7F2] px-4 py-3 text-center">
              <p className="text-xs font-medium text-[#2F1758]">
                Mini-Report adds Study-Zone Direction, Harmonious Color & Personalized Tip
              </p>
              <p className="mt-0.5 text-xs text-[#7D5A3C]">
                {settings.showPricesPublicly
                  ? `Available at stall for ₹${isNumerology ? settings.childReportPrice : settings.vastuReportPrice}`
                  : settings.priceDisplayLabel || 'Ask at the Guru Krupa stall'}
              </p>
            </div>
          )}

          {/* Affirmation */}
          <div className="mt-5 border-t border-[#7D5A3C]/15 pt-4 text-center">
            <p className="font-display text-lg sm:text-xl italic font-semibold text-[#2F1758]">
              “{report.affirmation}”
            </p>
            {report.practitionerNote && (
              <p className="mt-2 text-xs text-[#7D5A3C]">
                Practitioner note: {report.practitionerNote}
              </p>
            )}
          </div>
        </div>

        {/* Footer line */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#F5EFE6]/75">
          <span>{settings.carnivalName}</span>
          {settings.whatsappNumber && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">WhatsApp {settings.whatsappNumber}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
