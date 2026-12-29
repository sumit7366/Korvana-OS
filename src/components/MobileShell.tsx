import React, { useState, useEffect } from 'react';
import {
  Folder,
  Terminal as TerminalIcon,
  Globe,
  MessageSquare,
  Mail,
  Image,
  Music,
  FileText,
  Calendar,
  ShoppingBag,
  Settings,
  Code2,
  Wifi,
  Battery,
  Bell,
  Sliders,
  ChevronLeft,
} from 'lucide-react';
import { DeviceMode } from '../hooks/useDeviceMode';
export interface MobileWindowItem {
  id: string;
  title: string;
  zIndex: number;
  component?: React.ReactNode;
}

interface MobileShellProps {
  deviceMode: DeviceMode;
  windows: MobileWindowItem[];
  onOpenApp: (appId: string, data?: Record<string, unknown>) => void;
  onCloseWindow: (id: string) => void;
  onFocusWindow: (id: string) => void;
  onOpenControlCenter: (tab?: 'control' | 'notifications') => void;
}

const MOBILE_APPS = [
  { id: 'finder', name: 'Files', icon: Folder, color: 'from-sky-400 to-blue-600' },
  { id: 'browser', name: 'Safari', icon: Globe, color: 'from-cyan-400 to-blue-500' },
  { id: 'messages', name: 'Messages', icon: MessageSquare, color: 'from-emerald-400 to-green-600' },
  { id: 'mail', name: 'Mail', icon: Mail, color: 'from-blue-400 to-indigo-600' },
  { id: 'photos', name: 'Photos', icon: Image, color: 'from-pink-400 to-rose-500' },
  { id: 'music', name: 'Music', icon: Music, color: 'from-rose-500 to-red-600' },
  { id: 'notepad', name: 'Notes', icon: FileText, color: 'from-amber-300 to-orange-500' },
  { id: 'calendar', name: 'Calendar', icon: Calendar, color: 'from-red-400 to-rose-600' },
  { id: 'terminal', name: 'Terminal', icon: TerminalIcon, color: 'from-slate-700 to-slate-900' },
  { id: 'appstore', name: 'App Store', icon: ShoppingBag, color: 'from-blue-500 to-indigo-700' },
  { id: 'devcenter', name: 'DevCenter', icon: Code2, color: 'from-violet-500 to-purple-700' },
  { id: 'settings', name: 'Settings', icon: Settings, color: 'from-slate-400 to-slate-600' },
];

const DOCK_IDS = ['browser', 'messages', 'music', 'settings'];

export const MobileShell: React.FC<MobileShellProps> = ({
  deviceMode,
  windows,
  onOpenApp,
  onCloseWindow,
  onOpenControlCenter,
}) => {
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const activeWindow =
    windows.length > 0
      ? windows.reduce((max, w) => (w.zIndex > max.zIndex ? w : max), windows[0])
      : null;

  const isTablet = deviceMode === 'tablet';

  return (
    <div className="fixed inset-0 flex flex-col justify-between text-white select-none overflow-hidden">
      {/* Top Status Bar (iPhone Dynamic Island / iPadOS Bar) */}
      <header
        className={`relative z-50 flex items-center justify-between px-4 ${
          isTablet ? 'h-8 text-xs' : 'h-11 text-xs'
        } bg-black/25 backdrop-blur-xl border-b border-white/10`}
      >
        <div className="flex items-center gap-2 font-semibold tracking-tight">
          <span>{time}</span>
          {isTablet && (
            <span className="text-white/60 font-normal hidden sm:inline">
              • Korvane OS
            </span>
          )}
        </div>

        {/* Dynamic Island Pill on Mobile */}
        {!isTablet && (
          <button
            onClick={() => onOpenControlCenter('notifications')}
            className="w-28 h-6 bg-black rounded-full border border-white/15 flex items-center justify-center gap-1.5 shadow-inner hover:w-32 transition-all"
            title="Notification Center"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-medium text-white/80">Korvane</span>
          </button>
        )}

        {/* Right Status & Control Center Trigger */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onOpenControlCenter('notifications')}
            className="p-1 rounded-full hover:bg-white/15 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onOpenControlCenter('control')}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
            aria-label="Control Center"
          >
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-3.5 h-3.5" />
            <Sliders className="w-3 h-3 text-white/80" />
          </button>
        </div>
      </header>

      {/* Main Content Area: Either Active App or Home Screen Grid */}
      {activeWindow ? (
        <div className="relative flex-1 flex flex-col overflow-hidden bg-slate-950/75 backdrop-blur-2xl m-2 rounded-3xl border border-white/20 shadow-2xl">
          {/* App Top Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-white/5">
            <button
              onClick={() => onCloseWindow(activeWindow.id)}
              className="flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200"
            >
              <ChevronLeft className="w-4 h-4" />
              Home
            </button>
            <span className="text-xs font-semibold truncate max-w-[50%]">
              {activeWindow.title}
            </span>
            <div className="w-10" />
          </div>

          {/* App Body */}
          <div className="flex-1 overflow-auto relative">
            {activeWindow.component}
          </div>
        </div>
      ) : (
        <main className="flex-1 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
          {/* App Grid */}
          <div
            className={`grid ${
              isTablet ? 'grid-cols-6 gap-6 max-w-3xl mx-auto w-full pt-6' : 'grid-cols-4 gap-4 pt-4'
            }`}
          >
            {MOBILE_APPS.map((app) => {
              const Icon = app.icon;
              return (
                <button
                  key={app.id}
                  onClick={() => onOpenApp(app.id)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div
                    className={`w-14 h-14 ${
                      isTablet ? 'sm:w-16 sm:h-16 rounded-2xl' : 'rounded-2xl'
                    } bg-gradient-to-br ${app.color} flex items-center justify-center shadow-lg shadow-black/30 border border-white/25 group-active:scale-90 transition-transform`}
                  >
                    <Icon className="w-7 h-7 text-white drop-shadow" />
                  </div>
                  <span className="text-[11px] font-medium text-white/90 drop-shadow-sm truncate max-w-full">
                    {app.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom Glassmorphic Dock */}
          <div className="mt-6 flex justify-center">
            <div className="flex items-center gap-4 px-5 py-3 rounded-3xl bg-white/15 backdrop-blur-2xl border border-white/25 shadow-2xl">
              {DOCK_IDS.map((id) => {
                const app = MOBILE_APPS.find((a) => a.id === id);
                if (!app) return null;
                const Icon = app.icon;
                return (
                  <button
                    key={app.id}
                    onClick={() => onOpenApp(app.id)}
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${app.color} flex items-center justify-center shadow-md border border-white/25 active:scale-90 transition-transform`}
                    aria-label={app.name}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </button>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* Bottom Home Indicator Bar */}
      <footer className="h-6 flex items-center justify-center pb-1">
        <button
          onClick={() => {
            if (activeWindow) onCloseWindow(activeWindow.id);
          }}
          className="w-32 h-1.5 rounded-full bg-white/50 hover:bg-white/80 transition-colors"
          aria-label="Home Indicator"
        />
      </footer>
    </div>
  );
};
