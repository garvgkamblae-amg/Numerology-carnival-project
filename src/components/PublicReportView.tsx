import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, Share2 } from 'lucide-react';
import type { KeepsakeReport, StallSettings } from '../types';
import { fetchKeepsakeReport } from '../lib/firebase';
import { downloadOrShareKeepsakePng } from '../lib/keepsakeCanvas';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { KeepsakeCard } from './KeepsakeCard';
import { LotusLogo } from './LotusLogo';

interface PublicReportViewProps {
  reportId: string;
  settings: StallSettings;
  onBackHome: () => void;
}

export const PublicReportView: React.FC<PublicReportViewProps> = ({
  reportId,
  settings,
  onBackHome,
}) => {
  const [report, setReport] = useState<KeepsakeReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchKeepsakeReport(reportId)
      .then((data) => {
        if (!active) return;
        if (!data) setError('We could not find a keepsake card for this link.');
        else setReport(data);
      })
      .catch(() => {
        if (active) setError('Unable to load this keepsake card right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reportId]);

  const handleSave = async (preferShare: boolean) => {
    if (!report) return;
    setExporting(true);
    try {
      await downloadOrShareKeepsakePng(report, settings, preferShare);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1A1A2E] px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="no-print flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#2F1758] hover:text-[#7B4FC4]"
          >
            <ArrowLeft className="h-4 w-4" />
            GK Consultation &amp; Services
          </button>
          <span className="text-xs text-[#7D5A3C]">Personal Keepsake</span>
        </div>

        {loading ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-8 text-center">
            <LotusLogo size={52} logoDataUrl={settings.logoDataUrl} />
            <p className="mt-4 text-sm text-[#7D5A3C]">Opening your keepsake...</p>
          </div>
        ) : error || !report ? (
          <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-8 text-center">
            <LotusLogo size={48} logoDataUrl={settings.logoDataUrl} className="mx-auto" />
            <h1 className="mt-4 font-display text-2xl font-bold text-[#2F1758]">
              Keepsake Not Found
            </h1>
            <p className="mt-2 text-sm text-[#7D5A3C]">{error}</p>
            <button
              type="button"
              onClick={onBackHome}
              className="mt-5 inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#2F1758] px-5 py-2.5 text-sm font-medium text-[#F5EFE6]"
            >
              Return to GK Consultation &amp; Services
            </button>
          </div>
        ) : (
          <>
            <KeepsakeCard report={report} settings={settings} />

            <div className="no-print space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleSave(false)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-4 py-3 text-sm font-medium text-[#F5EFE6] disabled:opacity-50 whitespace-nowrap"
                >
                  <Download className="h-4 w-4 text-[#C9A84C]" />
                  {exporting ? 'Saving...' : 'Save Card (PNG)'}
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleSave(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#2F1758]/25 bg-white px-4 py-3 text-sm font-medium text-[#2F1758] disabled:opacity-50 whitespace-nowrap"
                >
                  <Share2 className="h-4 w-4" />
                  Share Card
                </button>
              </div>

              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Namaste GK Consultation & Services (Guru Krupa)! Thank you for ${report.recipientLabel}'s keepsake card (${report.headlineValue}). I'd love to learn more about a full consultation.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#C9A84C]/60 bg-[#FAF7F2] px-4 py-3 text-sm font-medium text-[#2F1758] hover:bg-white whitespace-nowrap"
              >
                <ExternalLink className="h-4 w-4 text-[#7D5A3C]" />
                Book Full Consultation on WhatsApp
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
