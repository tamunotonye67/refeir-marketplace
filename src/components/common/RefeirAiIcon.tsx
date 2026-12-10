import React, { useId } from 'react';

export interface RefeirAiIconProps {
  variant?: '2d' | '3d';
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Refeir AI (Refrica) brand icon.
 * - `2d`: Crisp, single-color vector icon for navigation rails, buttons, and toolbars.
 * - `3d`: Tactile, animated 3D glass-sphere + sculpted Refeir leaf + seamless closed 3D orbital rings.
 */
export const RefeirAiIcon: React.FC<RefeirAiIconProps> = ({
  variant = '2d',
  size,
  strokeWidth = 1.85,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  if (variant === '2d') {
    const dim = size ?? 18;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        {/* Closed, interlaced 2D binding orbital rings */}
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.8"
          transform="rotate(-28 12 12)"
          stroke="currentColor"
          strokeWidth={strokeWidth}
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.8"
          transform="rotate(34 12 12)"
          stroke="currentColor"
          strokeWidth={strokeWidth}
        />
        {/* Signature Refeir diagonal leaf */}
        <path
          d="M7.2 7.2C11.4 6.8 14.9 9.7 16.8 16.8C12.6 17.2 9.1 14.3 7.2 7.2Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
        <path
          d="M9 9L14.8 14.8"
          stroke="currentColor"
          strokeWidth={Math.max(1.4, strokeWidth - 0.25)}
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const dim = size ?? 96;
  const ids = {
    aura: `rfAiAura-${uid}`,
    sphere: `rfAiSphere-${uid}`,
    gloss: `rfAiGloss-${uid}`,
    leafTop: `rfAiLeafTop-${uid}`,
    leafBot: `rfAiLeafBot-${uid}`,
    ringBackA: `rfAiRingBackA-${uid}`,
    ringBackB: `rfAiRingBackB-${uid}`,
    ringFrontA: `rfAiRingFrontA-${uid}`,
    ringFrontB: `rfAiRingFrontB-${uid}`,
    shadow: `rfAiShadow-${uid}`,
    leafShadow: `rfAiLeafShadow-${uid}`,
  };

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={ids.aura} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#16a34a" stopOpacity="0.24" />
          <stop offset="65%" stopColor="#108a00" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#108a00" stopOpacity="0" />
        </radialGradient>

        {/* 3D glass sphere body with top-left key light and emerald rim bounce */}
        <radialGradient id={ids.sphere} cx="34%" cy="28%" r="68%" fx="30%" fy="24%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="38%" stopColor="#ecfdf5" stopOpacity="0.8" />
          <stop offset="76%" stopColor="#bbf7d0" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#108a00" stopOpacity="0.34" />
        </radialGradient>

        {/* Specular glass highlight */}
        <linearGradient id={ids.gloss} x1="26" y1="18" x2="54" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* 3D sculpted leaf upper-lit & lower-shaded halves */}
        <linearGradient id={ids.leafTop} x1="31" y1="29" x2="62" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="48%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#0f7a00" />
        </linearGradient>
        <linearGradient id={ids.leafBot} x1="31" y1="31" x2="62" y2="63" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>

        {/* Back-half orbital gradients (muted/recessed behind the glass orb) */}
        <linearGradient id={ids.ringBackA} x1="8" y1="46" x2="88" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16a34a" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#0f172a" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#16a34a" stopOpacity="0.48" />
        </linearGradient>
        <linearGradient id={ids.ringBackB} x1="11" y1="46" x2="85" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.36" />
          <stop offset="50%" stopColor="#108a00" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.36" />
        </linearGradient>

        {/* Front-half orbital gradients (bright specular-lit foreground wrap) */}
        <linearGradient id={ids.ringFrontA} x1="8" y1="46" x2="88" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="35%" stopColor="#4ade80" />
          <stop offset="65%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#065f46" />
        </linearGradient>
        <linearGradient id={ids.ringFrontB} x1="11" y1="46" x2="85" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.82" />
          <stop offset="45%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.82" />
        </linearGradient>

        {/* Soft floor contact shadow */}
        <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.24" />
          <stop offset="65%" stopColor="#0f172a" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>

        <filter id={ids.leafShadow} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#064e3b" floodOpacity="0.32" />
        </filter>
      </defs>

      {/* Grounded 3D contact shadow */}
      <ellipse cx="48" cy="86" rx="22" ry="4.2" fill={`url(#${ids.shadow})`} />

      {/* Breathing ambient aura */}
      <circle className="rf-cjp-emblem-aura" cx="48" cy="46" r="38" fill={`url(#${ids.aura})`} />

      {/* BACK HALVES of the closed 3D orbital rings (behind sphere & leaf) */}
      <g className="rf-cjp-emblem-ring-a">
        <path
          d="M 8 46 A 40 15 0 0 1 88 46"
          stroke={`url(#${ids.ringBackA})`}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
      <g className="rf-cjp-emblem-ring-b">
        <g transform="rotate(56 48 46)">
          <path
            d="M 11 46 A 37 13.5 0 0 1 85 46"
            stroke={`url(#${ids.ringBackB})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Translucent 3D glass orb (r=27 so rings at rx=37/40 join cleanly outside) */}
      <circle cx="48" cy="46" r="27" fill={`url(#${ids.sphere})`} stroke="#108a00" strokeOpacity="0.22" strokeWidth="1.2" />

      {/* Inner glass specular dome highlight */}
      <path
        d="M27.5 37C30 27 39 21 49.5 22.2C56.5 23 62 26.8 64.8 31.8C58.8 26.8 50.2 25 41.8 27.6C34.2 29.8 30 33.8 27.5 37Z"
        fill={`url(#${ids.gloss})`}
      />

      {/* Sculpted 3D Refeir diagonal leaf */}
      <g className="rf-cjp-emblem-leaf" filter={`url(#${ids.leafShadow})`}>
        <path
          d="M32 30C45.5 29.2 57 38.2 64 62C53 51.5 42.5 41 32 30Z"
          fill={`url(#${ids.leafTop})`}
        />
        <path
          d="M32 30C42.5 41 53 51.5 64 62C50.5 62.8 39 53.8 32 30Z"
          fill={`url(#${ids.leafBot})`}
        />
        <path
          d="M33.8 31C44.8 30.8 55.2 38.4 61.8 58.2"
          stroke="#bbf7d0"
          strokeOpacity="0.65"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          className="rf-cjp-emblem-vein"
          d="M36.5 34.5C43.8 41 50.8 48 58.8 56.8"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </g>

      {/* FRONT HALVES of the closed 3D orbital rings (wrapping in front of sphere & leaf) */}
      <g className="rf-cjp-emblem-ring-a">
        <path
          d="M 8 46 A 40 15 0 0 0 88 46"
          stroke={`url(#${ids.ringFrontA})`}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
      <g className="rf-cjp-emblem-ring-b">
        <g transform="rotate(56 48 46)">
          <path
            d="M 11 46 A 37 13.5 0 0 0 85 46"
            stroke={`url(#${ids.ringFrontB})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
};
