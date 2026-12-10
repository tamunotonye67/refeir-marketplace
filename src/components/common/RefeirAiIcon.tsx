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
        {/* Back orbital arc behind the sphere */}
        <g transform="rotate(-30 12 12)">
          <path
            d="M 1.4 12 A 10.6 5.4 0 0 1 22.6 12"
            stroke="currentColor"
            strokeOpacity="0.42"
            strokeWidth={Math.max(1.4, strokeWidth - 0.15)}
            strokeLinecap="round"
          />
        </g>

        {/* Clean sphere outline */}
        <circle
          cx="12"
          cy="12"
          r="7.2"
          stroke="currentColor"
          strokeWidth={strokeWidth}
        />

        {/* Bold, unmistakable Refeir diagonal leaf centered inside */}
        <path
          d="M8.9 8.9C12.1 8.5 14.7 10.8 15.1 15.1C11.9 15.5 9.3 13.2 8.9 8.9Z"
          fill="currentColor"
        />

        {/* Front orbital arc wrapping the sphere */}
        <g transform="rotate(-30 12 12)">
          <path
            d="M 1.4 12 A 10.6 5.4 0 0 0 22.6 12"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  const dim = size ?? 116;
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
    leafClip: `rfAiLeafClip-${uid}`,
    leafGlint: `rfAiLeafGlint-${uid}`,
    ringGlint: `rfAiRingGlint-${uid}`,
  };

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={ids.aura} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#16a34a" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#108a00" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#108a00" stopOpacity="0" />
        </radialGradient>

        {/* 3D glass sphere body with top-left key light and emerald rim bounce */}
        <radialGradient id={ids.sphere} cx="34%" cy="28%" r="68%" fx="30%" fy="24%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="40%" stopColor="#ecfdf5" stopOpacity="0.82" />
          <stop offset="76%" stopColor="#bbf7d0" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#108a00" stopOpacity="0.34" />
        </radialGradient>

        {/* Specular glass highlight */}
        <linearGradient id={ids.gloss} x1="34" y1="22" x2="66" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* 3D sculpted leaf upper-lit & lower-shaded halves */}
        <linearGradient id={ids.leafTop} x1="45" y1="43" x2="75" y2="73" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="48%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#0f7a00" />
        </linearGradient>
        <linearGradient id={ids.leafBot} x1="45" y1="45" x2="75" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>

        {/* Clipped diagonal glint sweep across the 3D leaf */}
        <clipPath id={ids.leafClip}>
          <path d="M45 43C58 42 69 50.5 75 73C62 74 51 65.5 45 43Z" />
        </clipPath>
        <linearGradient id={ids.leafGlint} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="45%" stopColor="#dcfce7" stopOpacity="0.7" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Back-half orbital gradients (muted/recessed behind the glass orb) */}
        <linearGradient id={ids.ringBackA} x1="9" y1="58" x2="111" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16a34a" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#0f172a" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#16a34a" stopOpacity="0.48" />
        </linearGradient>
        <linearGradient id={ids.ringBackB} x1="12" y1="58" x2="108" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.36" />
          <stop offset="50%" stopColor="#108a00" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.36" />
        </linearGradient>

        {/* Front-half orbital gradients (bright specular-lit foreground wrap) */}
        <linearGradient id={ids.ringFrontA} x1="9" y1="58" x2="111" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="35%" stopColor="#4ade80" />
          <stop offset="65%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#065f46" />
        </linearGradient>
        <linearGradient id={ids.ringFrontB} x1="12" y1="58" x2="108" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.82" />
          <stop offset="45%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.82" />
        </linearGradient>

        {/* Traveling luminous glint highlight along the closed orbital rings */}
        <linearGradient id={ids.ringGlint} x1="9" y1="58" x2="111" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#bbf7d0" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#86efac" stopOpacity="0.85" />
        </linearGradient>

        {/* Soft floor contact shadow */}
        <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#0f172a" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>

        <filter id={ids.leafShadow} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#064e3b" floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Grounded 3D contact shadow */}
      <ellipse cx="60" cy="108" rx="28" ry="5" fill={`url(#${ids.shadow})`} />

      {/* Breathing ambient aura */}
      <circle className="rf-cjp-emblem-aura" cx="60" cy="58" r="48" fill={`url(#${ids.aura})`} />

      {/* BACK HALVES of the closed 3D orbital rings (behind sphere & leaf) */}
      <g className="rf-cjp-emblem-ring-a">
        <path
          d="M 9 58 A 51 18.5 0 0 1 111 58"
          stroke={`url(#${ids.ringBackA})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
      <g className="rf-cjp-emblem-ring-b">
        <g transform="rotate(56 60 58)">
          <path
            d="M 12 58 A 48 17 0 0 1 108 58"
            stroke={`url(#${ids.ringBackB})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Larger translucent 3D glass orb (r=36) giving generous breathing space around the centered leaf */}
      <circle cx="60" cy="58" r="36" fill={`url(#${ids.sphere})`} stroke="#108a00" strokeOpacity="0.22" strokeWidth="1.3" />

      {/* Inner glass specular dome highlight */}
      <path
        d="M33 46C36 33 48 25.5 62 27C71 28 78.5 33 82 39.5C74 33 62.5 30.5 51.5 34C41.5 37 36 42 33 46Z"
        fill={`url(#${ids.gloss})`}
      />

      {/* Sculpted 3D Refeir diagonal leaf centered cleanly inside the sphere */}
      <g className="rf-cjp-emblem-leaf" filter={`url(#${ids.leafShadow})`}>
        <path
          d="M45 43C58 42 69 50.5 75 73C65 63 55 53 45 43Z"
          fill={`url(#${ids.leafTop})`}
        />
        <path
          d="M45 43C55 53 65 63 75 73C62 74 51 65.5 45 43Z"
          fill={`url(#${ids.leafBot})`}
        />
        {/* Animated glint gradient sweep clipped to the leaf */}
        <g clipPath={`url(#${ids.leafClip})`}>
          <rect
            className="rf-cjp-leaf-glint"
            x="40"
            y="38"
            width="24"
            height="44"
            transform="rotate(-35 60 58)"
            fill={`url(#${ids.leafGlint})`}
          />
        </g>
        <path
          d="M46.8 44C57.5 43.7 67 51 73 69.5"
          stroke="#bbf7d0"
          strokeOpacity="0.65"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          className="rf-cjp-emblem-vein"
          d="M49.5 47.5C56.2 53.6 62.5 60 70 68"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </g>

      {/* FRONT HALVES of the closed 3D orbital rings (wrapping in front of sphere & leaf) */}
      <g className="rf-cjp-emblem-ring-a">
        <path
          d="M 9 58 A 51 18.5 0 0 0 111 58"
          stroke={`url(#${ids.ringFrontA})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          className="rf-cjp-ring-glint"
          d="M 9 58 A 51 18.5 0 0 0 111 58"
          stroke={`url(#${ids.ringGlint})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
      <g className="rf-cjp-emblem-ring-b">
        <g transform="rotate(56 60 58)">
          <path
            d="M 12 58 A 48 17 0 0 0 108 58"
            stroke={`url(#${ids.ringFrontB})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            className="rf-cjp-ring-glint"
            d="M 12 58 A 48 17 0 0 0 108 58"
            stroke={`url(#${ids.ringGlint})`}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
};
