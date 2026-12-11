import React, { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';
import {
  clearSavedDailyTarot,
  getTodayDateKey,
  GURU_KRIPA_TAROT_DECK,
  loadSavedDailyTarot,
  pickThreeDistinctCards,
  saveDailyTarot,
  TAROT_FOCUS_OPTIONS,
  type TarotCardData,
  type TarotFocusKey,
} from '../lib/tarotDeck';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import type { StallSettings } from '../types';
import { WHOLE_FOL_CENTERS } from './StallBackdropBanner';

interface DailyTarotDrawProps {
  settings: StallSettings;
  onBookTarot: (serviceTitle: string) => void;
}

/**
 * Custom antique-gold sacred-geometry emblem rendered on each revealed Tarot card
 * so every Major Arcana card feels distinct, refined, and print-worthy.
 */
const TarotCardArtwork: React.FC<{ cardId: string }> = ({ cardId }) => {
  switch (cardId) {
    case 'the-sun':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="22" stroke="#E7CB78" strokeWidth="1.6" />
          <circle cx="60" cy="60" r="14" stroke="#C9A84C" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="60" cy="60" r="5" fill="#E7CB78" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const r1 = 27;
            const r2 = i % 2 === 0 ? 48 : 39;
            return (
              <line
                key={i}
                x1={60 + Math.cos(angle) * r1}
                y1={60 + Math.sin(angle) * r1}
                x2={60 + Math.cos(angle) * r2}
                y2={60 + Math.sin(angle) * r2}
                stroke="#C9A84C"
                strokeWidth={i % 2 === 0 ? 1.5 : 1}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      );

    case 'the-star':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="46" stroke="#C9A84C" strokeWidth="0.9" strokeOpacity="0.55" />
          <path
            d="M60 16 L66 54 L104 60 L66 66 L60 104 L54 66 L16 60 L54 54 Z"
            stroke="#E7CB78"
            strokeWidth="1.5"
            fill="rgba(201,168,76,0.12)"
          />
          <path
            d="M60 32 L64 56 L88 60 L64 64 L60 88 L56 64 L32 60 L56 56 Z"
            stroke="#C9A84C"
            strokeWidth="1"
            transform="rotate(45 60 60)"
          />
          <circle cx="60" cy="60" r="4.5" fill="#E7CB78" />
        </svg>
      );

    case 'high-priestess':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <line x1="28" y1="24" x2="28" y2="96" stroke="#C9A84C" strokeWidth="1.4" />
          <line x1="92" y1="24" x2="92" y2="96" stroke="#C9A84C" strokeWidth="1.4" />
          <circle cx="60" cy="48" r="16" stroke="#E7CB78" strokeWidth="1.5" />
          <path
            d="M44 74 C50 86, 70 86, 76 74 C69 80, 51 80, 44 74 Z"
            stroke="#E7CB78"
            strokeWidth="1.4"
            fill="rgba(231,203,120,0.22)"
          />
          <circle cx="60" cy="48" r="4" fill="#C9A84C" />
        </svg>
      );

    case 'the-empress':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="48" r="20" stroke="#E7CB78" strokeWidth="1.6" />
          <line x1="60" y1="68" x2="60" y2="98" stroke="#E7CB78" strokeWidth="1.6" />
          <line x1="46" y1="84" x2="74" y2="84" stroke="#E7CB78" strokeWidth="1.6" />
          <path d="M40 28 L48 18 L60 26 L72 18 L80 28" stroke="#C9A84C" strokeWidth="1.2" />
          <circle cx="60" cy="48" r="5" stroke="#C9A84C" strokeWidth="1.2" />
        </svg>
      );

    case 'wheel-of-fortune':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="44" stroke="#E7CB78" strokeWidth="1.5" />
          <circle cx="60" cy="60" r="34" stroke="#C9A84C" strokeWidth="1" />
          <circle cx="60" cy="60" r="10" stroke="#E7CB78" strokeWidth="1.4" />
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * 45 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={60 + Math.cos(angle) * 10}
                y1={60 + Math.sin(angle) * 10}
                x2={60 + Math.cos(angle) * 44}
                y2={60 + Math.sin(angle) * 44}
                stroke="#C9A84C"
                strokeWidth="1.1"
              />
            );
          })}
          <circle cx="60" cy="60" r="3.5" fill="#E7CB78" />
        </svg>
      );

    case 'the-lovers':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <circle cx="46" cy="62" r="24" stroke="#E7CB78" strokeWidth="1.5" />
          <circle cx="74" cy="62" r="24" stroke="#E7CB78" strokeWidth="1.5" />
          <path d="M60 22 L64 34 L60 39 L56 34 Z" fill="#C9A84C" />
          <circle cx="60" cy="62" r="4" fill="#E7CB78" />
        </svg>
      );

    case 'the-chariot':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <polygon
            points="60,18 96,86 24,86"
            stroke="#E7CB78"
            strokeWidth="1.5"
            fill="rgba(201,168,76,0.08)"
          />
          <line x1="60" y1="18" x2="60" y2="98" stroke="#C9A84C" strokeWidth="1.1" />
          <circle cx="34" cy="86" r="10" stroke="#C9A84C" strokeWidth="1.3" />
          <circle cx="86" cy="86" r="10" stroke="#C9A84C" strokeWidth="1.3" />
          <circle cx="60" cy="58" r="5" fill="#E7CB78" />
        </svg>
      );

    case 'strength':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <path
            d="M32 48 C32 34, 52 34, 60 48 C68 62, 88 62, 88 48 C88 34, 68 34, 60 48 C52 62, 32 62, 32 48 Z"
            stroke="#E7CB78"
            strokeWidth="1.7"
          />
          <circle cx="60" cy="78" r="18" stroke="#C9A84C" strokeWidth="1.2" />
          <polygon points="60,65 71,84 49,84" stroke="#E7CB78" strokeWidth="1.2" />
        </svg>
      );

    case 'the-hermit':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <polygon
            points="60,22 84,54 60,96 36,54"
            stroke="#E7CB78"
            strokeWidth="1.5"
            fill="rgba(201,168,76,0.08)"
          />
          <circle cx="60" cy="54" r="10" stroke="#C9A84C" strokeWidth="1.2" />
          <circle cx="60" cy="54" r="4" fill="#E7CB78" />
          <line x1="60" y1="14" x2="60" y2="22" stroke="#C9A84C" strokeWidth="1.4" />
        </svg>
      );

    case 'temperance':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <polygon points="60,22 86,66 34,66" stroke="#E7CB78" strokeWidth="1.4" />
          <polygon points="60,98 86,54 34,54" stroke="#C9A84C" strokeWidth="1.4" />
          <circle cx="60" cy="60" r="7" stroke="#E7CB78" strokeWidth="1.4" />
          <circle cx="60" cy="60" r="2.8" fill="#E7CB78" />
        </svg>
      );

    case 'the-world':
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <ellipse cx="60" cy="60" rx="30" ry="44" stroke="#E7CB78" strokeWidth="1.5" />
          <ellipse cx="60" cy="60" rx="44" ry="30" stroke="#C9A84C" strokeWidth="1.1" />
          <circle cx="60" cy="60" r="14" stroke="#E7CB78" strokeWidth="1.4" />
          <circle cx="60" cy="60" r="4" fill="#E7CB78" />
        </svg>
      );

    default:
      // The Magician & fallback sacred geometry
      return (
        <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="38" stroke="#C9A84C" strokeWidth="1.2" />
          <rect
            x="33"
            y="33"
            width="54"
            height="54"
            stroke="#E7CB78"
            strokeWidth="1.3"
            transform="rotate(45 60 60)"
          />
          <line x1="60" y1="16" x2="60" y2="104" stroke="#C9A84C" strokeWidth="1.1" />
          <circle cx="60" cy="60" r="6" fill="#E7CB78" />
        </svg>
      );
  }
};

/**
 * Miniature whole-circle Flower of Life back motif for face-down Tarot cards.
 */
const TarotCardBackMedallion: React.FC<{ index: number }> = ({ index }) => (
  <svg
    viewBox="0 0 260 260"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="h-24 w-24 sm:h-28 sm:w-28"
    aria-hidden="true"
  >
    <defs>
      <clipPath id={`gk-tarot-fol-clip-${index}`}>
        <circle cx="130" cy="130" r="108" />
      </clipPath>
    </defs>
    <circle cx="130" cy="130" r="116" stroke="#C9A84C" strokeWidth="2.4" />
    <circle cx="130" cy="130" r="108" stroke="#C9A84C" strokeWidth="1.8" />
    <g clipPath={`url(#gk-tarot-fol-clip-${index})`} stroke="#E7CB78" strokeWidth="1.6" strokeOpacity="0.85">
      {WHOLE_FOL_CENTERS.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="36" />
      ))}
    </g>
  </svg>
);

export const DailyTarotDraw: React.FC<DailyTarotDrawProps> = ({
  settings,
  onBookTarot,
}) => {
  const [focus, setFocus] = useState<TarotFocusKey>('daily');
  const [spread, setSpread] = useState<TarotCardData[]>(() => pickThreeDistinctCards());
  const [selectedCard, setSelectedCard] = useState<TarotCardData | null>(null);
  const [isDailySaved, setIsDailySaved] = useState(false);

  useEffect(() => {
    const saved = loadSavedDailyTarot();
    if (!saved) return;
    const found = GURU_KRIPA_TAROT_DECK.find((c) => c.id === saved.cardId);
    if (found) {
      setSelectedCard(found);
      setFocus(saved.focus);
      setIsDailySaved(true);
    }
  }, []);

  const activeFocusOption =
    TAROT_FOCUS_OPTIONS.find((item) => item.id === focus) ?? TAROT_FOCUS_OPTIONS[0];

  const handleSelectFaceDownCard = (slotIndex: number) => {
    const drawn = spread[slotIndex] ?? spread[0];
    if (!drawn) return;
    setSelectedCard(drawn);
    setIsDailySaved(true);
    saveDailyTarot({
      dateKey: getTodayDateKey(),
      cardId: drawn.id,
      focus,
      spreadIds: spread.map((c) => c.id),
      pickedSlot: slotIndex,
    });
  };

  const handleChangeFocus = (nextFocus: TarotFocusKey) => {
    setFocus(nextFocus);
    if (selectedCard) {
      saveDailyTarot({
        dateKey: getTodayDateKey(),
        cardId: selectedCard.id,
        focus: nextFocus,
        spreadIds: spread.map((c) => c.id),
        pickedSlot: 0,
      });
    }
  };

  const handleDrawAnother = () => {
    const nextSpread = pickThreeDistinctCards(selectedCard ? [selectedCard.id] : []);
    setSpread(nextSpread);
    setSelectedCard(null);
    setIsDailySaved(false);
    clearSavedDailyTarot();
  };

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const shareMessage = selectedCard
    ? `Namaste! I drew "${selectedCard.numeral} · ${selectedCard.title}" (${selectedCard.theme}) on Guru Kripa's Daily Tarot Draw today. Insight: ${selectedCard.insights[focus]} — I'd love to explore a full Tarot Reading session with Geetha Sree & Leena Jain.`
    : '';

  return (
    <section
      id="daily-tarot"
      className="border-b border-zinc-200/80 bg-[#FAF7F2]/75 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
        {/* Section Header + Focus Area Selector */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow">Daily Tarot Reflection · Instant Spiritual Insight</p>
            <span className="gold-rule mt-3" />
            <h2
              className="mt-4 font-display text-3xl sm:text-4xl font-light text-[#1b1a17]"
              style={{ textWrap: 'balance' }}
            >
              Draw your daily Tarot card for calm clarity.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
              Choose an area of life, take one unhurried breath, and tap any of the three cards below for a gentle, positive-only message from Guru Kripa.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Tarot reflection focus"
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl sm:rounded-full border border-zinc-200/90 bg-white p-1 self-start"
          >
            {TAROT_FOCUS_OPTIONS.map((option) => {
              const active = focus === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleChangeFocus(option.id)}
                  className={`min-h-[38px] rounded-full px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#463f90] ${
                    active
                      ? 'bg-[#2F1758] text-[#FAF5EB]'
                      : 'text-zinc-600 hover:text-[#1b1a17]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Draw Stage */}
        <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-8 lg:p-10">
          {!selectedCard ? (
            <div className="space-y-7 text-center">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#463f90]">
                  {activeFocusOption.prompt}
                </p>
                <p className="text-xs text-zinc-500">
                  Tap whichever card draws your eye first · {todayFormatted}
                </p>
              </div>

              <div className="mx-auto grid max-w-2xl grid-cols-3 gap-3 sm:gap-6">
                {spread.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleSelectFaceDownCard(idx)}
                    aria-label={`Draw Tarot Card ${idx + 1}`}
                    className="group relative mx-auto w-full max-w-[190px] aspect-[3/4.6] rounded-2xl p-2 sm:p-2.5 text-center transition-transform duration-200 hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#463f90] focus-visible:ring-offset-2"
                    style={{
                      background:
                        'radial-gradient(ellipse 80% 75% at 50% 45%, #2C1557 0%, #1D1038 65%, #130926 100%)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-2 rounded-xl border border-[#C9A84C]/80 transition-colors duration-200 group-hover:border-[#E7CB78]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 rounded-lg border border-[#C9A84C]/35"
                    />
                    <span className="relative z-10 flex h-full w-full flex-col items-center justify-between py-4 px-2">
                      <span className="text-[10px] tracking-[0.2em] uppercase text-[#E7CB78]/85 tabular-nums">
                        {idx === 0 ? 'I' : idx === 1 ? 'II' : 'III'}
                      </span>
                      <TarotCardBackMedallion index={idx} />
                      <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.14em] uppercase text-[#FAF5EB]/90 group-hover:text-[#E7CB78] transition-colors">
                        Reveal Card
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setSpread(pickThreeDistinctCards(spread.map((c) => c.id)))}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-[#2F1758] transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Shuffle deck
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              {/* Left: Revealed Tarot Card Visual */}
              <div className="lg:col-span-5 flex justify-center">
                <div
                  className="relative w-full max-w-[270px] aspect-[3/4.6] rounded-2xl p-4 text-center flex flex-col justify-between items-center shadow-lg"
                  style={{
                    background:
                      'radial-gradient(ellipse 80% 70% at 50% 42%, #2E175B 0%, #1D1038 64%, #130926 100%)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#C9A84C]/85"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3.5 rounded-lg border border-[#C9A84C]/35"
                  />

                  <div className="relative z-10 pt-2">
                    <p className="font-display text-sm tracking-[0.22em] text-[#E7CB78]">
                      {selectedCard.numeral}
                    </p>
                    <p className="mt-0.5 text-[10px] tracking-[0.18em] uppercase text-[#FAF5EB]/70">
                      Guru Kripa Tarot
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-center py-2">
                    <TarotCardArtwork cardId={selectedCard.id} />
                  </div>

                  <div className="relative z-10 pb-2 space-y-1">
                    <div
                      aria-hidden="true"
                      className="mx-auto h-px w-20 bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent"
                    />
                    <p className="pt-1 font-display text-2xl font-semibold tracking-wide text-[#FAF5EB]">
                      {selectedCard.title}
                    </p>
                    <p className="text-[10px] tracking-[0.16em] uppercase text-[#E7CB78]">
                      {selectedCard.theme}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Plain-Language Spiritual Insight & Actions */}
              <div className="lg:col-span-7 space-y-5">
                <div className="space-y-2">
                  <p className="text-xs text-zinc-500">
                    <span>{isDailySaved ? "Today's Drawn Card" : 'Drawn Card'}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{todayFormatted}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{selectedCard.element} Element</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{activeFocusOption.label}</span>
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-light text-[#1b1a17]">
                    {selectedCard.numeral}. {selectedCard.title}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-zinc-700">
                    {selectedCard.insights[focus]}
                  </p>
                </div>

                <div className="grid gap-4 border-y border-zinc-200/80 py-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium tracking-wider uppercase text-[#463f90]">
                      Practical Step for Today
                    </p>
                    <p className="text-sm leading-relaxed text-zinc-700">
                      {selectedCard.practicalStep}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium tracking-wider uppercase text-[#8C6D2E]">
                      Daily Affirmation
                    </p>
                    <p className="font-display text-base italic leading-relaxed text-[#1b1a17]">
                      “{selectedCard.affirmation}”
                    </p>
                  </div>
                </div>

                <p className="text-xs text-zinc-500">
                  Harmonizing tone for today:{' '}
                  <strong className="font-medium text-[#1b1a17]">
                    {selectedCard.luckyColor}
                  </strong>{' '}
                  · Want a deeper personal 3-card or 1-on-1 Tarot Reading with Geetha Sree &amp; Leena Jain?
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onBookTarot('Tarot Reading')}
                    className="btn-accent inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap"
                  >
                    Book a Live Tarot Reading
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href={buildWhatsAppUrl(settings.whatsappNumber, shareMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#1b1a17] hover:border-[#463f90] transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#463f90]" />
                    Ask on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={handleDrawAnother}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-2 text-xs font-medium text-zinc-500 hover:text-[#2F1758] transition-colors whitespace-nowrap"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Draw another card
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
