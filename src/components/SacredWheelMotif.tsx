import React from 'react';

interface SacredWheelMotifProps {
  size?: number;
  opacity?: number;
  className?: string;
}

/**
 * Slow-drifting 9-number sacred geometry compass wheel matching
 * the signature visual motif of the Neumerology practice workspace.
 */
export const SacredWheelMotif: React.FC<SacredWheelMotifProps> = ({
  size = 760,
  opacity = 0.08,
  className = '',
}) => {
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <svg
      width={size}
      height={size}
      viewBox="-100 -100 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.4"
      aria-hidden="true"
      style={{ color: 'var(--accent)', opacity }}
      className={`motif-drift pointer-events-none select-none ${className}`}
    >
      <circle r="90" />
      <circle r="70" />
      <circle r="45" />

      {digits.map((num, idx) => {
        const angleRad = ((idx * 40 - 90) * Math.PI) / 180;
        const cx = Math.cos(angleRad) * 45;
        const cy = Math.sin(angleRad) * 45;
        const tx = Math.cos(angleRad) * 78;
        const ty = Math.sin(angleRad) * 78;

        return (
          <g key={num}>
            <circle
              cx={cx.toFixed(3)}
              cy={cy.toFixed(3)}
              r="45"
              stroke={idx % 2 === 0 ? 'var(--gold)' : 'var(--accent)'}
              strokeWidth="0.5"
            />
            <text
              x={tx.toFixed(3)}
              y={ty.toFixed(3)}
              fontSize="7"
              fontWeight="500"
              textAnchor="middle"
              dominantBaseline="middle"
              stroke="none"
              fill="var(--gold)"
            >
              {num}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
