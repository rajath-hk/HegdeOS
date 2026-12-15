'use client';

import type { AppConfig } from '@/types';
import { useWindows } from '@/contexts/window-context';
import React, { useEffect, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import AppIcon from '@/components/app-icon';
import { setLaunchOrigin } from '@/lib/launch-origin';

interface DesktopIconProps {
  app: AppConfig;
  constraintsRef: React.RefObject<HTMLDivElement | null>;
  index?: number;
}

const DesktopIcon = ({ app, constraintsRef, index = 0 }: DesktopIconProps) => {
  const { openWindow, updateIconPosition, desktopIcons } = useWindows();
  const IconComponent = app.icon;
  const [isMobile, setIsMobile] = useState(false);
  const isDraggingRef = React.useRef(false);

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

  // Use motion values for a more robust drag implementation
  const x = useMotionValue(app.x ?? 0);
  const y = useMotionValue(app.y ?? 0);
  const hasDraggedRef = React.useRef(false);

  // Sync motion values if the state from context changes (e.g., on initial load or reset)
  // Only sync if we haven't manually dragged the icon
  useEffect(() => {
    if (!hasDraggedRef.current) {
      const currentIcon = desktopIcons.find(icon => icon.id === app.id);
      if (currentIcon) {
        x.set(currentIcon.x ?? 0);
        y.set(currentIcon.y ?? 0);
      }
    }
  }, [app.id, desktopIcons, x, y]);

  return (
    <motion.button
  // Use motion values for position via `style`. Framer Motion will manage this.
      style={{ x, y, position: 'absolute' }}
      data-desktop-icon={app.id}
      initial={{ opacity: 0, scale: 0.6, filter: 'blur(6px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ delay: 0.15 + index * 0.035, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="group flex w-[84px] select-none flex-col items-center rounded-lg p-1.5 pb-2 text-center transition-colors hover:bg-white/10 focus:outline-none focus-visible:bg-white/15 focus-visible:ring-2 focus-visible:ring-sky-400/80 data-[selected=true]:bg-sky-400/25 data-[selected=true]:ring-1 data-[selected=true]:ring-sky-300/60"
      aria-label={`Open ${app.title}`}
      title={app.title}
      onClick={(e) => {
        e.stopPropagation();
        // Prevent opening if the user was dragging the icon
        if (isDraggingRef.current) return;
        setLaunchOrigin(e.currentTarget);
        openWindow(app);
      }}
      onDragStart={() => {
        isDraggingRef.current = true;
        hasDraggedRef.current = true;
      }}
      onDragEnd={() => {
        isDraggingRef.current = false;
        const finalX = x.get();
        const finalY = y.get();
        updateIconPosition(app.id, finalX, finalY);
        // Reset the flag after a short delay to allow for future syncing
        setTimeout(() => {
          hasDraggedRef.current = false;
        }, 100);
      }}
      drag={!isMobile} // Only allow drag on desktop
      dragConstraints={constraintsRef}
      dragMomentum={false}
    >
      <span className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-active:scale-90 drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]">
        <AppIcon appId={app.id} icon={IconComponent} size={50} />
      </span>
      <span className="mt-1.5 line-clamp-2 max-w-full text-[12px] font-medium leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9),0_0_1px_rgba(0,0,0,0.9)]">
        {app.title}
      </span>
    </motion.button>
  );
};

export default DesktopIcon;
