'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ContextMenuItem =
  | { type: 'separator' }
  | { type?: 'item'; label: string; icon: LucideIcon; shortcut?: string; onSelect: () => void };

interface DesktopContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

const DesktopContextMenu = ({ x, y, items, onClose }: DesktopContextMenuProps) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y, originX: 0, originY: 0 });

  // Keep the menu on screen, and grow it from the corner nearest the cursor
  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const { offsetWidth: w, offsetHeight: h } = el;
    const flipX = x + w > window.innerWidth - 8;
    const flipY = y + h > window.innerHeight - 56;
    setPos({
      x: flipX ? Math.max(8, x - w) : x,
      y: flipY ? Math.max(8, y - h) : y,
      originX: flipX ? 1 : 0,
      originY: flipY ? 1 : 0,
    });
  }, [x, y]);

  useEffect(() => {
    menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();

    const close = (e: Event) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const buttons = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = e.key === 'ArrowDown' ? (current + 1) % buttons.length : (current - 1 + buttons.length) % buttons.length;
        buttons[next]?.focus();
      }
    };
    window.addEventListener('mousedown', close);
    window.addEventListener('blur', onClose);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('mousedown', close);
      window.removeEventListener('blur', onClose);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [onClose]);

  return (
    <motion.div
      ref={menuRef}
      role="menu"
      aria-label="Desktop"
      className="fixed z-[9000] min-w-[232px] rounded-xl border border-white/10 bg-slate-900/80 p-1.5 text-[13px] text-slate-100 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
      style={{ left: pos.x, top: pos.y, transformOrigin: `${pos.originX * 100}% ${pos.originY * 100}%` }}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.1 } }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item, i) =>
        item.type === 'separator' ? (
          <div key={`sep-${i}`} className="mx-2 my-1 h-px bg-white/10" role="separator" />
        ) : (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            className={cn(
              'group flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left outline-none transition-colors',
              'hover:bg-sky-500 hover:text-white focus-visible:bg-sky-500 focus-visible:text-white'
            )}
            onClick={() => {
              item.onSelect();
              onClose();
            }}
          >
            <item.icon className="h-4 w-4 text-slate-400 transition-colors group-hover:text-white group-focus-visible:text-white" aria-hidden="true" />
            <span className="flex-1">{item.label}</span>
            {item.shortcut && (
              <kbd className="font-body text-[11px] text-slate-500 group-hover:text-sky-100 group-focus-visible:text-sky-100">{item.shortcut}</kbd>
            )}
          </button>
        )
      )}
    </motion.div>
  );
};

export default DesktopContextMenu;
