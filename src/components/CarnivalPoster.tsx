import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  BRAND_IMAGES,
  GURU_KRIPA_EXPERTS,
  GURU_KRIPA_SERVICES,
  type ServiceOffering,
  type StallSettings,
} from '../types';

export type PosterTheme = 'midnight' | 'ivory';
export type PosterLogoVariant = 'violet_lotus' | 'gkc_crest';
export type PosterServicesMode = 'all_12' | 'core_4';

export interface CarnivalPosterProps {
  settings: StallSettings;
  qrUrl: string;
  theme?: PosterTheme;
  logoVariant?: PosterLogoVariant;
  servicesMode?: PosterServicesMode;
  headline?: string;
  subline?: string;
  offerBanner?: string;
  stallLine?: string;
}

const ORDERED_12_SERVICES: ServiceOffering[] = [...GURU_KRIPA_SERVICES].sort(
  (a, b) => Number(a.number) - Number(b.number)
);

const CORE_4_IDS = new Set([
  'numerology',
  'name-analysis',
  'tarot-cards',
  'vastu-energy-science',
]);
const CORE_4_SERVICES: ServiceOffering[] = ORDERED_12_SERVICES.filter((s) =>
  CORE_4_IDS.has(s.id)
);

/**
 * Pure geometric 16-petal violet lotus (8 outer + 8 inner rotated 22.5°)
 * with antique gold concentric rings and warm bindu center.
 */
export const VioletLotusEmblem: React.FC<{
  size?: number;
  dark?: boolean;
  className?: string;
}> = ({ size = 112, dark = true, className = '' }) => {
  const outerAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  const innerAngles = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Guru Krupa 16-petal violet lotus emblem"
      className={className}
    >
      <circle
        cx="70"
        cy="70"
        r="66"
        stroke="#C9A84C"
        strokeWidth="1.6"
        strokeOpacity="0.92"
      />
      <circle
        cx="70"
        cy="70"
        r="60"
        stroke="#C9A84C"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />

      {/* 8 Outer Petals */}
      {outerAngles.map((angle) => (
        <path
          key={`outer-${angle}`}
          d="M70 63 C83 45, 81 26, 70 14 C59 26, 57 45, 70 63 Z"
          transform={`rotate(${angle} 70 70)`}
          fill={dark ? '#7B4FC4' : '#7B4FC4'}
          fillOpacity={dark ? '0.38' : '0.26'}
          stroke={dark ? '#B794F4' : '#7B4FC4'}
          strokeWidth="1.35"
        />
      ))}

      {/* 8 Inner Petals rotated 22.5° */}
      {innerAngles.map((angle) => (
        <path
          key={`inner-${angle}`}
          d="M70 64 C79 50, 78 35, 70 25 C62 35, 61 50, 70 64 Z"
          transform={`rotate(${angle} 70 70)`}
          fill={dark ? '#4B288A' : '#2F1758'}
          fillOpacity={dark ? '0.92' : '0.88'}
          stroke="#C9A84C"
          strokeWidth="1.15"
        />
      ))}

      {/* Gold Bindu */}
      <circle cx="70" cy="70" r="8.5" fill="#C9A84C" />
      <circle cx="70" cy="70" r="3.4" fill={dark ? '#F5EFE6' : '#FAF7F2'} />
    </svg>
  );
};

export const CarnivalPoster: React.FC<CarnivalPosterProps> = ({
  settings,
  qrUrl,
  theme = 'midnight',
  logoVariant = 'gkc_crest',
  servicesMode = 'all_12',
  headline = "WHAT'S YOUR CHILD'S LUCKY NUMBER?",
  subline = 'Personalized Numerology, Tarot Reading, Name Analysis & 12 Holistic Consultations',
  offerBanner,
  stallLine,
}) => {
  const dark = theme === 'midnight';
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrUrl, {
      width: 480,
      margin: 2,
      color: { dark: '#1A1A2E', light: '#FAF7F2' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrUrl]);

  const displayedServices =
    servicesMode === 'all_12' ? ORDERED_12_SERVICES : CORE_4_SERVICES;

  const resolvedOffer =
    offerBanner ??
    (settings.showPricesPublicly
      ? `Instant Personalized Mini-Report Keepsake · Starting ₹${settings.childReportPrice || 149}`
      : 'Plain Language · 100% Positive-Only Guidance · Instant Digital Keepsake');

  const resolvedStallLine =
    stallLine ??
    [
      settings.carnivalName,
      settings.eventDate,
      settings.stallLocation,
      `Geitasre: ${GURU_KRIPA_EXPERTS[0].phone}`,
      `Leena Jain: ${GURU_KRIPA_EXPERTS[1].phone}`,
    ]
      .filter(Boolean)
      .join(' · ');

  const logoSrc = settings.logoDataUrl || BRAND_IMAGES.logo;

  return (
    <article
      aria-label="Guru Krupa Printable Carnival Poster"
      className={`printable-poster-sheet relative mx-auto w-full aspect-[1/1.414] overflow-hidden select-none flex flex-col justify-between p-6 sm:p-8 print:p-9 ${
        dark
          ? 'bg-gradient-to-br from-[#2F1758] via-[#21153F] to-[#1A1A2E] text-[#F5EFE6]'
          : 'bg-[#F5EFE6] text-[#1A1A2E]'
      }`}
    >
      {/* Decorative Double Antique Gold Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-4 border-2 border-[#C9A84C]"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[18px] sm:inset-[22px] border ${
          dark ? 'border-[#C9A84C]/40' : 'border-[#2F1758]/20'
        }`}
      />

      {/* Corner Lotus Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t-2 border-l-2 border-[#C9A84C]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t-2 border-r-2 border-[#C9A84C]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b-2 border-l-2 border-[#C9A84C]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b-2 border-r-2 border-[#C9A84C]"
      />

      {/* TOP: Logo + Brand Wordmark + Tagline */}
      <header className="relative z-10 flex flex-col items-center text-center pt-2">
        {logoVariant === 'violet_lotus' ? (
          <VioletLotusEmblem
            size={84}
            dark={dark}
            className="w-16 h-16 sm:w-20 sm:h-20 print:w-24 print:h-24"
          />
        ) : (
          <div className="h-16 w-16 sm:h-20 sm:w-20 print:h-24 print:w-24 rounded-full bg-[#F5F3F0] ring-2 ring-[#C9A84C] overflow-hidden flex items-center justify-center">
            <img
              src={logoSrc}
              alt="Guru Krupa official lotus logo"
              className="h-full w-full object-cover scale-[1.04]"
            />
          </div>
        )}

        <h1
          className={`mt-2 font-display text-2xl sm:text-3xl print:text-4xl font-bold tracking-[0.08em] leading-tight ${
            dark ? 'text-[#F5EFE6]' : 'text-[#2F1758]'
          }`}
        >
          GK CONSULTATION &amp; SERVICES
        </h1>
        <p
          className={`mt-1 text-[10px] sm:text-xs print:text-sm font-semibold uppercase tracking-[0.18em] ${
            dark ? 'text-[#E7CB78]' : 'text-[#463f90]'
          }`}
        >
          By Guru Krupa
        </p>
        <p
          className={`mt-0.5 text-[11px] sm:text-xs print:text-sm font-light tracking-[0.14em] ${
            dark ? 'text-[#C9A84C]' : 'text-[#7D5A3C]'
          }`}
        >
          Ancient wisdom. Modern clarity.
        </p>

        <div
          aria-hidden="true"
          className="mt-2.5 h-px w-28 bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent"
        />
      </header>

      {/* HERO HEADLINE + FREE HOOK */}
      <section className="relative z-10 text-center px-2 mt-2">
        <h2
          className={`font-display text-2xl sm:text-[2rem] print:text-[2.65rem] font-bold leading-[1.06] tracking-wide uppercase ${
            dark ? 'text-[#F5EFE6]' : 'text-[#1A1A2E]'
          }`}
        >
          {headline}
        </h2>
        <p
          className={`mt-1.5 text-xs sm:text-sm print:text-base font-medium ${
            dark ? 'text-[#E7CB78]' : 'text-[#2F1758]'
          }`}
        >
          {subline}
        </p>
      </section>

      {/* SERVICES SHOWCASE (12 Core Services Grid or Core 4 Pillars) */}
      <section
        className={`relative z-10 mt-3 rounded-2xl border px-3.5 py-3 sm:px-5 sm:py-4 print:px-6 print:py-5 ${
          dark
            ? 'border-[#C9A84C]/45 bg-[#1A1A2E]/45'
            : 'border-[#C9A84C]/65 bg-[#FAF7F2]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#C9A84C]/30 pb-2 mb-2.5">
          <p
            className={`text-[10px] sm:text-[11px] print:text-xs font-semibold tracking-[0.16em] uppercase ${
              dark ? 'text-[#C9A84C]' : 'text-[#7D5A3C]'
            }`}
          >
            {servicesMode === 'all_12'
              ? 'Our 12 Core Services & Consultations'
              : 'Core Carnival Services'}
          </p>
          <span
            className={`text-[10px] print:text-xs font-light ${
              dark ? 'text-[#F5EFE6]/70' : 'text-[#7D5A3C]'
            }`}
          >
            Positive-Only · Plain Language
          </span>
        </div>

        {servicesMode === 'all_12' ? (
          <ol className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-2 print:grid-cols-3 print:gap-x-4 print:gap-y-3">
            {displayedServices.map((svc) => (
              <li
                key={svc.id}
                className={`flex items-baseline gap-1.5 border-b pb-1 ${
                  dark ? 'border-[#C9A84C]/15' : 'border-[#7D5A3C]/12'
                }`}
              >
                <span className="font-sans text-[10px] sm:text-[11px] print:text-xs font-semibold text-[#C9A84C] tabular-nums shrink-0">
                  {svc.number}
                </span>
                <span
                  className={`font-display text-sm sm:text-[15px] print:text-lg font-bold leading-tight ${
                    dark ? 'text-[#F5EFE6]' : 'text-[#2F1758]'
                  }`}
                >
                  {svc.title}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="grid grid-cols-2 gap-3 py-1">
            {displayedServices.map((svc) => (
              <div
                key={svc.id}
                className={`rounded-xl border px-3 py-2.5 ${
                  dark
                    ? 'border-[#C9A84C]/30 bg-[#2F1758]/45'
                    : 'border-[#7D5A3C]/15 bg-white'
                }`}
              >
                <p className="text-[10px] font-semibold text-[#C9A84C] tabular-nums">
                  {svc.number}
                </p>
                <p
                  className={`font-display text-base sm:text-lg print:text-xl font-bold leading-snug ${
                    dark ? 'text-[#F5EFE6]' : 'text-[#2F1758]'
                  }`}
                >
                  {svc.title}
                </p>
                <p
                  className={`text-[10px] sm:text-xs leading-snug ${
                    dark ? 'text-[#F5EFE6]/75' : 'text-[#7D5A3C]'
                  }`}
                >
                  {svc.tagline}
                </p>
              </div>
            ))}
          </div>
        )}

        <p
          className={`mt-2.5 text-center text-[10px] sm:text-xs print:text-sm ${
            dark ? 'text-[#F5EFE6]/85' : 'text-[#7D5A3C]'
          }`}
        >
          {resolvedOffer}
        </p>
      </section>

      {/* QR SCAN CALLOUT ROW */}
      <section className="relative z-10 mt-3 flex items-center gap-3.5 sm:gap-5 px-2">
        <div className="shrink-0 rounded-xl border-2 border-[#C9A84C] bg-[#FAF7F2] p-1.5 sm:p-2">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Scan for Guru Krupa free instant check"
              className="w-20 h-20 sm:w-24 sm:h-24 print:w-28 print:h-28 rounded-md object-contain"
            />
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 print:w-28 print:h-28 flex items-center justify-center text-[10px] text-[#7D5A3C]">
              QR
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 text-left space-y-0.5 sm:space-y-1">
          <p
            className={`text-[10px] sm:text-[11px] print:text-xs font-semibold tracking-[0.14em] uppercase ${
              dark ? 'text-[#C9A84C]' : 'text-[#7D5A3C]'
            }`}
          >
            Scan to Explore &amp; Book
          </p>
          <p
            className={`font-display text-lg sm:text-xl print:text-2xl font-bold leading-tight ${
              dark ? 'text-[#F5EFE6]' : 'text-[#2F1758]'
            }`}
          >
            All 12 Consultations &amp; Reports
          </p>
          <p
            className={`text-[10px] sm:text-xs print:text-sm leading-snug ${
              dark ? 'text-[#F5EFE6]/80' : 'text-[#1A1A2E]/80'
            }`}
          >
            Explore every Guru Krupa offering, request a personalized report, and book 1-on-1 sessions on WhatsApp.
          </p>
        </div>
      </section>

      {/* FOOTER: Experts + Carnival Details */}
      <footer
        className={`relative z-10 mt-3 border-t pt-2.5 pb-1 text-center ${
          dark ? 'border-[#C9A84C]/40' : 'border-[#7D5A3C]/25'
        }`}
      >
        <p
          className={`font-display text-base sm:text-lg print:text-xl font-bold ${
            dark ? 'text-[#C9A84C]' : 'text-[#2F1758]'
          }`}
        >
          Guided by Geitasre &amp; Leena Jain
        </p>
        {resolvedStallLine && (
          <p
            className={`mt-0.5 text-[10px] sm:text-xs print:text-sm tabular-nums ${
              dark ? 'text-[#F5EFE6]/85' : 'text-[#7D5A3C]'
            }`}
          >
            {resolvedStallLine}
          </p>
        )}
      </footer>
    </article>
  );
};

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawVectorVioletLotus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  dark: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Concentric antique gold rings
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(201, 168, 76, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.91, 0, Math.PI * 2);
  ctx.stroke();

  // 8 outer petals
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.1);
    ctx.bezierCurveTo(
      radius * 0.22,
      -radius * 0.36,
      radius * 0.19,
      -radius * 0.68,
      0,
      -radius * 0.85
    );
    ctx.bezierCurveTo(
      -radius * 0.19,
      -radius * 0.68,
      -radius * 0.22,
      -radius * 0.36,
      0,
      -radius * 0.1
    );
    ctx.closePath();
    ctx.fillStyle = dark ? 'rgba(123, 79, 196, 0.42)' : 'rgba(123, 79, 196, 0.28)';
    ctx.fill();
    ctx.strokeStyle = dark ? '#B794F4' : '#7B4FC4';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  // 8 inner petals rotated 22.5°
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate(((i + 0.5) * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.08);
    ctx.bezierCurveTo(
      radius * 0.16,
      -radius * 0.3,
      radius * 0.14,
      -radius * 0.54,
      0,
      -radius * 0.68
    );
    ctx.bezierCurveTo(
      -radius * 0.14,
      -radius * 0.54,
      -radius * 0.16,
      -radius * 0.3,
      0,
      -radius * 0.08
    );
    ctx.closePath();
    ctx.fillStyle = dark ? 'rgba(75, 40, 138, 0.94)' : 'rgba(47, 23, 88, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Bindu center
  ctx.fillStyle = '#C9A84C';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F5EFE6';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.055, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Exports a print-shop 1600x2263 (exact A4/A3 aspect ratio) PNG of the Carnival Poster.
 */
export async function downloadCarnivalPosterPng(options: {
  settings: StallSettings;
  qrUrl: string;
  theme: PosterTheme;
  logoVariant: PosterLogoVariant;
  servicesMode: PosterServicesMode;
  headline: string;
  subline: string;
  offerBanner: string;
  stallLine: string;
}): Promise<void> {
  const W = 1600;
  const H = 2263;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dark = options.theme === 'midnight';

  // Background
  if (dark) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#2F1758');
    grad.addColorStop(0.55, '#21153F');
    grad.addColorStop(1, '#1A1A2E');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#F5EFE6';
  }
  ctx.fillRect(0, 0, W, H);

  // Double Antique Gold Frame
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 5;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  ctx.strokeStyle = dark ? 'rgba(201, 168, 76, 0.45)' : 'rgba(47, 23, 88, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(76, 76, W - 152, H - 152);

  // Top Logo
  const logoCx = W / 2;
  const logoCy = 228;
  const logoRadius = 114;
  if (options.logoVariant === 'violet_lotus') {
    drawVectorVioletLotus(ctx, logoCx, logoCy, logoRadius, dark);
  } else {
    try {
      const logoImg = await loadImageElement(
        options.settings.logoDataUrl || BRAND_IMAGES.logo
      );
      ctx.save();
      ctx.beginPath();
      ctx.arc(logoCx, logoCy, logoRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#F5F3F0';
      ctx.fill();
      ctx.clip();
      const drawSize = logoRadius * 2.08;
      const scale = Math.max(drawSize / logoImg.width, drawSize / logoImg.height);
      ctx.drawImage(
        logoImg,
        logoCx - (logoImg.width * scale) / 2,
        logoCy - (logoImg.height * scale) / 2,
        logoImg.width * scale,
        logoImg.height * scale
      );
      ctx.restore();
      ctx.strokeStyle = '#C9A84C';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(logoCx, logoCy, logoRadius, 0, Math.PI * 2);
      ctx.stroke();
    } catch {
      drawVectorVioletLotus(ctx, logoCx, logoCy, logoRadius, dark);
    }
  }

  ctx.textAlign = 'center';

  // Brand Wordmark & Tagline
  ctx.fillStyle = dark ? '#F5EFE6' : '#2F1758';
  ctx.font = '700 76px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('GK CONSULTATION & SERVICES', W / 2, 426);

  ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
  ctx.font = '600 30px "Jost", sans-serif';
  ctx.fillText('BY GURU KRUPA', W / 2, 474);

  ctx.fillStyle = dark ? '#C9A84C' : '#7D5A3C';
  ctx.font = '300 30px "Jost", sans-serif';
  ctx.fillText('Ancient wisdom. Modern clarity.', W / 2, 514);

  // Gold Divider
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 210, 548);
  ctx.lineTo(W / 2 + 210, 548);
  ctx.stroke();

  // Main Headline
  ctx.fillStyle = dark ? '#F5EFE6' : '#1A1A2E';
  ctx.font = '700 94px "Cormorant Garamond", Georgia, serif';
  const headlineLines = wrapCanvasText(
    ctx,
    options.headline.trim().toUpperCase(),
    W - 240
  ).slice(0, 3);
  let y = 650;
  for (const line of headlineLines) {
    ctx.fillText(line, W / 2, y);
    y += 102;
  }

  // Free Hook Subline
  ctx.fillStyle = dark ? '#E7CB78' : '#2F1758';
  ctx.font = '500 36px "Jost", sans-serif';
  const subLines = wrapCanvasText(ctx, options.subline.trim(), W - 260).slice(0, 2);
  y += 10;
  for (const line of subLines) {
    ctx.fillText(line, W / 2, y);
    y += 50;
  }

  // Services Panel
  const boxX = 120;
  const boxW = W - 240;
  const boxY = Math.max(y + 32, 920);
  const boxH = options.servicesMode === 'all_12' ? 610 : 480;

  ctx.fillStyle = dark ? 'rgba(26, 26, 46, 0.5)' : '#FAF7F2';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Panel header
  ctx.textAlign = 'left';
  ctx.fillStyle = dark ? '#C9A84C' : '#7D5A3C';
  ctx.font = '600 26px "Jost", sans-serif';
  ctx.fillText(
    options.servicesMode === 'all_12'
      ? 'OUR 12 CORE SERVICES & CONSULTATIONS'
      : 'CORE CARNIVAL SERVICES',
    boxX + 46,
    boxY + 62
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = dark ? 'rgba(245, 239, 230, 0.72)' : '#7D5A3C';
  ctx.font = '300 24px "Jost", sans-serif';
  ctx.fillText('Positive-Only · Plain Language', boxX + boxW - 46, boxY + 62);

  ctx.strokeStyle = 'rgba(201, 168, 76, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(boxX + 46, boxY + 86);
  ctx.lineTo(boxX + boxW - 46, boxY + 86);
  ctx.stroke();

  if (options.servicesMode === 'all_12') {
    const cols = 3;
    const colW = (boxW - 92 - 48) / cols;
    const rowH = 104;
    const startX = boxX + 46;
    const startY = boxY + 148;

    ORDERED_12_SERVICES.forEach((svc, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellX = startX + col * (colW + 24);
      const cellY = startY + row * rowH;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#C9A84C';
      ctx.font = '600 24px "Jost", sans-serif';
      ctx.fillText(svc.number, cellX, cellY);

      ctx.fillStyle = dark ? '#F5EFE6' : '#2F1758';
      ctx.font = '700 34px "Cormorant Garamond", Georgia, serif';
      const titleLines = wrapCanvasText(ctx, svc.title, colW - 48).slice(0, 2);
      titleLines.forEach((tLine, i) => {
        ctx.fillText(tLine, cellX + 44, cellY + i * 34);
      });

      ctx.strokeStyle = dark
        ? 'rgba(201, 168, 76, 0.16)'
        : 'rgba(125, 90, 60, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cellX, cellY + 48);
      ctx.lineTo(cellX + colW - 8, cellY + 48);
      ctx.stroke();
    });
  } else {
    const cols = 2;
    const colW = (boxW - 92 - 32) / cols;
    const startX = boxX + 46;
    const startY = boxY + 126;
    CORE_4_SERVICES.forEach((svc, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx2 = startX + col * (colW + 32);
      const cy2 = startY + row * 145;
      ctx.fillStyle = dark ? 'rgba(47, 23, 88, 0.55)' : '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(cx2, cy2, colW, 122, 18);
      ctx.fill();
      ctx.strokeStyle = dark
        ? 'rgba(201, 168, 76, 0.35)'
        : 'rgba(125, 90, 60, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#C9A84C';
      ctx.font = '600 22px "Jost", sans-serif';
      ctx.fillText(svc.number, cx2 + 24, cy2 + 34);

      ctx.fillStyle = dark ? '#F5EFE6' : '#2F1758';
      ctx.font = '700 38px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(svc.title, cx2 + 24, cy2 + 76);

      ctx.fillStyle = dark ? 'rgba(245, 239, 230, 0.78)' : '#7D5A3C';
      ctx.font = '400 22px "Jost", sans-serif';
      ctx.fillText(svc.tagline, cx2 + 24, cy2 + 106);
    });
  }

  // Offer Banner inside box bottom
  ctx.textAlign = 'center';
  ctx.fillStyle = dark ? 'rgba(245, 239, 230, 0.88)' : '#7D5A3C';
  ctx.font = '400 28px "Jost", sans-serif';
  ctx.fillText(options.offerBanner.trim(), W / 2, boxY + boxH - 28);

  // QR Section
  const qrY = boxY + boxH + 74;
  const qrSize = 310;
  const qrX = 165;
  const qrDataUrl = await QRCode.toDataURL(options.qrUrl, {
    width: 480,
    margin: 2,
    color: { dark: '#1A1A2E', light: '#FAF7F2' },
    errorCorrectionLevel: 'M',
  });
  const qrImg = await loadImageElement(qrDataUrl);

  ctx.fillStyle = '#FAF7F2';
  ctx.beginPath();
  ctx.roundRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 26);
  ctx.fill();
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  ctx.textAlign = 'left';
  const textX = qrX + qrSize + 68;
  ctx.fillStyle = dark ? '#C9A84C' : '#7D5A3C';
  ctx.font = '600 26px "Jost", sans-serif';
  ctx.fillText('SCAN TO EXPLORE & BOOK', textX, qrY + 54);

  ctx.fillStyle = dark ? '#F5EFE6' : '#2F1758';
  ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('All 12 Consultations', textX, qrY + 122);
  ctx.fillText('& Personal Reports', textX, qrY + 180);

  ctx.fillStyle = dark ? 'rgba(245, 239, 230, 0.85)' : '#1A1A2E';
  ctx.font = '400 28px "Jost", sans-serif';
  const qrDescLines = wrapCanvasText(
    ctx,
    'Explore every Guru Krupa offering, request a personalized report, and book 1-on-1 sessions on WhatsApp.',
    W - textX - 130
  );
  qrDescLines.forEach((line, i) => {
    ctx.fillText(line, textX, qrY + 236 + i * 38);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, H - 224);
  ctx.lineTo(W - 120, H - 224);
  ctx.stroke();

  ctx.fillStyle = dark ? '#C9A84C' : '#2F1758';
  ctx.font = '700 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Guided by Geitasre & Leena Jain', W / 2, H - 160);

  if (options.stallLine.trim()) {
    ctx.fillStyle = dark ? 'rgba(245, 239, 230, 0.85)' : '#7D5A3C';
    ctx.font = '400 28px "Jost", sans-serif';
    ctx.fillText(options.stallLine.trim(), W / 2, H - 108);
  }

  const link = document.createElement('a');
  link.download = `guru-krupa-carnival-poster-${options.theme}-${options.servicesMode}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
