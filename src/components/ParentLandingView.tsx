import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  ExternalLink,
  FileImage,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_IMAGES,
  GURU_KRIPA_SERVICES,
  type CompassDirection,
  type KeepsakeReport,
  type StallSettings,
} from '../types';
import {
  buildNumerologyReportDraft,
  buildVastuReportDraft,
  calculateChildNumerology,
  COMPASS_DIRECTIONS,
  VASTU_ENTRANCES,
} from '../lib/numerologyVastu';
import {
  createBookingRecord,
  createKeepsakeReport,
  createLeadRecord,
  isValidPhoneInput,
} from '../lib/firebase';
import {
  buildWhatsAppUrl,
  composeBookingConfirmationMessage,
  composeReportDeliveryMessage,
} from '../lib/whatsapp';
import { downloadOrShareKeepsakePng } from '../lib/keepsakeCanvas';
import { LotusLogo } from './LotusLogo';
import { KeepsakeCard } from './KeepsakeCard';

interface ParentLandingViewProps {
  settings: StallSettings;
  onOpenStaff: () => void;
  onOpen3DStudio: () => void;
  onOpenPoster: () => void;
}

export const ParentLandingView: React.FC<ParentLandingViewProps> = ({
  settings,
  onOpenStaff,
  onOpen3DStudio,
  onOpenPoster,
}) => {
  // Free check state
  const [checkTab, setCheckTab] = useState<'numerology' | 'vastu'>('numerology');
  const [childName, setChildName] = useState('');
  const [childDob, setChildDob] = useState('');
  const [selectedDirection, setSelectedDirection] = useState<CompassDirection>('NE');
  const [hasChecked, setHasChecked] = useState(false);

  // Opt-in save state
  const [optParentName, setOptParentName] = useState('');
  const [optWhatsapp, setOptWhatsapp] = useState('');
  const [optSubmitting, setOptSubmitting] = useState(false);
  const [optError, setOptError] = useState('');
  const [savedReport, setSavedReport] = useState<KeepsakeReport | null>(null);
  const [downloadingPng, setDownloadingPng] = useState(false);

  // Services disclosure
  const [showDeeperServices, setShowDeeperServices] = useState(false);

  // Booking form state
  const [bookName, setBookName] = useState('');
  const [bookPhone, setBookPhone] = useState('');
  const [bookService, setBookService] = useState('Numerology');
  const [bookDate, setBookDate] = useState('');
  const [bookSlot, setBookSlot] = useState('Morning (10 AM – 1 PM)');
  const [bookNotes, setBookNotes] = useState('');
  const [bookSubmitting, setBookSubmitting] = useState(false);
  const [bookError, setBookError] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState<{
    parentName: string;
    serviceName: string;
    preferredDate: string;
    preferredSlot: string;
  } | null>(null);

  const [heroImgBroken, setHeroImgBroken] = useState(false);
  const [studyImgBroken, setStudyImgBroken] = useState(false);
  const [vastuImgBroken, setVastuImgBroken] = useState(false);

  const numerologyPreview = useMemo(() => {
    if (!childName.trim()) return null;
    return calculateChildNumerology(childName, childDob);
  }, [childName, childDob]);

  const vastuPreview = VASTU_ENTRANCES[selectedDirection];

  const sampleMiniReport: KeepsakeReport = useMemo(
    () => ({
      id: 'sample_preview',
      ...buildNumerologyReportDraft('Aarav', '2017-08-14', 'mini_report'),
    }),
    []
  );

  const coreServices = GURU_KRIPA_SERVICES.filter((s) => s.category === 'core');
  const deeperServices = GURU_KRIPA_SERVICES.filter((s) => s.category === 'deeper');

  const handleRunFreeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkTab === 'numerology' && !childName.trim()) return;
    setHasChecked(true);
    setSavedReport(null);
    setOptError('');
  };

  const handleSaveCardAndOptIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setOptError('');
    if (!optParentName.trim()) {
      setOptError('Please enter your name so we can personalize your keepsake.');
      return;
    }
    if (!isValidPhoneInput(optWhatsapp)) {
      setOptError('Please enter a valid 10-digit WhatsApp number.');
      return;
    }

    setOptSubmitting(true);
    try {
      const draft =
        checkTab === 'numerology'
          ? buildNumerologyReportDraft(childName || 'Your Child', childDob, 'free')
          : buildVastuReportDraft(selectedDirection, `${optParentName.trim()}’s Home`, 'free');

      const reportId = await createKeepsakeReport(draft);
      await createLeadRecord({
        parentName: optParentName.trim(),
        whatsapp: optWhatsapp.trim(),
        source: 'qr_self_serve',
        checkType: checkTab,
        childName: checkTab === 'numerology' ? childName.trim() : '',
        childDob: checkTab === 'numerology' ? childDob.trim() : '',
        luckyNumber: checkTab === 'numerology' && numerologyPreview ? numerologyPreview.number : 0,
        entranceDirection: checkTab === 'vastu' ? selectedDirection : '',
        stage: 'free_check',
        paymentStatus: 'free',
        amountPaid: 0,
        reportId,
        notes: 'Opted in via QR Landing Page',
      });

      setSavedReport({ id: reportId, ...draft });
    } catch (err) {
      setOptError(
        err instanceof Error
          ? 'Could not save your card right now. Please try again in a moment.'
          : 'Unable to save right now.'
      );
    } finally {
      setOptSubmitting(false);
    }
  };

  const handleDownloadSavedCard = async () => {
    if (!savedReport) return;
    setDownloadingPng(true);
    try {
      await downloadOrShareKeepsakePng(savedReport, settings, false);
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookError('');
    if (!bookName.trim()) {
      setBookError('Please enter your name.');
      return;
    }
    if (!isValidPhoneInput(bookPhone)) {
      setBookError('Please enter a valid WhatsApp number so we can confirm your slot.');
      return;
    }

    setBookSubmitting(true);
    try {
      await createBookingRecord({
        parentName: bookName.trim(),
        whatsapp: bookPhone.trim(),
        serviceName: bookService,
        preferredDate: bookDate.trim(),
        preferredSlot: bookSlot,
        notes: bookNotes.trim(),
        status: 'pending',
        feeAmount: settings.consultationPrice || 0,
      });
      setBookingConfirmed({
        parentName: bookName.trim(),
        serviceName: bookService,
        preferredDate: bookDate.trim(),
        preferredSlot: bookSlot,
      });
      setBookName('');
      setBookPhone('');
      setBookNotes('');
    } catch {
      setBookError('Could not send your booking request right now. Please try WhatsApp directly.');
    } finally {
      setBookSubmitting(false);
    }
  };

  const scrollToBookWithService = (serviceTitle: string) => {
    setBookService(serviceTitle);
    const el = document.getElementById('book');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const priceCaption = settings.showPricesPublicly
    ? `Mini-Reports from ₹${Math.min(settings.childReportPrice || 149, settings.vastuReportPrice || 149)}`
    : settings.priceDisplayLabel || 'Introductory Carnival Offer — Ask at Stall';

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1A1A2E]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#7D5A3C]/15 bg-[#F5EFE6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-tight text-[#2F1758] whitespace-nowrap shrink-0"
          >
            Guru Kripa
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#7D5A3C]">
            <a
              href="#free-check"
              className="hover:text-[#2F1758] transition-colors whitespace-nowrap shrink-0"
            >
              Free Check
            </a>
            <a
              href="#services"
              className="hover:text-[#2F1758] transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <a
              href="#sample-report"
              className="hover:text-[#2F1758] transition-colors whitespace-nowrap shrink-0"
            >
              Mini-Report
            </a>
            <a
              href="#book"
              className="hover:text-[#2F1758] transition-colors whitespace-nowrap shrink-0"
            >
              Book
            </a>
          </nav>

          <a
            href="#book"
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#2F1758] px-4 py-2 text-xs sm:text-sm font-medium text-[#F5EFE6] transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
          >
            Book Session
          </a>
        </div>
      </header>

      <main id="top">
        {/* Hero Section: Balanced 2-Column Split on Desktop, Crisp Mobile-First Stack */}
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 lg:pt-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex items-center gap-3">
                <LotusLogo size={42} logoDataUrl={settings.logoDataUrl} />
                <div className="text-xs sm:text-sm text-[#7D5A3C]">
                  <span>Ancient wisdom. Modern clarity.</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{settings.carnivalName}</span>
                </div>
              </div>

              <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] text-[#1A1A2E]">
                What’s your child’s lucky number?
              </h1>

              <p className="mt-4 max-w-xl text-base sm:text-lg font-light leading-relaxed text-[#1A1A2E]/80">
                Discover your child’s uplifting name strengths or check your home’s entrance harmony in 30 seconds. Always plain language, positive-only guidance—never fear-based.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#free-check"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-6 py-3 text-sm font-medium text-[#F5EFE6] transition-transform active:scale-[0.98] whitespace-nowrap"
                >
                  Try Free 30-Second Check
                  <ArrowRight className="h-4 w-4 text-[#C9A84C]" />
                </a>
                <button
                  type="button"
                  onClick={onOpen3DStudio}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#C9A84C]/65 bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#2F1758] hover:bg-white transition-colors whitespace-nowrap"
                >
                  <Box className="h-4 w-4 text-[#7B4FC4]" />
                  3D Lotus & Vastu Compass
                </button>
                <a
                  href="#services"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#7D5A3C]/25 bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#2F1758] hover:bg-white transition-colors whitespace-nowrap"
                >
                  Explore 12 Services
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#7D5A3C]">
                <span>Free child name-number check</span>
                <span aria-hidden="true">·</span>
                <span>Free entrance Vastu check</span>
                <span aria-hidden="true">·</span>
                <span>{priceCaption}</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-80 lg:h-full overflow-hidden rounded-3xl border border-[#C9A84C]/35 bg-[#2F1758]">
                {!heroImgBroken ? (
                  <img
                    src={BRAND_IMAGES.hero}
                    alt="Guru Kripa consultation desk with brass compass, deep violet silk, and lotus bud"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2F1758] to-[#1A1A2E] p-8 text-center text-[#F5EFE6]">
                    <LotusLogo size={80} logoDataUrl={settings.logoDataUrl} />
                    <p className="mt-4 font-display text-2xl font-semibold">Guru Kripa</p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1A2E]/85 via-[#1A1A2E]/35 to-transparent p-5 text-[#F5EFE6]">
                  <p className="text-xs text-[#C9A84C]">{settings.stallLocation || 'Carnival Stall'}</p>
                  <p className="mt-0.5 font-display text-xl font-semibold">
                    Numerology · Name Analysis · Vastu
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Instant Free Check Studio */}
        <section id="free-check" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="rounded-3xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#7D5A3C]/15 pb-6">
              <div>
                <p className="text-xs font-medium text-[#7D5A3C]">Complimentary Carnival Check</p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#1A1A2E]">
                  Instant positive reading
                </h2>
              </div>

              {/* Interactive segmented tab control */}
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F5EFE6] p-1 border border-[#7D5A3C]/15 sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setCheckTab('numerology');
                    setHasChecked(false);
                    setSavedReport(null);
                  }}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    checkTab === 'numerology'
                      ? 'bg-[#2F1758] text-[#F5EFE6]'
                      : 'text-[#7D5A3C] hover:text-[#1A1A2E]'
                  }`}
                >
                  Child’s Lucky Number
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCheckTab('vastu');
                    setHasChecked(true);
                    setSavedReport(null);
                  }}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    checkTab === 'vastu'
                      ? 'bg-[#2F1758] text-[#F5EFE6]'
                      : 'text-[#7D5A3C] hover:text-[#1A1A2E]'
                  }`}
                >
                  Home Entrance Vastu
                </button>
              </div>
            </div>

            <div className="mt-7 grid gap-8 lg:grid-cols-12">
              {/* Left: Input Form */}
              <div className="lg:col-span-5">
                {checkTab === 'numerology' ? (
                  <form onSubmit={handleRunFreeCheck} className="space-y-4">
                    <div>
                      <label
                        htmlFor="parent-child-name"
                        className="block text-sm font-medium text-[#1A1A2E]"
                      >
                        Child’s First Name
                      </label>
                      <input
                        id="parent-child-name"
                        type="text"
                        required
                        maxLength={80}
                        placeholder="e.g., Aarav, Ananya, Kabir"
                        value={childName}
                        onChange={(e) => {
                          setChildName(e.target.value);
                          if (hasChecked) setHasChecked(true);
                        }}
                        className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#7D5A3C]/25 bg-white px-4 text-base text-[#1A1A2E] placeholder:text-[#7D5A3C]/50 focus:border-[#7B4FC4] focus:outline-none focus:ring-2 focus:ring-[#7B4FC4]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="parent-child-dob"
                        className="block text-sm font-medium text-[#1A1A2E]"
                      >
                        Date of Birth <span className="text-xs font-normal text-[#7D5A3C]">(optional)</span>
                      </label>
                      <input
                        id="parent-child-dob"
                        type="date"
                        value={childDob}
                        onChange={(e) => setChildDob(e.target.value)}
                        className="mt-1.5 w-full min-h-[48px] rounded-xl border border-[#7D5A3C]/25 bg-white px-4 text-base text-[#1A1A2E] focus:border-[#7B4FC4] focus:outline-none focus:ring-2 focus:ring-[#7B4FC4]/20"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full min-h-[48px] rounded-xl bg-[#2F1758] px-5 py-3 text-sm font-medium text-[#F5EFE6] transition-transform active:scale-[0.98] whitespace-nowrap"
                    >
                      Reveal Lucky Number & 3 Strengths
                    </button>

                    <p className="text-xs leading-relaxed text-[#7D5A3C]">
                      Calculated instantly using traditional Chaldean name harmony—100% uplifting strengths tailored for school-going children.
                    </p>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-[#1A1A2E] flex items-center gap-2">
                        <Compass className="h-4 w-4 text-[#7B4FC4]" />
                        Tap your home’s main entrance direction
                      </p>
                      <p className="mt-1 text-xs text-[#7D5A3C]">
                        Stand inside your home facing out the front door to pick the direction.
                      </p>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {COMPASS_DIRECTIONS.map((dir) => (
                        <button
                          key={dir}
                          type="button"
                          onClick={() => {
                            setSelectedDirection(dir);
                            setHasChecked(true);
                            setSavedReport(null);
                          }}
                          className={`min-h-[48px] rounded-xl border text-sm font-semibold tabular-nums transition-colors ${
                            selectedDirection === dir
                              ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                              : 'border-[#7D5A3C]/20 bg-white text-[#1A1A2E] hover:border-[#7B4FC4]'
                          }`}
                        >
                          {dir}
                        </button>
                      ))}
                    </div>

                    <p className="text-xs leading-relaxed text-[#7D5A3C]">
                      Every direction holds a natural strength. Our Vastu notes focus on gentle, practical harmony—no demolition or fear-based claims.
                    </p>
                    <button
                      type="button"
                      onClick={onOpen3DStudio}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C9A84C]/55 bg-white px-4 py-2 text-xs font-medium text-[#2F1758] hover:bg-[#F5EFE6] transition-colors whitespace-nowrap"
                    >
                      <Box className="h-4 w-4 text-[#7B4FC4]" />
                      Explore Interactive 3D Brass Vastu Compass
                    </button>
                  </div>
                )}
              </div>

              {/* Right: Live Positive Result + Opt-In Card Capture */}
              <div className="lg:col-span-7">
                {checkTab === 'numerology' && (!hasChecked || !numerologyPreview) ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9A84C]/60 bg-[#F5EFE6]/60 p-8 text-center">
                    <LotusLogo size={54} logoDataUrl={settings.logoDataUrl} />
                    <h3 className="mt-4 font-display text-2xl font-bold text-[#2F1758]">
                      Enter a child’s name to see their strengths
                    </h3>
                    <p className="mt-2 max-w-sm text-sm text-[#7D5A3C]">
                      You’ll instantly receive their Lucky Number, three positive traits, natural learning rhythm, and an optional shareable keepsake card.
                    </p>
                  </div>
                ) : savedReport ? (
                  <div className="space-y-4">
                    <KeepsakeCard report={savedReport} settings={settings} compact />
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={downloadingPng}
                        onClick={handleDownloadSavedCard}
                        className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-4 py-2.5 text-sm font-medium text-[#F5EFE6] whitespace-nowrap"
                      >
                        <Download className="h-4 w-4 text-[#C9A84C]" />
                        {downloadingPng ? 'Preparing Image...' : 'Save Keepsake Card (PNG)'}
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          `Namaste Guru Kripa! I just saved ${savedReport.recipientLabel}'s free card (${savedReport.headlineValue}) and would love to request the full personalized Mini-Report.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#2F1758]/25 bg-white px-4 py-2.5 text-sm font-medium text-[#2F1758] hover:bg-[#2F1758]/5 whitespace-nowrap"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Request Full Mini-Report
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Live Positive Reveal Card */}
                    <div className="rounded-2xl bg-[#2F1758] p-5 sm:p-6 text-[#F5EFE6]">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs text-[#C9A84C]">
                            {checkTab === 'numerology'
                              ? `${childName.trim()}’s Name-Number Reading`
                              : `${vastuPreview.fullLabel} Reading`}
                          </p>
                          <h3 className="mt-1 font-display text-3xl sm:text-4xl font-bold tabular-nums">
                            {checkTab === 'numerology' && numerologyPreview
                              ? `Lucky Number ${numerologyPreview.number}`
                              : vastuPreview.fullLabel}
                          </h3>
                          <p className="mt-0.5 font-display text-xl text-[#F5EFE6]/90">
                            {checkTab === 'numerology' && numerologyPreview
                              ? numerologyPreview.archetypeTitle
                              : vastuPreview.energySignature}
                          </p>
                        </div>
                        {checkTab === 'numerology' && numerologyPreview?.birthHarmonyNumber && (
                          <div className="text-right text-xs text-[#F5EFE6]/80 tabular-nums">
                            Birth Path Harmony: <strong className="text-[#C9A84C]">{numerologyPreview.birthHarmonyNumber}</strong>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 border-t border-[#C9A84C]/30 pt-4">
                        <p className="text-xs text-[#C9A84C]">3 Positive Strengths</p>
                        <p className="mt-1 text-base font-medium text-[#F5EFE6]">
                          {(checkTab === 'numerology' && numerologyPreview
                            ? numerologyPreview.traits
                            : vastuPreview.traits
                          ).join(' · ')}
                        </p>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#F5EFE6]/85">
                        {checkTab === 'numerology' && numerologyPreview
                          ? numerologyPreview.learningStyle
                          : vastuPreview.harmonyStrength}
                      </p>

                      {/* Mini-Report Preview Teaser */}
                      <div className="mt-4 rounded-xl border border-[#C9A84C]/35 bg-[#1A1A2E]/45 p-3.5 text-xs text-[#F5EFE6]/90">
                        <p className="font-medium text-[#C9A84C]">
                          Want the complete Guru Kripa Mini-Report Keepsake?
                        </p>
                        <p className="mt-1">
                          Adds {checkTab === 'numerology' ? 'Study-Zone Desk Direction, Lucky Color & Parent Encouragement Tip' : 'Practical Foyer Enhancement, Balancing Color Palette & Home Affirmation'} — {priceCaption}.
                        </p>
                      </div>
                    </div>

                    {/* Opt-In Form to Save Card & Sync to Stall CRM */}
                    <form
                      onSubmit={handleSaveCardAndOptIn}
                      className="rounded-2xl border border-[#7D5A3C]/20 bg-white p-5 space-y-3.5"
                    >
                      <div>
                        <h4 className="font-display text-xl font-bold text-[#1A1A2E]">
                          Save this keepsake card to your phone
                        </h4>
                        <p className="text-xs text-[#7D5A3C]">
                          Enter your name and WhatsApp to download the branded Guru Kripa card or pick up your Mini-Report at our stall.
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          maxLength={100}
                          placeholder="Parent’s Name"
                          value={optParentName}
                          onChange={(e) => setOptParentName(e.target.value)}
                          className="min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-[#FAF7F2] px-3.5 text-sm text-[#1A1A2E] placeholder:text-[#7D5A3C]/55 focus:border-[#7B4FC4] focus:outline-none"
                        />
                        <input
                          type="tel"
                          required
                          maxLength={24}
                          placeholder="WhatsApp Number (10 digits)"
                          value={optWhatsapp}
                          onChange={(e) => setOptWhatsapp(e.target.value)}
                          className="min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-[#FAF7F2] px-3.5 text-sm text-[#1A1A2E] placeholder:text-[#7D5A3C]/55 focus:border-[#7B4FC4] focus:outline-none tabular-nums"
                        />
                      </div>

                      {optError && <p className="text-xs text-red-700">{optError}</p>}

                      <button
                        type="submit"
                        disabled={optSubmitting}
                        className="w-full min-h-[46px] rounded-xl bg-[#C9A84C] px-4 py-2.5 text-sm font-semibold text-[#1A1A2E] transition-opacity hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
                      >
                        {optSubmitting ? 'Creating Your Keepsake...' : 'Save Free Keepsake Card'}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Core 4 Poster Services + Expandable 6 QR-Only Services */}
        <section id="services" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#7D5A3C]">Plain-Language Guidance for Families</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#1A1A2E]">
              Core consultation services
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#7D5A3C]">
              Thoughtful, positive guidance grounded in ancient systems—translated into clear, everyday steps for parents, children, and modern homes.
            </p>
          </div>

          {/* Asymmetric visual + 4 core services layout */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {coreServices.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#7D5A3C]/18 bg-[#FAF7F2] p-5"
                >
                  <div>
                    <div className="text-xs text-[#7D5A3C] tabular-nums">
                      {svc.number} · {svc.bestFor}
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#2F1758]">
                      {svc.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#7D5A3C]">{svc.tagline}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#1A1A2E]/80">
                      {svc.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToBookWithService(svc.title)}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#2F1758] hover:text-[#7B4FC4] transition-colors whitespace-nowrap self-start"
                  >
                    Inquire about {svc.title}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="overflow-hidden rounded-2xl border border-[#7D5A3C]/18 bg-[#FAF7F2]">
                <div className="h-44 overflow-hidden bg-[#2F1758]/10">
                  {!studyImgBroken ? (
                    <img
                      src={BRAND_IMAGES.study}
                      alt="Bright sunlit child study desk designed for calm focus"
                      referrerPolicy="no-referrer"
                      onError={() => setStudyImgBroken(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#7D5A3C]">
                      Child Study Alignment
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display text-xl font-bold text-[#2F1758]">
                    For School-Going Children
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#7D5A3C]">
                    Pair your child’s Name-Number strengths with a calm, sunlit study corner orientation for effortless focus.
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#7D5A3C]/18 bg-[#FAF7F2]">
                <div className="h-44 overflow-hidden bg-[#2F1758]/10">
                  {!vastuImgBroken ? (
                    <img
                      src={BRAND_IMAGES.vastu}
                      alt="Welcoming modern Indian family home entrance foyer with teak door and brass bell"
                      referrerPolicy="no-referrer"
                      onError={() => setVastuImgBroken(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#7D5A3C]">
                      Home Entrance Harmony
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display text-xl font-bold text-[#2F1758]">
                    Practical Home Vastu
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#7D5A3C]">
                    Non-structural adjustments using lighting, natural materials, colors, and mindful placement.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Expandable Deeper Guidance (QR-Only 8 Services) */}
          <div className="mt-8 rounded-2xl border border-[#7D5A3C]/18 bg-[#FAF7F2]">
            <button
              type="button"
              onClick={() => setShowDeeperServices((v) => !v)}
              className="flex w-full min-h-[56px] items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#2F1758]">
                  Explore deeper & specialized guidance (8 more offerings)
                </h3>
                <p className="text-xs text-[#7D5A3C]">
                  Zibu Symbols · Sigils · Crystals · Tarot Cards · Signature Analysis · Yantras · Healing Codes · Switch Words
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#2F1758]">
                {showDeeperServices ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </span>
            </button>

            {showDeeperServices && (
              <div className="grid gap-4 border-t border-[#7D5A3C]/15 p-5 sm:grid-cols-2 lg:grid-cols-3">
                {deeperServices.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex flex-col justify-between rounded-xl border border-[#7D5A3C]/12 bg-white p-4"
                  >
                    <div>
                      <div className="text-xs text-[#7D5A3C] tabular-nums">
                        {svc.number} · {svc.bestFor}
                      </div>
                      <h4 className="mt-1.5 font-display text-xl font-bold text-[#2F1758]">
                        {svc.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#1A1A2E]/80">
                        {svc.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToBookWithService(svc.title)}
                      className="mt-3 inline-flex min-h-[38px] items-center gap-1 text-xs font-medium text-[#2F1758] hover:text-[#7B4FC4] self-start whitespace-nowrap"
                    >
                      Book {svc.title}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Sample Mini-Report Preview & Parent Testimonials (Claim-to-Proof Adjacency) */}
        <section id="sample-report" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#7D5A3C]">What You Take Home</p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#1A1A2E]">
                Sample Mini-Report Keepsake
              </h2>
              <p className="mt-2 text-sm text-[#7D5A3C]">
                Prepared live at our stall and delivered directly to your phone in seconds via QR scan or WhatsApp. {priceCaption}.
              </p>
              <div className="mt-5">
                <KeepsakeCard report={sampleMiniReport} settings={settings} compact />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#7D5A3C]">Warm Parent Feedback</p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#1A1A2E]">
                  Trusted by modern families
                </h2>
              </div>

              <div className="space-y-4">
                {settings.testimonials.map((item) => (
                  <blockquote
                    key={item.id}
                    className="rounded-2xl border border-[#7D5A3C]/18 bg-[#FAF7F2] p-5"
                  >
                    <p className="text-sm sm:text-base leading-relaxed text-[#1A1A2E]/90">
                      “{item.quote}”
                    </p>
                    <footer className="mt-3 text-xs text-[#7D5A3C]">
                      <strong className="font-medium text-[#2F1758]">{item.parentName}</strong>
                      {item.context && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{item.context}</span>
                        </>
                      )}
                    </footer>
                  </blockquote>
                ))}
              </div>

              <div className="rounded-2xl border border-[#C9A84C]/40 bg-white p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-[#C9A84C] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#2F1758]">
                      Our Promise to Parents
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#7D5A3C]">
                      Every Guru Kripa reading focuses solely on strengths, practical clarity, and gentle harmony—never fear, superstition, or pressure.
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#7D5A3C]/15 pt-3.5">
                  <p className="text-xs font-medium text-[#7D5A3C]">
                    Guided by Our Experts
                  </p>
                  <p className="mt-0.5 font-display text-xl font-bold text-[#2F1758]">
                    Geetha Sree <span className="text-[#C9A84C]">&amp;</span> Leena Jain
                  </p>
                  <p className="mt-0.5 text-xs text-[#7D5A3C]">
                    Numerology · Vasthu · Consultation
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Consultation Booking Form */}
        <section id="book" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="rounded-3xl border border-[#C9A84C]/40 bg-[#2F1758] p-6 sm:p-10 text-[#F5EFE6]">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-medium text-[#C9A84C]">1-on-1 Consultation & Home Visits</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold">
                  Book a personal session
                </h2>
                <p className="text-sm leading-relaxed text-[#F5EFE6]/80">
                  Leave your preferred service and comfortable day below. We will confirm your slot directly on WhatsApp—online or in-person home Vastu visits available.
                </p>
                {settings.showPricesPublicly && settings.consultationPrice > 0 && (
                  <p className="text-sm text-[#C9A84C] tabular-nums">
                    Full Consultations starting at ₹{settings.consultationPrice}
                  </p>
                )}
              </div>

              <div className="lg:col-span-7">
                {bookingConfirmed ? (
                  <div className="rounded-2xl bg-[#FAF7F2] p-6 text-[#1A1A2E] space-y-4">
                    <div className="flex items-center gap-2.5 text-[#2F1758]">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2F1758] text-[#C9A84C]">
                        <Check className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-2xl font-bold">
                        Booking request received
                      </h3>
                    </div>
                    <p className="text-sm text-[#7D5A3C]">
                      Thank you, <strong>{bookingConfirmed.parentName}</strong>! Your inquiry for{' '}
                      <strong>{bookingConfirmed.serviceName}</strong> has been saved with Guru Kripa. Tap below if you’d like to send a quick hello on WhatsApp right now.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          composeBookingConfirmationMessage(
                            bookingConfirmed,
                            settings,
                            'parent_to_stall'
                          )
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-5 py-2.5 text-sm font-medium text-[#F5EFE6] whitespace-nowrap"
                      >
                        <ExternalLink className="h-4 w-4 text-[#C9A84C]" />
                        Message Guru Kripa on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setBookingConfirmed(null)}
                        className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#7D5A3C]/25 px-4 py-2.5 text-sm font-medium text-[#1A1A2E] whitespace-nowrap"
                      >
                        Book Another Session
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleBookingSubmit}
                    className="rounded-2xl bg-[#FAF7F2] p-5 sm:p-6 text-[#1A1A2E] space-y-4"
                  >
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-[#7D5A3C]">
                          Your Name
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          placeholder="Full name"
                          value={bookName}
                          onChange={(e) => setBookName(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm focus:border-[#7B4FC4] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#7D5A3C]">
                          WhatsApp Number
                        </label>
                        <input
                          type="tel"
                          required
                          maxLength={24}
                          placeholder="10-digit WhatsApp number"
                          value={bookPhone}
                          onChange={(e) => setBookPhone(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums focus:border-[#7B4FC4] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-3">
                      <div className="sm:col-span-1">
                        <label className="block text-xs font-medium text-[#7D5A3C]">
                          Service
                        </label>
                        <select
                          value={bookService}
                          onChange={(e) => setBookService(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm focus:border-[#7B4FC4] focus:outline-none"
                        >
                          {GURU_KRIPA_SERVICES.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#7D5A3C]">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          value={bookDate}
                          onChange={(e) => setBookDate(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm focus:border-[#7B4FC4] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#7D5A3C]">
                          Time Preference
                        </label>
                        <select
                          value={bookSlot}
                          onChange={(e) => setBookSlot(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm focus:border-[#7B4FC4] focus:outline-none"
                        >
                          <option value="Morning (10 AM – 1 PM)">Morning (10 AM – 1 PM)</option>
                          <option value="Afternoon (2 PM – 5 PM)">Afternoon (2 PM – 5 PM)</option>
                          <option value="Evening (5 PM – 8 PM)">Evening (5 PM – 8 PM)</option>
                          <option value="Flexible / Weekend">Flexible / Weekend</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#7D5A3C]">
                        Optional Note <span className="font-normal">(child’s age, home type, or question)</span>
                      </label>
                      <textarea
                        rows={2}
                        maxLength={500}
                        placeholder="Share anything helpful so we come prepared..."
                        value={bookNotes}
                        onChange={(e) => setBookNotes(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 py-2.5 text-sm focus:border-[#7B4FC4] focus:outline-none"
                      />
                    </div>

                    {bookError && <p className="text-xs text-red-700">{bookError}</p>}

                    <button
                      type="submit"
                      disabled={bookSubmitting}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-5 py-3 text-sm font-medium text-[#F5EFE6] transition-opacity hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Calendar className="h-4 w-4 text-[#C9A84C]" />
                      {bookSubmitting ? 'Submitting Request...' : 'Request Consultation Slot'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer with subtle Staff Stall Console Access */}
      <footer className="border-t border-[#7D5A3C]/15 bg-[#FAF7F2] py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <LotusLogo size={34} logoDataUrl={settings.logoDataUrl} />
            <div>
              <div className="font-display text-xl font-bold text-[#2F1758]">Guru Kripa</div>
              <div className="text-xs text-[#7D5A3C]">
                Ancient wisdom. Modern clarity. · {settings.carnivalName}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#7D5A3C]">
            {settings.whatsappNumber && (
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  'Namaste Guru Kripa, I visited your carnival page and have a quick question.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#2F1758] transition-colors tabular-nums"
              >
                WhatsApp: {settings.whatsappNumber}
              </a>
            )}
            <button
              type="button"
              onClick={onOpenPoster}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#7D5A3C] hover:text-[#2F1758] transition-colors whitespace-nowrap"
            >
              <FileImage className="h-3.5 w-3.5" />
              Carnival Poster
            </button>
            <button
              type="button"
              onClick={onOpenStaff}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#7D5A3C] hover:text-[#2F1758] transition-colors whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              Staff Stall Console
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
