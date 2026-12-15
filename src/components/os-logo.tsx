import React, { useId } from 'react';
import { cn } from '@/lib/utils';

interface OsLogoProps {
  size?: number;
  /** Draw the mark in with a stroke animation (boot screen) */
  animated?: boolean;
  className?: string;
}

/**
 * HegdeOS mark: a squircle tile holding a geometric "H" whose crossbar
 * steps up, like a prompt cursor climbing a line.
 */
export function OsLogo({ size = 24, animated = false, className }: OsLogoProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`os-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="0.55" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id={`os-gloss-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M50 0C83 0 100 3.5 100 50S83 100 50 100 0 96.5 0 50 17 0 50 0Z" fill={`url(#os-bg-${uid})`} />
      <path d="M50 0C83 0 100 3.5 100 50S83 100 50 100 0 96.5 0 50 17 0 50 0Z" fill={`url(#os-gloss-${uid})`} />
      <path
        d="M31 26v48M69 26v48M31 56h16l6-12h16"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'logo-stroke' : undefined}
        style={animated ? { fill: 'none' } : undefined}
      />
    </svg>
  );
}

export default OsLogo;
