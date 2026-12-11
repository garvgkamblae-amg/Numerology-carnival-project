import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Contact,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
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
import { LotusLogo } from './LotusLogo';
import { NeumerologyIntakeEmbed } from './NeumerologyIntakeEmbed';
import { SacredWheelMotif } from './SacredWheelMotif';

const CREATOR_NAME = 'GARV G KAMBLAE';
const CREATOR_PORTFOLIO_URL = 'https://garv-g-kamblae.higgsfield.app';

interface ParentLandingViewProps {
  settings: StallSettings;
  onOpenVisitingCard: () => void;
}

export const ParentLandingView: React.FC<ParentLandingViewProps> = ({
  settings,
  onOpenVisitingCard,
}) => {
  const [showDeeperServices, setShowDeeperServices] = useState(false);
  const [bookTab, setBookTab] = useState<'intake' | 'slot'>('intake');

  // Consultation booking state
  const [bookName, setBookName] = useState('');
  const [bookPhone, setBookPhone] = useState('');
  const [bookDob, setBookDob] = useState('');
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
    dob?: string;
  } | null>(null);

  const coreServices = GURU_KRIPA_SERVICES.filter((s) => s.category === 'core');
  const deeperServices = GURU_KRIPA_SERVICES.filter((s) => s.category === 'deeper');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToBookWithTab = (tab: 'intake' | 'slot') => {
    setBookTab(tab);
    scrollToSection('book');
  };

  const scrollToBookWithService = (serviceTitle: string) => {
    setBookService(serviceTitle);
    setBookTab('slot');
    scrollToSection('book');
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
    const combinedNotes = [
      bookDob.trim() ? `DOB: ${bookDob.trim()}` : '',
      bookNotes.trim(),
    ]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 500);
    try {
      await createBookingRecord({
        parentName: bookName.trim(),
        whatsapp: bookPhone.trim(),
        serviceName: bookService,
        preferredDate: bookDate.trim(),
        preferredSlot: bookSlot,
        notes: combinedNotes,
        status: 'pending',
        feeAmount: settings.consultationPrice || 0,
      });
      setBookingConfirmed({
        parentName: bookName.trim(),
        serviceName: bookService,
        preferredDate: bookDate.trim(),
        preferredSlot: bookSlot,
        dob: bookDob.trim() || undefined,
      });
      setBookName('');
      setBookPhone('');
      setBookDob('');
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

  const marqueeItems = [
    'GK Consultation & Services',
    'By Guru Krupa',
    settings.carnivalName,
    settings.eventDate,
    'Numerology',
    'Tarot Reading',
    'Name Analysis',
    'Vastu Energy',
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1b1a17]">
      {/* Compact Top Bar (48px mobile / 56px desktop) */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#fafafa]/92 backdrop-blur-md">
        <div className="mx-auto flex h-12 md:h-14 max-w-5xl items-center justify-between gap-3 md:gap-8 px-4 sm:px-6">
          <a
            href="#top"
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-w-0"
          >
            <LotusLogo size={26} logoDataUrl={settings.logoDataUrl} />
            <span className="font-wordmark text-[15px] sm:text-lg font-semibold tracking-tight text-[#1b1a17] truncate">
              GK Consultation &amp; Services
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-500">
            <a href="#services" className="hover:text-[#1b1a17] transition-colors whitespace-nowrap shrink-0">
              Services
            </a>
            <a href="#how-it-works" className="hover:text-[#1b1a17] transition-colors whitespace-nowrap shrink-0">
              How it works
            </a>
            <a href="#experts" className="hover:text-[#1b1a17] transition-colors whitespace-nowrap shrink-0">
              Experts
            </a>
            <a
              href="#book"
              onClick={() => setBookTab('intake')}
              className="hover:text-[#1b1a17] transition-colors whitespace-nowrap shrink-0"
            >
              Intake
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#book"
              onClick={() => setBookTab('slot')}
              className="btn-accent inline-flex min-h-[34px] md:min-h-[38px] items-center justify-center rounded-full px-3.5 md:px-4 py-1 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Book
            </a>
          </div>
        </div>
      </header>

      {/* Smooth Scrollable Announcement & Brand Ribbon */}
      <div
        aria-label="Event and service highlights"
        className="border-b border-zinc-200/70 bg-white/80 py-2 overflow-hidden"
      >
        <div className="gk-marquee-mask overflow-hidden">
          <div className="gk-marquee-track">
            {[0, 1].map((loopIndex) => (
              <div
                key={loopIndex}
                aria-hidden={loopIndex === 1}
                className="flex items-center shrink-0"
              >
                {marqueeItems.map((item, idx) => (
                  <span
                    key={`${loopIndex}-${idx}`}
                    className="inline-flex items-center text-[11px] font-medium uppercase tracking-[0.14em] text-[#463f90] whitespace-nowrap"
                  >
                    <span>{item}</span>
                    <span className="mx-3.5 text-[#c99e1e]" aria-hidden="true">
                      ·
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <main id="top">
        {/* Clean, Uncluttered Mobile-First Hero */}
        <section className="relative overflow-hidden border-b border-zinc-200/70">
          <SacredWheelMotif
            size={760}
            opacity={0.075}
            className="absolute left-1/2 top-1/2"
          />

          <div className="relative mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-20 lg:py-24 text-center">
            <p className="eyebrow rise">By Guru Krupa</p>

            <h1 className="rise rise-1 mt-2.5 sm:mt-3.5 font-display text-[2.15rem] leading-[1.08] sm:text-5xl lg:text-[3.5rem] font-normal text-[#1b1a17]">
              GK Consultation &amp; Services
            </h1>

            <p className="rise rise-2 mx-auto mt-3 sm:mt-4 max-w-md text-[15px] sm:text-base leading-relaxed text-zinc-600">
              Numerology, Tarot &amp; Vastu guidance by{' '}
              <strong className="font-medium text-[#1b1a17]">Geitasre &amp; Leena Jain</strong>.
            </p>

            {/* Full-width thumb-friendly CTAs on mobile, inline on sm+ */}
            <div className="rise rise-3 mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
              <a
                href="#book"
                onClick={() => setBookTab('intake')}
                className="btn-accent inline-flex min-h-[50px] sm:min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 py-3 sm:py-2.5 text-sm font-medium whitespace-nowrap"
              >
                Fill Intake Form
                <ArrowRight className="h-4 w-4 shrink-0" />
              </a>
              <div className="grid grid-cols-2 sm:flex gap-2.5">
                <a
                  href="#book"
                  onClick={() => setBookTab('slot')}
                  className="inline-flex min-h-[48px] sm:min-h-[46px] items-center justify-center rounded-full border border-zinc-300 bg-white px-4 sm:px-5 py-2.5 text-sm font-medium text-[#1b1a17] hover:border-[#463f90]/50 transition-colors whitespace-nowrap"
                >
                  Quick Slot
                </a>
                <button
                  type="button"
                  onClick={onOpenVisitingCard}
                  className="inline-flex min-h-[48px] sm:min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 sm:px-5 py-2.5 text-sm font-medium text-[#1b1a17] hover:border-[#463f90]/50 transition-colors whitespace-nowrap"
                >
                  <Contact className="h-4 w-4 text-[#463f90] shrink-0" />
                  Save Card
                </button>
              </div>
            </div>

            <p className="mt-5 sm:mt-6 text-xs text-zinc-500">
              Ancient wisdom. Modern clarity.
              <span className="hidden sm:inline"> · {priceCaption}</span>
            </p>
          </div>
        </section>

        {/* Core 6 Consultations + Expandable 6 Symbolic Offerings */}
        <section id="services" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
          <div className="max-w-xl">
            <p className="eyebrow">Services</p>
            <span className="gold-rule mt-2" />
            <h2 className="mt-3 font-display text-[1.7rem] leading-tight sm:text-4xl font-light text-[#1b1a17]">
              12 Holistic Disciplines
            </h2>
          </div>

          <div className="mt-5 sm:mt-9 grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coreServices.map((svc) => (
              <div
                key={svc.id}
                className="card-lift flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-4 sm:p-6"
              >
                <div>
                  <p className="text-[11px] font-medium tracking-wider uppercase text-zinc-400 tabular-nums">
                    {svc.number}
                    <span className="hidden sm:inline"> · {svc.bestFor}</span>
                  </p>
                  <h3 className="mt-1 font-display text-xl sm:text-2xl font-normal text-[#1b1a17]">
                    {svc.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-xs font-medium text-[#463f90]">
                    {svc.tagline}
                  </p>
                  <p className="hidden sm:block mt-2.5 text-sm leading-relaxed text-zinc-600">
                    {svc.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToBookWithService(svc.title)}
                  className="mt-3.5 sm:mt-5 inline-flex min-h-[42px] w-full sm:w-auto items-center justify-between sm:justify-start gap-1.5 rounded-xl sm:rounded-none border border-zinc-200/90 sm:border-0 bg-[#fafafa] sm:bg-transparent px-3.5 sm:px-0 text-xs font-medium text-[#463f90] hover:border-[#463f90]/40 hover:text-[#2F1758] transition-colors whitespace-nowrap"
                >
                  <span>Inquire</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            ))}
          </div>

          {/* Expandable Deeper 6 Symbolic Offerings */}
          <div className="mt-4 sm:mt-6 rounded-2xl border border-zinc-200/90 bg-white">
            <button
              type="button"
              onClick={() => setShowDeeperServices((v) => !v)}
              className="flex w-full min-h-[58px] items-center justify-between gap-3 px-4 sm:px-6 py-3.5 text-left"
            >
              <div className="min-w-0">
                <h3 className="font-display text-lg sm:text-xl font-normal text-[#1b1a17]">
                  6 Symbolic Offerings
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 truncate">
                  Zibu · Sigils · Crystals · Yantras · Healing Codes · Switch Words
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-600">
                {showDeeperServices ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </span>
            </button>

            {showDeeperServices && (
              <div className="grid gap-3 sm:gap-4 border-t border-zinc-100 p-4 sm:p-6 sm:grid-cols-2 lg:grid-cols-3">
                {deeperServices.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-[#fafafa] p-4"
                  >
                    <div>
                      <p className="text-[11px] font-medium text-zinc-400 tabular-nums">
                        {svc.number}
                      </p>
                      <h4 className="mt-0.5 font-display text-lg font-normal text-[#1b1a17]">
                        {svc.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#463f90]">{svc.tagline}</p>
                      <p className="hidden sm:block mt-1.5 text-xs leading-relaxed text-zinc-600">
                        {svc.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToBookWithService(svc.title)}
                      className="mt-3 inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-[#463f90] hover:text-[#2F1758] self-start whitespace-nowrap"
                    >
                      Request
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How It Works — Concise 3 Steps */}
        <section
          id="how-it-works"
          className="border-y border-zinc-200/80 bg-white py-10 sm:py-16"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="eyebrow">How it works</p>
            <span className="gold-rule mt-2" />
            <h2 className="mt-3 font-display text-[1.7rem] leading-tight sm:text-4xl font-light text-[#1b1a17]">
              Three simple steps
            </h2>

            <div className="mt-6 sm:mt-9 grid gap-4 sm:gap-8 md:grid-cols-3">
              {[
                {
                  step: '1',
                  title: 'Share details',
                  body: 'Fill the intake form or pick a quick slot.',
                },
                {
                  step: '2',
                  title: 'Prepared with care',
                  body: 'Geitasre & Leena Jain craft your reading.',
                },
                {
                  step: '3',
                  title: 'Sent to WhatsApp',
                  body: 'Receive your digital report on your phone.',
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-3.5 md:block md:space-y-2">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c99e1e]/60 text-xs font-medium text-[#463f90] tabular-nums">
                    {item.step}
                  </span>
                  <div className="space-y-0.5">
                    <h3 className="font-display text-lg sm:text-xl font-normal text-[#1b1a17]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-zinc-600">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Practising Experts Section — One-Tap Phone Call & WhatsApp Buttons */}
        <section id="experts" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 space-y-6">
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-5 sm:p-9">
            <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="eyebrow">Your Guides</p>
                <span className="gold-rule" />
                <div className="flex items-center gap-3.5 pt-1">
                  <LotusLogo size={48} logoDataUrl={settings.logoDataUrl} />
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl sm:text-3xl font-light text-[#1b1a17]">
                      Geitasre &amp; Leena Jain
                    </h2>
                    <p className="text-xs text-[#463f90] font-medium">
                      GK Consultation &amp; Services · Guru Krupa
                    </p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-zinc-600">
                  Positive, plain-language guidance for families, students, and businesses.
                </p>
                {settings.stallLocation && (
                  <p className="text-xs text-zinc-500">
                    {settings.stallLocation}
                    {settings.eventDate ? ` · ${settings.eventDate}` : ''}
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {GURU_KRIPA_EXPERTS.map((expert) => (
                  <div
                    key={expert.id}
                    className="rounded-2xl border border-zinc-200/80 bg-[#fafafa] p-4 space-y-3"
                  >
                    <div>
                      <p className="font-display text-lg font-medium text-[#1b1a17]">
                        {expert.name}
                      </p>
                      <p className="text-xs text-[#463f90]">{expert.specialty}</p>
                    </div>

                    {/* Thumb-Friendly 2-Column WhatsApp & Call Actions */}
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={buildWhatsAppUrl(
                          expert.phone,
                          `Namaste ${expert.name} ji, I visited GK Consultation & Services (Guru Krupa) and would like to inquire about a consultation.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#463f90] px-3 text-xs font-medium text-white hover:bg-[#3c3189] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                        WhatsApp
                      </a>
                      <a
                        href={`tel:${expert.phone.replace(/\s+/g, '')}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-[#1b1a17] hover:border-[#463f90] transition-colors whitespace-nowrap tabular-nums"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#463f90] shrink-0" />
                        Call
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-zinc-500 pt-0.5">
                      <span className="tabular-nums">{expert.phone}</span>
                      <a
                        href={`mailto:${expert.email}`}
                        className="inline-flex min-h-[36px] items-center gap-1.5 hover:text-[#1b1a17] truncate max-w-full"
                      >
                        <Mail className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate">{expert.email}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {settings.testimonials.length > 0 && (
            <div className="grid gap-3.5 sm:gap-4 md:grid-cols-2">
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
        <section id="book" className="mx-auto max-w-5xl px-4 pb-12 sm:px-6 sm:pb-20 space-y-5">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Get Started</p>
              <span className="gold-rule mt-2" />
              <h2 className="mt-3 font-display text-[1.7rem] leading-tight sm:text-4xl font-light text-[#1b1a17]">
                Book your reading
              </h2>
            </div>

            {/* Full-width 2-button mobile switcher */}
            <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setBookTab('intake')}
                className={`min-h-[44px] sm:min-h-[38px] rounded-full px-3 sm:px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                  bookTab === 'intake'
                    ? 'bg-[#463f90] text-white'
                    : 'text-zinc-600 hover:text-[#1b1a17]'
                }`}
              >
                Intake Form
              </button>
              <button
                type="button"
                onClick={() => setBookTab('slot')}
                className={`min-h-[44px] sm:min-h-[38px] rounded-full px-3 sm:px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                  bookTab === 'slot'
                    ? 'bg-[#463f90] text-white'
                    : 'text-zinc-600 hover:text-[#1b1a17]'
                }`}
              >
                Quick Slot
              </button>
            </div>
          </div>

          {bookTab === 'intake' ? (
            <NeumerologyIntakeEmbed compactHeader />
          ) : (
            <div className="rounded-3xl border border-zinc-200/90 bg-white p-5 sm:p-9">
              <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-5 space-y-2">
                  <p className="eyebrow">1-on-1 Sessions</p>
                  <span className="gold-rule" />
                  <h3 className="font-display text-2xl sm:text-3xl font-light text-[#1b1a17]">
                    Request a slot
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Online or in-person. We’ll confirm on WhatsApp.
                  </p>
                  {settings.showPricesPublicly && settings.consultationPrice > 0 && (
                    <p className="text-xs font-medium text-[#463f90] tabular-nums">
                      Starting at ₹{settings.consultationPrice}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7">
                  {bookingConfirmed ? (
                    <div className="rounded-2xl border border-zinc-200 bg-[#fafafa] p-5 sm:p-6 space-y-4">
                      <div className="flex items-center gap-2.5 text-[#463f90]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#463f90] text-white">
                          <Check className="h-4 w-4" />
                        </span>
                        <h3 className="font-display text-2xl font-normal text-[#1b1a17]">
                          Request received
                        </h3>
                      </div>
                      <p className="text-sm text-zinc-600">
                        Thank you, <strong className="text-[#1b1a17]">{bookingConfirmed.parentName}</strong>. Your{' '}
                        <strong className="text-[#1b1a17]">{bookingConfirmed.serviceName}</strong> request is saved with GK Consultation &amp; Services (Guru Krupa).
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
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
                          className="btn-accent inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap"
                        >
                          <ExternalLink className="h-4 w-4 shrink-0" />
                          Confirm on WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => setBookingConfirmed(null)}
                          className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-[#1b1a17] whitespace-nowrap"
                        >
                          Book another
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleBookingSubmit} className="space-y-4">
                      <div className="grid gap-3.5 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-600">
                            Your Name
                          </label>
                          <input
                            type="text"
                            required
                            autoComplete="name"
                            maxLength={100}
                            placeholder="Full name"
                            value={bookName}
                            onChange={(e) => setBookName(e.target.value)}
                            className="mt-1.5 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600">
                            WhatsApp Number
                          </label>
                          <input
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            required
                            maxLength={24}
                            placeholder="10-digit number"
                            value={bookPhone}
                            onChange={(e) => setBookPhone(e.target.value)}
                            className="mt-1.5 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-4 text-base sm:text-sm tabular-nums focus:border-[#463f90] focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600">
                            Date of Birth
                          </label>
                          <input
                            type="date"
                            value={bookDob}
                            onChange={(e) => setBookDob(e.target.value)}
                            className="mt-1.5 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-base sm:text-sm tabular-nums focus:border-[#463f90] focus:bg-white focus:outline-none"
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
                            className="mt-1.5 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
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
                            className="mt-1.5 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600">
                            Preferred Time
                          </label>
                          <select
                            value={bookSlot}
                            onChange={(e) => setBookSlot(e.target.value)}
                            className="mt-1.5 w-full min-h-[48px] sm:min-h-[44px] rounded-2xl sm:rounded-full border border-zinc-300 bg-[#fafafa] px-3.5 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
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
                          Note <span className="font-normal text-zinc-400">(optional)</span>
                        </label>
                        <textarea
                          rows={2}
                          maxLength={500}
                          placeholder="Any question or preference..."
                          value={bookNotes}
                          onChange={(e) => setBookNotes(e.target.value)}
                          className="mt-1.5 w-full rounded-2xl border border-zinc-300 bg-[#fafafa] px-4 py-3 text-base sm:text-sm focus:border-[#463f90] focus:bg-white focus:outline-none"
                        />
                      </div>

                      {bookError && <p className="text-xs text-red-700">{bookError}</p>}

                      <button
                        type="submit"
                        disabled={bookSubmitting}
                        className="btn-accent w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                      >
                        <Calendar className="h-4 w-4 shrink-0" />
                        {bookSubmitting ? 'Submitting...' : 'Request Slot'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-zinc-200/80 bg-[#fafafa] py-7 pb-24 md:pb-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-3.5 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5 text-xs text-zinc-500">
            <LotusLogo size={24} logoDataUrl={settings.logoDataUrl} />
            <span>© 2026 GK Consultation &amp; Services · Guru Krupa</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs text-zinc-500">
            {GURU_KRIPA_EXPERTS.map((expert) => (
              <a
                key={expert.id}
                href={buildWhatsAppUrl(
                  expert.phone,
                  `Namaste ${expert.name} ji, I visited GK Consultation & Services (Guru Krupa) and have a question.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center hover:text-[#1b1a17] transition-colors tabular-nums"
              >
                {expert.name.split(' ')[0]}: {expert.phone}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenVisitingCard}
              className="inline-flex min-h-[40px] items-center gap-1.5 hover:text-[#1b1a17] transition-colors whitespace-nowrap"
            >
              <Contact className="h-3.5 w-3.5" />
              Visiting Card
            </button>
          </div>
        </div>

        <div className="mx-auto mt-4 max-w-5xl border-t border-zinc-200/70 px-4 pt-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>
            Built by{' '}
            {CREATOR_PORTFOLIO_URL ? (
              <a
                href={CREATOR_PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold tracking-[0.06em] text-[#463f90] hover:text-[#2F1758] underline-offset-4 hover:underline"
              >
                {CREATOR_NAME}
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="font-semibold tracking-[0.06em] text-[#463f90]">
                {CREATOR_NAME}
              </span>
            )}
          </span>
        </div>
      </footer>

      {/* Mobile-Only One-Handed Thumb Navigation Bar (56px — keeps total sticky chrome <= 15%) */}
      <nav
        aria-label="Quick mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200/90 bg-[#fafafa]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          <button
            type="button"
            onClick={() => scrollToSection('services')}
            className="flex flex-col items-center justify-center min-h-[48px] px-1 text-zinc-600 active:text-[#463f90] transition-colors"
          >
            <Compass className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-medium tracking-tight whitespace-nowrap">
              Services
            </span>
          </button>
          <button
            type="button"
            onClick={() => scrollToBookWithTab('intake')}
            className="flex flex-col items-center justify-center min-h-[48px] px-1 text-[#463f90] transition-colors"
          >
            <FileText className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-semibold tracking-tight whitespace-nowrap">
              Intake
            </span>
          </button>
          <button
            type="button"
            onClick={() => scrollToBookWithTab('slot')}
            className="flex flex-col items-center justify-center min-h-[48px] px-1 text-zinc-600 active:text-[#463f90] transition-colors"
          >
            <Calendar className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-medium tracking-tight whitespace-nowrap">
              Book Slot
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenVisitingCard}
            className="flex flex-col items-center justify-center min-h-[48px] px-1 text-zinc-600 active:text-[#463f90] transition-colors"
          >
            <Contact className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-medium tracking-tight whitespace-nowrap">
              Save Card
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
};
