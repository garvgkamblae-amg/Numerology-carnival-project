import React, { useState } from 'react';
import { BRAND_IMAGES } from '../types';

interface LotusLogoProps {
  size?: number;
  logoDataUrl?: string;
  showRings?: boolean;
  className?: string;
}

function isSafeLogoUrl(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith('/assets/')) return true;
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(url);
}

export const LotusLogo: React.FC<LotusLogoProps> = ({
  size = 48,
  logoDataUrl,
  showRings = true,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const src = isSafeLogoUrl(logoDataUrl) ? logoDataUrl : BRAND_IMAGES.logo;

  if (src && !imgError) {
    return (
      <span
        style={{ width: size, height: size }}
        className={`inline-flex items-center justify-center overflow-hidden rounded-full bg-[#F5F3F0] shrink-0 ${
          showRings ? 'ring-1 ring-[#C9A84C]/60' : ''
        } ${className}`}
      >
        <img
          src={src}
          alt="Guru Krupa violet lotus logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover scale-[1.04]"
        />
      </span>
    );
  }

  const outerAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  const innerAngles = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Guru Krupa 16-petal geometric lotus"
      className={`shrink-0 ${className}`}
    >
      {showRings && (
        <>
          <circle cx="60" cy="60" r="56" stroke="#C9A84C" strokeWidth="1.5" />
          <circle cx="60" cy="60" r="51.5" stroke="#C9A84C" strokeOpacity="0.45" strokeWidth="0.9" />
        </>
      )}

      {outerAngles.map((angle) => (
        <path
          key={`outer-${angle}`}
          d="M60 54 C72 38, 70 22, 60 12 C50 22, 48 38, 60 54 Z"
          transform={`rotate(${angle} 60 60)`}
          fill="#7B4FC4"
          fillOpacity="0.22"
          stroke="#7B4FC4"
          strokeWidth="1.4"
        />
      ))}

      {innerAngles.map((angle) => (
        <path
          key={`inner-${angle}`}
          d="M60 55 C68 43, 67 30, 60 22 C53 30, 52 43, 60 55 Z"
          transform={`rotate(${angle} 60 60)`}
          fill="#2F1758"
          fillOpacity="0.88"
          stroke="#C9A84C"
          strokeWidth="1.15"
        />
      ))}

      <circle cx="60" cy="60" r="6.5" fill="#C9A84C" />
      <circle cx="60" cy="60" r="2.6" fill="#F5EFE6" />
    </svg>
  );
};
