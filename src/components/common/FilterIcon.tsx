import React from 'react';

interface FilterIconProps {
  size?: number;
  color?: string;
  className?: string;
}

export const FilterIcon: React.FC<FilterIconProps> = ({
  size = 16,
  color = 'currentColor',
  className
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <line x1="3" y1="6.5" x2="17" y2="6.5" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
    <circle cx="7.5" cy="6.5" r="2.25" fill={color} />
    <line x1="3" y1="13.5" x2="17" y2="13.5" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
    <circle cx="12.5" cy="13.5" r="2.25" fill={color} />
  </svg>
);
