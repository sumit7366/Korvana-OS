import React, { useState } from 'react';
import {
  Wifi,
  Bluetooth,
  Moon,
  Sun,
  Volume2,
  Plane,
  Bell,
  X,
  Lock,
  Settings as SettingsIcon,
  Sparkles,
  CheckCircle2,
  Shield,
  Sliders,
} from 'lucide-react';
import { DeviceMode } from '../hooks/useDeviceMode';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  app: string;
}

interface ControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
  deviceMode: DeviceMode;
  activeTab?: 'control' | 'notifications';
  onOpenSettings?: () => void;
  onLockScreen?: () => void;
  brightness: number;
  onBrightnessChange: (val: number) => void;
  volume: number;
  onVolumeChange: (val: number) => void;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    title: 'Korvane OS Ready',
    message: 'Adaptive glassmorphic shell active for your device.',
    time: 'Just now',
    app: 'System',
  },
  {
    id: '2',
    title: 'Security Shield',
    message: 'All kernel integrity checks passed.',
    time: '2m ago',
    app: 'Security',
  },
  {
    id: '3',
    title: 'Control Center',
    message: 'Tap quick toggles to adjust Wi-Fi, Bluetooth, Brightness & Volume.',
    time: '5m ago',
    app: 'Tips',
  },
];

export const ControlCenter: React.FC<ControlCenterProps> = ({
  isOpen,
  onClose,
  deviceMode,
  activeTab: initialTab = 'control',
  onOpenSettings,
  onLockScreen,
  brightness,
  onBrightnessChange,
  volume,
  onVolumeChange,
}) => {
  const [wifi, setWifi] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [networkInfo] = useState(() => {
    const conn = (navigator as unknown as { connection?: { effectiveType?: string; downlink?: number } }).connection;
    if (!navigator.onLine) return 'Disconnected';
    if (conn?.effectiveType) return `Connected (${conn.effectiveType.toUpperCase()})`;
    return 'Connected (Online)';
  });
  const [bluetooth, setBluetooth] = useState(true);
  const [airplane, setAirplane] = useState(false);
  const [dnd, setDnd] = useState(false);
  const [tab, setTab] = useState<'control' | 'notifications'>(initialTab);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);

  if (!isOpen) return null;

  const isMobileOrTablet = deviceMode === 'mobile' || deviceMode === 'tablet';

  return (
    <div
      className="fixed inset-0 z-[10000] flex justify-end items-start"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/25 backdrop-blur-sm transition-opacity" />

      {/* Panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 text-white shadow-2xl border border-white/25 bg-slate-900/65 backdrop-blur-3xl transition-all duration-300 ${
          deviceMode === 'mobile'
            ? 'w-full mx-3 mt-12 rounded-3xl p-4 max-h-[85vh] overflow-y-auto'
            : deviceMode === 'tablet'
            ? 'w-96 mr-4 mt-10 rounded-3xl p-5 max-h-[85vh] overflow-y-auto'
            : 'w-80 mr-3 mt-9 rounded-2xl p-4 max-h-[85vh] overflow-y-auto'
        }`}
      >
        {/* Header / Tab Switcher */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1 bg-white/10 p-1 rounded-full border border-white/10">
            <button
              onClick={() => setTab('control')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                tab === 'control'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Control
            </button>
            <button
              onClick={() => setTab('notifications')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                tab === 'notifications'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              Alerts
              {notifications.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 bg-blue-500 text-white rounded-full text-[10px]">
                  {notifications.length}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close Control Center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {tab === 'control' ? (
          <div className="space-y-3.5">
            {/* Connectivity & Quick Toggles Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  setWifi(!wifi);
                  if (airplane && !wifi) setAirplane(false);
                }}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                  wifi && !airplane
                    ? 'bg-blue-500/80 border-blue-400/50 shadow-lg shadow-blue-500/20'
                    : 'bg-white/10 border-white/10 hover:bg-white/15'
                }`}
              >
                <div className="p-2 rounded-full bg-white/20">
                  <Wifi className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">Wi-Fi</div>
                  <div className="text-[10px] text-white/75 truncate">
                    {wifi && !airplane ? networkInfo : 'Off'}
                  </div>
                </div>
              </button>

              <button
                onClick={() => setBluetooth(!bluetooth)}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                  bluetooth && !airplane
                    ? 'bg-indigo-500/80 border-indigo-400/50 shadow-lg shadow-indigo-500/20'
                    : 'bg-white/10 border-white/10 hover:bg-white/15'
                }`}
              >
                <div className="p-2 rounded-full bg-white/20">
                  <Bluetooth className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">Bluetooth</div>
                  <div className="text-[10px] text-white/75 truncate">
                    {bluetooth && !airplane ? 'On' : 'Off'}
                  </div>
                </div>
              </button>

              <button
                onClick={() => setAirplane(!airplane)}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                  airplane
                    ? 'bg-amber-500/80 border-amber-400/50 shadow-lg shadow-amber-500/20'
                    : 'bg-white/10 border-white/10 hover:bg-white/15'
                }`}
              >
                <div className="p-2 rounded-full bg-white/20">
                  <Plane className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">Airplane</div>
                  <div className="text-[10px] text-white/75 truncate">
                    {airplane ? 'On' : 'Off'}
                  </div>
                </div>
              </button>

              <button
                onClick={() => setDnd(!dnd)}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                  dnd
                    ? 'bg-purple-500/80 border-purple-400/50 shadow-lg shadow-purple-500/20'
                    : 'bg-white/10 border-white/10 hover:bg-white/15'
                }`}
              >
                <div className="p-2 rounded-full bg-white/20">
                  <Moon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">Focus</div>
                  <div className="text-[10px] text-white/75 truncate">
                    {dnd ? 'Do Not Disturb' : 'Off'}
                  </div>
                </div>
              </button>
            </div>

            {/* Display Brightness Slider */}
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium">
                  <Sun className="w-4 h-4 text-amber-300" />
                  Display
                </span>
                <span className="text-white/70">{brightness}%</span>
              </div>
              <input
                type="range"
                min={30}
                max={100}
                value={brightness}
                onChange={(e) => onBrightnessChange(Number(e.target.value))}
                className="w-full accent-white h-2 bg-white/20 rounded-lg cursor-pointer"
              />
            </div>

            {/* Sound Volume Slider */}
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium">
                  <Volume2 className="w-4 h-4 text-sky-300" />
                  Sound
                </span>
                <span className="text-white/70">{volume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="w-full accent-white h-2 bg-white/20 rounded-lg cursor-pointer"
              />
            </div>

            {/* Bottom Quick Actions */}
            <div className={`grid ${isMobileOrTablet ? 'grid-cols-2' : 'grid-cols-2'} gap-2.5 pt-1`}>
              {onOpenSettings && (
                <button
                  onClick={() => {
                    onOpenSettings();
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-medium transition-colors"
                >
                  <SettingsIcon className="w-4 h-4" />
                  Settings
                </button>
              )}
              {onLockScreen && (
                <button
                  onClick={() => {
                    onLockScreen();
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-medium transition-colors"
                >
                  <Lock className="w-4 h-4" />
                  Lock
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Notifications Shade */
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-white/70 px-1">
              <span>Notification Center</span>
              {notifications.length > 0 && (
                <button
                  onClick={() => setNotifications([])}
                  className="text-blue-300 hover:text-blue-200 font-medium"
                >
                  Clear All
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="py-10 text-center text-white/50 text-xs flex flex-col items-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-white/30" />
                No new notifications
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-2xl bg-white/10 border border-white/15 hover:bg-white/15 transition-colors relative group"
                >
                  <div className="flex items-center justify-between text-[10px] text-white/60 mb-1">
                    <span className="flex items-center gap-1 font-semibold uppercase tracking-wider text-blue-300">
                      {n.app === 'Security' ? (
                        <Shield className="w-3 h-3" />
                      ) : (
                        <Sparkles className="w-3 h-3" />
                      )}
                      {n.app}
                    </span>
                    <span>{n.time}</span>
                  </div>
                  <div className="text-xs font-semibold">{n.title}</div>
                  <div className="text-[11px] text-white/75 mt-0.5 leading-snug">
                    {n.message}
                  </div>
                  <button
                    onClick={() =>
                      setNotifications((prev) => prev.filter((item) => item.id !== n.id))
                    }
                    className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 p-1 rounded-full bg-white/10 hover:bg-white/25 transition-all"
                    aria-label="Dismiss notification"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
