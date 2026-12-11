import React from 'react';
import {
  BRAND_IMAGES,
  GURU_KRIPA_EXPERTS,
  type StallSettings,
} from '../types';

export interface StallBackdropBannerProps {
  settings: StallSettings;
  headline: string;
  subline: string;
  highlightPillars: string[];
  footerNote: string;
}

export const BACKDROP_HEADLINE_PRESETS = [
  'DISCOVER YOUR NUMBERS, TAROT & ENERGY',
  "WHAT'S YOUR CHILD'S LUCKY NUMBER?",
  'NUMEROLOGY · TAROT · VASTU ENERGY',
  'CLARITY FOR FAMILY, CAREER & BUSINESS',
];

export const DEFAULT_BACKDROP_PILLARS = [
  'Numerology',
  'Tarot Reading',
  'Name Analysis',
  'Vastu Energy Science',
  'Business Numerology',
  '12 Holistic Services',
];

// Exact hexagonal lattice centers for the complete whole-circle Flower of Life
// (unit radius r = 36, inner clip ring R = 108, outer ring R = 116, centered at 130, 130)
export const WHOLE_FOL_CENTERS: Array<[number, number]> = [
  [130, 130],
  [130, 94], [161.18, 112], [161.18, 148], [130, 166], [98.82, 148], [98.82, 112],
  [130, 58], [192.35, 94], [192.35, 166], [130, 202], [67.65, 166], [67.65, 94],
  [161.18, 76], [192.35, 130], [161.18, 184], [98.82, 184], [67.65, 130], [98.82, 76],
  [130, 22], [223.53, 76], [223.53, 184], [130, 238], [36.47, 184], [36.47, 76],
  [161.18, 40], [192.35, 58], [223.53, 112], [223.53, 148], [192.35, 202], [161.18, 220],
  [98.82, 220], [67.65, 202], [36.47, 148], [36.47, 112], [67.65, 58], [98.82, 40],
];

const WholeFlowerOfLifeBackdropSvg: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 flex items-center justify-center"
  >
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-[92%] w-auto max-w-[85%]"
    >
      <defs>
        <clipPath id="gk-whole-fol-clip">
          <circle cx="130" cy="130" r="108" />
        </clipPath>
      </defs>
      <circle cx="130" cy="130" r="116" stroke="#C9A84C" strokeWidth="2.1" strokeOpacity="0.9" />
      <circle cx="130" cy="130" r="108" stroke="#C9A84C" strokeWidth="1.6" strokeOpacity="0.8" />
      <g clipPath="url(#gk-whole-fol-clip)" stroke="#C9A84C" strokeWidth="1.35" strokeOpacity="0.58">
        {WHOLE_FOL_CENTERS.map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="36" />
        ))}
      </g>
    </svg>
  </div>
);

/**
 * Eye-catching 16:9 wide carnival stall backdrop poster / wall flex banner
 * with ONE complete whole-circle antique-gold Flower of Life centered in the background.
 */
export const StallBackdropBanner: React.FC<StallBackdropBannerProps> = ({
  settings,
  headline,
  subline,
  highlightPillars,
  footerNote,
}) => {
  const logoSrc = settings.logoDataUrl || BRAND_IMAGES.logo;
  const geetha = GURU_KRIPA_EXPERTS[0];
  const leena = GURU_KRIPA_EXPERTS[1];

  return (
    <article
      aria-label="Guru Krupa Stall Backdrop Poster with Whole-Circle Flower of Life Background"
      className="printable-poster-sheet relative mx-auto w-full aspect-[16/9] overflow-hidden select-none text-[#F5EFE6] flex flex-col justify-between px-6 py-5 sm:px-10 sm:py-7"
      style={{
        background:
          'radial-gradient(ellipse 68% 72% at 50% 50%, #2C1557 0%, #1D1038 56%, #130926 100%)',
      }}
    >
      {/* Centered Whole-Circle Sacred Geometry Flower of Life Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 sm:inset-[22px] overflow-hidden"
      >
        <WholeFlowerOfLifeBackdropSvg />
      </div>

      {/* Double Antique Gold Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 sm:inset-4 border border-[#C9A84C]/90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 sm:inset-[22px] border border-[#C9A84C]/45"
      />

      {/* TOP: Official Logo + GURU KRUPA Wordmark + Tagline */}
      <header className="relative z-10 flex flex-col items-center text-center">
        <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-[#F5F3F0] ring-2 ring-[#C9A84C] shadow-lg overflow-hidden flex items-center justify-center">
          <img
            src={logoSrc}
            alt="Guru Krupa lotus logo"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover scale-[1.04]"
          />
        </div>

        <h1 className="mt-2 font-wordmark text-xl sm:text-3xl lg:text-4xl font-bold tracking-[0.12em] text-[#FAF5EB] drop-shadow-sm leading-none">
          GK CONSULTATION &amp; SERVICES
        </h1>
        <p className="mt-1 text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#FAF5EB]/95">
          By Guru Krupa
        </p>
        <p className="mt-0.5 text-[9px] sm:text-[11px] font-light tracking-[0.2em] uppercase text-[#E7CB78]">
          Ancient wisdom. Modern clarity.
        </p>
      </header>

      {/* CENTER: Dominant Attention-Grabbing Headline + Pillars Strip */}
      <section className="relative z-10 mx-auto max-w-[78%] text-center space-y-2.5 sm:space-y-3.5">
        <div
          aria-hidden="true"
          className="mx-auto h-px w-48 bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent"
        />

        <h2
          className="font-display text-xl sm:text-3xl lg:text-[2.6rem] font-bold leading-[1.08] tracking-wide text-[#FFFFFF] uppercase drop-shadow"
          style={{ textWrap: 'balance' }}
        >
          {headline}
        </h2>

        <p className="mx-auto max-w-xl text-[11px] sm:text-sm font-normal text-[#F3DFA1] leading-snug">
          {subline}
        </p>

        <p className="pt-0.5 text-[9px] sm:text-xs font-medium tracking-[0.1em] uppercase text-[#F5EFE6]/95 leading-relaxed">
          {highlightPillars.map((pillar, index) => (
            <React.Fragment key={pillar}>
              {index > 0 && (
                <span className="mx-2 text-[#C9A84C]" aria-hidden="true">
                  •
                </span>
              )}
              <span>{pillar}</span>
            </React.Fragment>
          ))}
        </p>
      </section>

      {/* BOTTOM: Practising Experts + Event Date + Contact Numbers */}
      <footer className="relative z-10 mx-auto w-[76%] border-t border-[#C9A84C]/55 pt-2.5 sm:pt-3 text-center">
        <p className="font-display text-sm sm:text-xl font-bold text-[#E7CB78] tracking-wide">
          Guided by {geetha.name} &amp; {leena.name}
        </p>
        <p className="mt-0.5 text-[9px] sm:text-xs text-[#F5EFE6]/95 tabular-nums">
          {geetha.name}: {geetha.phone}
          <span className="mx-2 text-[#C9A84C]" aria-hidden="true">|</span>
          {leena.name}: {leena.phone}
          {settings.eventDate ? (
            <>
              <span className="mx-2 text-[#C9A84C]" aria-hidden="true">|</span>
              {settings.eventDate}
            </>
          ) : null}
        </p>
        {footerNote && (
          <p className="mt-0.5 text-[8px] sm:text-[10px] tracking-[0.14em] uppercase text-[#C9A84C]/95">
            {footerNote}
          </p>
        )}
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

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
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

function drawCanvasWholeFlowerOfLife(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  outerRadius: number
) {
  const scale = outerRadius / 116;
  const clipR = 108 * scale;
  const petalR = 36 * scale;

  ctx.save();
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.90)';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(201, 168, 76, 0.80)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(centerX, centerY, clipR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, clipR, 0, Math.PI * 2);
  ctx.clip();

  // Uniform unfaded antique-gold Flower of Life linework across the entire circle
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.56)';
  ctx.lineWidth = 3.0;
  for (const [fx, fy] of WHOLE_FOL_CENTERS) {
    const x = centerX + (fx - 130) * scale;
    const y = centerY + (fy - 130) * scale;
    ctx.beginPath();
    ctx.arc(x, y, petalR, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Exports a high-resolution 2400×1350 (16:9) print-ready PNG featuring
 * ONE complete whole-circle antique-gold Flower of Life centered in the background.
 */
export async function downloadBackdropBannerPng(
  options: StallBackdropBannerProps
): Promise<void> {
  const W = 2400;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep royal midnight violet radial studio base
  const baseGrad = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, W * 0.65);
  baseGrad.addColorStop(0, '#2C1557');
  baseGrad.addColorStop(0.56, '#1D1038');
  baseGrad.addColorStop(1, '#130926');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Single whole circular Flower of Life centered cleanly inside the inner gold border
  ctx.save();
  ctx.beginPath();
  ctx.rect(68, 68, W - 136, H - 136);
  ctx.clip();
  drawCanvasWholeFlowerOfLife(ctx, W / 2, H / 2, 575);
  ctx.restore();

  // Double gold frame
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.90)';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(68, 68, W - 136, H - 136);

  // Top Logo
  const logoCx = W / 2;
  const logoCy = 186;
  const logoR = 88;
  try {
    const logoImg = await loadImage(options.settings.logoDataUrl || BRAND_IMAGES.logo);
    ctx.save();
    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.fillStyle = '#F5F3F0';
    ctx.fill();
    ctx.clip();
    const s = Math.max((logoR * 2.08) / logoImg.width, (logoR * 2.08) / logoImg.height);
    ctx.drawImage(
      logoImg,
      logoCx - (logoImg.width * s) / 2,
      logoCy - (logoImg.height * s) / 2,
      logoImg.width * s,
      logoImg.height * s
    );
    ctx.restore();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.stroke();
  } catch {
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(logoCx, logoCy, logoR, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.textAlign = 'center';

  // Brand wordmark
  ctx.fillStyle = '#FAF5EB';
  ctx.font = '700 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('GK CONSULTATION & SERVICES', W / 2, 360);

  ctx.fillStyle = '#FAF5EB';
  ctx.font = '600 30px "Jost", sans-serif';
  ctx.fillText('BY GURU KRUPA', W / 2, 404);

  ctx.fillStyle = '#E7CB78';
  ctx.font = '400 26px "Jost", sans-serif';
  ctx.fillText('ANCIENT WISDOM. MODERN CLARITY.', W / 2, 440);

  // Gold hairline
  const lineGrad = ctx.createLinearGradient(W / 2 - 420, 0, W / 2 + 420, 0);
  lineGrad.addColorStop(0, 'rgba(201,168,76,0)');
  lineGrad.addColorStop(0.5, 'rgba(201,168,76,0.95)');
  lineGrad.addColorStop(1, 'rgba(201,168,76,0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 420, 474);
  ctx.lineTo(W / 2 + 420, 474);
  ctx.stroke();

  // Hero Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 104px "Cormorant Garamond", Georgia, serif';
  const headlineLines = wrapLines(ctx, options.headline.toUpperCase(), W - 560).slice(0, 2);
  let y = 588;
  for (const line of headlineLines) {
    ctx.fillText(line, W / 2, y);
    y += 116;
  }

  // Subline
  ctx.fillStyle = '#F3DFA1';
  ctx.font = '400 36px "Jost", sans-serif';
  const subLines = wrapLines(ctx, options.subline, W - 640).slice(0, 2);
  y += 14;
  for (const line of subLines) {
    ctx.fillText(line, W / 2, y);
    y += 50;
  }

  // Pillars strip
  ctx.fillStyle = 'rgba(245, 239, 230, 0.96)';
  ctx.font = '500 28px "Jost", sans-serif';
  const pillarsText = options.highlightPillars.join('  •  ');
  const pillarLines = wrapLines(ctx, pillarsText, W - 580).slice(0, 2);
  y += 34;
  for (const line of pillarLines) {
    ctx.fillText(line, W / 2, y);
    y += 42;
  }

  // Footer
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(360, H - 228);
  ctx.lineTo(W - 360, H - 228);
  ctx.stroke();

  const geetha = GURU_KRIPA_EXPERTS[0];
  const leena = GURU_KRIPA_EXPERTS[1];

  ctx.fillStyle = '#E7CB78';
  ctx.font = '700 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`Guided by ${geetha.name} & ${leena.name}`, W / 2, H - 166);

  ctx.fillStyle = '#F5EFE6';
  ctx.font = '400 30px "Jost", sans-serif';
  const contactRow = [
    `${geetha.name}: ${geetha.phone}`,
    `${leena.name}: ${leena.phone}`,
    options.settings.eventDate,
  ]
    .filter(Boolean)
    .join('   |   ');
  ctx.fillText(contactRow, W / 2, H - 118);

  if (options.footerNote.trim()) {
    ctx.fillStyle = 'rgba(201, 168, 76, 0.92)';
    ctx.font = '500 23px "Jost", sans-serif';
    ctx.fillText(options.footerNote.trim().toUpperCase(), W / 2, H - 78);
  }

  const link = document.createElement('a');
  link.download = 'guru-krupa-backdrop-flower-of-life-circle.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
