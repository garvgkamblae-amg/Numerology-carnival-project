import React, { useState } from 'react';
import {
  BookOpen,
  Contact,
  Download,
  FileImage,
  LayoutTemplate,
  Printer,
} from 'lucide-react';
import {
  BRAND_IMAGES,
  GURU_KRIPA_EXPERTS,
  GURU_KRIPA_SERVICES,
  type StallSettings,
} from '../../types';
import { getPublicAppBaseUrl } from '../../lib/whatsapp';
import {
  CarnivalPoster,
  downloadCarnivalPosterPng,
  type PosterLogoVariant,
  type PosterServicesMode,
  type PosterTheme,
} from '../CarnivalPoster';
import { VisitingCardStudioPanel } from '../DigitalVisitingCard';
import {
  BACKDROP_HEADLINE_PRESETS,
  DEFAULT_BACKDROP_PILLARS,
  downloadBackdropBannerPng,
  StallBackdropBanner,
} from '../StallBackdropBanner';
import {
  DEFAULT_MENU_PRICES,
  downloadMenuCardPng,
  StallMenuCard,
  type MenuCardTheme,
  type MenuServicePriceMap,
} from '../StallMenuCard';

interface PosterStudioTabProps {
  settings: StallSettings;
  onPreviewLiveCard?: () => void;
}

type StudioMode = 'backdrop' | 'menu' | 'poster' | 'card';

const CORE_6_SERVICES = GURU_KRIPA_SERVICES.filter((s) => s.category === 'core');

export const PosterStudioTab: React.FC<PosterStudioTabProps> = ({
  settings,
  onPreviewLiveCard,
}) => {
  const [studioMode, setStudioMode] = useState<StudioMode>('backdrop');

  // 1. Wide 16:9 Stall Backdrop Banner state
  const [backdropHeadline, setBackdropHeadline] = useState(
    BACKDROP_HEADLINE_PRESETS[0]
  );
  const [backdropSubline, setBackdropSubline] = useState(
    'Personalized Numerology, Tarot Reading, Name Analysis & 12 Holistic Consultations'
  );
  const [backdropFooterNote, setBackdropFooterNote] = useState(
    '100% Positive-Only · Plain Language · Private & Personal Guidance'
  );
  const [exportingBackdrop, setExportingBackdrop] = useState(false);

  // 2. Portrait 3:4 Stall Table Menu Card state
  const [menuTheme, setMenuTheme] = useState<MenuCardTheme>('ivory');
  const [menuShowPrices, setMenuShowPrices] = useState(true);
  const [menuSubtitle, setMenuSubtitle] = useState(
    'Ancient wisdom. Modern clarity. — 12 Holistic Consultations'
  );
  const [menuPrices, setMenuPrices] = useState<MenuServicePriceMap>({
    ...DEFAULT_MENU_PRICES,
    numerology: settings.childReportPrice
      ? `₹${settings.childReportPrice} / ₹${settings.consultationPrice || 1100}`
      : DEFAULT_MENU_PRICES.numerology,
    'name-analysis': settings.childReportPrice
      ? `₹${settings.childReportPrice} / ₹${settings.consultationPrice || 1100}`
      : DEFAULT_MENU_PRICES['name-analysis'],
    'vastu-energy-science': settings.vastuReportPrice
      ? `₹${settings.vastuReportPrice} / ₹${settings.consultationPrice || 1100}`
      : DEFAULT_MENU_PRICES['vastu-energy-science'],
  });
  const [exportingMenu, setExportingMenu] = useState(false);

  // 3. Classic A4/A3 Vertical Carnival Poster state
  const [theme, setTheme] = useState<PosterTheme>('midnight');
  const [logoVariant, setLogoVariant] = useState<PosterLogoVariant>('gkc_crest');
  const [servicesMode, setServicesMode] = useState<PosterServicesMode>('all_12');
  const [headline, setHeadline] = useState("WHAT'S YOUR CHILD'S LUCKY NUMBER?");
  const [subline, setSubline] = useState(
    'Personalized Numerology, Tarot Reading, Name Analysis & 12 Holistic Consultations'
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
      `Geitasre: ${GURU_KRIPA_EXPERTS[0].phone}`,
      `Leena: ${GURU_KRIPA_EXPERTS[1].phone}`,
    ]
      .filter(Boolean)
      .join(' · ')
  );
  const [exportingPoster, setExportingPoster] = useState(false);

  const qrTargetUrl = getPublicAppBaseUrl();

  const handleDownloadBackdrop = async () => {
    setExportingBackdrop(true);
    try {
      await downloadBackdropBannerPng({
        settings,
        headline: backdropHeadline,
        subline: backdropSubline,
        highlightPillars: DEFAULT_BACKDROP_PILLARS,
        footerNote: backdropFooterNote,
      });
    } finally {
      setExportingBackdrop(false);
    }
  };

  const handleDownloadMenu = async () => {
    setExportingMenu(true);
    try {
      await downloadMenuCardPng({
        settings,
        theme: menuTheme,
        showPrices: menuShowPrices,
        priceMap: menuPrices,
        menuSubtitle,
      });
    } finally {
      setExportingMenu(false);
    }
  };

  const handleDownloadPoster = async () => {
    setExportingPoster(true);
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
      setExportingPoster(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Unified Print Studio Mode Switcher */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl sm:rounded-full border border-zinc-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setStudioMode('backdrop')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors whitespace-nowrap ${
              studioMode === 'backdrop'
                ? 'bg-[#463f90] text-white'
                : 'text-zinc-600 hover:text-[#1b1a17]'
            }`}
          >
            <LayoutTemplate className="h-3.5 w-3.5" />
            Backdrop Poster (16:9)
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('menu')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors whitespace-nowrap ${
              studioMode === 'menu'
                ? 'bg-[#463f90] text-white'
                : 'text-zinc-600 hover:text-[#1b1a17]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Table Menu Card
          </button>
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
            A4 / A3 Poster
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
            Visiting Card &amp; QR
          </button>
        </div>

        <p className="text-xs text-zinc-500">
          QR Scanner Standee ready to add later once your Vercel URL is live.
        </p>
      </div>

      {/* MODE 1: WIDE 16:9 EYE-CATCHING STALL BACKDROP POSTER */}
      {studioMode === 'backdrop' && (
        <div className="space-y-6 print:space-y-0">
          {/* Full-Width High-Impact Live Backdrop Preview */}
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-3 sm:p-4 shadow-sm print:border-0 print:p-0 print:shadow-none">
            <div className="overflow-hidden rounded-xl shadow-lg print:rounded-none print:shadow-none">
              <StallBackdropBanner
                settings={settings}
                headline={backdropHeadline}
                subline={backdropSubline}
                highlightPillars={DEFAULT_BACKDROP_PILLARS}
                footerNote={backdropFooterNote}
              />
            </div>
          </div>

          {/* Customizer & Print/Download Controls */}
          <div className="no-print rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-light text-[#1b1a17]">
                  Stall Background Backdrop Poster
                </h2>
                <p className="text-xs text-zinc-600">
                  Designed for a 6×4 ft or 8×4.5 ft flex wall banner behind your stall. Exports at crisp 2400×1350 print resolution.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={exportingBackdrop}
                  onClick={() => void handleDownloadBackdrop()}
                  className="btn-accent min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-5 text-xs sm:text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  {exportingBackdrop ? 'Exporting 2400×1350...' : 'Download Custom PNG'}
                </button>
                <a
                  href={BRAND_IMAGES.backdropVendorPng}
                  download="guru-kripa-vendor-backdrop-3200x1800.png"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-[#463f90]/40 bg-white px-5 text-xs sm:text-sm font-medium text-[#463f90] hover:bg-[#463f90]/5 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  Vendor Print PNG (300 DPI)
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-5 text-xs sm:text-sm font-medium text-[#1b1a17] hover:border-[#463f90] whitespace-nowrap"
                >
                  <Printer className="h-4 w-4 text-[#463f90]" />
                  Print Banner
                </button>
              </div>
            </div>

            {/* Quick Attention-Grabbing Headline Presets */}
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-zinc-600">Quick Attention-Grabbing Headlines</p>
              <div className="flex flex-wrap gap-2">
                {BACKDROP_HEADLINE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBackdropHeadline(preset)}
                    className={`min-h-[36px] rounded-full border px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      backdropHeadline === preset
                        ? 'border-[#463f90] bg-[#463f90] text-white'
                        : 'border-zinc-200 bg-[#fafafa] text-zinc-700 hover:border-[#463f90]/50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Main Backdrop Headline
                </label>
                <input
                  type="text"
                  maxLength={90}
                  value={backdropHeadline}
                  onChange={(e) => setBackdropHeadline(e.target.value)}
                  className="mt-1 w-full min-h-[42px] rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Sub-Headline
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={backdropSubline}
                  onChange={(e) => setBackdropSubline(e.target.value)}
                  className="mt-1 w-full min-h-[42px] rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Bottom Trust Line
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={backdropFooterNote}
                  onChange={(e) => setBackdropFooterNote(e.target.value)}
                  className="mt-1 w-full min-h-[42px] rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Real-World Carnival Stall Mockup Preview */}
          <div className="no-print rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-light text-[#1b1a17]">
                  Real-World Carnival Stall Mockup
                </h3>
                <p className="text-xs text-zinc-600">
                  See how your full-background Flower of Life Backdrop Banner pairs with the Ivory Consultation Menu Card on the table.
                </p>
              </div>
              <a
                href={BRAND_IMAGES.stallMockup}
                download="guru-kripa-carnival-stall-mockup.jpg"
                className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-full border border-[#463f90]/40 bg-white px-4 text-xs font-medium text-[#463f90] hover:bg-[#463f90]/5 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Download Stall Mockup
              </a>
            </div>
            <div className="overflow-hidden rounded-xl border border-zinc-200/80">
              <img
                src={BRAND_IMAGES.stallMockup}
                alt="Photorealistic mockup of the Guru Kripa carnival booth with Flower of Life backdrop banner and ivory consultation menu card"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: STALL TABLE MENU CARD (3:4 PORTRAIT) */}
      {studioMode === 'menu' && (
        <div className="grid gap-6 lg:grid-cols-12 print:block">
          {/* Left: Menu Card Controls */}
          <div className="no-print lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 space-y-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-light text-[#1b1a17]">
                  Stall Table Menu Card
                </h2>
                <p className="text-xs text-zinc-600">
                  Print on A4 or A5 matte/laminated cardstock for your table. Features all 12 consultations, Tarot Reading, 12th December date, and both experts’ contacts.
                </p>
              </div>

              {/* Menu Colorway */}
              <div>
                <p className="text-xs font-medium text-zinc-600 mb-1.5">Menu Card Style</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMenuTheme('ivory')}
                    className={`min-h-[42px] rounded-full border px-3 text-xs font-medium whitespace-nowrap ${
                      menuTheme === 'ivory'
                        ? 'border-[#463f90] bg-[#FAF5EB] text-[#2F1758]'
                        : 'border-zinc-300 bg-white text-zinc-700'
                    }`}
                  >
                    Ivory Lotus Parchment
                  </button>
                  <button
                    type="button"
                    onClick={() => setMenuTheme('midnight')}
                    className={`min-h-[42px] rounded-full border px-3 text-xs font-medium whitespace-nowrap ${
                      menuTheme === 'midnight'
                        ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                        : 'border-zinc-300 bg-white text-zinc-700'
                    }`}
                  >
                    Royal Midnight Violet
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Menu Subtitle
                </label>
                <input
                  type="text"
                  maxLength={90}
                  value={menuSubtitle}
                  onChange={(e) => setMenuSubtitle(e.target.value)}
                  className="mt-1 w-full min-h-[42px] rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Price Visibility Toggle + Inline Editable Prices */}
              <div className="space-y-3 border-t border-zinc-100 pt-3">
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs font-medium text-[#1b1a17]">
                  <input
                    type="checkbox"
                    checked={menuShowPrices}
                    onChange={(e) => setMenuShowPrices(e.target.checked)}
                    className="h-4 w-4 accent-[#463f90]"
                  />
                  Show price column on Menu Card
                </label>

                {menuShowPrices && (
                  <div className="space-y-2">
                    {CORE_6_SERVICES.map((svc) => (
                      <div key={svc.id} className="flex items-center justify-between gap-2">
                        <span className="text-xs text-zinc-700 truncate">{svc.title}</span>
                        <input
                          type="text"
                          maxLength={28}
                          value={menuPrices[svc.id] ?? ''}
                          onChange={(e) =>
                            setMenuPrices((prev) => ({
                              ...prev,
                              [svc.id]: e.target.value,
                            }))
                          }
                          placeholder="e.g. ₹149 or Ask at Stall"
                          className="w-36 min-h-[36px] rounded-full border border-zinc-300 bg-[#fafafa] px-3 text-xs tabular-nums focus:border-[#463f90] focus:bg-white focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={exportingMenu}
                  onClick={() => void handleDownloadMenu()}
                  className="btn-accent flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-4 text-xs sm:text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  {exportingMenu ? 'Exporting...' : 'Download Custom PNG'}
                </button>
                <a
                  href={BRAND_IMAGES.menuCardMaster}
                  download="guru-kripa-menu-card-master.jpg"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-[#463f90]/40 bg-white px-4 text-xs sm:text-sm font-medium text-[#463f90] hover:bg-[#463f90]/5 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  Master Print Art
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-xs sm:text-sm font-medium text-[#1b1a17] hover:border-[#463f90] whitespace-nowrap"
                >
                  <Printer className="h-4 w-4 text-[#463f90]" />
                  Print Menu
                </button>
              </div>
            </div>
          </div>

          {/* Right: Live Table Menu Card Preview */}
          <div className="lg:col-span-7 flex justify-center print:block">
            <div className="w-full max-w-[580px] rounded-2xl border border-zinc-200/90 bg-white p-3 print:max-w-none print:border-0 print:bg-transparent print:p-0">
              <div className="overflow-hidden rounded-xl shadow-lg print:rounded-none print:shadow-none">
                <StallMenuCard
                  settings={settings}
                  theme={menuTheme}
                  showPrices={menuShowPrices}
                  priceMap={menuPrices}
                  menuSubtitle={menuSubtitle}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: SEPARATE DIGITAL VISITING CARD & QR */}
      {studioMode === 'card' && (
        <VisitingCardStudioPanel
          settings={settings}
          onPreviewLiveCard={onPreviewLiveCard}
        />
      )}

      {/* MODE 4: CLASSIC VERTICAL A4/A3 CARNIVAL POSTER */}
      {studioMode === 'poster' && (
        <div className="grid gap-6 lg:grid-cols-12 print:block">
          {/* Left: Poster Customizer (Hidden when printing) */}
          <div className="no-print lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 space-y-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2F1758]">
                  Printable A4 / A3 Poster
                </h2>
                <p className="text-xs text-[#7D5A3C]">
                  Vertical print layout featuring the official lotus logo, tagline, headline, all 12 services, and live QR code.
                </p>
              </div>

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

              <div>
                <p className="text-xs font-medium text-[#7D5A3C] mb-1.5">Logo Emblem</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLogoVariant('gkc_crest')}
                    className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                      logoVariant === 'gkc_crest'
                        ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                        : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                    }`}
                  >
                    Official Lotus Logo
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoVariant('violet_lotus')}
                    className={`min-h-[44px] rounded-xl border px-3 text-xs font-medium whitespace-nowrap ${
                      logoVariant === 'violet_lotus'
                        ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                        : 'border-[#7D5A3C]/25 bg-white text-[#1A1A2E]'
                    }`}
                  >
                    Vector Lotus SVG
                  </button>
                </div>
              </div>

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
                  Subline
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
                  disabled={exportingPoster}
                  onClick={() => void handleDownloadPoster()}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2F1758]/25 bg-white px-4 py-3 text-sm font-medium text-[#2F1758] disabled:opacity-50 whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  {exportingPoster ? 'Exporting...' : 'Download PNG'}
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
