import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wifi, BatteryCharging, LayoutGrid, Sliders, MoreHorizontal, Cloud, Clock } from 'lucide-react';
import { getDockApps } from '../config/appRegistry';
import { useFileSystem } from './FileSystemContext';
import { useAppContext } from './AppContext';
import { AppIcon } from './ui/AppIcon';
import type { WindowState } from '../hooks/useWindowManager';
import { useI18n } from '../i18n/index';

interface IPadShellProps {
  windows: WindowState[];
  onOpenApp: (appType: string, data?: any) => void;
  onCloseWindow: (windowId: string) => void;
  onOpenControlCenter: (tab: 'control' | 'notifications') => void;
  onOpenApps?: () => void;
}

export function IPadShell({
  windows,
  onOpenApp,
  onCloseWindow,
  onOpenControlCenter,
  onOpenApps,
}: IPadShellProps) {
  const { t } = useI18n();
  const { installedApps } = useFileSystem();
  const { wallpaper } = useAppContext();
  const [now, setNow] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(id);
  }, []);

  const allApps = useMemo(() => getDockApps(installedApps), [installedApps]);
  const pinnedApps = useMemo(() => allApps.slice(0, 6), [allApps]);
  const recentApps = useMemo(() => allApps.slice(6, 9), [allApps]);
  const activeWindow = windows.length > 0 ? windows[windows.length - 1] : null;

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  const bgGradient =
    wallpaper === 'dunes'
      ? 'from-amber-950 via-stone-900 to-black'
      : wallpaper === 'orbit'
      ? 'from-indigo-950 via-slate-900 to-black'
      : wallpaper === 'mesh'
      ? 'from-fuchsia-950 via-slate-900 to-cyan-950'
      : 'from-slate-950 via-blue-950 to-slate-900';

  return (
    <div className={`relative h-screen w-screen overflow-hidden bg-linear-to-br ${bgGradient} text-white flex flex-col select-none`}>
      {/* iPadOS Status Bar */}
      <div className="relative z-50 flex items-center justify-between px-5 py-1.5 text-xs font-medium bg-black/15 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{timeStr}</span>
          <span className="text-white/75">{dateStr}</span>
        </div>
        <button
          type="button"
          onClick={() => onOpenControlCenter('control')}
          className="flex items-center gap-2 px-2 py-0.5 rounded-full hover:bg-white/10 transition-colors"
        >
          <Wifi className="w-3.5 h-3.5" />
          <Sliders className="w-3.5 h-3.5" />
          <span className="flex items-center gap-1">80% <BatteryCharging className="w-4 h-4" /></span>
        </button>
      </div>

      {/* iPad Home Screen with Left Widgets + 6-Column Grid */}
      <div className="flex-1 overflow-y-auto px-8 pt-8 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Clock Widget */}
          <div className="rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/15 p-5 flex flex-col justify-between h-36">
            <div className="flex items-center gap-1.5 text-xs text-white/70">
              <Clock className="w-3.5 h-3.5" /> Clock
            </div>
            <div>
              <div className="text-4xl font-light tracking-tight">{timeStr}</div>
              <div className="text-xs text-white/60">{dateStr}</div>
            </div>
          </div>

          {/* Weather Widget */}
          <div className="rounded-3xl bg-linear-to-br from-sky-500/30 to-blue-900/40 backdrop-blur-2xl border border-white/15 p-5 flex flex-col justify-between h-36">
            <div className="flex items-center gap-1.5 text-xs text-white/80">
              <Cloud className="w-3.5 h-3.5" /> Weather
            </div>
            <div>
              <div className="text-4xl font-light">22°</div>
              <div className="text-xs text-white/75">Mostly Clear</div>
            </div>
          </div>

          {/* Battery Widget */}
          <div className="rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/15 p-5 flex flex-col justify-between h-36">
            <div className="flex items-center gap-1.5 text-xs text-white/70">
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" /> Battery
            </div>
            <div>
              <div className="text-4xl font-light">80%</div>
              <div className="w-full h-1.5 rounded-full bg-white/15 mt-2 overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: '80%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* 6-Column App Grid */}
        <div className="grid grid-cols-6 gap-x-6 gap-y-7">
          {allApps.map((app) => {
            const label = app.nameKey ? t(app.nameKey) : app.name;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onOpenApp(app.id)}
                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <AppIcon app={app} size="lg" className="w-16 h-16 rounded-[18px] shadow-xl" />
                <span className="text-xs text-white/95 drop-shadow truncate w-full text-center">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating iPadOS Dock */}
      <div className="flex justify-center pb-3 pt-1">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-[26px] bg-white/15 backdrop-blur-2xl border border-white/20 shadow-2xl">
          {pinnedApps.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => onOpenApp(app.id)}
              className="active:scale-90 transition-transform"
            >
              <AppIcon app={app} size="md" className="w-12 h-12 rounded-[14px] shadow-md" />
            </button>
          ))}

          {recentApps.length > 0 && (
            <>
              <div className="w-px h-9 bg-white/25 mx-1" />
              {recentApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onOpenApp(app.id)}
                  className="active:scale-90 transition-transform"
                >
                  <AppIcon app={app} size="md" className="w-12 h-12 rounded-[14px] shadow-md" />
                </button>
              ))}
            </>
          )}

          <div className="w-px h-9 bg-white/25 mx-1" />
          <button
            type="button"
            onClick={() => onOpenApps?.()}
            className="w-12 h-12 rounded-[14px] bg-white/15 border border-white/20 flex items-center justify-center hover:bg-white/25 transition-colors"
            title="App Library"
          >
            <LayoutGrid className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* iPadOS Multitasking App Sheet */}
      <AnimatePresence>
        {activeWindow && (
          <motion.div
            key={activeWindow.id}
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="fixed inset-x-4 top-9 bottom-4 z-40 rounded-3xl overflow-hidden bg-neutral-950/95 backdrop-blur-2xl border border-white/15 shadow-2xl flex flex-col"
          >
            {/* Top Multitasking Bar (•••) */}
            <div className="relative flex items-center justify-center py-1.5 bg-black/30 border-b border-white/10">
              <button
                type="button"
                onClick={() => setMenuOpen((p) => !p)}
                className="px-2.5 py-0.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                title="Multitasking Options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {menuOpen && (
                <div className="absolute top-8 bg-neutral-900/95 border border-white/15 rounded-xl p-1 flex gap-1 shadow-xl z-50 text-xs">
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="px-2.5 py-1 rounded-lg hover:bg-white/10"
                  >
                    Full Screen
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onCloseWindow(activeWindow.id);
                    }}
                    className="px-2.5 py-1 rounded-lg hover:bg-red-500/20 text-red-300"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto">{activeWindow.content}</div>

            {/* Bottom Home Bar */}
            <div className="flex justify-center py-2 bg-neutral-950/95 border-t border-white/5">
              <button
                type="button"
                onClick={() => onCloseWindow(activeWindow.id)}
                className="w-36 h-1.5 rounded-full bg-white/75 hover:bg-white transition-colors"
                title="Return to Home Screen"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
