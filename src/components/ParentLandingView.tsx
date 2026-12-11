import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Contact,
  ExternalLink,
  FileImage,
  Lock,
  Mail,
  Phone,
} from 'lucide-react';
import {
  GURU_KRIPA_EXPERTS,
  GURU_KRIPA_SERVICES,
  type StallSettings,
} from '../types';
import { createBookingRecord, isValidPhoneInput } from '../lib/firebase';
import {
  buildWhatsAppUrl,
  composeBookingConfirmationMessage,
} from '../lib/whatsapp';
import { DailyTarotDraw } from './DailyTarotDraw';
import { LotusLogo } from './LotusLogo';
import { NeumerologyIntakeEmbed } from './NeumerologyIntakeEmbed';
import { SacredWheelMotif } from './SacredWheelMotif';

interface ParentLandingViewProps {
  settings: StallSettings;
  onOpenStaff: () => void;
  onOpenPoster: () => void;
  onOpenVisitingCard: () => void;
}

export const ParentLandingView: React.FC<ParentLandingViewProps> = ({
  settings,
  onOpenStaff,
  onOpenPoster,
  onOpenVisitingCard,
}) => {
  const [showDeeperServices, setShowDeeperServices] = useState(false);
  const [bookTab, setBookTab] = useState<'intake' | 'slot'>('intake');

  // Consultation booking state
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

  const coreServices = GURU_KRIPA_SERVICES.filter((s) => s.category === 'core');
  const deeperServices = GURU_KRIPA_SERVICES.filter((s) => s.category === 'deeper');

  const scrollToBookWithService = (serviceTitle: string) => {
    setBookService(serviceTitle);
    setBookTab('slot');
    const el = document.getElementById('book');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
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
      setBookError(
        'Could not send your booking request right now. Please message us on WhatsApp directly.'
      );
    } finally {
      setBookSubmitting(false);
    }
  };

  const priceCaption = settings.showPricesPublicly
    ? `Personalized Reports from ₹${settings.childReportPrice || 149}`
    : settings.priceDisplayLabel || 'Introductory Carnival Offer — Ask at Stall';

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1b1a17]">
      {/* Minimal 3-Zone Editorial Top Bar matching Neumerology */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#fafafa]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-6 px-4 sm:px-6">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <LotusLogo size={30} logoDataUrl={settings.logoDataUrl} />
            <span className="font-wordmark text-xl font-semibold tracking-tight text-[#1b1a17]">
              Guru Kripa
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-500">
            <a href="#daily-tarot" className="hover:text-[#1b1a17] transition-colors whitespace-nowrap">
              Daily Tarot
            </a>
            <a href="#services" className="hover:text-[#1b1a17] transition-colors whitespace-nowrap">
              Services
            </a>
            <a href="#how-it-works" className="hover:text-[#1b1a17] transition-colors whitespace-nowrap">
              How it works
            </a>
            <a href="#experts" className="hover:text-[#1b1a17] transition-colors whitespace-nowrap">
              Experts
            </a>
            <a
              href="#book"
              onClick={() => setBookTab('intake')}
              className="hover:text-[#1b1a17] transition-colors whitespace-nowrap"
            >
              Intake Form
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenStaff}
              className="hidden sm:inline-flex min-h-[38px] items-center text-xs font-medium text-zinc-500 hover:text-[#1b1a17] transition-colors whitespace-nowrap"
            >
              Sign in
            </button>
            <a
              href="#book"
              className="btn-accent inline-flex min-h-[38px] items-center justify-center rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap"
            >
              Book a session
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Serene Editorial Hero with Centered Whole-Circle Flower of Life Background */}
        <section className="relative overflow-hidden border-b border-zinc-200/70">
          <SacredWheelMotif
            opacity={0.28}
            className="absolute inset-0 h-full w-full"
          />

          <div className="relative mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-28 text-center">
            <p className="eyebrow rise">
              {settings.carnivalName}
              {settings.eventDate ? ` · ${settings.eventDate}` : ''} · Ancient wisdom. Modern clarity.
            </p>

            <h1 className="rise rise-1 mt-5 font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-light leading-[1.1] text-[#1b1a17]">
              Personal numerology, tarot reading &amp; holistic clarity, prepared with care.
            </h1>

            <p className="rise rise-2 mx-auto mt-6 max-w-xl text-sm sm:text-base leading-relaxed text-zinc-600">
              Guided by <strong className="font-medium text-[#1b1a17]">Geetha Sree &amp; Leena Jain</strong>.
              Plain-language, positive-only consultations and keepsake reports—prepared inside our dedicated practice workspace and delivered directly to you.
            </p>

            <div className="rise rise-3 mt-9 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#book"
                onClick={() => setBookTab('intake')}
                className="btn-accent inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                Fill reading intake form
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#daily-tarot"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-[#1b1a17] hover:border-[#463f90]/50 transition-colors whitespace-nowrap"
              >
                Draw daily Tarot card
              </a>
            </div>

            <p className="mt-7 text-xs text-zinc-500">
              Plain language · 100% positive-only guidance · {priceCaption}
            </p>
          </div>
        </section>

        {/* Interactive Daily Tarot Card Draw Mini-Experience */}
        <DailyTarotDraw
          settings={settings}
          onBookTarot={scrollToBookWithService}
        />

        {/* Core 4 Consultations + Expandable 8 Specialized Offerings */}
        <section id="services" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <p className="eyebrow">What we offer</p>
            <span className="gold-rule mt-3" />
            <h2 className="mt-4 font-display text-3xl sm:text-4xl font-light text-[#1b1a17]">
              Twelve disciplines, grounded in plain language.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              Every reading focuses strictly on natural strengths, practical clarity, and gentle harmony for children, parents, homes, and businesses.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coreServices.map((svc) => (
              <div
                key={svc.id}
                className="card-lift flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-6"
              >
                <div>
                  <p className="text-[11px] font-medium tracking-wider uppercase text-zinc-400 tabular-nums">
                    {svc.number} · {svc.bestFor}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-normal text-[#1b1a17]">
                    {svc.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#463f90]">{svc.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                    {svc.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToBookWithService(svc.title)}
                  className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#463f90] hover:text-[#2F1758] transition-colors self-start whitespace-nowrap"
                >
                  Inquire about {svc.title}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Expandable Deeper 6 Symbolic Offerings */}
          <div className="mt-6 rounded-2xl border border-zinc-200/90 bg-white">
            <button
              type="button"
              onClick={() => setShowDeeperServices((v) => !v)}
              className="flex w-full min-h-[60px] items-center justify-between gap-4 px-6 py-4 text-left"
            >
              <div>
                <h3 className="font-display text-xl font-normal text-[#1b1a17]">
                  Specialized &amp; symbolic offerings (6 more services)
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Zibu Symbols · Sigils · Crystals · Yantras · Healing Codes · Switch Words
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-600">
                {showDeeperServices ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </button>

            {showDeeperServices && (
              <div className="grid gap-4 border-t border-zinc-100 p-6 sm:grid-cols-2 lg:grid-cols-3">
                {deeperServices.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-[#fafafa] p-4"
                  >
                    <div>
                      <p className="text-[11px] font-medium text-zinc-400 tabular-nums">
                        {svc.number}
                      </p>
                      <h4 className="mt-1 font-display text-lg font-normal text-[#1b1a17]">
                        {svc.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                        {svc.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToBookWithService(svc.title)}
                      className="mt-3 inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-[#463f90] hover:text-[#2F1758] self-start whitespace-nowrap"
                    >
                      Request {svc.title}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How It Works — 1 · 2 · 3 Calm Editorial Strip */}
        <section
          id="how-it-works"
          className="border-y border-zinc-200/80 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="eyebrow">How it works</p>
            <span className="gold-rule mt-3" />
            <h2 className="mt-4 font-display text-3xl sm:text-4xl font-light text-[#1b1a17]">
              From carnival visit to a report you keep.
            </h2>

            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {[
                {
                  step: '1',
                  title: 'Share your inquiry',
                  body: 'Pick the consultation you want below or meet us at the stall with your name and WhatsApp contact.',
                },
                {
                  step: '2',
                  title: 'Prepared by our experts',
                  body: 'Geetha Sree & Leena Jain craft your personalized chart and number breakdown inside our practice workspace.',
                },
                {
                  step: '3',
                  title: 'Delivered to your phone',
                  body: 'Receive your clean digital report link on WhatsApp and walk through practical, uplifting guidance together.',
                },
              ].map((item) => (
                <div key={item.step} className="space-y-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#c99e1e]/60 text-xs font-medium text-[#463f90] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-display text-xl font-normal text-[#1b1a17]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Practising Experts Section */}
        <section id="experts" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 space-y-10">
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="eyebrow">Guided by practising experts</p>
                <span className="gold-rule" />
                <div className="flex items-center gap-4 pt-1">
                  <LotusLogo size={56} logoDataUrl={settings.logoDataUrl} />
                  <div>
                    <h2 className="font-display text-3xl font-light text-[#1b1a17]">
                      Geetha Sree &amp; Leena Jain
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Numerology · Tarot Reading · Name Analysis · Vastu Energy Science
                    </p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-zinc-600">
                  Built inside a real working practice, Guru Kripa translates traditional numerology and spatial harmony into clear, encouraging steps for modern families—never fear-based predictions or pressure.
                </p>
                {settings.stallLocation && (
                  <p className="text-xs text-zinc-500">
                    Visit us at <strong className="font-medium text-[#1b1a17]">{settings.stallLocation}</strong>
                    {settings.eventDate ? ` · ${settings.eventDate}` : ''}
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {GURU_KRIPA_EXPERTS.map((expert) => (
                  <div
                    key={expert.id}
                    className="rounded-2xl border border-zinc-200/80 bg-[#fafafa] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-lg font-medium text-[#1b1a17]">
                          {expert.name}
                        </p>
                        <p className="text-[11px] text-[#463f90]">{expert.specialty}</p>
                      </div>
                      <a
                        href={buildWhatsAppUrl(
                          expert.phone,
                          `Namaste ${expert.name} ji, I visited the Guru Kripa page and would like to inquire about a consultation.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#463f90]/35 bg-white px-3 text-[11px] font-medium text-[#463f90] hover:bg-[#463f90] hover:text-white transition-colors whitespace-nowrap"
                      >
                        WhatsApp
                      </a>
                    </div>
                    <div className="flex flex-col gap-1 text-xs text-zinc-600">
                      <a
                        href={`tel:${expert.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1.5 hover:text-[#1b1a17] tabular-nums"
                      >
                        <Phone className="h-3.5 w-3.5 text-zinc-400" />
                        {expert.phone}
                      </a>
                      <a
                        href={`mailto:${expert.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-[#1b1a17] break-all"
                      >
                        <Mail className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        {expert.email}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {settings.testimonials.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {settings.testimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-2xl border border-zinc-200/90 bg-white p-5"
                >
                  <p className="text-sm leading-relaxed text-zinc-700">“{item.quote}”</p>
                  <footer className="mt-3 text-xs text-zinc-500">
                    <strong className="font-medium text-[#1b1a17]">{item.parentName}</strong>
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
          )}
        </section>

        {/* Client Reading Intake Form & Quick Session Booking */}
        <section id="book" className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Client Intake &amp; Bookings</p>
              <span className="gold-rule mt-3" />
              <h2 className="mt-4 font-display text-3xl sm:text-4xl font-light text-[#1b1a17]">
                Start your personalized reading
              </h2>
              <p className="mt-2 max-w-xl text-sm text-zinc-600">
                Complete the full Guru Kripa intake form so your chart goes straight into our practice workspace, or send a quick consultation slot request.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setBookTab('intake')}
                className={`min-h-[38px] rounded-full px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                  bookTab === 'intake'
                    ? 'bg-[#463f90] text-white'
                    : 'text-zinc-600 hover:text-[#1b1a17]'
                }`}
              >
                Full Reading Intake Form
              </button>
              <button
                type="button"
                onClick={() => setBookTab('slot')}
                className={`min-h-[38px] rounded-full px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                  bookTab === 'slot'
                    ? 'bg-[#463f90] text-white'
                    : 'text-zinc-600 hover:text-[#1b1a17]'
                }`}
              >
                Quick Slot Request
              </button>
            </div>
          </div>

          {bookTab === 'intake' ? (
            <NeumerologyIntakeEmbed compactHeader />
          ) : (
            <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-10">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-5 space-y-3">
                  <p className="eyebrow">1-on-1 Sessions &amp; Reports</p>
                  <span className="gold-rule" />
                  <h3 className="font-display text-3xl font-light text-[#1b1a17]">
                    Request your session slot
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600">
                    Leave your preferred service and comfortable day. We’ll confirm your slot directly on WhatsApp—online or in-person consultations available.
                  </p>
                  {settings.showPricesPublicly && settings.consultationPrice > 0 && (
                    <p className="text-xs font-medium text-[#463f90] tabular-nums">
                      Full consultations starting at ₹{settings.consultationPrice}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7">
                {bookingConfirmed ? (
                  <div className="rounded-2xl border border-zinc-200 bg-[#fafafa] p-6 space-y-4">
                    <div className="flex items-center gap-2.5 text-[#463f90]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#463f90] text-white">
                        <Check className="h-4 w-4" />
                      </span>
                      <h3 className="font-display text-2xl font-normal text-[#1b1a17]">
                        Request received
                      </h3>
                    </div>
                    <p className="text-sm text-zinc-600">
                      Thank you, <strong className="text-[#1b1a17]">{bookingConfirmed.parentName}</strong>. Your inquiry for{' '}
                      <strong className="text-[#1b1a17]">{bookingConfirmed.serviceName}</strong> is saved with Guru Kripa.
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
                        className="btn-accent inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Confirm on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setBookingConfirmed(null)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-zinc-300 px-4 py-2 text-xs sm:text-sm font-medium text-[#1b1a17] whitespace-nowrap"
                      >
                        Book another session
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-4">
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-zinc-600">
                          Your Name
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          placeholder="Full name"
                          value={bookName}
                          onChange={(e) => setBookName(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-600">
                          WhatsApp Number
                        </label>
                        <input
                          type="tel"
                          required
                          maxLength={24}
                          placeholder="10-digit WhatsApp number"
                          value={bookPhone}
                          onChange={(e) => setBookPhone(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-sm tabular-nums focus:border-[#463f90] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-medium text-zinc-600">
                          Service
                        </label>
                        <select
                          value={bookService}
                          onChange={(e) => setBookService(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                        >
                          {GURU_KRIPA_SERVICES.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-600">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          value={bookDate}
                          onChange={(e) => setBookDate(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-600">
                          Preferred Time
                        </label>
                        <select
                          value={bookSlot}
                          onChange={(e) => setBookSlot(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                        >
                          <option value="Morning (10 AM – 1 PM)">Morning (10 AM – 1 PM)</option>
                          <option value="Afternoon (2 PM – 5 PM)">Afternoon (2 PM – 5 PM)</option>
                          <option value="Evening (5 PM – 8 PM)">Evening (5 PM – 8 PM)</option>
                          <option value="Flexible / Weekend">Flexible / Weekend</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-600">
                        Optional Note <span className="font-normal text-zinc-400">(child’s name/DOB, question, or preference)</span>
                      </label>
                      <textarea
                        rows={2}
                        maxLength={500}
                        placeholder="Share anything helpful so Geetha Sree & Leena Jain come prepared..."
                        value={bookNotes}
                        onChange={(e) => setBookNotes(e.target.value)}
                        className="mt-1 w-full rounded-2xl border border-zinc-300 bg-[#fafafa] px-4 py-2.5 text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                      />
                    </div>

                    {bookError && <p className="text-xs text-red-700">{bookError}</p>}

                    <button
                      type="submit"
                      disabled={bookSubmitting}
                      className="btn-accent w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                    >
                      <Calendar className="h-4 w-4" />
                      {bookSubmitting ? 'Submitting request...' : 'Request consultation slot'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
          )}
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-zinc-200/80 bg-[#fafafa] py-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5 text-xs text-zinc-500">
            <LotusLogo size={26} logoDataUrl={settings.logoDataUrl} />
            <span>© 2026 Guru Kripa · Ancient wisdom. Modern clarity.</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-500">
            {GURU_KRIPA_EXPERTS.map((expert) => (
              <a
                key={expert.id}
                href={buildWhatsAppUrl(
                  expert.phone,
                  `Namaste ${expert.name} ji, I visited the Guru Kripa page and have a question.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1b1a17] transition-colors tabular-nums"
              >
                {expert.name.split(' ')[0]}: {expert.phone}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenVisitingCard}
              className="inline-flex min-h-[36px] items-center gap-1.5 hover:text-[#1b1a17] transition-colors whitespace-nowrap"
            >
              <Contact className="h-3.5 w-3.5" />
              Visiting Card
            </button>
            <button
              type="button"
              onClick={onOpenPoster}
              className="inline-flex min-h-[36px] items-center gap-1.5 hover:text-[#1b1a17] transition-colors whitespace-nowrap"
            >
              <FileImage className="h-3.5 w-3.5" />
              Backdrop &amp; Menu
            </button>
            <button
              type="button"
              onClick={onOpenStaff}
              className="inline-flex min-h-[36px] items-center gap-1.5 hover:text-[#1b1a17] transition-colors whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              Practice Workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
