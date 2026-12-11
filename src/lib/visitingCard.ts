import QRCode from 'qrcode';
import {
  BRAND_IMAGES,
  GURU_KRIPA_EXPERTS,
  GURU_KRIPA_SERVICES,
  type StallSettings,
} from '../types';
import { cleanWhatsAppDigits, getPublicAppBaseUrl } from './whatsapp';

export type VisitingCardTheme = 'midnight' | 'ivory';
export type VisitingCardExportFormat = 'vertical_mobile' | 'horizontal_standard';

export function getVisitingCardUrl(): string {
  const base = getPublicAppBaseUrl();
  return `${base}#card`;
}

function escapeVCardText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Generates a standards-compliant vCard 3.0 (.vcf) string that opens natively
 * in iPhone Contacts and Android Google Contacts with one tap.
 */
export function buildGuruKripaVCard(settings: StallSettings): string {
  const cardUrl = getVisitingCardUrl();
  const mainUrl = getPublicAppBaseUrl();
  const allServices = [...GURU_KRIPA_SERVICES]
    .sort((a, b) => Number(a.number) - Number(b.number))
    .map((s) => s.title)
    .join(', ');

  const geetha = GURU_KRIPA_EXPERTS[0];
  const leena = GURU_KRIPA_EXPERTS[1];
  const geethaDigits = cleanWhatsAppDigits(geetha.phone);
  const leenaDigits = cleanWhatsAppDigits(leena.phone);
  const customDigits = cleanWhatsAppDigits(settings.whatsappNumber || '');
  const includeCustom =
    customDigits && customDigits !== geethaDigits && customDigits !== leenaDigits;

  const noteText = [
    'GK Consultation & Services · By Guru Krupa — Ancient wisdom. Modern clarity.',
    `${geetha.name}: ${geetha.phone} | ${geetha.email}`,
    `${leena.name}: ${leena.phone} | ${leena.email}`,
    `Services: ${allServices}`,
    settings.eventDate ? `Event: ${settings.carnivalName} (${settings.eventDate})` : '',
    settings.stallLocation ? `Location: ${settings.stallLocation}` : '',
    `Digital Card: ${cardUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Consultation & Services;GK;;;',
    'FN:GK Consultation & Services — Guru Krupa',
    'ORG:GK Consultation & Services (Guru Krupa)',
    'TITLE:Numerology · Tarot Reading · Name Analysis · Vastu Energy Science',
    `TEL;TYPE=CELL,VOICE:+${geethaDigits}`,
    `TEL;TYPE=WORK,VOICE:+${leenaDigits}`,
    includeCustom ? `TEL;TYPE=PREF,WHATSAPP:+${customDigits}` : '',
    `EMAIL;TYPE=WORK:${geetha.email}`,
    `EMAIL;TYPE=HOME:${leena.email}`,
    mainUrl ? `URL:${mainUrl}` : '',
    `NOTE:${escapeVCardText(noteText)}`,
    'END:VCARD',
  ].filter(Boolean);

  return lines.join('\r\n');
}

export function downloadGuruKripaVCard(settings: StallSettings): void {
  const vcf = buildGuruKripaVCard(settings);
  const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Guru-Krupa-Visiting-Card.vcf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawLotusEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  dark: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.1);
    ctx.bezierCurveTo(r * 0.22, -r * 0.36, r * 0.19, -r * 0.68, 0, -r * 0.85);
    ctx.bezierCurveTo(-r * 0.19, -r * 0.68, -r * 0.22, -r * 0.36, 0, -r * 0.1);
    ctx.closePath();
    ctx.fillStyle = dark ? 'rgba(123,79,196,0.42)' : 'rgba(123,79,196,0.28)';
    ctx.fill();
    ctx.strokeStyle = dark ? '#B794F4' : '#7B4FC4';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate(((i + 0.5) * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.08);
    ctx.bezierCurveTo(r * 0.16, -r * 0.3, r * 0.14, -r * 0.54, 0, -r * 0.68);
    ctx.bezierCurveTo(-r * 0.14, -r * 0.54, -r * 0.16, -r * 0.3, 0, -r * 0.08);
    ctx.closePath();
    ctx.fillStyle = dark ? 'rgba(75,40,138,0.92)' : 'rgba(47,23,88,0.88)';
    ctx.fill();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#C9A84C';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Exports Guru Krupa Digital Visiting Card in either:
 * - 'vertical_mobile' (1080x1720 wallet-pass / WhatsApp portrait PNG)
 * - 'horizontal_standard' (1050x600 classic 3.5"x2" 300-DPI business card PNG)
 */
export async function downloadVisitingCardPng(
  settings: StallSettings,
  theme: VisitingCardTheme,
  format: VisitingCardExportFormat
): Promise<void> {
  const dark = theme === 'midnight';
  const cardUrl = getVisitingCardUrl();
  const qrDataUrl = await QRCode.toDataURL(cardUrl, {
    width: 420,
    margin: 2,
    color: { dark: '#1A1A2E', light: '#FAF7F2' },
    errorCorrectionLevel: 'M',
  });
  const qrImg = await loadImg(qrDataUrl);
  const logoSrc = settings.logoDataUrl || BRAND_IMAGES.logo;
  let logoImg: HTMLImageElement | null = null;
  try {
    logoImg = await loadImg(logoSrc);
  } catch {
    logoImg = null;
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (format === 'horizontal_standard') {
    const W = 1050;
    const H = 600;
    canvas.width = W;
    canvas.height = H;

    if (dark) {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#2F1758');
      grad.addColorStop(1, '#1A1A2E');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#FAF7F2';
    }
    ctx.fillRect(0, 0, W, H);

    // Double gold border
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, W - 52, H - 52);
    ctx.strokeStyle = dark ? 'rgba(201,168,76,0.38)' : 'rgba(70,63,144,0.2)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(38, 38, W - 76, H - 76);

    // Left brand column
    const logoCx = 135;
    const logoCy = 148;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(logoCx, logoCy, 56, 0, Math.PI * 2);
      ctx.fillStyle = '#F5F3F0';
      ctx.fill();
      ctx.clip();
      const s = Math.max(118 / logoImg.width, 118 / logoImg.height);
      ctx.drawImage(
        logoImg,
        logoCx - (logoImg.width * s) / 2,
        logoCy - (logoImg.height * s) / 2,
        logoImg.width * s,
        logoImg.height * s
      );
      ctx.restore();
      ctx.strokeStyle = '#C9A84C';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(logoCx, logoCy, 56, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      drawLotusEmblem(ctx, logoCx, logoCy, 56, dark);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = dark ? '#F5EFE6' : '#2F1758';
    ctx.font = '700 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('GK CONSULTATION & SERVICES', 212, 134);

    ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
    ctx.font = '600 18px "Inter", sans-serif';
    ctx.fillText('BY GURU KRUPA', 212, 166);

    ctx.fillStyle = dark ? '#C9A84C' : '#7D5A3C';
    ctx.font = '300 19px "Jost", sans-serif';
    ctx.fillText('Ancient wisdom. Modern clarity.', 212, 198);

    // Gold hairline
    ctx.strokeStyle = 'rgba(201,168,76,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(78, 240);
    ctx.lineTo(660, 240);
    ctx.stroke();

    ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
    ctx.font = '600 16px "Inter", sans-serif';
    ctx.fillText('GUIDED BY PRACTISING EXPERTS', 78, 282);

    ctx.fillStyle = dark ? '#F5EFE6' : '#1b1a17';
    ctx.font = '600 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Geitasre & Leena Jain', 78, 326);

    ctx.fillStyle = dark ? 'rgba(245,239,230,0.82)' : '#52525b';
    ctx.font = '400 18px "Inter", sans-serif';
    ctx.fillText('Numerology · Tarot Reading · Name Analysis · Business Numerology', 78, 372);
    ctx.fillText('Vastu Energy Science · Signature Analysis · Zibu · Sigils · Crystals', 78, 402);
    ctx.fillText('Yantras · Healing Codes · Switch Words', 78, 432);

    ctx.fillStyle = dark ? '#C9A84C' : '#463f90';
    ctx.font = '500 17px "Inter", sans-serif';
    ctx.fillText(
      `Geitasre: ${GURU_KRIPA_EXPERTS[0].phone}  ·  ${GURU_KRIPA_EXPERTS[0].email}`,
      78,
      490
    );
    ctx.fillText(
      `Leena Jain: ${GURU_KRIPA_EXPERTS[1].phone}  ·  ${GURU_KRIPA_EXPERTS[1].email}`,
      78,
      522
    );

    // Right QR block
    const qrSize = 236;
    const qrX = W - 78 - qrSize;
    const qrY = 148;
    ctx.fillStyle = '#FAF7F2';
    ctx.beginPath();
    ctx.roundRect(qrX - 14, qrY - 14, qrSize + 28, qrSize + 28, 18);
    ctx.fill();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

    ctx.textAlign = 'center';
    ctx.fillStyle = dark ? '#C9A84C' : '#463f90';
    ctx.font = '600 15px "Inter", sans-serif';
    ctx.fillText('SCAN TO SAVE CONTACT', qrX + qrSize / 2, qrY + qrSize + 44);
    ctx.fillStyle = dark ? 'rgba(245,239,230,0.75)' : '#71717a';
    ctx.font = '400 14px "Inter", sans-serif';
    ctx.fillText('Digital Visiting Card', qrX + qrSize / 2, qrY + qrSize + 68);
  } else {
    // Vertical Mobile Wallet Card (1080 x 1720)
    const W = 1080;
    const H = 1720;
    canvas.width = W;
    canvas.height = H;

    if (dark) {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#2F1758');
      grad.addColorStop(0.55, '#21153F');
      grad.addColorStop(1, '#1A1A2E');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#FAF7F2';
    }
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.strokeStyle = dark ? 'rgba(201,168,76,0.4)' : 'rgba(70,63,144,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(60, 60, W - 120, H - 120);

    const cx = W / 2;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, 200, 88, 0, Math.PI * 2);
      ctx.fillStyle = '#F5F3F0';
      ctx.fill();
      ctx.clip();
      const s = Math.max(184 / logoImg.width, 184 / logoImg.height);
      ctx.drawImage(
        logoImg,
        cx - (logoImg.width * s) / 2,
        200 - (logoImg.height * s) / 2,
        logoImg.width * s,
        logoImg.height * s
      );
      ctx.restore();
      ctx.strokeStyle = '#C9A84C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, 200, 88, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      drawLotusEmblem(ctx, cx, 200, 88, dark);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = dark ? '#F5EFE6' : '#2F1758';
    ctx.font = '700 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('GK CONSULTATION & SERVICES', cx, 366);

    ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
    ctx.font = '600 26px "Jost", sans-serif';
    ctx.fillText('BY GURU KRUPA', cx, 410);

    ctx.fillStyle = dark ? '#C9A84C' : '#7D5A3C';
    ctx.font = '300 25px "Jost", sans-serif';
    ctx.fillText('Ancient wisdom. Modern clarity.', cx, 446);

    ctx.strokeStyle = 'rgba(201,168,76,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 140, 474);
    ctx.lineTo(cx + 140, 474);
    ctx.stroke();

    ctx.fillStyle = dark ? '#E7CB78' : '#463f90';
    ctx.font = '600 22px "Inter", sans-serif';
    ctx.fillText('DIGITAL VISITING CARD', cx, 524);

    ctx.fillStyle = dark ? '#F5EFE6' : '#1b1a17';
    ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Geitasre & Leena Jain', cx, 594);

    // 12 Services compact panel
    const panelX = 96;
    const panelY = 656;
    const panelW = W - 192;
    const panelH = 380;
    ctx.fillStyle = dark ? 'rgba(26,26,46,0.52)' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(panelX, panelY, panelW, panelH, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,76,0.45)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    const sorted = [...GURU_KRIPA_SERVICES].sort(
      (a, b) => Number(a.number) - Number(b.number)
    );
    ctx.textAlign = 'left';
    const colW = (panelW - 72) / 2;
    sorted.forEach((svc, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = panelX + 36 + col * (colW + 16);
      const sy = panelY + 62 + row * 54;
      ctx.fillStyle = '#C9A84C';
      ctx.font = '600 20px "Inter", sans-serif';
      ctx.fillText(svc.number, sx, sy);
      ctx.fillStyle = dark ? '#F5EFE6' : '#2F1758';
      ctx.font = '600 26px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(svc.title, sx + 38, sy);
    });

    // Centered Separate Visiting Card QR
    const qrSize = 310;
    const qrX = cx - qrSize / 2;
    const qrY = 1100;
    ctx.fillStyle = '#FAF7F2';
    ctx.beginPath();
    ctx.roundRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 24);
    ctx.fill();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

    ctx.textAlign = 'center';
    ctx.fillStyle = dark ? '#C9A84C' : '#463f90';
    ctx.font = '600 21px "Inter", sans-serif';
    ctx.fillText('SCAN TO SAVE CONTACT & BOOK', cx, qrY + qrSize + 52);

    ctx.fillStyle = dark ? 'rgba(245,239,230,0.9)' : '#1b1a17';
    ctx.font = '500 21px "Inter", sans-serif';
    ctx.fillText(
      `Geitasre: ${GURU_KRIPA_EXPERTS[0].phone}  ·  ${GURU_KRIPA_EXPERTS[0].email}`,
      cx,
      H - 142
    );
    ctx.fillText(
      `Leena Jain: ${GURU_KRIPA_EXPERTS[1].phone}  ·  ${GURU_KRIPA_EXPERTS[1].email}`,
      cx,
      H - 104
    );
  }

  const link = document.createElement('a');
  link.download = `guru-krupa-visiting-card-${format}-${theme}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
