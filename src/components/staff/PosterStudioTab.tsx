import React, { useState } from 'react';
import { Contact, Download, FileImage, Printer } from 'lucide-react';
import type { StallSettings } from '../../types';
import { getPublicAppBaseUrl } from '../../lib/whatsapp';
import {
  CarnivalPoster,
  downloadCarnivalPosterPng,
  type PosterLogoVariant,
  type PosterServicesMode,
  type PosterTheme,
} from '../CarnivalPoster';
import { VisitingCardStudioPanel } from '../DigitalVisitingCard';

interface PosterStudioTabProps {
  settings: StallSettings;
  onPreviewLiveCard?: () => void;
}

export const PosterStudioTab: React.FC<PosterStudioTabProps> = ({
  settings,
  onPreviewLiveCard,
}) => {
  const [studioMode, setStudioMode] = useState<'poster' | 'card'>('poster');
  const [theme, setTheme] = useState<PosterTheme>('midnight');
  const [logoVariant, setLogoVariant] = useState<PosterLogoVariant>('violet_lotus');
  const [servicesMode, setServicesMode] = useState<PosterServicesMode>('all_12');
  const [headline, setHeadline] = useState("WHAT'S YOUR CHILD'S LUCKY NUMBER?");
  const [subline, setSubline] = useState(
    'Personalized Numerology, Name Analysis & 12 Holistic Consultations'
  );
  const [offerBanner, setOfferBanner] = useState(
    settings.showPricesPublicly
      ? `Instant Personalized Mini-Report Keepsake · Starting ₹${settings.childReportPrice || 149}`
      : 'Plain Language · 100% Positive-Only Guidance · Instant Digital Keepsake'
  );
  const [stallLine, setStallLine] = useState(
    [
      settings.carnivalName,
      settings.eventDate,
      settings.stallLocation,
      settings.whatsappNumber ? `WhatsApp: ${settings.whatsappNumber}` : '',
    ]
      .filter(Boolean)
      .join(' · ')
  );
  const [exporting, setExporting] = useState(false);

  const qrTargetUrl = getPublicAppBaseUrl();

  const handleDownloadPng = async () => {
    setExporting(true);
    try {
      await downloadCarnivalPosterPng({
        settings,
        qrUrl: qrTargetUrl,
        theme,
        logoVariant,
        servicesMode,
        headline,
        subline,
        offerBanner,
        stallLine,
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Studio Mode Switcher: Carnival Poster vs Separate Digital Visiting Card QR */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setStudioMode('poster')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors whitespace-nowrap ${
              studioMode === 'poster'
                ? 'bg-[#463f90] text-white'
                : 'text-zinc-600 hover:text-[#1b1a17]'
            }`}
          >
            <FileImage className="h-3.5 w-3.5" />
            Carnival Poster
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('card')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors whitespace-nowrap ${
              studioMode === 'card'
                ? 'bg-[#463f90] text-white'
                : 'text-zinc-600 hover:text-[#1b1a17]'
            }`}
          >
            <Contact className="h-3.5 w-3.5" />
            Digital Visiting Card &amp; Separate QR
          </button>
        </div>
      </div>

      {studioMode === 'card' ? (
        <VisitingCardStudioPanel
          settings={settings}
          onPreviewLiveCard={onPreviewLiveCard}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 print:block">
      {/* Left: Poster Customizer (Hidden when printing) */}
      <div className="no-print lg:col-span-5 space-y-5">
        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 space-y-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2F1758]">
              Printable Carnival Poster
            </h2>
            <p className="text-xs text-[#7D5A3C]">
              Vector-sharp A4/A3 print layout featuring the 16-petal violet lotus, tagline, headline, all 12 services, and live QR code.
            </p>
          </div>

          {/* Theme Switcher */}
          <div>
            <p className="text-xs font-medium text-[#7D5A3C] mb-1.5">Poster Colorway</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('midnight')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                  theme === 'midnight'
                    ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                    : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                }`}
              >
                Midnight Violet &amp; Gold
              </button>
              <button
                type="button"
                onClick={() => setTheme('ivory')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                  theme === 'ivory'
                    ? 'border-[#2F1758] bg-[#F5EFE6] text-[#2F1758]'
                    : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                }`}
              >
                Daylight Ivory (Print-Light)
              </button>
            </div>
          </div>

          {/* Logo Emblem Switcher */}
          <div>
            <p className="text-xs font-medium text-[#7D5A3C] mb-1.5">Logo Emblem</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLogoVariant('violet_lotus')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                  logoVariant === 'violet_lotus'
                    ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                    : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                }`}
              >
                16-Petal Violet Lotus
              </button>
              <button
                type="button"
                onClick={() => setLogoVariant('gkc_crest')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                  logoVariant === 'gkc_crest'
                    ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                    : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                }`}
              >
                Official GKC Crest
              </button>
            </div>
          </div>

          {/* Services Display Switcher */}
          <div>
            <p className="text-xs font-medium text-[#7D5A3C] mb-1.5">Services Layout</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setServicesMode('all_12')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                  servicesMode === 'all_12'
                    ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                    : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                }`}
              >
                All 12 Core Services
              </button>
              <button
                type="button"
                onClick={() => setServicesMode('core_4')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                  servicesMode === 'core_4'
                    ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                    : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                }`}
              >
                Top 4 Carnival Pillars
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#7D5A3C]">
              Poster Headline
            </label>
            <input
              type="text"
              maxLength={90}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#7D5A3C]">
              Free Hook Subline
            </label>
            <input
              type="text"
              maxLength={120}
              value={subline}
              onChange={(e) => setSubline(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#7D5A3C]">
              Offer / Reassurance Line
            </label>
            <input
              type="text"
              maxLength={120}
              value={offerBanner}
              onChange={(e) => setOfferBanner(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#7D5A3C]">
              Event, Stall &amp; WhatsApp Footer Line
            </label>
            <input
              type="text"
              maxLength={140}
              value={stallLine}
              onChange={(e) => setStallLine(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-4 py-3 text-sm font-medium text-[#F5EFE6] whitespace-nowrap"
            >
              <Printer className="h-4 w-4 text-[#C9A84C]" />
              Print Poster (A4 / A3)
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleDownloadPng()}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2F1758]/25 bg-white px-4 py-3 text-sm font-medium text-[#2F1758] disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              {exporting ? 'Exporting...' : 'Download PNG'}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Live Printable Vector Poster */}
      <div className="lg:col-span-7 flex justify-center print:block">
        <div className="w-full max-w-[600px] rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-3 print:max-w-none print:border-0 print:bg-transparent print:p-0">
          <div className="overflow-hidden rounded-xl shadow-lg print:rounded-none print:shadow-none">
            <CarnivalPoster
              settings={settings}
              qrUrl={qrTargetUrl}
              theme={theme}
              logoVariant={logoVariant}
              servicesMode={servicesMode}
              headline={headline}
              subline={subline}
              offerBanner={offerBanner}
              stallLine={stallLine}
            />
          </div>
        </div>
      </div>
        </div>
      )}
    </div>
  );
};
