import React from 'react';
import {
  BRAND_IMAGES,
  GURU_KRIPA_EXPERTS,
  GURU_KRIPA_SERVICES,
  type StallSettings,
} from '../types';

export type MenuCardTheme = 'ivory' | 'midnight';

export interface MenuServicePriceMap {
  [serviceId: string]: string;
}

export const DEFAULT_MENU_PRICES: MenuServicePriceMap = {
  numerology: '₹149 / ₹1,100',
  'name-analysis': '₹149 / ₹1,100',
  'tarot-cards': 'Ask at Stall',
  'business-numerology': 'Ask at Stall',
  'vastu-energy-science': '₹149 / ₹1,100',
  'signature-analysis': 'Ask at Stall',
};

export interface StallMenuCardProps {
  settings: StallSettings;
  theme: MenuCardTheme;
  showPrices: boolean;
  priceMap: MenuServicePriceMap;
  menuSubtitle: string;
}

const CORE_6_SERVICES = GURU_KRIPA_SERVICES.filter((s) => s.category === 'core');
const SYMBOLIC_6_SERVICES = GURU_KRIPA_SERVICES.filter((s) => s.category === 'deeper');

/**
 * Luxury 3:4 portrait laminated Stall Table Menu Card displaying all 12 Guru Krupa
 * consultations, optional prices, event date (12th December 2026), and expert contacts.
 */
export const StallMenuCard: React.FC<StallMenuCardProps> = ({
  settings,
  theme,
  showPrices,
  priceMap,
  menuSubtitle,
}) => {
  const dark = theme === 'midnight';
  const logoSrc = settings.logoDataUrl || BRAND_IMAGES.logo;
  const geetha = GURU_KRIPA_EXPERTS[0];
  const leena = GURU_KRIPA_EXPERTS[1];

  return (
    <article
      aria-label="Guru Krupa Stall Table Menu Card"
      className={`printable-poster-sheet relative mx-auto w-full aspect-[3/4] overflow-hidden select-none flex flex-col justify-between p-6 sm:p-8 print:p-9 ${
        dark ? 'bg-[#1D113C] text-[#F5EFE6]' : 'bg-[#FAF5EB] text-[#1b1a17]'
      }`}
    >
      {/* Bespoke Generated Background Art (Ivory Letterpress Parchment or Royal Silk) */}
      <img
        src={dark ? BRAND_IMAGES.backdropArt : BRAND_IMAGES.menuCardArt}
        alt={dark ? 'Royal violet silk menu backdrop' : 'Ivory cotton parchment lotus menu card'}
        referrerPolicy="no-referrer"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
          dark ? 'opacity-90' : 'scale-[1.11] opacity-95'
        }`}
      />

      {/* Clean Legibility Wash so every menu line reads crisply in print */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: dark
            ? 'linear-gradient(180deg, rgba(22,12,48,0.72) 0%, rgba(22,12,48,0.82) 50%, rgba(22,12,48,0.78) 100%)'
            : 'linear-gradient(180deg, rgba(250,245,235,0.28) 0%, rgba(252,249,242,0.86) 24%, rgba(252,249,242,0.88) 76%, rgba(250,245,235,0.32) 100%)',
        }}
      />

      {/* Fine Double Hairline Frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3 sm:inset-4 border ${
          dark ? 'border-[#C9A84C]/80' : 'border-[#C9A84C]/85'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[18px] sm:inset-[22px] border ${
          dark ? 'border-[#C9A84C]/30' : 'border-[#2F1758]/15'
        }`}
      />

      {/* TOP HEADER */}
      <header className="relative z-10 flex flex-col items-center text-center pt-2">
        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-[#F5F3F0] ring-2 ring-[#C9A84C] overflow-hidden flex items-center justify-center">
          <img
            src={logoSrc}
            alt="Guru Krupa logo"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover scale-[1.04]"
          />
        </div>
        <h1
          className={`mt-1.5 font-wordmark text-xl sm:text-2xl font-bold tracking-[0.08em] leading-tight ${
            dark ? 'text-[#FAF5EB]' : 'text-[#2F1758]'
          }`}
        >
          GK CONSULTATION &amp; SERVICES
        </h1>
        <p
          className={`mt-1 text-[10px] sm:text-[11px] font-medium tracking-[0.15em] uppercase ${
            dark ? 'text-[#E7CB78]' : 'text-[#7D5A3C]'
          }`}
        >
          By Guru Krupa · {settings.eventDate || '12th December 2026'}
        </p>
        <p
          className={`mt-1 text-[10px] sm:text-xs ${
            dark ? 'text-[#F5EFE6]/80' : 'text-[#463f90]'
          }`}
        >
          {menuSubtitle}
        </p>
      </header>

      {/* CORE 6 CONSULTATIONS MENU LIST */}
      <section className="relative z-10 mt-2.5 space-y-2 px-1 sm:px-2">
        <div
          className={`flex items-center justify-between border-b pb-1 ${
            dark ? 'border-[#C9A84C]/40' : 'border-[#C9A84C]/55'
          }`}
        >
          <p
            className={`text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase ${
              dark ? 'text-[#E7CB78]' : 'text-[#463f90]'
            }`}
          >
            Featured Consultations
          </p>
          <p
            className={`text-[9px] sm:text-[10px] tracking-[0.1em] uppercase ${
              dark ? 'text-[#F5EFE6]/65' : 'text-[#7D5A3C]'
            }`}
          >
            {showPrices ? 'Carnival Offering' : '1-on-1 Guidance'}
          </p>
        </div>

        <ol className="divide-y divide-[#C9A84C]/20">
          {CORE_6_SERVICES.map((svc) => (
            <li key={svc.id} className="py-1.5 sm:py-2 flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-[10px] font-semibold text-[#C9A84C] tabular-nums shrink-0">
                    {svc.number}
                  </span>
                  <span
                    className={`font-display text-sm sm:text-base font-bold leading-tight ${
                      dark ? 'text-[#FAF5EB]' : 'text-[#2F1758]'
                    }`}
                  >
                    {svc.title}
                  </span>
                </div>
                <p
                  className={`pl-5 text-[10px] sm:text-[11px] leading-snug ${
                    dark ? 'text-[#F5EFE6]/75' : 'text-zinc-600'
                  }`}
                >
                  {svc.tagline}
                </p>
              </div>
              {showPrices && (
                <span
                  className={`shrink-0 text-[10px] sm:text-xs font-medium tabular-nums ${
                    dark ? 'text-[#E7CB78]' : 'text-[#463f90]'
                  }`}
                >
                  {priceMap[svc.id] || 'Ask at Stall'}
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* SPECIALIZED & SYMBOLIC 6 OFFERINGS */}
      <section className="relative z-10 mt-2 px-1 sm:px-2">
        <div
          className={`border-b pb-1 mb-2 flex items-center justify-between ${
            dark ? 'border-[#C9A84C]/40' : 'border-[#C9A84C]/55'
          }`}
        >
          <p
            className={`text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase ${
              dark ? 'text-[#E7CB78]' : 'text-[#463f90]'
            }`}
          >
            Symbolic &amp; Energy Remedies
          </p>
          <span
            className={`text-[9px] sm:text-[10px] ${
              dark ? 'text-[#F5EFE6]/65' : 'text-[#7D5A3C]'
            }`}
          >
            Personalized on Request
          </span>
        </div>

        <ol className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          {SYMBOLIC_6_SERVICES.map((svc) => (
            <li key={svc.id} className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[9px] font-semibold text-[#C9A84C] tabular-nums shrink-0">
                  {svc.number}
                </span>
                <span
                  className={`font-display text-xs sm:text-sm font-bold truncate ${
                    dark ? 'text-[#FAF5EB]' : 'text-[#2F1758]'
                  }`}
                >
                  {svc.title}
                </span>
              </div>
              <p
                className={`pl-4 text-[9px] sm:text-[10px] truncate ${
                  dark ? 'text-[#F5EFE6]/70' : 'text-zinc-600'
                }`}
              >
                {svc.tagline}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* BOTTOM EXPERT CONTACT FOOTER */}
      <footer
        className={`relative z-10 mt-2.5 border-t pt-2 text-center space-y-0.5 ${
          dark ? 'border-[#C9A84C]/45' : 'border-[#C9A84C]/65'
        }`}
      >
        <p
          className={`font-display text-sm sm:text-base font-bold ${
            dark ? 'text-[#E7CB78]' : 'text-[#2F1758]'
          }`}
        >
          Guided by {geetha.name} &amp; {leena.name}
        </p>
        <p
          className={`text-[9px] sm:text-[11px] tabular-nums ${
            dark ? 'text-[#F5EFE6]/90' : 'text-[#1b1a17]'
          }`}
        >
          {geetha.name}: {geetha.phone} · {leena.name}: {leena.phone}
        </p>
        <p
          className={`text-[9px] sm:text-[10px] ${
            dark ? 'text-[#F5EFE6]/70' : 'text-[#7D5A3C]'
          }`}
        >
          {geetha.email} · {leena.email}
        </p>
        <p
          className={`text-[8px] sm:text-[9px] uppercase tracking-[0.14em] ${
            dark ? 'text-[#C9A84C]' : 'text-[#463f90]'
          }`}
        >
          100% Positive-Only · Plain Language · Private &amp; Personal
        </p>
      </footer>
    </article>
  );
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Exports a crisp 1600×2133 (3:4 portrait, A4/A5 print-shop ready) PNG of the Stall Menu Card.
 */
export async function downloadMenuCardPng(
  options: StallMenuCardProps
): Promise<void> {
  const W = 1600;
  const H = 2133;
  const dark = options.theme === 'midnight';
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = dark ? '#1D113C' : '#FAF5EB';
  ctx.fillRect(0, 0, W, H);

  try {
    const bg = await loadImage(dark ? BRAND_IMAGES.backdropArt : BRAND_IMAGES.menuCardArt);
    const cropFactor = dark ? 1.0 : 1.12;
    const scale = Math.max(W / bg.width, H / bg.height) * cropFactor;
    ctx.drawImage(
      bg,
      (W - bg.width * scale) / 2,
      (H - bg.height * scale) / 2,
      bg.width * scale,
      bg.height * scale
    );
  } catch {
    // Solid parchment/violet background already painted
  }

  // Legibility gradient wash
  const wash = ctx.createLinearGradient(0, 0, 0, H);
  if (dark) {
    wash.addColorStop(0, 'rgba(22, 12, 48, 0.72)');
    wash.addColorStop(0.5, 'rgba(22, 12, 48, 0.84)');
    wash.addColorStop(1, 'rgba(22, 12, 48, 0.78)');
  } else {
    wash.addColorStop(0, 'rgba(250, 245, 235, 0.25)');
    wash.addColorStop(0.24, 'rgba(252, 249, 242, 0.88)');
    wash.addColorStop(0.76, 'rgba(252, 249, 242, 0.9)');
    wash.addColorStop(1, 'rgba(250, 245, 235, 0.3)');
  }
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  // Double gold frame
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.88)';
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  ctx.strokeStyle = dark ? 'rgba(201, 168, 76, 0.32)' : 'rgba(47, 23, 88, 0.16)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  // Logo
  const cx = W / 2;
  const logoY = 186;
  const logoR = 76;
  try {
    const logoImg = await loadImage(options.settings.logoDataUrl || BRAND_IMAGES.logo);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, logoY, logoR, 0, Math.PI * 2);
    ctx.fillStyle = '#F5F3F0';
    ctx.fill();
    ctx.clip();
    const s = Math.max((logoR * 2.08) / logoImg.width, (logoR * 2.08) / logoImg.height);
    ctx.drawImage(
      logoImg,
      cx - (logoImg.width * s) / 2,
      logoY - (logoImg.height * s) / 2,
      logoImg.width * s,
      logoImg.height * s
    );
    ctx.restore();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, logoY, logoR, 0, Math.PI * 2);
    ctx.stroke();
  } catch {
    // Ignore logo fallback
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = dark ? '#FAF5EB' : '#2F1758';
  ctx.font = '700 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('GK CONSULTATION & SERVICES', cx, 344);

  ctx.fillStyle = dark ? '#E7CB78' : '#7D5A3C';
  ctx.font = '500 26px "Jost", sans-serif';
  ctx.fillText(
    `BY GURU KRUPA  ·  ${(options.settings.eventDate || '12th December 2026').toUpperCase()}`,
    cx,
    390
  );

  ctx.fillStyle = dark ? 'rgba(245,239,230,0.82)' : '#463f90';
  ctx.font = '400 28px "Jost", sans-serif';
  ctx.fillText(options.menuSubtitle, cx, 434);

  // Core 6 Section Header
  const left = 132;
  const right = W - 132;
  let y = 508;

  ctx.textAlign = 'left';
  ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
  ctx.font = '600 25px "Jost", sans-serif';
  ctx.fillText('FEATURED CONSULTATIONS', left, y);

  ctx.textAlign = 'right';
  ctx.fillStyle = dark ? 'rgba(245,239,230,0.68)' : '#7D5A3C';
  ctx.font = '400 23px "Jost", sans-serif';
  ctx.fillText(options.showPrices ? 'CARNIVAL OFFERING' : '1-ON-1 GUIDANCE', right, y);

  ctx.strokeStyle = 'rgba(201, 168, 76, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, y + 18);
  ctx.lineTo(right, y + 18);
  ctx.stroke();

  y += 74;
  CORE_6_SERVICES.forEach((svc, idx) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#C9A84C';
    ctx.font = '600 24px "Jost", sans-serif';
    ctx.fillText(svc.number, left, y);

    ctx.fillStyle = dark ? '#FAF5EB' : '#2F1758';
    ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(svc.title, left + 52, y);

    ctx.fillStyle = dark ? 'rgba(245,239,230,0.76)' : '#52525b';
    ctx.font = '400 24px "Jost", sans-serif';
    ctx.fillText(svc.tagline, left + 52, y + 34);

    if (options.showPrices) {
      ctx.textAlign = 'right';
      ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
      ctx.font = '600 28px "Jost", sans-serif';
      ctx.fillText(options.priceMap[svc.id] || 'Ask at Stall', right, y);
    }

    if (idx < CORE_6_SERVICES.length - 1) {
      ctx.strokeStyle = 'rgba(201, 168, 76, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(left, y + 54);
      ctx.lineTo(right, y + 54);
      ctx.stroke();
    }
    y += 108;
  });

  // Symbolic 6 Remedies Section
  y += 26;
  ctx.textAlign = 'left';
  ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
  ctx.font = '600 25px "Jost", sans-serif';
  ctx.fillText('SYMBOLIC & ENERGY REMEDIES', left, y);

  ctx.textAlign = 'right';
  ctx.fillStyle = dark ? 'rgba(245,239,230,0.68)' : '#7D5A3C';
  ctx.font = '400 23px "Jost", sans-serif';
  ctx.fillText('PERSONALIZED ON REQUEST', right, y);

  ctx.strokeStyle = 'rgba(201, 168, 76, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, y + 18);
  ctx.lineTo(right, y + 18);
  ctx.stroke();

  const colGap = 54;
  const colW = (right - left - colGap) / 2;
  const symStartY = y + 72;
  SYMBOLIC_6_SERVICES.forEach((svc, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = left + col * (colW + colGap);
    const sy = symStartY + row * 94;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#C9A84C';
    ctx.font = '600 22px "Jost", sans-serif';
    ctx.fillText(svc.number, sx, sy);

    ctx.fillStyle = dark ? '#FAF5EB' : '#2F1758';
    ctx.font = '700 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(svc.title, sx + 44, sy);

    ctx.fillStyle = dark ? 'rgba(245,239,230,0.72)' : '#52525b';
    ctx.font = '400 21px "Jost", sans-serif';
    ctx.fillText(svc.tagline, sx + 44, sy + 30);
  });

  // Footer
  const footerTop = H - 270;
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, footerTop);
  ctx.lineTo(right, footerTop);
  ctx.stroke();

  const geetha = GURU_KRIPA_EXPERTS[0];
  const leena = GURU_KRIPA_EXPERTS[1];

  ctx.textAlign = 'center';
  ctx.fillStyle = dark ? '#E7CB78' : '#2F1758';
  ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`Guided by ${geetha.name} & ${leena.name}`, cx, footerTop + 56);

  ctx.fillStyle = dark ? '#F5EFE6' : '#1b1a17';
  ctx.font = '500 27px "Jost", sans-serif';
  ctx.fillText(
    `${geetha.name}: ${geetha.phone}   ·   ${leena.name}: ${leena.phone}`,
    cx,
    footerTop + 100
  );

  ctx.fillStyle = dark ? 'rgba(245,239,230,0.74)' : '#7D5A3C';
  ctx.font = '400 23px "Jost", sans-serif';
  ctx.fillText(`${geetha.email}   ·   ${leena.email}`, cx, footerTop + 136);

  ctx.fillStyle = dark ? '#C9A84C' : '#463f90';
  ctx.font = '600 21px "Jost", sans-serif';
  ctx.fillText(
    '100% POSITIVE-ONLY   ·   PLAIN LANGUAGE   ·   PRIVATE & PERSONAL',
    cx,
    footerTop + 178
  );

  const link = document.createElement('a');
  link.download = `guru-krupa-menu-card-${options.theme}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
