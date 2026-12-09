import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

interface QrCodeCanvasProps {
  value: string;
  size?: number;
  downloadName?: string;
  showDownload?: boolean;
  caption?: string;
}

export const QrCodeCanvas: React.FC<QrCodeCanvasProps> = ({
  value,
  size = 220,
  downloadName = 'guru-kripa-qr.png',
  showDownload = false,
  caption,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: Math.max(size * 2, 512),
      margin: 2,
      color: {
        dark: '#1A1A2E',
        light: '#FAF7F2',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) {
          setDataUrl(url);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Could not generate QR code');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className="rounded-2xl border border-[#C9A84C]/50 bg-[#FAF7F2] p-3"
        style={{ width: size + 24, height: size + 24 }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={caption || 'Scannable Guru Kripa QR code'}
            className="h-full w-full rounded-xl object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-[#7D5A3C]">
            {error || 'Generating QR...'}
          </div>
        )}
      </div>
      {caption && (
        <p className="mt-2.5 text-center text-xs text-[#7D5A3C] max-w-[260px]">{caption}</p>
      )}
      {showDownload && dataUrl && (
        <button
          type="button"
          onClick={handleDownload}
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2F1758]/20 bg-white px-4 py-2 text-sm font-medium text-[#2F1758] transition-colors hover:bg-[#2F1758]/5 whitespace-nowrap"
        >
          <Download className="h-4 w-4" />
          Download High-Res QR (PNG)
        </button>
      )}
    </div>
  );
};
