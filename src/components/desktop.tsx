'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useWindows } from '@/contexts/window-context';
import { portfolioConfig } from '@/config/portfolio';
import DesktopIcon from '@/components/desktop-icon';
import AppIcon from '@/components/app-icon';
import DesktopContextMenu, { type ContextMenuItem } from '@/components/desktop-context-menu';
import * as Window from '@/components/window';
import { setLaunchOrigin } from '@/lib/launch-origin';
import {
  RefreshCw,
  ChevronUp,
  Terminal,
  HardDrive,
  Image as ImageIcon,
  LayoutGrid,
  Settings,
  Info,
} from 'lucide-react';

const DEFAULT_WALLPAPER = '/images/wallpaper-aurora.png';
const WALLPAPERS = ['/images/wallpaper-aurora.png', '/images/wallpaper-daylight.png'];
const legacyRemoteWallpaper = 'wallpaperaccess.com';

type Rect = { x: number; y: number; w: number; h: number };

const Desktop = () => {
  const { windows, desktopIcons, resetIconPositions, openWindow, openAppById } = useWindows();
  const desktopRef = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [wallpaper, setWallpaper] = useState(DEFAULT_WALLPAPER);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [selection, setSelection] = useState<Rect | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const selectionStart = useRef<{ x: number; y: number } | null>(null);

  // Check if we're on mobile
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Load wallpaper from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedWallpaper = localStorage.getItem('portfolio-wallpaper');
    const nextWallpaper = savedWallpaper?.includes(legacyRemoteWallpaper) ? DEFAULT_WALLPAPER : savedWallpaper;
    setWallpaper(nextWallpaper || DEFAULT_WALLPAPER);
  }, []);

  // Listen for wallpaper changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleWallpaperChange = (event: CustomEvent) => {
      setWallpaper(event.detail);
    };

    window.addEventListener('wallpaperChange', handleWallpaperChange as EventListener);
    return () => {
      window.removeEventListener('wallpaperChange', handleWallpaperChange as EventListener);
    };
  }, []);

  // Handle scroll to top button visibility
  useEffect(() => {
    const handleScroll = () => {
      if (desktopRef.current) {
        setShowScrollTop(desktopRef.current.scrollTop > 300);
      }
    };

    const desktopElement = desktopRef.current;
    if (desktopElement) {
      desktopElement.addEventListener('scroll', handleScroll);
      return () => desktopElement.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const scrollToTop = () => {
    desktopRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextWallpaper = () => {
    const index = WALLPAPERS.indexOf(wallpaper);
    const next = WALLPAPERS[(index + 1) % WALLPAPERS.length];
    localStorage.setItem('portfolio-wallpaper', next);
    window.dispatchEvent(new CustomEvent('wallpaperChange', { detail: next }));
  };

  const closeMenu = useCallback(() => setMenu(null), []);

  const menuItems: ContextMenuItem[] = [
    { label: 'Open Terminal', icon: Terminal, shortcut: 'Ctrl+Alt+T', onSelect: () => openAppById('terminal') },
    { label: 'Open File Explorer', icon: HardDrive, onSelect: () => openAppById('explorer') },
    { type: 'separator' },
    { label: 'Refresh', icon: RefreshCw, onSelect: () => setRefreshKey(k => k + 1) },
    { label: 'Tidy up icons', icon: LayoutGrid, onSelect: resetIconPositions },
    { label: 'Next wallpaper', icon: ImageIcon, onSelect: nextWallpaper },
    { type: 'separator' },
    { label: 'Settings', icon: Settings, onSelect: () => openAppById('settings') },
    { label: 'About HegdeOS', icon: Info, onSelect: () => openAppById('about') },
  ];

  // ---- Rubber-band selection (desktop only) ----
  const clearSelection = () => {
    desktopRef.current
      ?.querySelectorAll('[data-desktop-icon][data-selected="true"]')
      .forEach(el => el.setAttribute('data-selected', 'false'));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('[data-desktop-icon], button, [role="menu"]')) return;
    clearSelection();
    selectionStart.current = { x: e.clientX, y: e.clientY };

    const onMove = (ev: MouseEvent) => {
      const start = selectionStart.current;
      if (!start) return;
      const rect = {
        x: Math.min(start.x, ev.clientX),
        y: Math.min(start.y, ev.clientY),
        w: Math.abs(ev.clientX - start.x),
        h: Math.abs(ev.clientY - start.y),
      };
      setSelection(rect.w + rect.h > 4 ? rect : null);
      desktopRef.current?.querySelectorAll<HTMLElement>('[data-desktop-icon]').forEach(el => {
        const r = el.getBoundingClientRect();
        const hit = r.left < rect.x + rect.w && r.right > rect.x && r.top < rect.y + rect.h && r.bottom > rect.y;
        el.setAttribute('data-selected', String(hit));
      });
    };
    const onUp = () => {
      selectionStart.current = null;
      setSelection(null);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Stable, deterministic ordering
  const sortedIcons = [...desktopIcons].sort((a, b) => {
    const ao = a.order ?? Infinity;
    const bo = b.order ?? Infinity;
    if (ao !== bo) return ao - bo;
    const ay = a.y ?? 0;
    const by = b.y ?? 0;
    if (ay !== by) return ay - by;
    const ax = a.x ?? 0;
    const bx = b.x ?? 0;
    if (ax !== bx) return ax - bx;
    return (a.title || '').localeCompare(b.title || '');
  });

  return (
    <div
      ref={desktopRef}
      className={`relative h-screen w-full ${isMobile ? 'overflow-y-scroll' : 'overflow-y-auto'}`}
      role="main"
      aria-label="Desktop"
      onMouseDown={handleMouseDown}
      onContextMenu={(e) => {
        if (isMobile) return;
        if ((e.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')) return;
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      {/* Wallpaper: cross-fades when changed */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden bg-slate-950">
        <AnimatePresence initial={false}>
          <motion.div
            key={wallpaper}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${wallpaper}')` }}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
        </AnimatePresence>
        <div className="ambient-light absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,8,16,0.06),rgba(4,8,16,0.46)),linear-gradient(90deg,rgba(15,23,42,0.18),transparent_42%,rgba(15,23,42,0.16))]" />
      </div>

      {/* Wallpaper signature: tells first-time visitors whose desktop this is */}
      {!isMobile && (
        <motion.div
          className="pointer-events-none fixed bottom-20 right-10 z-0 max-w-md select-none text-right"
          aria-hidden="true"
          initial={{ opacity: 0, y: 16, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.35, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-5xl font-semibold tracking-[-0.03em] text-white/90 [text-shadow:0_2px_24px_rgba(0,0,0,0.45)]">
            {portfolioConfig.personal.name}
          </p>
          <p className="mt-2 text-base text-white/65 [text-wrap:balance]">
            {portfolioConfig.personal.title}
          </p>
          <p className="mt-4 text-xs text-white/45">
            Click an icon to open it &middot; Right-click the desktop for more
          </p>
        </motion.div>
      )}

      <AnimatePresence>
        {windows.map((window) => (
          <Window.default key={window.id} {...window} />
        ))}
      </AnimatePresence>

      {isMobile ? (
        <div className="relative z-0 px-4 pb-24 pt-8">
          <motion.header
            className="mb-6 px-1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.5)]">
              {portfolioConfig.personal.name}
            </h1>
            <p className="mt-1 text-sm text-white/70">{portfolioConfig.personal.title}</p>
          </motion.header>
          <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-6">
            {sortedIcons.map((icon, i) => (
              <motion.button
                key={icon.id}
                onClick={(e) => {
                  setLaunchOrigin(e.currentTarget);
                  openWindow(icon);
                }}
                className="flex w-full select-none flex-col items-center justify-start rounded-lg p-1.5 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80"
                aria-label={`Open ${icon.title}`}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.9 }}
                transition={{ delay: 0.1 + i * 0.03, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]">
                  <AppIcon appId={icon.id} icon={icon.icon} size={56} />
                </span>
                <span className="mt-1.5 w-full truncate text-[11px] font-medium text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">{icon.title}</span>
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <React.Fragment key={refreshKey}>
          {sortedIcons.map((icon, i) => (
            <DesktopIcon
              key={icon.id}
              app={icon}
              index={i}
              constraintsRef={desktopRef}
            />
          ))}
        </React.Fragment>
      )}

      {/* Rubber-band selection */}
      {selection && (
        <div
          className="pointer-events-none fixed z-[5] rounded-[3px] border border-sky-300/80 bg-sky-400/15"
          style={{ left: selection.x, top: selection.y, width: selection.w, height: selection.h }}
        />
      )}

      <AnimatePresence>
        {menu && <DesktopContextMenu x={menu.x} y={menu.y} items={menuItems} onClose={closeMenu} />}
      </AnimatePresence>

      {!isMobile && showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-16 right-4 z-30 rounded-full border border-white/10 bg-slate-950/60 p-2 text-slate-200 shadow-lg backdrop-blur-lg transition-colors hover:bg-slate-950/80 hover:text-white"
          aria-label="Scroll to top"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}

    </div>
  );
};

export default Desktop;
