import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Printer, QrCode, Share2, X } from 'lucide-react';
import type { KeepsakeReport, StallSettings } from '../types';
import { KeepsakeCard } from './KeepsakeCard';
import { QrCodeCanvas } from './QrCodeCanvas';
import {
  buildWhatsAppUrl,
  composeReportDeliveryMessage,
  getReportShareUrl,
} from '../lib/whatsapp';
import { downloadOrShareKeepsakePng } from '../lib/keepsakeCanvas';

interface ReportDeliverySheetProps {
  report: KeepsakeReport;
  parentName: string;
  parentWhatsapp: string;
  settings: StallSettings;
  onClose: () => void;
}

export const ReportDeliverySheet: React.FC<ReportDeliverySheetProps> = ({
  report,
  parentName,
  parentWhatsapp,
  settings,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'qr' | 'card'>('qr');
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const shareUrl = getReportShareUrl(report.id);
  const whatsappText = composeReportDeliveryMessage(report, parentName, settings);
  const whatsappHref = buildWhatsAppUrl(parentWhatsapp, whatsappText);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusMessage('Copy blocked by browser—use QR or WhatsApp below.');
    }
  };

  const handleExportPng = async (preferShare: boolean) => {
    setExporting(true);
    setStatusMessage('');
    try {
      const mode = await downloadOrShareKeepsakePng(report, settings, preferShare);
      setStatusMessage(
        mode === 'shared'
          ? 'Shared keepsake card image.'
          : 'Saved high-res keepsake PNG to device.'
      );
    } catch {
      setStatusMessage('Could not export image on this browser.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1A1A2E]/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Deliver Keepsake Report"
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FAF7F2] text-[#1A1A2E] border border-[#C9A84C]/30 shadow-2xl">
        {/* Grab handle on mobile */}
        <div className="sm:hidden flex justify-center pt-3">
          <div className="h-1.5 w-10 rounded-full bg-[#7D5A3C]/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#7D5A3C]/15 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-[#2F1758] truncate">
              Deliver Keepsake Card
            </h2>
            <p className="text-xs text-[#7D5A3C] truncate">
              {report.recipientLabel} · {report.headlineValue} ·{' '}
              {report.tier === 'mini_report' ? 'Paid Mini-Report' : 'Free Check'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delivery sheet"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#7D5A3C] hover:bg-[#7D5A3C]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode toggle */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F5EFE6] p-1 border border-[#7D5A3C]/15">
            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap flex items-center justify-center gap-2 ${
                activeTab === 'qr'
                  ? 'bg-[#2F1758] text-[#F5EFE6]'
                  : 'text-[#7D5A3C] hover:text-[#1A1A2E]'
              }`}
            >
              <QrCode className="h-4 w-4" />
              Scan-to-Take QR
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('card')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap flex items-center justify-center gap-2 ${
                activeTab === 'card'
                  ? 'bg-[#2F1758] text-[#F5EFE6]'
                  : 'text-[#7D5A3C] hover:text-[#1A1A2E]'
              }`}
            >
              Preview Card
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {activeTab === 'qr' ? (
            <div className="flex flex-col items-center rounded-2xl border border-[#7D5A3C]/15 bg-white p-5 text-center">
              <p className="text-sm font-medium text-[#2F1758]">
                Ask {parentName || 'the parent'} to scan this code with their phone camera
              </p>
              <p className="mt-1 mb-4 text-xs text-[#7D5A3C]">
                Opens {report.recipientLabel}’s personalized Guru Krupa card instantly — zero typing needed.
              </p>
              <QrCodeCanvas
                value={shareUrl}
                size={210}
                caption="Private keepsake link — contains no phone number or personal contact data"
              />
            </div>
          ) : (
            <KeepsakeCard report={report} settings={settings} compact />
          )}

          {/* 3 Instant Handover Actions */}
          <div className="space-y-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-4 py-3 text-sm font-medium text-[#F5EFE6] transition-opacity hover:opacity-95 whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4 text-[#C9A84C]" />
              Send Card via WhatsApp {parentWhatsapp ? `(${parentWhatsapp})` : ''}
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExportPng(true)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2F1758]/20 bg-white px-3 py-2.5 text-sm font-medium text-[#2F1758] hover:bg-[#2F1758]/5 disabled:opacity-50 whitespace-nowrap"
              >
                <Share2 className="h-4 w-4" />
                {exporting ? 'Preparing...' : 'Share Image'}
              </button>

              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExportPng(false)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2F1758]/20 bg-white px-3 py-2.5 text-sm font-medium text-[#2F1758] hover:bg-[#2F1758]/5 disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Save PNG
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#7D5A3C]/20 bg-[#F5EFE6] px-3 py-2.5 text-xs font-medium text-[#1A1A2E] hover:bg-[#7D5A3C]/10 whitespace-nowrap"
              >
                {copied ? <Check className="h-4 w-4 text-[#2F1758]" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Link Copied' : 'Copy Card Link'}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#7D5A3C]/20 bg-[#F5EFE6] px-3 py-2.5 text-xs font-medium text-[#1A1A2E] hover:bg-[#7D5A3C]/10 whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                Print Card
              </button>
            </div>

            {statusMessage && (
              <p className="text-center text-xs text-[#2F1758] pt-1">{statusMessage}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
