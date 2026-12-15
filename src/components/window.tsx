'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { WindowInstance } from '@/types';
import { useWindows } from '@/contexts/window-context';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { consumeLaunchOrigin } from '@/lib/launch-origin';
import ErrorBoundary from './error-boundary';

type WindowProps = WindowInstance;

const Window = (props: WindowProps) => {
  const {
    id, title, content, x, y, width, height, zIndex, isFocused, isMaximized, isMinimized
  } = props;
  
  const {
    closeWindow,
    focusWindow,
    updateWindowPosition,
    updateWindowSize,
    toggleMaximize,
    toggleMinimize,
  } = useWindows();

  const [size, setSize] = useState({ width, height });
  const [position, setPosition] = useState({ x, y });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [snapZone, setSnapZone] = useState<'left' | 'right' | 'top' | null>(null);
  const [animateLayout, setAnimateLayout] = useState(false);
  // Grow out of whatever launched this window (icon, start-menu tile...)
  const [launchOrigin, setLaunchOriginState] = useState(() => {
    const point = typeof window !== 'undefined' ? consumeLaunchOrigin() : null;
    return point ? `${point.x - x}px ${point.y - y}px` : '50% 50%';
  });
  const firstMaximizeRender = useRef(true);
  
  const windowRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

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

  // Adjust window size and position for mobile
  useEffect(() => { 
    if (typeof window === 'undefined') return;
    if (isMobile) {
      // On mobile, make windows take up most of the screen with proper margins
      const newWidth = Math.min(window.innerWidth - 20, 600);
      const newHeight = Math.min(window.innerHeight - 100, 700);
      
      setSize({ width: newWidth, height: newHeight });
      setPosition({ 
        x: Math.max(0, (window.innerWidth - newWidth) / 2),
        y: 60 
      });
    } else {
      setSize({ width, height }); 
      setPosition({ x, y });
    }
  }, [width, height, x, y, isMobile]);

  const handleResizeStart = (e: React.MouseEvent<HTMLDivElement>, direction: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    focusWindow(id);
    setIsResizing(true);
    setResizeDirection(direction);
  };

  const handleDragStart = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (isMaximized) return;
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    focusWindow(id);
    
    // Handle touch events for mobile
    if ('touches' in e) {
      setIsDragging(true);
      const touch = (e as React.TouchEvent<HTMLDivElement>).touches[0];
      const windowRect = windowRef.current?.getBoundingClientRect();
      if (!windowRect) return;
      
      const offsetX = touch.clientX - windowRect.left;
      const offsetY = touch.clientY - windowRect.top;
      let lastPosition = { x: position.x, y: position.y };
      
      const handleTouchMove = (moveEvent: TouchEvent) => {
        if (!windowRef.current) return;
        
        const moveTouch = moveEvent.touches[0];
        const windowWidth = windowRef.current.offsetWidth;
        const windowHeight = windowRef.current.offsetHeight;
        
        const newX = moveTouch.clientX - offsetX;
        const newY = moveTouch.clientY - offsetY;
        
        // Keep window within bounds
        if (typeof window !== 'undefined') {
          const boundedX = Math.max(0, Math.min(newX, window.innerWidth - windowWidth));
          const boundedY = Math.max(0, Math.min(newY, window.innerHeight - windowHeight));
          lastPosition = { x: boundedX, y: boundedY };
          setPosition({ x: boundedX, y: boundedY });
        }
      };
      
      const handleTouchEnd = () => {
        updateWindowPosition(id, lastPosition.x, lastPosition.y);
        setIsDragging(false);
        // Ensure window remains focused and visible after dragging
        focusWindow(id);
        // Add a small delay to ensure focus is maintained
        setTimeout(() => focusWindow(id), 50);
        
        if (typeof window !== 'undefined') {
          window.removeEventListener('touchmove', handleTouchMove);
          window.removeEventListener('touchend', handleTouchEnd);
        }
      };
      
      if (typeof window !== 'undefined') {
        window.addEventListener('touchmove', handleTouchMove);
        window.addEventListener('touchend', handleTouchEnd);
      }
    } else {
      // Handle mouse events for desktop
      const target = e.target as HTMLElement;
      if (headerRef.current && (headerRef.current === target || headerRef.current.contains(target))) {
        e.preventDefault();
        setIsDragging(true);
        const rect = windowRef.current?.getBoundingClientRect();
        if (rect) {
          dragOffsetRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };
        }
        // Prevent text selection during drag
        window.getSelection()?.removeAllRanges();
      }
    }
  };
  
  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    toggleMaximize(id);
  };

  // Handle mouse events for desktop dragging and resizing
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing) {
      if (!windowRef.current) return;
      const rect = windowRef.current.getBoundingClientRect();
      const minWidth = 300;
      const minHeight = 200;
      
      let newWidth = size.width;
      let newHeight = size.height;
      let newX = position.x;
      let newY = position.y;
      
      if (resizeDirection?.includes('e')) {
        newWidth = Math.max(minWidth, e.clientX - rect.left);
      }
      
      if (resizeDirection?.includes('s')) {
        newHeight = Math.max(minHeight, e.clientY - rect.top);
      }
      
      if (resizeDirection?.includes('w')) {
        const widthChange = rect.left - e.clientX;
        if (size.width + widthChange > minWidth) {
          newWidth = size.width + widthChange;
          newX = position.x - widthChange;
        }
      }
      
      if (resizeDirection?.includes('n')) {
        const heightChange = rect.top - e.clientY;
        if (size.height + heightChange > minHeight) {
          newHeight = size.height + heightChange;
          newY = position.y - heightChange;
        }
      }
      
      setSize({ width: newWidth, height: newHeight });
      setPosition({ x: newX, y: newY });
    } else if (isDragging) {
      if (!windowRef.current) return;
      
      const windowWidth = windowRef.current.offsetWidth;
      const windowHeight = windowRef.current.offsetHeight;
      
      const newX = e.clientX - dragOffsetRef.current.x;
      const newY = e.clientY - dragOffsetRef.current.y;
      
      // Boundary checks to keep window within screen
      if (typeof window !== 'undefined') {
        const boundedX = Math.max(0, Math.min(newX, window.innerWidth - windowWidth));
        const boundedY = Math.max(0, Math.min(newY, window.innerHeight - windowHeight));
        setPosition({ x: boundedX, y: boundedY });

        const edge = 6;
        setSnapZone(
          e.clientY <= edge ? 'top'
            : e.clientX <= edge ? 'left'
            : e.clientX >= window.innerWidth - edge ? 'right'
            : null
        );
      }
    }
  }, [isResizing, resizeDirection, isDragging, size, position]);

  const handleMouseUp = useCallback(() => {
    if (isResizing) {
      setIsResizing(false);
      setResizeDirection(null);
      updateWindowSize(id, size.width, size.height);
      updateWindowPosition(id, position.x, position.y);
    } else if (isDragging) {
      setIsDragging(false);

      // Aero-style snap: drop on an edge to tile or maximize
      if (snapZone && typeof window !== 'undefined') {
        setSnapZone(null);
        setAnimateLayout(true);
        window.setTimeout(() => setAnimateLayout(false), 380);
        if (snapZone === 'top') {
          if (!isMaximized) toggleMaximize(id);
          return;
        }
        const half = Math.round(window.innerWidth / 2);
        const tile = { x: snapZone === 'left' ? 0 : half, y: 0, width: half, height: window.innerHeight - 48 };
        setSize({ width: tile.width, height: tile.height });
        setPosition({ x: tile.x, y: tile.y });
        updateWindowSize(id, tile.width, tile.height);
        updateWindowPosition(id, tile.x, tile.y);
        focusWindow(id);
        return;
      }

      // Implement window snapping
      const snapThreshold = 20; // pixels from edge to snap
      let finalX = position.x;
      let finalY = position.y;
      
      // Snap to edges
      if (typeof window !== 'undefined') {
        if (position.x < snapThreshold) {
          finalX = 0; // Snap to left edge
        } else if (position.x + size.width > window.innerWidth - snapThreshold) {
          finalX = window.innerWidth - size.width; // Snap to right edge
        }
        
        if (position.y < snapThreshold) {
          finalY = 0; // Snap to top edge
        } else if (position.y + size.height > window.innerHeight - snapThreshold) {
          finalY = window.innerHeight - size.height; // Snap to bottom edge
        }
      }
      
      // Update position if snapped
      if (finalX !== position.x || finalY !== position.y) {
        setPosition({ x: finalX, y: finalY });
      }
      
      updateWindowPosition(id, finalX, finalY);
      // Ensure window remains focused and visible after dragging
      focusWindow(id);
      
      // Add a small timeout to ensure the focus is maintained
      setTimeout(() => focusWindow(id), 50);
    }
  }, [isResizing, isDragging, snapZone, isMaximized, toggleMaximize, id, size, position, updateWindowSize, updateWindowPosition, focusWindow]);

  useEffect(() => {
    if (isResizing || isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, isDragging, handleMouseMove, handleMouseUp]);

  // Handle window maximization for mobile
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isMobile && isMaximized) {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight - 48 // Leave space for taskbar
      });
      setPosition({ x: 0, y: 0 });
    } else if (isMobile && !isMaximized) {
      // Reset to mobile-friendly size when unmaximizing
      const newWidth = Math.min(window.innerWidth - 20, 600);
      const newHeight = Math.min(window.innerHeight - 100, 700);
      
      setSize({ width: newWidth, height: newHeight });
      setPosition({ 
        x: Math.max(0, (window.innerWidth - newWidth) / 2),
        y: 60 
      });
    } else if (!isMobile && isMaximized) {
      // Desktop maximization logic
      setSize({
        width: window.innerWidth,
        height: window.innerHeight - 48 // Leave space for taskbar
      });
      setPosition({ x: 0, y: 0 });
    } else if (!isMobile && !isMaximized) {
      // Reset to original size when unmaximizing on desktop
      // But ensure window stays within bounds
      const boundedX = Math.max(0, Math.min(x, window.innerWidth - width));
      const boundedY = Math.max(0, Math.min(y, window.innerHeight - height));
      
      setSize({ width, height });
      setPosition({ x: boundedX, y: boundedY });
    }
  }, [isMaximized, isMobile, width, height, x, y]);

  // Animate size/position changes from maximize & restore (not during drag/resize)
  useEffect(() => {
    if (firstMaximizeRender.current) {
      firstMaximizeRender.current = false;
      return;
    }
    setAnimateLayout(true);
    const t = window.setTimeout(() => setAnimateLayout(false), 380);
    return () => window.clearTimeout(t);
  }, [isMaximized]);

  // When minimized, fly toward this window's taskbar button
  let minimizeTarget = { x: 0, y: 220 };
  if (isMinimized && typeof document !== 'undefined') {
    const button = document.querySelector(`[data-taskbar-window="${id}"]`);
    if (button) {
      const r = button.getBoundingClientRect();
      minimizeTarget = {
        x: r.left + r.width / 2 - (position.x + size.width / 2),
        y: r.top + r.height / 2 - (position.y + size.height / 2),
      };
    }
  }

  const snapPreview = snapZone && typeof window !== 'undefined'
    ? snapZone === 'top'
      ? { left: 8, top: 8, width: window.innerWidth - 16, height: window.innerHeight - 64 }
      : { left: snapZone === 'left' ? 8 : window.innerWidth / 2 + 4, top: 8, width: window.innerWidth / 2 - 12, height: window.innerHeight - 64 }
    : null;

  return (
    <>
    <AnimatePresence>
      {snapPreview && (
        <motion.div
          key="snap-preview"
          className="pointer-events-none fixed rounded-xl border border-white/30 bg-sky-400/15 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-sm"
          style={{ zIndex }}
          initial={{ opacity: 0, ...snapPreview, scale: 0.96 }}
          animate={{ opacity: 1, ...snapPreview, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
    </AnimatePresence>
    <motion.div
      ref={windowRef}
      className={cn(
        "fixed flex flex-col overflow-hidden border bg-background text-foreground",
        animateLayout
          ? "transition-[left,top,width,height,border-radius,box-shadow] duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
          : "transition-shadow duration-200",
        isMinimized && "pointer-events-none",
        isMaximized ? "rounded-none" : "rounded-lg",
        isFocused
          ? "border-white/15 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55),0_8px_20px_-8px_rgba(0,0,0,0.35)]"
          : "border-white/10 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.4)]"
      )}
      inert={isMinimized}
      aria-hidden={isMinimized || undefined}
      initial={{ opacity: 0, scale: launchOrigin === '50% 50%' ? 0.94 : 0.2, filter: 'blur(8px)' }}
      animate={
        isMinimized
          ? { opacity: 0, scale: 0.12, x: minimizeTarget.x, y: minimizeTarget.y, filter: 'blur(4px)' }
          : { opacity: 1, scale: 1, x: 0, y: 0, filter: 'blur(0px)' }
      }
      exit={{ opacity: 0, scale: 0.9, filter: 'blur(6px)', transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }}
      transition={
        isMinimized
          ? { duration: 0.32, ease: [0.55, 0, 0.75, 0.2] }
          : { duration: 0.42, ease: [0.16, 1, 0.3, 1] }
      }
      style={{
        width: size.width,
        height: size.height,
        zIndex,
        left: position.x,
        top: position.y,
        transformOrigin: isMinimized ? '50% 50%' : launchOrigin,
      }}
      onAnimationComplete={() => {
        // After the first open, scale around the centre (minimize/restore)
        if (launchOrigin !== '50% 50%') setLaunchOriginState('50% 50%');
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        focusWindow(id);
        // Prevent text selection when clicking on window
        window.getSelection()?.removeAllRanges();
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
        focusWindow(id);
        handleDragStart(e);
        // Prevent text selection on touch devices
        window.getSelection()?.removeAllRanges();
      }}
    >
      {/* Window Header */}
      <div 
        ref={headerRef}
        className={cn(
          "group/titlebar relative flex h-10 shrink-0 cursor-default items-center border-b px-2 transition-colors duration-200",
          isFocused
            ? "border-border bg-muted text-foreground"
            : "border-border/60 bg-muted/60 text-muted-foreground"
        )}
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
        role="banner"
      >
        <div className="relative z-10 flex items-center" role="group" aria-label="Window controls">
          {[
            { label: 'Close window', title: 'Close', color: 'bg-[#ff5f57]', idle: 'group-hover/titlebar:bg-[#ff5f57]', glyph: 'M3 3l4 4M7 3l-4 4', onClick: () => closeWindow(id) },
            { label: 'Minimize window', title: 'Minimize', color: 'bg-[#febc2e]', idle: 'group-hover/titlebar:bg-[#febc2e]', glyph: 'M2.5 5h5', onClick: () => toggleMinimize(id) },
            {
              label: isMaximized ? 'Restore window' : 'Maximize window',
              title: isMaximized ? 'Restore' : 'Maximize',
              color: 'bg-[#28c840]',
              idle: 'group-hover/titlebar:bg-[#28c840]',
              glyph: isMaximized ? 'M3 7V3h4M7 3L3 7' : 'M3 7h4V3M3 7l4-4',
              onClick: () => toggleMaximize(id),
            },
          ].map((control) => (
            <button
              key={control.title}
              type="button"
              className="flex h-7 w-6 items-center justify-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={control.label}
              title={control.title}
              onClick={(e) => { e.stopPropagation(); control.onClick(); }}
            >
              <span
                className={cn(
                  "flex h-3 w-3 items-center justify-center rounded-full ring-1 ring-inset ring-black/15 transition-colors",
                  isFocused ? control.color : cn("bg-muted-foreground/30", control.idle)
                )}
              >
                <svg viewBox="0 0 10 10" className="h-2 w-2 opacity-0 transition-opacity group-hover/titlebar:opacity-100" aria-hidden="true">
                  <path d={control.glyph} stroke="rgba(0,0,0,0.6)" strokeWidth="1.4" strokeLinecap="round" fill="none" />
                </svg>
              </span>
            </button>
          ))}
        </div>

        <div
          className="pointer-events-none absolute inset-x-24 truncate text-center text-[13px] font-medium"
          role="heading"
          aria-level={2}
        >
          {title}
        </div>
      </div>

      {/* Window Content */}
      <div className="relative min-h-0 flex-grow overflow-auto bg-background" role="region" aria-label={title}>
        <ErrorBoundary>
          {content}
        </ErrorBoundary>
      </div>

      {/* Resize Handles (only on desktop) */}
      {!isMobile && !isMaximized && (
        <>
          <div 
            className="absolute w-2 h-full top-0 left-0 cursor-w-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 'w')}
          />
          <div 
            className="absolute w-2 h-full top-0 right-0 cursor-e-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 'e')}
          />
          <div 
            className="absolute w-full h-2 top-0 left-0 cursor-n-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 'n')}
          />
          <div 
            className="absolute w-full h-2 bottom-0 left-0 cursor-s-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 's')}
          />
          <div 
            className="absolute w-4 h-4 bottom-0 right-0 cursor-se-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 'se')}
          />
          <div 
            className="absolute w-4 h-4 bottom-0 left-0 cursor-sw-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 'sw')}
          />
          <div 
            className="absolute w-4 h-4 top-0 right-0 cursor-ne-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 'ne')}
          />
          <div
            className="absolute w-4 h-4 top-0 left-0 cursor-nw-resize"
            onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => handleResizeStart(e, 'nw')}
          />
        </>
      )}
    </motion.div>
    </>
  );
};

export default Window;
