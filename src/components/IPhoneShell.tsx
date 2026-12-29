import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wifi,
  BatteryCharging,
  Signal,
  Flashlight,
  Camera,
  X,
  Music,
  Bell,
  ChevronLeft,
} from 'lucide-react';
import { getDockApps } from '../config/appRegistry';
import { useFileSystem } from './FileSystemContext';
import { useAppContext } from './AppContext';
import { AppIcon } from './ui/AppIcon';
import type { WindowState } from '../hooks/useWindowManager';
import { useI18n } from '../i18n/index';
import defaultWallpaper from '../assets/images/background.png';
import orbitWallpaper from '../assets/images/wallpaper-orbit.png';
import meshWallpaper from '../assets/images/wallpaper-mesh.png';
import dunesWallpaper from '../assets/images/wallpaper-dunes.png';

const WALLPAPER_MAP: Record<string, string> = {
  default: defaultWallpaper,
  orbit: orbitWallpaper,
  mesh: meshWallpaper,
  dunes: dunesWallpaper,
};

interface IPhoneShellProps {
  windows: WindowState[];
  onOpenApp: (appType: string, data?: any) => void;
  onCloseWindow: (windowId: string) => void;
  onFocusWindow: (windowId: string) => void;
  onOpenControlCenter: (tab: 'control' | 'notifications') => void;
}

export function IPhoneShell({
  windows,
  onOpenApp,
  onCloseWindow,
  onOpenControlCenter,
}: IPhoneShellProps) {
  const { t } = useI18n();
  const { installedApps } = useFileSystem();
  const { wallpaper } = useAppContext();

  const [locked, setLocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [jiggleMode, setJiggleMode] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const pagesRef = useRef<HTMLDivElement | null>(null);
  const [now, setNow] = useState(new Date());

  const handlePassDigit = (digit: string) => {
    setPasscode((prev) => {
      const next = prev + digit;
      if (next.length >= 4) {
        setTimeout(() => {
          setLocked(false);
          setPasscode('');
        }, 120);
      }
      return next.slice(0, 4);
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0].clientY < 100) {
      setTouchStartY(e.touches[0].clientY);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY !== null) {
      const deltaY = e.changedTouches[0].clientY - touchStartY;
      if (deltaY > 45) {
        const isRightSide = e.changedTouches[0].clientX > window.innerWidth / 2;
        onOpenControlCenter(isRightSide ? 'control' : 'notifications');
      }
      setTouchStartY(null);
    }
  };

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(id);
  }, []);

  const allApps = useMemo(() => getDockApps(installedApps), [installedApps]);
  const dockApps = useMemo(() => allApps.slice(0, 4), [allApps]);
  const pages = useMemo(() => {
    const perPage = 16;
    const result: typeof allApps[] = [];
    for (let i = 0; i < allApps.length; i += perPage) {
      result.push(allApps.slice(i, i + perPage));
    }
    return result.length > 0 ? result : [[]];
  }, [allApps]);
  const activeWindow = windows.length > 0 ? windows[windows.length - 1] : null;

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  const wallpaperSrc = WALLPAPER_MAP[wallpaper] || defaultWallpaper;

  const handlePageScroll = () => {
    const el = pagesRef.current;
    if (!el || el.clientWidth === 0) return;
    setActivePage(Math.round(el.scrollLeft / el.clientWidth));
  };

  const scrollToPage = (index: number) => {
    const el = pagesRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: 'smooth' });
    setActivePage(index);
  };

  if (locked) {
    return (
      <div
        className="relative h-screen w-screen overflow-hidden bg-cover bg-center text-white flex flex-col items-center justify-between py-12 px-6"
        style={{ backgroundImage: `url(${wallpaperSrc})` }}
      >
        {/* Status Bar */}
        <div className="w-full flex items-center justify-between text-xs font-semibold">
          <span>{timeStr}</span>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <BatteryCharging className="w-4 h-4" />
          </div>
        </div>

        {/* Large iOS Clock */}
        <div className="flex flex-col items-center mt-8">
          <span className="text-lg font-medium text-white/80">{dateStr}</span>
          <span className="text-7xl font-thin tracking-tight leading-none mt-1">{timeStr}</span>
        </div>

        <div className="flex-1" />

        {/* Simple 4-Digit Passcode Pad */}
        <div className="flex flex-col items-center gap-4 my-4">
          <div className="flex gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border border-white/70 transition-all ${
                  i < passcode.length ? 'bg-white scale-110' : 'bg-transparent'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] text-white/60">Enter any 4-digit passcode</span>
          <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key) =>
              key === '' ? (
                <div key="empty" />
              ) : (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    key === '⌫'
                      ? setPasscode((p) => p.slice(0, -1))
                      : handlePassDigit(key)
                  }
                  className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-xl border border-white/20 text-lg font-medium hover:bg-white/25 active:scale-95 transition-all flex items-center justify-center"
                >
                  {key}
                </button>
              )
            )}
          </div>
        </div>

        {/* Bottom Lock Screen Actions */}
        <div className="w-full flex items-center justify-between px-4 mb-6">
          <button
            type="button"
            className="w-12 h-12 rounded-full bg-black/35 backdrop-blur-xl border border-white/15 flex items-center justify-center"
          >
            <Flashlight className="w-5 h-5" />
          </button>
          <button
            type="button"
            className="w-12 h-12 rounded-full bg-black/35 backdrop-blur-xl border border-white/15 flex items-center justify-center"
          >
            <Camera className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setLocked(false)}
          className="flex flex-col items-center gap-2 text-xs text-white/80"
        >
          <span>Tap or swipe up to unlock</span>
          <div className="w-32 h-1.5 rounded-full bg-white/80" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-cover bg-center text-white flex flex-col select-none"
      style={{ backgroundImage: `url(${wallpaperSrc})` }}
      onClick={() => jiggleMode && setJiggleMode(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* iOS 18 Status Bar & Dynamic Island */}
      <div className="relative z-50 flex items-center justify-between px-5 pt-2.5 pb-1.5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => onOpenControlCenter('notifications')}
          className="flex items-center gap-1"
          title="Notifications"
        >
          <span>{timeStr}</span>
        </button>

        {/* Interactive Dynamic Island */}
        <motion.button
          type="button"
          layout
          onClick={() => setIslandExpanded((p) => !p)}
          className="bg-black rounded-full border border-white/10 shadow-lg flex items-center justify-center px-3 py-1 text-[11px]"
          animate={{ width: islandExpanded ? 240 : 108, height: islandExpanded ? 54 : 26 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        >
          {islandExpanded ? (
            <div className="w-full flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-emerald-400" />
                <div className="text-left leading-tight">
                  <div className="font-semibold text-white">Korvana OS</div>
                  <div className="text-[10px] text-white/50">System Ready</div>
                </div>
              </div>
              <Bell className="w-3.5 h-3.5 text-white/70" />
            </div>
          ) : (
            <div className="w-full flex items-center justify-between">
              <div className="w-2 h-2 rounded-full bg-emerald-400/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700" />
            </div>
          )}
        </motion.button>

        <button
          type="button"
          onClick={() => onOpenControlCenter('control')}
          className="flex items-center gap-1.5"
          title="Control Center"
        >
          <Signal className="w-3.5 h-3.5" />
          <Wifi className="w-3.5 h-3.5" />
          <BatteryCharging className="w-4 h-4" />
        </button>
      </div>

      {/* Swipeable Home Screen 4-column Pages */}
      <div
        ref={pagesRef}
        onScroll={handlePageScroll}
        className="flex-1 flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
      >
        {pages.map((pageApps, pageIndex) => (
          <div
            key={pageIndex}
            className="w-full shrink-0 snap-center overflow-y-auto px-5 pt-6 pb-4"
          >
            <div className="grid grid-cols-4 gap-x-4 gap-y-6">
              {pageApps.map((app) => {
                const label = app.nameKey ? t(app.nameKey) : app.name;
                return (
                  <motion.button
                    key={app.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!jiggleMode) onOpenApp(app.id);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setJiggleMode(true);
                    }}
                    animate={jiggleMode ? { rotate: [-2, 2, -2] } : { rotate: 0 }}
                    transition={jiggleMode ? { repeat: Infinity, duration: 0.25 } : undefined}
                    className="relative flex flex-col items-center gap-1.5"
                  >
                    {jiggleMode && (
                      <span className="absolute -top-1.5 -left-1 z-10 w-5 h-5 rounded-full bg-neutral-700/90 border border-white/20 flex items-center justify-center">
                        <X className="w-3 h-3 text-white" />
                      </span>
                    )}
                    <AppIcon app={app} size="lg" className="w-14 h-14 rounded-[16px] shadow-lg" />
                    <span className="text-[11px] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] truncate w-full text-center">
                      {label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Page Dots */}
      <div className="flex items-center justify-center gap-1.5 mb-2">
        {pages.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => scrollToPage(idx)}
            aria-label={`Page ${idx + 1}`}
            className={`w-1.5 h-1.5 rounded-full transition-colors ${activePage === idx ? 'bg-white' : 'bg-white/35'}`}
          />
        ))}
      </div>

      {/* iPhone Frosted Bottom Dock (4 pinned apps, no labels) */}
      <div className="mx-3 mb-2 px-4 py-3 rounded-[28px] bg-white/15 backdrop-blur-2xl border border-white/20 flex items-center justify-around">
        {dockApps.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => onOpenApp(app.id)}
            className="active:scale-90 transition-transform"
          >
            <AppIcon app={app} size="lg" className="w-14 h-14 rounded-[16px] shadow-md" />
          </button>
        ))}
      </div>

      {/* Home Indicator Bar */}
      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={() => setLocked(true)}
          className="w-32 h-1 rounded-full bg-white/70"
          title="Lock Screen"
        />
      </div>

      {/* Full-Screen iOS App View */}
      <AnimatePresence>
        {activeWindow && (
          <motion.div
            key={activeWindow.id}
            initial={{ opacity: 0, scale: 0.92, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 40 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="fixed inset-0 z-40 bg-neutral-950 flex flex-col pt-10"
          >
            {/* iOS Top-Left Back Button Bar */}
            <div className="flex items-center justify-between px-3 py-2 bg-neutral-900/90 backdrop-blur-md border-b border-white/10">
              <button
                type="button"
                onClick={() => onCloseWindow(activeWindow.id)}
                className="flex items-center gap-0.5 text-blue-400 hover:text-blue-300 text-sm font-medium active:opacity-70"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Back</span>
              </button>
              <span className="text-xs font-semibold text-white/80 truncate max-w-[60%]">
                {activeWindow.title}
              </span>
              <div className="w-12" />
            </div>

            <div className="flex-1 overflow-auto">{activeWindow.content}</div>
            <div className="flex justify-center py-2.5 bg-neutral-950/95 border-t border-white/5">
              <button
                type="button"
                onClick={() => onCloseWindow(activeWindow.id)}
                className="w-32 h-1.5 rounded-full bg-white/80 hover:bg-white transition-colors"
                title="Return to Home Screen"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
