import React from 'react';

interface CafeEtcLogoProps {
  className?: string;
  showOuterRing?: boolean;
  size?: number;
}

/**
 * Faithful emblem recreation of Cafe ETC (Eat Talk Cherish), Mulund West's
 * real menu-card logo: black chalk-ringed circle, cursive red "Cafe",
 * tilted golden-yellow brush "ETC", and three red-yellow-red stars underneath.
 */
export const CafeEtcLogo: React.FC<CafeEtcLogoProps> = ({
  className,
  showOuterRing = true,
  size,
}) => {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      {showOuterRing && (
        <>
          <circle cx="60" cy="60" r="58" fill="#F6A800" />
          <circle
            cx="60"
            cy="60"
            r="56"
            fill="none"
            stroke="#1d1a17"
            strokeWidth="2.4"
          />
        </>
      )}
      <circle cx="60" cy="60" r="50" fill="#1d1a17" />
      <circle
        cx="60"
        cy="60"
        r="46.5"
        fill="none"
        stroke="#fff4d6"
        strokeOpacity="0.16"
        strokeWidth="1.2"
        strokeDasharray="3 4"
      />
      <text
        x="56"
        y="37"
        textAnchor="middle"
        fontFamily="Caveat Brush, cursive"
        fontSize="19"
        fill="#e23b45"
        transform="rotate(-10 56 37)"
      >
        Cafe
      </text>
      <text
        x="61"
        y="76"
        textAnchor="middle"
        fontFamily="Caveat Brush, cursive"
        fontSize="45"
        letterSpacing="1"
        fill="#f7d560"
        transform="rotate(-11 61 68)"
      >
        ETC
      </text>
      <g transform="translate(60 95) rotate(-8)">
        <path
          d="M-19-2.5l1.6 3.5 3.8.4-2.8 2.6.8 3.8-3.4-1.9-3.4 1.9.8-3.8-2.8-2.6 3.8-.4z"
          fill="#e23b45"
        />
        <path
          d="M0-5l1.8 4 4.3.5-3.2 2.9.9 4.2L0 4.5l-3.8 2.1.9-4.2-3.2-2.9 4.3-.5z"
          fill="#f7d560"
        />
        <path
          d="M19-2.5l1.6 3.5 3.8.4-2.8 2.6.8 3.8-3.4-1.9-3.4 1.9.8-3.8-2.8-2.6 3.8-.4z"
          fill="#e23b45"
        />
      </g>
    </svg>
  );
};

export const CafeEtcBowlBadge: React.FC<{ cx: number; cy: number; r?: number }> = ({
  cx,
  cy,
  r = 31,
}) => {
  const s = r / 58;
  return (
    <g transform={`translate(${cx - 60 * s} ${cy - 60 * s}) scale(${s})`}>
      <circle cx="60" cy="60" r="57" fill="#F6A800" stroke="#1d1a17" strokeWidth="2.6" />
      <circle cx="60" cy="60" r="49" fill="#1d1a17" />
      <text
        x="56"
        y="37"
        textAnchor="middle"
        fontFamily="Caveat Brush, cursive"
        fontSize="19"
        fill="#e23b45"
        transform="rotate(-10 56 37)"
      >
        Cafe
      </text>
      <text
        x="61"
        y="76"
        textAnchor="middle"
        fontFamily="Caveat Brush, cursive"
        fontSize="45"
        letterSpacing="1"
        fill="#f7d560"
        transform="rotate(-11 61 68)"
      >
        ETC
      </text>
      <g transform="translate(60 95) rotate(-8)">
        <path
          d="M-19-2.5l1.6 3.5 3.8.4-2.8 2.6.8 3.8-3.4-1.9-3.4 1.9.8-3.8-2.8-2.6 3.8-.4z"
          fill="#e23b45"
        />
        <path
          d="M0-5l1.8 4 4.3.5-3.2 2.9.9 4.2L0 4.5l-3.8 2.1.9-4.2-3.2-2.9 4.3-.5z"
          fill="#f7d560"
        />
        <path
          d="M19-2.5l1.6 3.5 3.8.4-2.8 2.6.8 3.8-3.4-1.9-3.4 1.9.8-3.8-2.8-2.6 3.8-.4z"
          fill="#e23b45"
        />
      </g>
    </g>
  );
};
