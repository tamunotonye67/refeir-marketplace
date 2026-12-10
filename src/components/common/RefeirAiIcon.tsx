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
 * - `3d`: Tactile, animated 3D glass-sphere + sculpted Refeir leaf + orbital binding threads.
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
        {/* Interlaced 2D binding orbital rings */}
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="5.5"
          transform="rotate(-28 12 12)"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="36 14"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="5.5"
          transform="rotate(34 12 12)"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="32 16"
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

  const dim = size ?? 92;
  const ids = {
    aura: `rfAiAura-${uid}`,
    sphere: `rfAiSphere-${uid}`,
    gloss: `rfAiGloss-${uid}`,
    leafTop: `rfAiLeafTop-${uid}`,
    leafBot: `rfAiLeafBot-${uid}`,
    ringBack: `rfAiRingBack-${uid}`,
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
          <stop offset="0%" stopColor="#16a34a" stopOpacity="0.26" />
          <stop offset="65%" stopColor="#108a00" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#108a00" stopOpacity="0" />
        </radialGradient>

        {/* 3D glass sphere body with top-left key light and emerald rim bounce */}
        <radialGradient id={ids.sphere} cx="34%" cy="28%" r="68%" fx="30%" fy="24%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="38%" stopColor="#ecfdf5" stopOpacity="0.78" />
          <stop offset="76%" stopColor="#bbf7d0" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#108a00" stopOpacity="0.34" />
        </radialGradient>

        {/* Specular glass highlight */}
        <linearGradient id={ids.gloss} x1="22" y1="14" x2="54" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* 3D sculpted leaf upper-lit & lower-shaded halves */}
        <linearGradient id={ids.leafTop} x1="28" y1="26" x2="64" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="48%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#0f7a00" />
        </linearGradient>
        <linearGradient id={ids.leafBot} x1="28" y1="28" x2="64" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>

        {/* Orbital 3D metallic-emerald thread gradients */}
        <linearGradient id={ids.ringBack} x1="12" y1="12" x2="84" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803d" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={ids.ringFrontA} x1="10" y1="16" x2="84" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="45%" stopColor="#108a00" />
          <stop offset="100%" stopColor="#064e3b" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={ids.ringFrontB} x1="84" y1="16" x2="14" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#86efac" stopOpacity="0.85" />
        </linearGradient>

        {/* Soft floor contact shadow */}
        <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.24" />
          <stop offset="65%" stopColor="#0f172a" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>

        <filter id={ids.leafShadow} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#064e3b" floodOpacity="0.32" />
        </filter>
      </defs>

      {/* Grounded 3D contact shadow */}
      <ellipse cx="48" cy="87" rx="24" ry="4.5" fill={`url(#${ids.shadow})`} />

      {/* Breathing ambient aura */}
      <circle className="rf-cjp-emblem-aura" cx="48" cy="46" r="40" fill={`url(#${ids.aura})`} />

      {/* Back orbital depth ring (behind sphere & leaf) */}
      <g className="rf-cjp-emblem-ring-b">
        <ellipse
          cx="48"
          cy="46"
          rx="38"
          ry="21"
          transform="rotate(34 48 46)"
          stroke={`url(#${ids.ringBack})`}
          strokeWidth="2.5"
          strokeDasharray="110 72"
          strokeLinecap="round"
        />
      </g>

      {/* Translucent 3D glass orb */}
      <circle cx="48" cy="46" r="32" fill={`url(#${ids.sphere})`} stroke="#108a00" strokeOpacity="0.22" strokeWidth="1.2" />

      {/* Inner glass rim & top-left specular dome highlight */}
      <path
        d="M24 36C27 24 38 17 50 18.5C58 19.5 65 24 68 30C61 24 51 22 41 25C32 27.5 27 32 24 36Z"
        fill={`url(#${ids.gloss})`}
      />

      {/* Sculpted 3D Refeir diagonal leaf */}
      <g className="rf-cjp-emblem-leaf" filter={`url(#${ids.leafShadow})`}>
        {/* Upper sunlit half */}
        <path
          d="M29.5 27.5C45 26.5 58.5 37 66.5 64.5C54 52.5 41.5 40 29.5 27.5Z"
          fill={`url(#${ids.leafTop})`}
        />
        {/* Lower shaded half for 3D fold */}
        <path
          d="M29.5 27.5C41.5 40 54 52.5 66.5 64.5C51 65.5 37.5 55 29.5 27.5Z"
          fill={`url(#${ids.leafBot})`}
        />
        {/* Crisp specular edge along top curve */}
        <path
          d="M31.5 28.5C44.5 28.2 56.5 37 64 60"
          stroke="#bbf7d0"
          strokeOpacity="0.65"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Animated central vein */}
        <path
          className="rf-cjp-emblem-vein"
          d="M34.5 32.5C43 40 51 48 60.5 58.5"
          stroke="#ffffff"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </g>

      {/* Front orbital 3D binding threads (passing in front of sphere & leaf) */}
      <g className="rf-cjp-emblem-ring-a">
        <ellipse
          cx="48"
          cy="46"
          rx="37"
          ry="21"
          transform="rotate(-24 48 46)"
          stroke={`url(#${ids.ringFrontA})`}
          strokeWidth="2.9"
          strokeDasharray="88 94"
          strokeLinecap="round"
        />
      </g>
      <g className="rf-cjp-emblem-ring-b">
        <ellipse
          cx="48"
          cy="46"
          rx="35"
          ry="19.5"
          transform="rotate(34 48 46)"
          stroke={`url(#${ids.ringFrontB})`}
          strokeWidth="2.4"
          strokeDasharray="72 106"
          strokeDashoffset="44"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};
