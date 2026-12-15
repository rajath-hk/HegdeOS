'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useWindows } from '@/contexts/window-context';
import { Button } from '@/components/ui/button';
import {
  Wifi,
  Battery,
  Volume2,
  Search,
  Minus,
  Home
} from 'lucide-react';
import { format } from 'date-fns';
import StartMenu from '@/components/start-menu';
import NotificationCenter from '@/components/notification-center';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import AppIcon from '@/components/app-icon';
import OsLogo from '@/components/os-logo';

const Taskbar = () => {
  const { windows, toggleMinimize } = useWindows();
  const [time, setTime] = useState(new Date());
  const [showStartMenu, setShowStartMenu] = useState(false);
  const isMobile = useIsMobile();
  const taskbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const openSystemSearch = () => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('openSystemSearch'));
  };

  // Handle closing start menu from other components
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const closeStartMenu = () => setShowStartMenu(false);
    window.addEventListener('closeStartMenu', closeStartMenu);
    return () => window.removeEventListener('closeStartMenu', closeStartMenu);
  }, []);

  // On mobile, we want a simplified taskbar with just the essentials
  if (isMobile) {
    return (
      <>
        {/* Start Menu */}
        <AnimatePresence>
          {showStartMenu && (
            <div className="fixed bottom-16 left-0 right-0 z-50" key="start-menu">
              <StartMenu />
            </div>
          )}
        </AnimatePresence>

        {/* Mobile Taskbar */}
        <div 
          ref={taskbarRef}
          className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] glassy-taskbar"
          role="toolbar"
          aria-label="Taskbar"
        >
          {/* Start Button */}
          <Button 
            variant="ghost" 
            size="icon"
            className="h-12 w-12 rounded-full hover:bg-white/10 hover:text-white"
            onClick={() => setShowStartMenu(!showStartMenu)}
            aria-label="Start menu"
            aria-expanded={showStartMenu}
            aria-controls={showStartMenu ? "start-menu" : undefined}
          >
            <Home className="w-6 h-6" />
          </Button>

          {/* Open Windows - simplified for mobile */}
          <div className="flex items-center space-x-1 flex-1 justify-center" role="group" aria-label="Open windows">
            {windows
              .filter(win => !win.isMinimized)
              .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
              .slice(0, 4) // Show up to 4 windows on mobile
              .map((win) => (
                <Button
                  key={win.id}
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-12 w-12 rounded-full text-xs backdrop-blur-sm",
                    win.isFocused ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/10"
                  )}
                  onClick={() => toggleMinimize(win.id)}
                  aria-label={`Show ${win.title}`}
                  data-taskbar-window={win.id}
                >
                  <AppIcon appId={win.id} icon={win.icon} size={28} />
                </Button>
              ))}
          </div>

          {/* System Tray - simplified for mobile */}
          <div className="flex items-center space-x-1" role="group" aria-label="System controls">
            <Button 
              variant="ghost" 
              size="icon"
              className="h-12 w-12 rounded-full hover:bg-white/10 hover:text-white"
            aria-label="Search"
            onClick={openSystemSearch}
            >
              <Search className="w-6 h-6" />
            </Button>
            
            <NotificationCenter />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Start Menu */}
      <AnimatePresence>
        {showStartMenu && (
          <div className="fixed bottom-14 left-2 z-50" key="start-menu">
            <StartMenu />
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Taskbar */}
      <div
        ref={taskbarRef}
        className="glassy-taskbar fixed bottom-0 left-0 right-0 z-50 flex h-12 items-center justify-between gap-2 px-2"
        role="toolbar"
        aria-label="Taskbar"
      >
        {/* Start Button */}
        <button
          type="button"
          className={cn(
            "flex h-9 items-center gap-2 rounded-md pl-1.5 pr-3 transition-colors hover:bg-white/10 active:bg-white/15",
            showStartMenu && "bg-white/15"
          )}
          onClick={() => setShowStartMenu(!showStartMenu)}
          aria-label="Start menu"
          aria-expanded={showStartMenu}
          aria-controls={showStartMenu ? "start-menu" : undefined}
        >
          <motion.span animate={{ rotate: showStartMenu ? -8 : 0, scale: showStartMenu ? 0.92 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 24 }}>
            <OsLogo size={24} />
          </motion.span>
          <span className="text-sm font-semibold tracking-tight">HegdeOS</span>
        </button>

        {/* Open Windows */}
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1" role="group" aria-label="Open windows">
          <AnimatePresence initial={false}>
          {[...windows]
            .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
            .map((win) => {
              const isActive = win.isFocused && !win.isMinimized;
              return (
                <motion.button
                  key={win.id}
                  layout
                  type="button"
                  data-taskbar-window={win.id}
                  initial={{ opacity: 0, scale: 0.6, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.6, y: 12, transition: { duration: 0.15 } }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "relative flex h-9 min-w-0 max-w-[168px] items-center gap-2 rounded-md px-2.5 text-xs transition-colors",
                    isActive ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                  onClick={() => toggleMinimize(win.id)}
                  title={win.title}
                  aria-label={`${win.title} window${win.isMinimized ? ' (minimized)' : ''}`}
                  aria-pressed={isActive}
                >
                  <AppIcon appId={win.id} icon={win.icon} size={20} className={cn(win.isMinimized && "opacity-60")} />
                  <span className="truncate">{win.title}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="taskbar-active"
                      className="absolute bottom-0.5 left-1/2 h-[3px] w-4 -translate-x-1/2 rounded-full bg-sky-400"
                      transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="absolute bottom-0.5 left-1/2 h-[3px] w-1.5 -translate-x-1/2 rounded-full bg-slate-400/70" aria-hidden="true" />
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        {/* System Tray */}
        <div className="flex items-center gap-0.5" role="group" aria-label="System controls">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Search"
            title="Search"
            onClick={openSystemSearch}
          >
            <Search className="h-4 w-4" />
          </button>

          <NotificationCenter />

          <div className="mx-1 flex items-center gap-1.5 text-slate-300" aria-hidden="true">
            <Wifi className="h-4 w-4" />
            <Volume2 className="h-4 w-4" />
            <Battery className="h-4 w-4" />
          </div>

          <div
            className="flex flex-col items-end px-2 text-right leading-tight tabular-nums"
            aria-label={`${format(time, 'h:mm aa')}, ${format(time, 'EEEE, MMMM d')}`}
            role="timer"
          >
            <span className="text-xs font-medium text-white">{format(time, 'h:mm aa')}</span>
            <span className="text-[11px] text-slate-400">{format(time, 'EEE, MMM d')}</span>
          </div>

          {/* Show desktop: thin sliver at the far right, as on Windows */}
          <button
            type="button"
            className="ml-1 flex h-9 w-3 items-center justify-center rounded-sm border-l border-white/10 transition-colors hover:bg-white/10"
            onClick={() => {
              windows.forEach(w => {
                if (!w.isMinimized) {
                  toggleMinimize(w.id);
                }
              });
            }}
            aria-label="Show desktop"
            title="Show desktop"
          >
            <Minus className="h-3 w-3 rotate-90 text-slate-500" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
};

export default Taskbar;
