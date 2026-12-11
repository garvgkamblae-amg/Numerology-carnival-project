import React from 'react';
import { WHOLE_FOL_CENTERS } from './StallBackdropBanner';

interface SacredWheelMotifProps {
  size?: number;
  opacity?: number;
  className?: string;
}

/**
 * Complete whole-circle Sacred Geometry Flower of Life emblem centered cleanly
 * in the background of Guru Kripa editorial sections, matching the intact
 * double-ring circular Flower of Life symbol.
 */
export const SacredWheelMotif: React.FC<SacredWheelMotifProps> = ({
  size = 560,
  opacity = 0.24,
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none flex items-center justify-center ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 260 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[92%] w-auto max-w-[92vw]"
        style={{ color: 'var(--gold)', opacity }}
      >
        <defs>
          <clipPath id="gk-hero-whole-fol-clip">
            <circle cx="130" cy="130" r="108" />
          </clipPath>
          <radialGradient id="gk-hero-whole-fol-fade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fafafa" stopOpacity="0.65" />
            <stop offset="68%" stopColor="#fafafa" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#fafafa" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="130" r="116" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="130" cy="130" r="108" stroke="currentColor" strokeWidth="1.3" />
        <g clipPath="url(#gk-hero-whole-fol-clip)" stroke="currentColor" strokeWidth="1.05">
          {WHOLE_FOL_CENTERS.map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="36" />
          ))}
        </g>
        <circle cx="130" cy="130" r="108" fill="url(#gk-hero-whole-fol-fade)" />
      </svg>
    </div>
  );
};
