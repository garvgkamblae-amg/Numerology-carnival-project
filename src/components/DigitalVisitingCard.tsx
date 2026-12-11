import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  QrCode,
  Share2,
  UserPlus,
} from 'lucide-react';
import {
  GURU_KRIPA_EXPERTS,
  GURU_KRIPA_SERVICES,
  type StallSettings,
} from '../types';
import { NEUMEROLOGY_INTAKE_FORM_URL } from './NeumerologyIntakeEmbed';
import {
  downloadGuruKripaVCard,
  downloadVisitingCardPng,
  getVisitingCardUrl,
  type VisitingCardExportFormat,
  type VisitingCardTheme,
} from '../lib/visitingCard';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { LotusLogo } from './LotusLogo';
import { QrCodeCanvas } from './QrCodeCanvas';
import { SacredWheelMotif } from './SacredWheelMotif';

const ORDERED_12_SERVICES = [...GURU_KRIPA_SERVICES].sort(
  (a, b) => Number(a.number) - Number(b.number)
);

interface VisitingCardVisualProps {
  settings: StallSettings;
  theme: VisitingCardTheme;
  showInlineQr?: boolean;
}

export const VisitingCardVisual: React.FC<VisitingCardVisualProps> = ({
  settings,
  theme,
  showInlineQr = false,
}) => {
  const dark = theme === 'midnight';
  const cardUrl = getVisitingCardUrl();

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border shadow-xl ${
        dark
          ? 'border-[#C9A84C]/55 bg-gradient-to-br from-[#2F1758] via-[#21153F] to-[#1A1A2E] text-[#F5EFE6]'
          : 'border-zinc-200 bg-[#FAF7F2] text-[#1b1a17]'
      }`}
    >
      {/* Subtle gold inner hairline */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3 rounded-2xl border ${
          dark ? 'border-[#C9A84C]/30' : 'border-[#C9A84C]/45'
        }`}
      />

      <div className="relative z-10 p-5 sm:p-7 space-y-4 sm:space-y-5">
        {/* Top Pass Strip */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <LotusLogo size={44} logoDataUrl={settings.logoDataUrl} />
            <div className="min-w-0">
              <h1
                className={`font-wordmark text-xl sm:text-2xl font-bold tracking-[0.06em] leading-tight ${
                  dark ? 'text-[#F5EFE6]' : 'text-[#2F1758]'
                }`}
              >
                GK CONSULTATION &amp; SERVICES
              </h1>
              <p
                className={`mt-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] ${
                  dark ? 'text-[#E7CB78]' : 'text-[#463f90]'
                }`}
              >
                By Guru Krupa
              </p>
              <p
                className={`mt-0.5 text-[11px] font-light tracking-[0.08em] ${
                  dark ? 'text-[#C9A84C]/90' : 'text-[#7D5A3C]'
                }`}
              >
                Ancient wisdom. Modern clarity.
              </p>
            </div>
          </div>

          <span
            className={`text-[10px] font-medium uppercase tracking-[0.16em] shrink-0 ${
              dark ? 'text-[#C9A84C]/85' : 'text-[#463f90]'
            }`}
          >
            Digital Card
          </span>
        </div>

        {/* Experts */}
        <div
          className={`border-t pt-4 ${
            dark ? 'border-[#C9A84C]/25' : 'border-zinc-200/90'
          }`}
        >
          <p
            className={`text-[10px] font-medium uppercase tracking-[0.15em] ${
              dark ? 'text-[#C9A84C]' : 'text-[#463f90]'
            }`}
          >
            Guided by Practising Experts
          </p>
          <p
            className={`mt-1 font-display text-2xl sm:text-3xl font-light ${
              dark ? 'text-[#F5EFE6]' : 'text-[#1b1a17]'
            }`}
          >
            Geitasre &amp; Leena Jain
          </p>
          <p
            className={`mt-0.5 text-xs ${
              dark ? 'text-[#F5EFE6]/75' : 'text-zinc-500'
            }`}
          >
            Numerology · Tarot Reading · Name Analysis · Vastu Energy Science
          </p>
        </div>

        {/* 12 Services Compact Grid */}
        <div
          className={`rounded-2xl border p-4 ${
            dark
              ? 'border-[#C9A84C]/25 bg-[#1A1A2E]/45'
              : 'border-zinc-200/80 bg-white'
          }`}
        >
          <p
            className={`text-[10px] font-medium uppercase tracking-[0.15em] mb-2.5 ${
              dark ? 'text-[#C9A84C]' : 'text-[#7D5A3C]'
            }`}
          >
            12 Core Consultations
          </p>
          <ol className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
            {ORDERED_12_SERVICES.map((svc) => (
              <li key={svc.id} className="flex items-baseline gap-1.5 min-w-0">
                <span className="text-[10px] font-medium text-[#C9A84C] tabular-nums shrink-0">
                  {svc.number}
                </span>
                <span
                  className={`truncate ${
                    dark ? 'text-[#F5EFE6]/90' : 'text-[#1b1a17]'
                  }`}
                >
                  {svc.title}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Contact Details & Optional Inline Card QR */}
        <div
          className={`flex flex-col gap-2.5 border-t pt-4 text-xs ${
            dark ? 'border-[#C9A84C]/25 text-[#F5EFE6]/85' : 'border-zinc-200/90 text-zinc-600'
          }`}
        >
          <div className="space-y-1.5">
            {GURU_KRIPA_EXPERTS.map((expert) => (
              <div
                key={expert.id}
                className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 tabular-nums"
              >
                <span className={dark ? 'font-medium text-[#E7CB78]' : 'font-medium text-[#2F1758]'}>
                  {expert.name}
                </span>
                <span className="text-[11px]">{expert.phone}</span>
                <span className={`w-full text-[11px] ${dark ? 'text-[#F5EFE6]/70' : 'text-zinc-500'}`}>
                  {expert.email}
                </span>
              </div>
            ))}
          </div>

          {(settings.eventDate || settings.stallLocation) && (
            <p className={`pt-1 text-[11px] ${dark ? 'text-[#C9A84C]/90' : 'text-zinc-500'}`}>
              {[settings.carnivalName, settings.eventDate, settings.stallLocation]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}

          {showInlineQr && (
            <div className="pt-2 flex justify-center">
              <QrCodeCanvas
                value={cardUrl}
                size={132}
                caption="Scan to open & save this Digital Visiting Card"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface DigitalVisitingCardPageProps {
  settings: StallSettings;
  onBackHome: () => void;
  onBookSession: () => void;
}

/**
 * Dedicated standalone visitor page at #card (reached via the separate Visiting Card QR).
 */
export const DigitalVisitingCardPage: React.FC<DigitalVisitingCardPageProps> = ({
  settings,
  onBackHome,
  onBookSession,
}) => {
  const [theme, setTheme] = useState<VisitingCardTheme>('midnight');
  const [savedVcf, setSavedVcf] = useState(false);
  const [exporting, setExporting] = useState<VisitingCardExportFormat | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const cardUrl = getVisitingCardUrl();

  const handleSaveContact = () => {
    downloadGuruKripaVCard(settings);
    setSavedVcf(true);
    setTimeout(() => setSavedVcf(false), 3000);
  };

  const handleDownloadPng = async (format: VisitingCardExportFormat) => {
    setExporting(format);
    try {
      await downloadVisitingCardPng(settings, theme, format);
    } finally {
      setExporting(null);
    }
  };

  const handleShareCard = async () => {
    const shareData = {
      title: 'GK Consultation & Services — Guru Krupa',
      text: 'GK Consultation & Services by Guru Krupa (Geitasre & Leena Jain) — Ancient wisdom. Modern clarity. Save our contact or book a consultation:',
      url: cardUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled share
      }
    }
    try {
      await navigator.clipboard.writeText(cardUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#fafafa] text-[#1b1a17]">
      <SacredWheelMotif
        size={720}
        opacity={0.07}
        className="absolute left-1/2 top-64"
      />

      <header className="relative z-10 border-b border-zinc-200/80 bg-[#fafafa]/90 backdrop-blur-md">
        <div className="mx-auto flex h-12 sm:h-14 max-w-xl items-center justify-between gap-3 px-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#1b1a17] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            GK Consultation &amp; Services
          </button>

          <div className="inline-flex items-center rounded-full border border-zinc-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTheme('midnight')}
              className={`min-h-[34px] rounded-full px-3 font-medium transition-colors ${
                theme === 'midnight'
                  ? 'bg-[#2F1758] text-[#F5EFE6]'
                  : 'text-zinc-600'
              }`}
            >
              Violet
            </button>
            <button
              type="button"
              onClick={() => setTheme('ivory')}
              className={`min-h-[34px] rounded-full px-3 font-medium transition-colors ${
                theme === 'ivory'
                  ? 'bg-[#463f90] text-white'
                  : 'text-zinc-600'
              }`}
            >
              Ivory
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-md px-4 py-5 pb-safe sm:py-7 sm:pb-14 space-y-4 sm:space-y-5">
        <VisitingCardVisual
          settings={settings}
          theme={theme}
          showInlineQr={showQrModal}
        />

        {/* Primary 1-Tap Save Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleSaveContact}
            className="btn-accent w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium whitespace-nowrap"
          >
            {savedVcf ? (
              <>
                <Check className="h-4 w-4" />
                Contact Card Downloaded (.vcf)
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Save to Phone Contacts (1-Tap vCard)
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={buildWhatsAppUrl(
                GURU_KRIPA_EXPERTS[0].phone,
                'Namaste Geitasre ji! I saved the GK Consultation & Services (Guru Krupa) Digital Visiting Card and would love to connect.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-[#1b1a17] hover:border-[#463f90] whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#463f90]" />
              WhatsApp Geitasre
            </a>

            <a
              href={buildWhatsAppUrl(
                GURU_KRIPA_EXPERTS[1].phone,
                'Namaste Leena Jain ji! I saved the GK Consultation & Services (Guru Krupa) Digital Visiting Card and would love to connect.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-[#1b1a17] hover:border-[#463f90] whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#463f90]" />
              WhatsApp Leena
            </a>
          </div>

          <button
            type="button"
            onClick={onBookSession}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-xs sm:text-sm font-medium text-[#1b1a17] hover:border-[#463f90] whitespace-nowrap"
          >
            <Calendar className="h-4 w-4 text-[#463f90]" />
            Book a 1-on-1 Consultation
          </button>

          <a
            href={NEUMEROLOGY_INTAKE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-[#463f90]/45 bg-white px-4 text-xs sm:text-sm font-medium text-[#463f90] hover:bg-[#463f90]/5 whitespace-nowrap"
          >
            <FileText className="h-4 w-4" />
            Fill Client Reading Intake Form
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => void handleDownloadPng('vertical_mobile')}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-[#463f90] disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting === 'vertical_mobile' ? 'Saving...' : 'Save Mobile Card'}
            </button>

            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => void handleDownloadPng('horizontal_standard')}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-[#463f90] disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting === 'horizontal_standard' ? 'Saving...' : 'Save 3.5×2" Card'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowQrModal((v) => !v)}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-[#fafafa] px-3 text-xs font-medium text-zinc-700 hover:border-[#463f90] whitespace-nowrap"
            >
              <QrCode className="h-3.5 w-3.5" />
              {showQrModal ? 'Hide Card QR' : 'Show Card QR'}
            </button>

            <button
              type="button"
              onClick={() => void handleShareCard()}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-[#fafafa] px-3 text-xs font-medium text-zinc-700 hover:border-[#463f90] whitespace-nowrap"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#463f90]" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share Card
                </>
              )}
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] leading-relaxed text-zinc-500">
          Tip: On iPhone or Android, open the downloaded <strong className="font-medium text-zinc-700">.vcf</strong> file to add Guru Krupa straight to Contacts, or use your browser’s <strong className="font-medium text-zinc-700">Add to Home Screen</strong> to keep this card like a wallet pass.
        </p>
      </main>
    </div>
  );
};

interface VisitingCardStudioPanelProps {
  settings: StallSettings;
  onPreviewLiveCard?: () => void;
}

/**
 * Staff studio view for generating the SEPARATE Visiting Card QR (#card),
 * downloading .vcf / vertical wallet PNG / horizontal 3.5x2 business card PNG.
 */
export const VisitingCardStudioPanel: React.FC<VisitingCardStudioPanelProps> = ({
  settings,
  onPreviewLiveCard,
}) => {
  const [theme, setTheme] = useState<VisitingCardTheme>('midnight');
  const [exporting, setExporting] = useState<VisitingCardExportFormat | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const cardUrl = getVisitingCardUrl();

  const handleExport = async (format: VisitingCardExportFormat) => {
    setExporting(format);
    try {
      await downloadVisitingCardPng(settings, theme, format);
    } finally {
      setExporting(null);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(cardUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Separate QR + Format Export Controls */}
      <div className="lg:col-span-6 space-y-5">
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <p className="eyebrow">Separate QR · #card</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-light text-[#1b1a17]">
              Digital Visiting Card &amp; Separate QR
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              This QR points directly to your standalone Digital Visiting Card (<span className="font-mono text-[11px]">#card</span>)—separate from your main carnival landing page QR—so visitors can save Guru Krupa to their phone contacts in one tap.
            </p>
          </div>

          {/* Separate Dedicated QR Code */}
          <div className="rounded-2xl border border-zinc-200 bg-[#fafafa] p-5 flex flex-col items-center">
            <QrCodeCanvas
              value={cardUrl}
              size={196}
              downloadName="guru-krupa-visiting-card-qr.png"
              showDownload
              caption="Separate QR Code — opens Guru Krupa Digital Visiting Card directly"
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-700 hover:border-[#463f90] whitespace-nowrap"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-[#463f90]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedUrl ? 'Copied #card Link' : 'Copy Card Link'}
              </button>
              {onPreviewLiveCard && (
                <button
                  type="button"
                  onClick={onPreviewLiveCard}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#463f90]/40 bg-white px-3.5 text-xs font-medium text-[#463f90] hover:bg-[#463f90]/5 whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Live #card View
                </button>
              )}
            </div>
          </div>

          {/* Theme Switcher */}
          <div>
            <p className="text-xs font-medium text-zinc-600 mb-1.5">Card Colorway</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('midnight')}
                className={`min-h-[42px] rounded-full border px-3 text-xs font-medium whitespace-nowrap ${
                  theme === 'midnight'
                    ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                    : 'border-zinc-300 bg-white text-zinc-700'
                }`}
              >
                Midnight Violet &amp; Gold
              </button>
              <button
                type="button"
                onClick={() => setTheme('ivory')}
                className={`min-h-[42px] rounded-full border px-3 text-xs font-medium whitespace-nowrap ${
                  theme === 'ivory'
                    ? 'border-[#463f90] bg-[#FAF7F2] text-[#2F1758]'
                    : 'border-zinc-300 bg-white text-zinc-700'
                }`}
              >
                Light Ivory Editorial
              </button>
            </div>
          </div>

          {/* Ready-to-Use Digital Card Formats */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-zinc-600">Download Ready Formats</p>
            <button
              type="button"
              onClick={() => downloadGuruKripaVCard(settings)}
              className="btn-accent w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" />
              Download vCard Contact File (.vcf)
            </button>

            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={exporting !== null}
                onClick={() => void handleExport('vertical_mobile')}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 text-xs font-medium text-[#1b1a17] hover:border-[#463f90] disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting === 'vertical_mobile' ? 'Exporting...' : 'Mobile Wallet PNG (1080×1720)'}
              </button>

              <button
                type="button"
                disabled={exporting !== null}
                onClick={() => void handleExport('horizontal_standard')}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 text-xs font-medium text-[#1b1a17] hover:border-[#463f90] disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting === 'horizontal_standard' ? 'Exporting...' : 'Classic 3.5×2" PNG (1050×600)'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Live Mobile Card Preview */}
      <div className="lg:col-span-6 flex flex-col items-center">
        <div className="w-full max-w-[420px]">
          <VisitingCardVisual settings={settings} theme={theme} />
        </div>
      </div>
    </div>
  );
};
