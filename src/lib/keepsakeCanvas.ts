import { BRAND_IMAGES, type KeepsakeReport, type StallSettings } from '../types';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawGeometricLotus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer antique gold double ring
  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(201, 168, 76, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.08, 0, Math.PI * 2);
  ctx.stroke();

  // 8 outer petals
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.12);
    ctx.quadraticCurveTo(radius * 0.34, -radius * 0.55, 0, -radius);
    ctx.quadraticCurveTo(-radius * 0.34, -radius * 0.55, 0, -radius * 0.12);
    ctx.closePath();
    ctx.fillStyle = 'rgba(123, 79, 196, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#7B4FC4';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // 8 inner petals rotated 22.5 degrees
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4 + Math.PI / 8);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.08);
    ctx.quadraticCurveTo(radius * 0.24, -radius * 0.42, 0, -radius * 0.76);
    ctx.quadraticCurveTo(-radius * 0.24, -radius * 0.42, 0, -radius * 0.08);
    ctx.closePath();
    ctx.fillStyle = 'rgba(47, 23, 88, 0.75)';
    ctx.fill();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // Center golden circle
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = '#C9A84C';
  ctx.fill();

  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function renderKeepsakePngBlob(
  report: KeepsakeReport,
  settings: StallSettings
): Promise<Blob> {
  const width = 1080;
  const height = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Deep Violet to Midnight outer canvas
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#2F1758');
  bgGrad.addColorStop(1, '#1A1A2E');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle gold outer border
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Top Brand Header
  const logoSrc = settings.logoDataUrl || BRAND_IMAGES.logo;
  if (logoSrc) {
    try {
      const logoImg = await loadImage(logoSrc);
      const radius = 58;
      const cx = width / 2;
      const cy = 132;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#F5F3F0';
      ctx.fill();
      ctx.clip();

      const drawSize = radius * 2.25;
      const scale = Math.min(drawSize / logoImg.width, drawSize / logoImg.height);
      const drawW = logoImg.width * scale;
      const drawH = logoImg.height * scale;
      ctx.drawImage(logoImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
      ctx.restore();

      ctx.strokeStyle = '#C9A84C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    } catch {
      drawGeometricLotus(ctx, width / 2, 134, 48);
    }
  } else {
    drawGeometricLotus(ctx, width / 2, 134, 48);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5EFE6';
  ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('GK Consultation & Services', width / 2, 236);

  ctx.fillStyle = '#E7CB78';
  ctx.font = '600 19px "Jost", sans-serif';
  ctx.fillText('BY GURU KRUPA', width / 2, 268);

  ctx.fillStyle = '#C9A84C';
  ctx.font = '300 20px "Jost", sans-serif';
  ctx.fillText('Ancient wisdom. Modern clarity.', width / 2, 298);

  // Inner Warm Ivory Keepsake Card
  const cardX = 76;
  const cardY = 330;
  const cardW = width - 152;
  const cardH = 950;

  ctx.fillStyle = '#F5EFE6';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();

  ctx.strokeStyle = '#C9A84C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 16);
  ctx.stroke();

  // Tier label
  ctx.fillStyle = '#7D5A3C';
  ctx.font = '500 20px "Jost", sans-serif';
  const tierLabel =
    report.tier === 'mini_report'
      ? report.reportType === 'numerology'
        ? 'PERSONALIZED CHILD MINI-REPORT'
        : 'HOME ENTRANCE VASTU MINI-REPORT'
      : report.reportType === 'numerology'
        ? 'CHILD LUCKY NUMBER KEEPSAKE'
        : 'HOME ENTRANCE HARMONY CHECK';
  ctx.fillText(tierLabel, width / 2, cardY + 68);

  // Recipient Name
  ctx.fillStyle = '#1A1A2E';
  ctx.font = '700 56px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(report.recipientLabel, width / 2, cardY + 134);

  // Headline Value (Number / Direction)
  ctx.fillStyle = '#2F1758';
  ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${report.headlineValue}  ·  ${report.archetypeTitle}`, width / 2, cardY + 196);

  // Gold hairline divider
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, cardY + 224);
  ctx.lineTo(width / 2 + 140, cardY + 224);
  ctx.stroke();

  // 3 Positive Traits
  ctx.fillStyle = '#7D5A3C';
  ctx.font = '500 18px "Jost", sans-serif';
  ctx.fillText('CORE POSITIVE STRENGTHS', width / 2, cardY + 272);

  ctx.fillStyle = '#2F1758';
  ctx.font = '600 28px "Jost", sans-serif';
  ctx.fillText(report.traits.join('   ·   '), width / 2, cardY + 318);

  let cursorY = cardY + 382;

  // Learning or Harmony Note
  if (report.learningOrHarmonyNote) {
    ctx.fillStyle = '#7D5A3C';
    ctx.font = '500 18px "Jost", sans-serif';
    ctx.fillText(
      report.reportType === 'numerology' ? 'NATURAL LEARNING RHYTHM' : 'ENTRANCE HARMONY SIGNATURE',
      width / 2,
      cursorY
    );
    cursorY += 36;
    ctx.fillStyle = '#1A1A2E';
    ctx.font = '400 24px "Jost", sans-serif';
    const noteLines = wrapText(ctx, report.learningOrHarmonyNote, cardW - 140).slice(0, 3);
    for (const line of noteLines) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += 34;
    }
    cursorY += 24;
  }

  // Study / Entrance Tip
  if (report.studyOrEntranceTip) {
    ctx.fillStyle = '#7D5A3C';
    ctx.font = '500 18px "Jost", sans-serif';
    ctx.fillText(
      report.reportType === 'numerology' ? 'STUDY-ZONE & DAILY TIP' : 'GENTLE ENHANCEMENT TIP',
      width / 2,
      cursorY
    );
    cursorY += 36;
    ctx.fillStyle = '#1A1A2E';
    ctx.font = '400 24px "Jost", sans-serif';
    const tipLines = wrapText(ctx, report.studyOrEntranceTip, cardW - 140).slice(0, 3);
    for (const line of tipLines) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += 34;
    }
    cursorY += 24;
  }

  // Lucky Color & Day strip
  if (report.luckyColorName || report.luckyDay) {
    const stripY = Math.min(cursorY + 12, cardY + 720);
    ctx.fillStyle = 'rgba(47, 23, 88, 0.05)';
    ctx.beginPath();
    ctx.roundRect(cardX + 60, stripY - 26, cardW - 120, 74, 14);
    ctx.fill();

    if (report.luckyColorHex) {
      ctx.fillStyle = report.luckyColorHex;
      ctx.beginPath();
      ctx.arc(cardX + 120, stripY + 11, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(26,26,46,0.2)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.fillStyle = '#1A1A2E';
    ctx.font = '500 22px "Jost", sans-serif';
    const stripText = [
      report.luckyColorName ? `Harmonious Color: ${report.luckyColorName}` : '',
      report.luckyDay
        ? report.reportType === 'numerology'
          ? `Favorable Day: ${report.luckyDay}`
          : report.luckyDay
        : '',
    ]
      .filter(Boolean)
      .join('   ·   ');
    ctx.fillText(stripText, width / 2 + 12, stripY + 18);
  }

  // Affirmation box near bottom of ivory card
  const affY = cardY + cardH - 135;
  ctx.fillStyle = '#2F1758';
  ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
  const affLines = wrapText(ctx, `“${report.affirmation}”`, cardW - 140).slice(0, 2);
  affLines.forEach((line, i) => {
    ctx.fillText(line, width / 2, affY + i * 36);
  });

  if (report.practitionerNote) {
    ctx.fillStyle = '#7D5A3C';
    ctx.font = '400 20px "Jost", sans-serif';
    const noteLine = wrapText(ctx, `Note: ${report.practitionerNote}`, cardW - 140)[0];
    if (noteLine) {
      ctx.fillText(noteLine, width / 2, cardY + cardH - 46);
    }
  }

  // Footer
  ctx.fillStyle = '#F5EFE6';
  ctx.font = '400 22px "Jost", sans-serif';
  const footerLine = [
    settings.carnivalName,
    settings.whatsappNumber ? `WhatsApp: ${settings.whatsappNumber}` : '',
  ]
    .filter(Boolean)
    .join('   ·   ');
  ctx.fillText(footerLine, width / 2, height - 84);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export PNG'));
    }, 'image/png');
  });
}

export async function downloadOrShareKeepsakePng(
  report: KeepsakeReport,
  settings: StallSettings,
  preferNativeShare = false
): Promise<'shared' | 'downloaded'> {
  const blob = await renderKeepsakePngBlob(report, settings);
  const safeName = report.recipientLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30) || 'keepsake';
  const filename = `guru-krupa-${safeName}-card.png`;

  if (preferNativeShare && typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `Guru Krupa — ${report.recipientLabel}`,
        text: `${report.headlineValue} · ${report.archetypeTitle}`,
        files: [file],
      });
      return 'shared';
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
