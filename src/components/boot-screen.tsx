'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { format } from 'date-fns';
import { ArrowRight } from 'lucide-react';
import OsLogo from '@/components/os-logo';
import { portfolioConfig } from '@/config/portfolio';

interface BootScreenProps {
  onComplete: () => void;
}

const bootMessages = [
  'Initializing system...',
  'Loading kernel...',
  'Mounting filesystems...',
  'Loading services...',
  'Loading user profile...',
  'Preparing desktop environment...',
  'Welcome to HegdeOS',
  'Starting up...',
];

const RING_RADIUS = 66;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const EASE = [0.16, 1, 0.3, 1] as const;

const BootScreen = ({ onComplete }: BootScreenProps) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'boot' | 'lock'>('boot');
  const [time, setTime] = useState(() => new Date());
  const [wallpaper, setWallpaper] = useState('/images/wallpaper-aurora.png');
  const inputRef = useRef<HTMLInputElement>(null);
  const { name } = portfolioConfig.personal;
  const initials = name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();

  useEffect(() => {
    const saved = localStorage.getItem('portfolio-wallpaper');
    if (saved && saved.startsWith('/')) setWallpaper(saved);
  }, []);

  // Boot progress
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        const next = Math.min(100, prev + Math.floor(Math.random() * 10) + 5);
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => setPhase('lock'), 450);
        }
        return next;
      });
    }, 200);
    return () => clearInterval(timer);
  }, []);

  // Lock screen clock
  useEffect(() => {
    if (phase !== 'lock') return;
    const timer = setInterval(() => setTime(new Date()), 1000);
    const focus = setTimeout(() => inputRef.current?.focus(), 500);
    return () => {
      clearInterval(timer);
      clearTimeout(focus);
    };
  }, [phase]);

  const message = bootMessages[Math.min(bootMessages.length - 1, Math.floor((progress / 100) * bootMessages.length))];

  return (
    <motion.div
      className="fixed inset-0 z-[9999] overflow-hidden bg-black text-white"
      // Unlock: the whole lock layer lifts away to reveal the desktop
      exit={{ y: '-100%', transition: { duration: 0.7, ease: [0.7, 0, 0.2, 1] } }}
    >
      <AnimatePresence mode="wait">
        {phase === 'boot' ? (
          <motion.div
            key="boot"
            className="absolute inset-0 flex flex-col items-center justify-center"
            exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)', transition: { duration: 0.4 } }}
          >
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.14),transparent_65%)]" />

            <div className="relative mb-10 flex h-40 w-40 items-center justify-center">
              {/* Progress ring around the mark */}
              <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90" aria-hidden="true">
                <circle cx="80" cy="80" r={RING_RADIUS} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                <motion.circle
                  cx="80"
                  cy="80"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="url(#boot-ring)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={RING_LENGTH}
                  animate={{ strokeDashoffset: RING_LENGTH * (1 - progress / 100) }}
                  initial={{ strokeDashoffset: RING_LENGTH }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="boot-ring" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#38bdf8" />
                    <stop offset="1" stopColor="#818cf8" />
                  </linearGradient>
                </defs>
              </svg>
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <OsLogo size={84} animated />
              </motion.div>
            </div>

            <motion.h1
              className="mb-1 text-4xl font-semibold tracking-[-0.03em]"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: EASE }}
            >
              HegdeOS
            </motion.h1>
            <p className="mb-8 text-xs text-gray-500">Version 1.0.0</p>

            <div className="h-5" role="status" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.p
                  key={message}
                  className="text-center text-sm text-gray-400"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  {message}
                </motion.p>
              </AnimatePresence>
            </div>

            <p className="absolute bottom-8 w-full text-center text-xs text-gray-600">
              Press Ctrl+Alt+Del to restart &bull; HegdeOS &copy; 2026 {name}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="lock"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* Blurred wallpaper */}
            <motion.div
              className="absolute inset-[-40px] bg-cover bg-center"
              style={{ backgroundImage: `url('${wallpaper}')`, filter: 'blur(28px) saturate(1.2) brightness(0.6)' }}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1.05 }}
              transition={{ duration: 1.6, ease: EASE }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/50" />

            <div className="relative flex h-full flex-col items-center justify-between px-6 py-[10vh]">
              {/* Clock */}
              <motion.div
                className="text-center tabular-nums"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.8, ease: EASE }}
              >
                <p className="text-lg font-medium text-white/80">{format(time, 'EEEE, MMMM d')}</p>
                <p className="text-[clamp(4.5rem,14vw,8.5rem)] font-semibold leading-none tracking-[-0.04em] text-white/95 [text-shadow:0_4px_40px_rgba(0,0,0,0.3)]">
                  {format(time, 'h:mm')}
                </p>
              </motion.div>

              {/* Sign in */}
              <motion.form
                className="flex w-full max-w-xs flex-col items-center"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8, ease: EASE }}
                onSubmit={(e) => {
                  e.preventDefault();
                  onComplete();
                }}
              >
                <div
                  className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-2xl font-semibold shadow-[0_10px_30px_-8px_rgba(56,189,248,0.6)] ring-4 ring-white/15"
                  role="img"
                  aria-label={name}
                >
                  {initials}
                </div>
                <h2 className="mb-5 text-xl font-semibold">{name}</h2>

                <div className="relative w-full">
                  <input
                    ref={inputRef}
                    type="password"
                    placeholder="Enter any password"
                    aria-label="Password (any value works)"
                    className="h-11 w-full rounded-full border border-white/20 bg-white/10 pl-5 pr-12 text-[15px] text-white backdrop-blur-xl transition-colors placeholder:text-white/50 focus:border-white/40 focus:bg-white/15 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 transition-transform hover:scale-105 active:scale-95"
                    aria-label="Sign in"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onComplete}
                  className="mt-4 rounded-full px-4 py-1.5 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Continue as guest
                </button>
              </motion.form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default BootScreen;
