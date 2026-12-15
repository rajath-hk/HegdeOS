'use client';

import React, { useId } from 'react';
import type { ComponentType } from 'react';
import { cn } from '@/lib/utils';

/** Per-app colour identity: [top, bottom, glyph colour] */
const PALETTE: Record<string, [string, string, string]> = {
  about: ['#38bdf8', '#2563eb', '#ffffff'],
  projects: ['#fbbf24', '#ea580c', '#ffffff'],
  skills: ['#c084fc', '#7c3aed', '#ffffff'],
  contact: ['#34d399', '#0d9488', '#ffffff'],
  terminal: ['#334155', '#0f172a', '#4ade80'],
  notes: ['#fde047', '#f59e0b', '#78350f'],
  system: ['#fb7185', '#e11d48', '#ffffff'],
  weather: ['#67e8f9', '#0284c7', '#ffffff'],
  settings: ['#a1a1aa', '#52525b', '#ffffff'],
  calculator: ['#fb923c', '#dc2626', '#ffffff'],
  explorer: ['#60a5fa', '#4338ca', '#ffffff'],
  browser: ['#2dd4bf', '#0891b2', '#ffffff'],
  gallery: ['#f472b6', '#c026d3', '#ffffff'],
  media: ['#f87171', '#b91c1c', '#ffffff'],
  resume: ['#e2e8f0', '#94a3b8', '#1e293b'],
  socials: ['#818cf8', '#4f46e5', '#ffffff'],
  'my-work': ['#a3e635', '#16a34a', '#ffffff'],
};

const FALLBACK: [string, string, string] = ['#818cf8', '#4338ca', '#ffffff'];

// Continuous-curvature "squircle" in a 100×100 box
const SQUIRCLE =
  'M50 0C83 0 100 3.5 100 50S83 100 50 100 0 96.5 0 50 17 0 50 0Z';

interface AppIconProps {
  appId: string;
  icon: ComponentType<{ className?: string }>;
  size?: number;
  className?: string;
}

export function AppIcon({ appId, icon: Glyph, size = 48, className }: AppIconProps) {
  const uid = useId().replace(/:/g, '');
  const [top, bottom, glyph] = PALETTE[appId] ?? FALLBACK;
  const glyphSize = Math.round(size * 0.5);
  // Inline size beats parent rules such as the Button's `[&_svg]:size-4`
  const StyledGlyph = Glyph as ComponentType<{ className?: string; style?: React.CSSProperties }>;

  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width={size} height={size} className="absolute inset-0 overflow-visible" style={{ width: '100%', height: '100%' }}>
        <defs>
          <linearGradient id={`fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
          <linearGradient id={`gloss-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={SQUIRCLE} fill={`url(#fill-${uid})`} />
        <path d={SQUIRCLE} fill={`url(#gloss-${uid})`} />
        <path d={SQUIRCLE} fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="1.5" />
      </svg>
      <span
        className="relative flex items-center justify-center drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] [&_*]:[stroke-width:2]"
        style={{ width: glyphSize, height: glyphSize, color: glyph }}
      >
        <StyledGlyph style={{ width: '100%', height: '100%' }} />
      </span>
    </span>
  );
}

export default AppIcon;
