'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useWindows } from '@/contexts/window-context';
import { portfolioConfig } from '@/config/portfolio';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Folder, 
  Mail, 
  Briefcase,
  Award,
  Terminal,
  Settings,
  HardDrive,
  Globe,
  Play,
  Calculator,
  Cloud,
  Notebook,
  Activity,
  Image,
  Home,
  Search,
  Power,
  User
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';
import AppIcon from '@/components/app-icon';
import OsLogo from '@/components/os-logo';
import { setLaunchOrigin } from '@/lib/launch-origin';

const StartMenu = () => {
  const { openWindow, desktopIcons, openAppById } = useWindows();
  const isMobile = useIsMobile();
  const [activeCategory, setActiveCategory] = useState('all');
  const startMenuRef = useRef<HTMLDivElement>(null);

  const launch = (appId: string, el: HTMLElement) => {
    setLaunchOrigin(el);
    openAppById(appId);
    window.dispatchEvent(new CustomEvent('closeStartMenu'));
  };

  const openSystemSearch = () => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('openSystemSearch'));
    window.dispatchEvent(new CustomEvent('closeStartMenu'));
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Close start menu with Escape key
      if (e.key === 'Escape' && typeof window !== 'undefined') {
        const event = new CustomEvent('closeStartMenu');
        window.dispatchEvent(event);
      }
    };

    if (typeof document === 'undefined') return;
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Group apps by category for better organization - use desktopIcons to ensure correct mapping
  const getCategorizedApps = () => {
    const coreIds = ['about', 'resume', 'skills', 'projects'];
    const workIds = ['my-work', 'gallery', 'media'];
    const toolsIds = ['terminal', 'explorer', 'browser', 'notes', 'calculator', 'weather'];
    const systemIds = ['settings', 'system'];
    const communicationIds = ['contact', 'socials'];

    return {
      core: desktopIcons.filter(app => coreIds.includes(app.id)),
      work: desktopIcons.filter(app => workIds.includes(app.id)),
      tools: desktopIcons.filter(app => toolsIds.includes(app.id)),
      system: desktopIcons.filter(app => systemIds.includes(app.id)),
      communication: desktopIcons.filter(app => communicationIds.includes(app.id)),
    };
  };

  const categorizedApps = getCategorizedApps();

  // Get apps based on active category
  const getAppsByCategory = () => {
    if (activeCategory === 'all') {
      return [
        ...categorizedApps.core,
        ...categorizedApps.work,
        ...categorizedApps.tools,
        ...categorizedApps.system,
        ...categorizedApps.communication,
      ];
    }
    return categorizedApps[activeCategory as keyof typeof categorizedApps] || [];
  };

  // On mobile, we want a simplified start menu
  if (isMobile) {
    return (
      <motion.div
        key="start-mobile"
        ref={startMenuRef}
        initial={{ opacity: 0, y: 40, scale: 1, filter: 'blur(0px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: 40, transition: { duration: 0.18 } }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        id="start-menu"
        className="mx-auto w-full max-w-md rounded-t-2xl border-x border-t bg-popover/95 text-popover-foreground shadow-2xl backdrop-blur-xl"
        role="dialog"
        aria-label="Start Menu"
        aria-modal="true"
      >
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">HegdeOS</h2>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="About me" onClick={() => openAppById('about')}>
                <User className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Settings" onClick={() => openAppById('settings')}>
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-2 p-4">
          {getAppsByCategory().slice(0, 8).map((app) => {
            const IconComponent = app.icon;
            return (
              <Button
                key={app.id}
                variant="ghost"
                className="flex h-[78px] flex-col items-center justify-center p-1"
                onClick={(e) => launch(app.id, e.currentTarget)}
              >
                <AppIcon appId={app.id} icon={IconComponent} size={36} className="mb-1" />
                <span className="w-full truncate pb-0.5 text-center text-xs leading-5">{app.title}</span>
              </Button>
            );
          })}
        </div>
        
        <div className="p-4 border-t flex justify-between">
          <Button variant="ghost" size="sm">
            <Power className="h-4 w-4 mr-2" />
            Power
          </Button>
          <Button variant="ghost" size="sm" onClick={openSystemSearch}>
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="start-desktop"
      initial={{ opacity: 0, y: 24, scale: 0.97, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: 16, scale: 0.98, filter: 'blur(4px)', transition: { duration: 0.15 } }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: '0% 100%' }}
      id="start-menu"
      role="dialog"
      aria-label="Start menu"
      className="flex h-[500px] w-[600px] flex-col overflow-hidden rounded-xl border bg-popover/95 text-popover-foreground shadow-2xl shadow-black/40 backdrop-blur-xl"
    >
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><OsLogo size={26} />HegdeOS</h2>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" aria-label="About me" onClick={() => openAppById('about')}>
            <User className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Settings" onClick={() => openAppById('settings')}>
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </div>
      
      {/* Category Navigation */}
      <div className="flex border-b">
        {[
          { id: 'all', label: 'All Apps' },
          { id: 'core', label: 'Core' },
          { id: 'work', label: 'Work' },
          { id: 'tools', label: 'Tools' },
          { id: 'system', label: 'System' },
        ].map((category) => (
          <Button
            key={category.id}
            variant="ghost"
            size="sm"
            className={`relative rounded-none ${activeCategory === category.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            onClick={() => setActiveCategory(category.id)}
          >
            {category.label}
            {activeCategory === category.id && (
              <motion.span
                layoutId="start-category"
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
          </Button>
        ))}
      </div>
      
      {/* Apps Grid */}
      <div className="flex-grow overflow-y-auto p-4">
        <div className="grid grid-cols-4 gap-2">
          {getAppsByCategory().map((app, index) => {
            const IconComponent = app.icon;
            return (
              <motion.div
                key={`${activeCategory}-${app.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 + index * 0.02, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
              <Button
                variant="ghost"
                className="group flex h-[84px] w-full flex-col items-center justify-center p-2 hover:bg-accent"
                onClick={(e) => launch(app.id, e.currentTarget)}
              >
                <AppIcon appId={app.id} icon={IconComponent} size={40} className="mb-2 transition-transform duration-200 group-hover:scale-110 group-active:scale-95" />
                <span className="w-full truncate pb-0.5 text-center text-xs font-medium leading-5">{app.title}</span>
              </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
      
      {/* User Section */}
      <div className="p-4 border-t flex items-center justify-between">
        <div className="flex items-center space-x-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-600"
              role="img"
              aria-label={`User avatar for ${portfolioConfig.personal.name}`}
              title={`User avatar for ${portfolioConfig.personal.name}`}
            >
              {/* Include an icon for non-color dependent affordance; icon hidden from AT since we provide aria-label on container */}
              <span className="text-sm font-semibold text-white">{portfolioConfig.personal.name.charAt(0)}</span>
            </div>
          <div>
            <p className="font-medium">{portfolioConfig.personal.name}</p>
            <p className="text-xs text-muted-foreground">Online</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" aria-label="Power">
          <Power className="h-5 w-5" />
        </Button>
      </div>
    </motion.div>
  );
};

export default StartMenu;
