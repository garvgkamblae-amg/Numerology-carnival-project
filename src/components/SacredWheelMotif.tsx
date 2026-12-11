import React from 'react';

interface SacredWheelMotifProps {
  size?: number;
  opacity?: number;
  className?: string;
}

/**
 * Subtle slow-drifting geometric wheel watermark matching the calm
 * editorial Neumerology aesthetic behind hero and sign-in sections.
 */
export const SacredWheelMotif: React.FC<SacredWheelMotifProps> = ({
  size = 720,
  opacity = 0.08,
  className = '',
}) => {
  const spokes = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none motif-drift ${className}`}
      style={{ color: 'var(--gold)', opacity }}
    >
      <circle cx="200" cy="200" r="192" stroke="currentColor" strokeWidth="0.9" />
      <circle
        cx="200"
        cy="200"
        r="164"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeDasharray="3 5"
      />
      <circle cx="200" cy="200" r="128" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="200" cy="200" r="84" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="200" cy="200" r="36" stroke="currentColor" strokeWidth="0.7" />

      {spokes.map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 200 + Math.cos(rad) * 36;
        const y1 = 200 + Math.sin(rad) * 36;
        const x2 = 200 + Math.cos(rad) * 192;
        const y2 = 200 + Math.sin(rad) * 192;
        const dotX = 200 + Math.cos(rad) * 128;
        const dotY = 200 + Math.sin(rad) * 128;
        return (
          <g key={angle}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <circle cx={dotX} cy={dotY} r="2.2" fill="currentColor" />
          </g>
        );
      })}

      <polygon
        points="200,72 311,264 89,264"
        stroke="currentColor"
        strokeWidth="0.7"
      />
      <polygon
        points="200,328 311,136 89,136"
        stroke="currentColor"
        strokeWidth="0.7"
      />
    </svg>
  );
};
