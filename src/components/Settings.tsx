import { Palette, Monitor, Bell, Shield, Wifi, User, HardDrive, Zap, Info, AlertTriangle, RefreshCw, Trash2, LayoutGrid, Bluetooth, Globe, Battery, Settings as SettingsIcon, Accessibility, SlidersHorizontal, Image, Volume2, Moon, Hourglass, Lock, Fingerprint, Keyboard, Mouse } from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from './AppContext';
import { useFileSystem } from './FileSystemContext';
import { Checkbox } from './ui/checkbox';
import { AppTemplate } from './apps/AppTemplate';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './ui/accordion';
import { softReset, hardReset, getStorageStats, formatBytes } from '../utils/memory';
import { getComplementaryColor } from '../utils/colors';
import { cn } from './ui/utils';
import { GlassButton } from './ui/GlassButton';
import { GlassInput } from './ui/GlassInput';
import { EmptyState } from './ui/empty-state';
import { useSessionStorage } from '../hooks/useSessionStorage';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { SUPPORTED_LOCALES } from '../i18n/translations';
import { useI18n } from '../i18n/index';
import pkg from '../../package.json';
import defaultWallpaper from '../assets/images/background.png';
import orbitWallpaper from '../assets/images/wallpaper-orbit.png';
import meshWallpaper from '../assets/images/wallpaper-mesh.png';
import dunesWallpaper from '../assets/images/wallpaper-dunes.png';

const WALLPAPERS = [
  { id: 'default', name: 'Nebula', src: defaultWallpaper },
  { id: 'orbit', name: 'Orbit', src: orbitWallpaper },
  { id: 'mesh', name: 'Flux', src: meshWallpaper },
  { id: 'dunes', name: 'Midnight Dunes', src: dunesWallpaper },
];

const settingsSidebarIcons = {
  wifi: Wifi,
  bluetooth: Bluetooth,
  network: Globe,
  vpn: Shield,
  battery: Battery,
  general: SettingsIcon,
  accessibility: Accessibility,
  appearance: Palette,
  desktopDock: LayoutGrid,
  displays: Monitor,
  menuBar: SlidersHorizontal,
  wallpaper: Image,
  notifications: Bell,
  sound: Volume2,
  focus: Moon,
  screenTime: Hourglass,
  lockScreen: Lock,
  security: Shield,
  touchId: Fingerprint,
  users: User,
  storage: HardDrive,
  performance: Zap,
  keyboard: Keyboard,
  trackpad: Mouse,
  about: Info,
} as const;

const presetColors = [
  { name: 'Crimson', value: '#e11d48' },  // Rose-600 (Vibrant Red)
  { name: 'Carbon', value: '#fe5000' },   // MOONHOUND Studio
  { name: 'Amber', value: '#f59e0b' },    // Amber-500 (Warm Gold)
  { name: 'Emerald', value: '#10b981' },  // Emerald-500 (Crisp Green)
  { name: 'Azure', value: '#3b82f6' },    // Blue-500 (Classic Tech Blue)
  { name: 'Indigo', value: '#5755e4' },   // Indigo-500 (Deep Modern Blue)
  { name: 'Violet', value: '#8b5cf6' },   // Violet-500 (Bright Purple)
  { name: 'Fuchsia', value: '#d946ef' },  // Fuchsia-500 (Neon Pink)
];

export function Settings({ owner }: { owner?: string }) {
  const [activeSection, setActiveSection] = useSessionStorage('settings-active-section', 'appearance', owner);
  const { t } = useI18n();

  const settingsSidebar = useMemo(() => {
    return {
      sections: [
        {
          title: 'Connectivity',
          items: [
            { id: 'wifi', label: 'Wi-Fi', icon: settingsSidebarIcons.wifi },
            { id: 'bluetooth', label: 'Bluetooth', icon: settingsSidebarIcons.bluetooth },
            { id: 'network', label: t('settings.sections.network'), icon: settingsSidebarIcons.network },
            { id: 'vpn', label: 'VPN', icon: settingsSidebarIcons.vpn },
            { id: 'battery', label: 'Battery', icon: settingsSidebarIcons.battery },
          ]
        },
        {
          title: t('settings.sidebar.system'),
          items: [
            { id: 'general', label: 'General', icon: settingsSidebarIcons.general },
            { id: 'accessibility', label: 'Accessibility', icon: settingsSidebarIcons.accessibility },
            { id: 'appearance', label: t('settings.sections.appearance'), icon: settingsSidebarIcons.appearance },
            { id: 'desktop-dock', label: 'Desktop & Dock', icon: settingsSidebarIcons.desktopDock },
            { id: 'displays', label: t('settings.sections.displays'), icon: settingsSidebarIcons.displays },
            { id: 'menu-bar', label: 'Menu Bar', icon: settingsSidebarIcons.menuBar },
            { id: 'wallpaper', label: 'Wallpaper', icon: settingsSidebarIcons.wallpaper },
            { id: 'performance', label: t('settings.sections.performance'), icon: settingsSidebarIcons.performance },
          ]
        },
        {
          title: 'Focus & Privacy',
          items: [
            { id: 'notifications', label: t('settings.sections.notifications'), icon: settingsSidebarIcons.notifications },
            { id: 'sound', label: 'Sound', icon: settingsSidebarIcons.sound },
            { id: 'focus', label: 'Focus', icon: settingsSidebarIcons.focus },
            { id: 'screen-time', label: 'Screen Time', icon: settingsSidebarIcons.screenTime },
            { id: 'lock-screen', label: 'Lock Screen', icon: settingsSidebarIcons.lockScreen },
            { id: 'security', label: t('settings.sections.security'), icon: settingsSidebarIcons.security },
            { id: 'touch-id', label: 'Touch ID & Password', icon: settingsSidebarIcons.touchId },
            { id: 'users', label: t('settings.sections.users'), icon: settingsSidebarIcons.users },
          ]
        },
        {
          title: t('settings.sidebar.general'),
          items: [
            { id: 'storage', label: t('settings.sections.storage'), icon: settingsSidebarIcons.storage },
            { id: 'keyboard', label: 'Keyboard', icon: settingsSidebarIcons.keyboard },
            { id: 'trackpad', label: 'Trackpad', icon: settingsSidebarIcons.trackpad },
            { id: 'about', label: t('settings.sections.about'), icon: settingsSidebarIcons.about },
          ]
        }
      ]
    };
  }, [t]);

  // Check for pending section request (Deep Linking)
  useEffect(() => {
    const pending = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('settings-pending-section') : null;
    if (pending) {
      sessionStorage.removeItem('settings-pending-section');
      setActiveSection(pending);
    }
  }, [setActiveSection]);

  // Listen for external requests to change section (when app is already open)
  useEffect(() => {
    const handleOpenSection = (e: CustomEvent<string>) => {
      if (e.detail) {
        setActiveSection(e.detail);
      }
    };

    window.addEventListener('safe-open-settings-section', handleOpenSection as EventListener);
    return () => {
      window.removeEventListener('safe-open-settings-section', handleOpenSection as EventListener);
    };
  }, [setActiveSection]);
  const {
    accentColor,
    setAccentColor,
    themeMode,
    setThemeMode,
    blurEnabled,
    setBlurEnabled,
    reduceMotion,
    dockPosition,
    setDockPosition,
    dockSize,
    setDockSize,
    dockMagnification,
    setDockMagnification,
    dockAutoHide,
    setDockAutoHide,
    dockShowIndicators,
    setDockShowIndicators,
    dockAnimateOpening,
    setDockAnimateOpening,
    minimizeEffect,
    setMinimizeEffect,
    showDesktopItems,
    setShowDesktopItems,
    stageManager,
    setStageManager,
    setReduceMotion,
    disableShadows,
    setDisableShadows,
    disableGradients,
    setDisableGradients,
    devMode,
    setDevMode,
    exposeRoot,
    setExposeRoot,
    locale,
    setLocale,
    wallpaper,
    setWallpaper
  } = useAppContext();
  const { users, addUser, updateUser, deleteUser, currentUser } = useFileSystem();
  const { activeUser: desktopUser } = useAppContext();
  const activeUser = owner || desktopUser;
  
  // Permission Check
  const currentUserObj = users.find(u => u.username === activeUser);
  const currentUserGroups = currentUserObj?.groups || [];
  const canManageUsers = activeUser === 'root' || currentUserGroups.some(g => ['admin', 'root', 'wheel'].includes(g));

  const [customColor, setCustomColor] = useState(accentColor);
  const [newUsername, setNewUsername] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordHint, setNewPasswordHint] = useState('');
  const [isAddingUser, setIsAddingUser] = useState(false);
  
  // Edit User State
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editHint, setEditHint] = useState('');
  const [editIsAdmin, setEditIsAdmin] = useState(false);

  // About section state
  const storageStats = useMemo(() => {
    return activeSection === 'about' ? getStorageStats() : {
      softMemory: { keys: 0, bytes: 0 },
      hardMemory: { keys: 0, bytes: 0 },
      total: { keys: 0, bytes: 0 }
    };
  }, [activeSection]);

  const [showSoftConfirm, setShowSoftConfirm] = useState(false);
  const [showHardConfirm, setShowHardConfirm] = useState(false);

  // Extended macOS Desktop & Dock settings (persisted in localStorage)
  const [dockExtras, setDockExtras] = useState(() => {
    const defaults = {
      titleBarDoubleClick: 'Fill',
      minimizeIntoAppIcon: true,
      showSuggestedApps: false,
      showItemsInStageManager: false,
      clickWallpaperToShowDesktop: 'Always',
      showRecentInStageManager: false,
      showWindowsFromApp: 'All at Once',
      showWidgetsOnDesktop: true,
      showWidgetsInStageManager: false,
      dimWidgetsOnDesktop: 'Automatically',
      defaultWebBrowser: 'Google Chrome',
      preferTabs: 'In Full Screen',
      askToKeepChanges: true,
      closeWindowsOnQuit: true,
      dragToEdgeTile: true,
      dragToMenuBarFill: true,
      holdOptionToTile: true,
      tiledWindowsMargins: false,
      autoRearrangeSpaces: true,
      switchToSpaceWithWindows: true,
      groupWindowsByApp: false,
      displaysHaveSeparateSpaces: true,
      dragToTopMissionControl: true,
    };
    try {
      const saved = localStorage.getItem('korvana-desktop-dock-extras');
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });

  const updateDockExtra = <K extends keyof typeof dockExtras>(key: K, value: (typeof dockExtras)[K]) => {
    setDockExtras((prev: typeof dockExtras) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem('korvana-desktop-dock-extras', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomColor(value);
    setAccentColor(value);
  };

  const content = ({ width }: { width: number }) => {
    const isNarrow = width < 400;

    return (
      <div className={cn("max-w-3xl", isNarrow ? "p-4" : "p-8")}>
        {activeSection === 'appearance' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.appearance.title')}</h2>

            {/* Language */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <h3 className="text-lg text-white mb-4">{t('settings.appearance.languageTitle')}</h3>
              <p className="text-sm text-white/60 mb-6">
                {t('settings.appearance.languageDescription')}
              </p>

              <div className="max-w-sm">
                  <Select
                    value={locale}
                    onValueChange={(val) => {
                      setLocale(val);
                    }}
                  >
                    <SelectTrigger 
                      className="bg-black/20 border-white/10 text-white hover:bg-white/5 transition-colors"
                      style={{
                        '--ring': accentColor
                      } as React.CSSProperties}
                    >
                      <SelectValue placeholder={t('settings.appearance.languagePlaceholder')} />
                    </SelectTrigger>
                    <SelectContent 
                      className="backdrop-blur-xl border-white/10 text-white"
                      style={{
                        backgroundColor: 'rgba(28, 28, 30, 0.95)',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
                      }}
                    >
                      {SUPPORTED_LOCALES.map((opt) => (
                        <SelectItem 
                          key={opt.locale} 
                          value={opt.locale}
                          className="focus:bg-white/10 focus:text-white data-[state=checked]:bg-(--active-bg)! data-[state=checked]:text-(--active-text)! cursor-pointer transition-colors"
                          style={{
                            '--active-bg': `${accentColor}15`,
                            '--active-text': accentColor
                          } as React.CSSProperties}
                        >
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
              </div>
            </div>

            {/* Wallpaper Selection */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <h3 className="text-lg text-white mb-4">{t('settings.appearance.wallpaperTitle')}</h3>
              <p className="text-sm text-white/60 mb-6">
                {t('settings.appearance.wallpaperDescription')}
              </p>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    onClick={() => setWallpaper(wp.id)}
                    className={cn(
                      "group relative aspect-video rounded-lg overflow-hidden border-2 transition-all",
                      wallpaper === wp.id
                        ? "border-white ring-2 ring-white/20 ring-offset-2 ring-offset-black/50"
                        : "border-transparent hover:border-white/50"
                    )}
                  >
                    <img
                      src={wp.src}
                      alt={wp.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className={cn(
                      "absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity",
                      wallpaper === wp.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    )}>
                      {wallpaper === wp.id && (
                        <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                          <span className="text-xs font-bold text-white uppercase tracking-wider">{t('settings.appearance.wallpaperActive')}</span>
                        </div>
                      )}
                      {wallpaper !== wp.id && (
                        <span className="text-xs font-bold text-white uppercase tracking-wider translate-y-2 group-hover:translate-y-0 transition-transform">{t('settings.appearance.wallpaperUse')}</span>
                      )}
                    </div>
                    <div className="absolute bottom-0 inset-x-0 p-2 bg-linear-to-t from-black/80 to-transparent">
                      <span className="text-bg text-white/90 text-xs font-medium">{wp.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Accent Color Section */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <h3 className="text-lg text-white mb-4">{t('settings.appearance.accentTitle')}</h3>
              <p className="text-sm text-white/60 mb-6">
                {t('settings.appearance.accentDescription')}
              </p>

              {/* Preset Colors */}
              <div className="mb-6">
                <label className="text-sm text-white/80 mb-3 block">{t('settings.appearance.presetColors')}</label>
                <div className="grid grid-cols-4 gap-3">
                  {presetColors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => {
                        setAccentColor(color.value);
                        setCustomColor(color.value);
                      }}
                      className={`relative w-full aspect-square rounded-lg transition-all ${accentColor === color.value
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-800/40'
                        : 'hover:scale-105'
                        }`}
                      style={{ backgroundColor: color.value }}
                    >
                      {accentColor === color.value && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Color */}
              <div>
                <label className="text-sm text-white/80 mb-3 block">{t('settings.appearance.customColor')}</label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <input
                      type="color"
                      value={customColor}
                      onChange={handleCustomColorChange}
                      className="w-16 h-16 rounded-lg cursor-pointer border-none"
                      style={{ padding: 0, background: customColor }}
                    />
                  </div>
                  <div className="flex-1">
                    <GlassInput
                      type="text"
                      value={customColor}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCustomColor(value);
                        if (/^#[0-9A-F]{6}$/i.test(value)) {
                          setAccentColor(value);
                        }
                      }}
                      placeholder="#3b82f6"
                      className="w-full"
                    />
                    <p className="text-xs text-white/40 mt-1">
                      {t('settings.appearance.customColorHint')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="mt-6 pt-6 border-t border-white/10">
                <label className="text-sm text-white/80 mb-3 block">{t('settings.appearance.preview')}</label>
                <div className="flex gap-3">
                  <button
                    className="px-4 py-2 rounded-lg text-white transition-all w-1/2 aspect-3/1 flex items-center justify-center"
                    style={{ backgroundColor: accentColor }}
                  >
                    {t('settings.appearance.previewPrimary')}
                  </button>
                  <button
                    className="px-4 py-2 rounded-lg transition-all border-2 w-1/2 aspect-3/1 flex items-center justify-center"
                    style={{ borderColor: accentColor, color: accentColor }}
                  >
                    {t('settings.appearance.previewOutlined')}
                  </button>
                </div>
              </div>
            </div>

            {/* Theme Mode Section */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <h3 className="text-lg text-white mb-4">{t('settings.appearance.themeModeTitle')}</h3>
              <p className="text-sm text-white/60 mb-6">
                {t('settings.appearance.themeModeDescription')}
              </p>

              <div className={cn("grid gap-4", isNarrow ? "grid-cols-1" : "grid-cols-3")}>
                <button
                  onClick={() => setThemeMode('neutral')}
                  className={`p-4 rounded-lg border-2 transition-all h-full flex flex-col ${themeMode === 'neutral'
                    ? 'border-white/30 bg-white/10'
                    : 'border-white/10 hover:border-white/20 bg-black/20'
                    }`}
                >
                  <div
                    className={cn("w-full rounded mb-3 border border-white/10 shrink-0", isNarrow ? "h-24" : "aspect-square")}
                    style={{
                      background: `linear-gradient(to bottom right, ${accentColor}20, #1f2937)`
                    }}
                  />
                  <div className="text-white text-sm font-medium mb-1">{t('settings.appearance.themeModeNeutralTitle')}</div>
                  <div className="text-white/50 text-xs text-left">{t('settings.appearance.themeModeNeutralDesc')}</div>
                </button>

                <button
                  onClick={() => setThemeMode('shades')}
                  className={`p-4 rounded-lg border-2 transition-all h-full flex flex-col ${themeMode === 'shades'
                    ? 'border-white/30 bg-white/10'
                    : 'border-white/10 hover:border-white/20 bg-black/20'
                    }`}
                >
                  <div
                    className={cn("w-full rounded mb-3 border border-white/10 shrink-0", isNarrow ? "h-24" : "aspect-square")}
                    style={{
                      background: `linear-gradient(to bottom right, ${accentColor}40, ${accentColor}80)`
                    }}
                  />
                  <div className="text-white text-sm font-medium mb-1">{t('settings.appearance.themeModeShadesTitle')}</div>
                  <div className="text-white/50 text-xs text-left">{t('settings.appearance.themeModeShadesDesc')}</div>
                </button>

                <button
                  onClick={() => setThemeMode('contrast')}
                  className={`p-4 rounded-lg border-2 transition-all h-full flex flex-col ${themeMode === 'contrast'
                    ? 'border-white/30 bg-white/10'
                    : 'border-white/10 hover:border-white/20 bg-black/20'
                    }`}
                >
                  <div
                    className={cn("w-full rounded mb-3 border border-white/10 shrink-0", isNarrow ? "h-24" : "aspect-square")}
                    style={{
                      background: `linear-gradient(to bottom right, ${accentColor}, ${getComplementaryColor(accentColor)})`
                    }}
                  />
                  <div className="text-white text-sm font-medium mb-1">{t('settings.appearance.themeModeContrastTitle')}</div>
                  <div className="text-white/50 text-xs text-left">{t('settings.appearance.themeModeContrastDesc')}</div>
                </button>
              </div>
            </div>

            {/* Theme Section */}
            <div className="bg-black/20 rounded-xl p-6 border border-white/5">
              <h3 className="text-lg text-white mb-4">{t('settings.appearance.themeTitle')}</h3>
              <div className={cn("grid gap-4", isNarrow ? "grid-cols-1" : "grid-cols-2")}>
                <button className="p-4 rounded-lg bg-gray-900/50 border-2 border-white/20 hover:border-white/40 transition-all text-left group flex flex-col h-full">
                  <div
                    className="w-full bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 rounded mb-3 shrink-0"
                    style={{ aspectRatio: '16/9' }}
                  />
                  <span className="text-white text-sm">{t('settings.appearance.themeDark')}</span>
                </button>
                <button className="p-4 rounded-lg bg-black/20 border border-white/10 hover:border-white/20 transition-all opacity-50 cursor-not-allowed text-left flex flex-col h-full">
                  <div
                    className="w-full bg-linear-to-br from-gray-100 to-gray-300 rounded mb-3 shrink-0"
                    style={{ aspectRatio: '16/9' }}
                  />
                  <span className="text-white/60 text-sm">{t('settings.appearance.themeLightSoon')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'desktop-dock' && (
          <div className="space-y-6">
            <h2 className="text-2xl text-white">Desktop &amp; Dock</h2>

            {/* Dock Section */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-2 px-1">Dock</h3>
              <div className="bg-black/25 rounded-xl p-5 border border-white/10 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">Size</span>
                      <span className="text-xs text-white/60">{dockSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={28}
                      max={64}
                      step={2}
                      value={dockSize}
                      onChange={(e) => setDockSize(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] text-white/50 mt-1">
                      <span>Small</span>
                      <span>Large</span>
                    </div>
                    <div className="flex gap-1.5 mt-2.5">
                      {[
                        { label: 'Thin', val: 32 },
                        { label: 'Medium', val: 42 },
                        { label: 'Large', val: 56 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setDockSize(preset.val)}
                          className={cn(
                            'px-2.5 py-1 rounded-md text-xs border transition-colors',
                            dockSize === preset.val
                              ? 'bg-blue-500/30 border-blue-400/60 text-white'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          )}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">Magnification</span>
                      <span className="text-xs text-white/60">
                        {dockMagnification <= 1 ? 'Off' : `${dockMagnification.toFixed(2)}x`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2}
                      step={0.05}
                      value={dockMagnification}
                      onChange={(e) => setDockMagnification(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex items-center justify-between text-[11px] text-white/50 mt-1">
                      <span>Off · Small</span>
                      <span>Large</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5 mt-3">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Dock position on screen</span>
                  <select
                    value={dockPosition}
                    onChange={(e) => setDockPosition(e.target.value as 'left' | 'bottom' | 'right' | 'top')}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  >
                    <option value="bottom" className="bg-neutral-900">Bottom</option>
                    <option value="left" className="bg-neutral-900">Left</option>
                    <option value="right" className="bg-neutral-900">Right</option>
                    <option value="top" className="bg-neutral-900">Top</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Minimized window animation</span>
                  <select
                    value={minimizeEffect}
                    onChange={(e) => setMinimizeEffect(e.target.value as 'genie' | 'scale')}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  >
                    <option value="genie" className="bg-neutral-900">Genie Effect</option>
                    <option value="scale" className="bg-neutral-900">Scale Effect</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Window title bar double-click action</span>
                  <select
                    value={dockExtras.titleBarDoubleClick}
                    onChange={(e) => updateDockExtra('titleBarDoubleClick', e.target.value)}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  >
                    <option value="Fill" className="bg-neutral-900">Fill</option>
                    <option value="Zoom" className="bg-neutral-900">Zoom</option>
                    <option value="Minimize" className="bg-neutral-900">Minimize</option>
                    <option value="Do Nothing" className="bg-neutral-900">Do Nothing</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Minimize windows into application icon</span>
                  <Checkbox
                    checked={dockExtras.minimizeIntoAppIcon}
                    onCheckedChange={(v) => updateDockExtra('minimizeIntoAppIcon', Boolean(v))}
                  />
                </div>
              </div>

              <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5 mt-3">
                {[
                  { label: 'Automatically hide and show the Dock', checked: dockAutoHide, onChange: setDockAutoHide },
                  { label: 'Animate opening applications', checked: dockAnimateOpening, onChange: setDockAnimateOpening },
                  { label: 'Show indicators for open applications', checked: dockShowIndicators, onChange: setDockShowIndicators },
                  {
                    label: 'Show suggested and recent apps in Dock',
                    checked: dockExtras.showSuggestedApps,
                    onChange: (v: boolean) => updateDockExtra('showSuggestedApps', v),
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-4 py-3.5">
                    <span className="text-sm text-white">{item.label}</span>
                    <Checkbox checked={item.checked} onCheckedChange={(v) => item.onChange(Boolean(v))} />
                  </div>
                ))}
              </div>
            </section>

            {/* Desktop & Stage Manager */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-2 px-1">
                Desktop &amp; Stage Manager
              </h3>
              <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Show items</span>
                  <div className="flex items-center gap-4 text-xs text-white/80">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <Checkbox checked={showDesktopItems} onCheckedChange={(v) => setShowDesktopItems(Boolean(v))} />
                      On Desktop
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <Checkbox
                        checked={dockExtras.showItemsInStageManager}
                        onCheckedChange={(v) => updateDockExtra('showItemsInStageManager', Boolean(v))}
                      />
                      In Stage Manager
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="text-sm text-white">Click wallpaper to show desktop</div>
                    <div className="text-xs text-white/50">
                      Click wallpaper to move windows out of the way, revealing your desktop items and widgets.
                    </div>
                  </div>
                  <select
                    value={dockExtras.clickWallpaperToShowDesktop}
                    onChange={(e) => updateDockExtra('clickWallpaperToShowDesktop', e.target.value)}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none shrink-0"
                  >
                    <option value="Always" className="bg-neutral-900">Always</option>
                    <option value="Only in Stage Manager" className="bg-neutral-900">Only in Stage Manager</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="text-sm text-white">Stage Manager</div>
                    <div className="text-xs text-white/50">
                      Stage Manager arranges your recent windows into a single strip for reduced clutter and quick access.
                    </div>
                  </div>
                  <Checkbox checked={stageManager} onCheckedChange={(v) => setStageManager(Boolean(v))} />
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Show recent apps in Stage Manager</span>
                  <Checkbox
                    checked={dockExtras.showRecentInStageManager}
                    onCheckedChange={(v) => updateDockExtra('showRecentInStageManager', Boolean(v))}
                  />
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Show windows from an application</span>
                  <select
                    value={dockExtras.showWindowsFromApp}
                    onChange={(e) => updateDockExtra('showWindowsFromApp', e.target.value)}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  >
                    <option value="All at Once" className="bg-neutral-900">All at Once</option>
                    <option value="One at a Time" className="bg-neutral-900">One at a Time</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Widgets */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-2 px-1">Widgets</h3>
              <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Show Widgets</span>
                  <div className="flex items-center gap-4 text-xs text-white/80">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <Checkbox
                        checked={dockExtras.showWidgetsOnDesktop}
                        onCheckedChange={(v) => updateDockExtra('showWidgetsOnDesktop', Boolean(v))}
                      />
                      On Desktop
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <Checkbox
                        checked={dockExtras.showWidgetsInStageManager}
                        onCheckedChange={(v) => updateDockExtra('showWidgetsInStageManager', Boolean(v))}
                      />
                      In Stage Manager
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Dim widgets on desktop</span>
                  <select
                    value={dockExtras.dimWidgetsOnDesktop}
                    onChange={(e) => updateDockExtra('dimWidgetsOnDesktop', e.target.value)}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  >
                    <option value="Automatically" className="bg-neutral-900">Automatically</option>
                    <option value="Always" className="bg-neutral-900">Always</option>
                    <option value="Never" className="bg-neutral-900">Never</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Default web browser</span>
                  <select
                    value={dockExtras.defaultWebBrowser}
                    onChange={(e) => updateDockExtra('defaultWebBrowser', e.target.value)}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  >
                    <option value="Google Chrome" className="bg-neutral-900">Google Chrome</option>
                    <option value="Korvana Browser" className="bg-neutral-900">Korvana Browser</option>
                    <option value="Safari" className="bg-neutral-900">Safari</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Windows */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-2 px-1">Windows</h3>
              <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="text-sm text-white">Prefer tabs when opening documents</span>
                  <select
                    value={dockExtras.preferTabs}
                    onChange={(e) => updateDockExtra('preferTabs', e.target.value)}
                    className="bg-white/10 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  >
                    <option value="In Full Screen" className="bg-neutral-900">In Full Screen</option>
                    <option value="Always" className="bg-neutral-900">Always</option>
                    <option value="Never" className="bg-neutral-900">Never</option>
                  </select>
                </div>

                {[
                  { label: 'Ask to keep changes when closing documents', key: 'askToKeepChanges' as const },
                  {
                    label: 'Close windows when quitting an application',
                    desc: 'When enabled, open documents and windows will not be restored when you re-open an application.',
                    key: 'closeWindowsOnQuit' as const,
                  },
                  { label: 'Drag windows to left or right edge of screen to tile', key: 'dragToEdgeTile' as const },
                  { label: 'Drag windows to menu bar to fill screen', key: 'dragToMenuBarFill' as const },
                  { label: 'Hold ⌥ key while dragging windows to tile', key: 'holdOptionToTile' as const },
                  { label: 'Tiled windows have margins', key: 'tiledWindowsMargins' as const },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                    <div>
                      <div className="text-sm text-white">{item.label}</div>
                      {item.desc && <div className="text-xs text-white/50">{item.desc}</div>}
                    </div>
                    <Checkbox
                      checked={dockExtras[item.key]}
                      onCheckedChange={(v) => updateDockExtra(item.key, Boolean(v))}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Mission Control */}
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-2 px-1">Mission Control</h3>
              <p className="text-xs text-white/50 mb-2 px-1">
                Mission Control shows an overview of your open windows and thumbnails of full-screen applications, all arranged in a unified view.
              </p>
              <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
                {[
                  { label: 'Automatically rearrange Spaces based on most recent use', key: 'autoRearrangeSpaces' as const },
                  {
                    label: 'When switching to an application, switch to a Space with open windows for the application',
                    key: 'switchToSpaceWithWindows' as const,
                  },
                  { label: 'Group windows by application', key: 'groupWindowsByApp' as const },
                  { label: 'Displays have separate Spaces', key: 'displaysHaveSeparateSpaces' as const },
                  { label: 'Drag windows to top of screen to enter Mission Control', key: 'dragToTopMissionControl' as const },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                    <span className="text-sm text-white">{item.label}</span>
                    <Checkbox
                      checked={dockExtras[item.key]}
                      onCheckedChange={(v) => updateDockExtra(item.key, Boolean(v))}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeSection === 'performance' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.performance')}</h2>
            {/* Blur & Transparency Toggle */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg text-white mb-1">{t('settings.performance.blurTitle')}</h3>
                  <p className="text-sm text-white/60">
                    {t('settings.performance.blurDescription')}
                  </p>
                </div>
                <Checkbox
                  checked={blurEnabled}
                  onCheckedChange={(checked) => setBlurEnabled(checked === true)}
                />
              </div>
            </div>
            {/* Dock Position */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <div className="mb-3">
                <h3 className="text-lg text-white mb-1">Dock Position</h3>
                <p className="text-sm text-white/60">Choose where the Dock appears on your screen</p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(['bottom', 'top', 'left', 'right'] as const).map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setDockPosition(pos)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium capitalize border transition-all ${
                      dockPosition === pos
                        ? 'bg-blue-500/80 border-blue-400 text-white shadow-md'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
            {/* Reduce Motion Toggle */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg text-white mb-1">{t('settings.performance.reduceMotionTitle')}</h3>
                  <p className="text-sm text-white/60">
                    {t('settings.performance.reduceMotionDescription')}
                  </p>
                </div>
                <Checkbox
                  checked={reduceMotion}
                  onCheckedChange={(checked) => setReduceMotion(checked === true)}
                />
              </div>
            </div>
            {/* Disable Shadows Toggle */}
            <div className="bg-black/20 rounded-xl p-6 border border-white/5 mb-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg text-white mb-1">{t('settings.performance.disableShadowsTitle')}</h3>
                  <p className="text-sm text-white/60">
                    {t('settings.performance.disableShadowsDescription')}
                  </p>
                </div>
                <Checkbox
                  checked={disableShadows}
                  onCheckedChange={(checked) => setDisableShadows(checked === true)}
                />
              </div>
            </div>
            {/* Disable Gradients Toggle */}
            <div className="bg-black/20 rounded-xl p-6 border border-white/5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg text-white mb-1">{t('settings.performance.disableGradientsTitle')}</h3>
                  <p className="text-sm text-white/60">
                    {t('settings.performance.disableGradientsDescription')}
                  </p>
                </div>
                <Checkbox
                  checked={disableGradients}
                  onCheckedChange={(checked) => setDisableGradients(checked === true)}
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'displays' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.displays')}</h2>
            <div className="bg-black/20 rounded-xl border border-white/5">
              <EmptyState
                icon={Monitor}
                title={t('settings.placeholders.displaysTitle')}
                description={t('settings.placeholders.displaysDescription')}
              />
            </div>
          </div>
        )}

        {activeSection === 'notifications' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.notifications')}</h2>
            <div className="bg-black/20 rounded-xl border border-white/5">
              <EmptyState
                icon={Bell}
                title={t('settings.placeholders.notificationsTitle')}
                description={t('settings.placeholders.notificationsDescription')}
              />
            </div>
          </div>
        )}

        {activeSection === 'network' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.network')}</h2>
            <div className="bg-black/20 rounded-xl border border-white/5">
              <EmptyState
                icon={Wifi}
                title={t('settings.placeholders.networkTitle')}
                description={t('settings.placeholders.networkDescription')}
              />
            </div>
          </div>
        )}

        {activeSection === 'security' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.security')}</h2>
            <div className="bg-black/20 rounded-xl border border-white/5">
              <EmptyState
                icon={Shield}
                title={t('settings.placeholders.securityTitle')}
                description={t('settings.placeholders.securityDescription')}
              />
            </div>
          </div>
        )}

        {activeSection === 'users' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.users')}</h2>

            {/* User List */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg text-white">{t('settings.users.currentUsersTitle')}</h3>
                {canManageUsers && (
                  <GlassButton
                    onClick={() => setIsAddingUser(!isAddingUser)}
                    style={{ backgroundColor: isAddingUser ? undefined : accentColor }}
                    className={isAddingUser ? "bg-white/10" : ""}
                  >
                    {isAddingUser ? t('settings.users.cancel') : t('settings.users.addUser')}
                  </GlassButton>
                )}
              </div>

              {isAddingUser && (
                <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10 space-y-3">
                  <h4 className="text-white text-sm font-medium">{t('settings.users.newUserDetails')}</h4>
                  <div className="grid gap-3">
                    <GlassInput
                      placeholder={t('settings.users.usernamePlaceholder')}
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                    />
                    <GlassInput
                      placeholder={t('settings.users.fullNamePlaceholder')}
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                    />
                    <GlassInput
                      type="password"
                      placeholder={t('settings.users.passwordOptionalPlaceholder')}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <GlassInput
                      type="text"
                      placeholder={t('settings.users.passwordHintOptionalPlaceholder')}
                      value={newPasswordHint}
                      onChange={(e) => setNewPasswordHint(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end gap-2 mt-2">
                    <GlassButton
                      disabled={!newUsername || !newFullName}
                      onClick={() => {
                        if (addUser(newUsername, newFullName, newPassword, newPasswordHint, activeUser)) {
                          setNewUsername('');
                          setNewFullName('');
                          setNewPassword('');
                          setNewPasswordHint('');
                          setIsAddingUser(false);
                        } else {
                          // alert? using custom notify handling from calling code usually, but here just inline check
                          alert(t('settings.users.userExists'));
                        }
                      }}
                      style={{ backgroundColor: accentColor }}
                    >
                      {t('settings.users.createUser')}
                    </GlassButton>
                  </div>
                </div>
              )}


              <div className="space-y-3">
                {users.map((user) => {
                  const isAdmin =
                    user.uid === 0 ||
                    (user.groups?.some((g) => ['admin', 'root', 'wheel'].includes(g)) ?? false);
                  const isEditing = editingUser === user.username;
                  const canModify = canManageUsers;

                  return (
                    <div key={user.username} className="bg-white/5 rounded-lg border border-white/5 overflow-hidden">
                      <div className="flex items-center justify-between p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-linear-to-br from-gray-700 to-gray-600 flex items-center justify-center text-white font-bold text-lg">
                            {user.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-white font-medium flex items-center gap-2">
                              {user.fullName}
                              {user.username === currentUser && (
                                <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded text-white/80">
                                  {t('settings.users.currentBadge')}
                                </span>
                              )}
                              {user.uid === 0 && (
                                <span className="text-xs bg-red-500/50 px-1.5 py-0.5 rounded text-white">
                                  {t('settings.users.rootBadge')}
                                </span>
                              )}
                              {user.uid !== 0 && isAdmin && (
                                <span className="text-xs bg-red-500/50 px-1.5 py-0.5 rounded text-white">
                                  {t('settings.users.adminBadge')}
                                </span>
                              )}
                            </div>
                            <div className="text-white/40 text-sm">
                              {user.username} • {user.homeDir}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {canModify && (
                            <GlassButton
                              onClick={() => {
                                if (isEditing) {
                                  setEditingUser(null);
                                } else {
                                  setEditingUser(user.username);
                                  setEditName(user.fullName);
                                  setEditPassword('');
                                  setEditHint(user.passwordHint || '');
                                  setEditIsAdmin(isAdmin);
                                }
                              }}
                              className="text-xs px-2 py-1 h-auto"
                            >
                              {isEditing ? t('settings.users.cancel') : t('settings.users.editAction')}
                            </GlassButton>
                          )}

                          {canModify && user.uid >= 1000 && user.username !== 'user' && (
                            <button
                              onClick={() => {
                                if (confirm(t('settings.users.confirmDeleteUser', { username: user.username }))) {
                                  deleteUser(user.username, activeUser);
                                }
                              }}
                              className="p-2 text-white/40 hover:text-red-400 hover:bg-white/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Edit Form */}
                      {isEditing && (
                        <div className="p-4 bg-black/20 border-t border-white/5 space-y-3">
                          <div className="grid gap-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-xs text-white/40 mb-1 block">{t('settings.users.editForm.fullNameLabel')}</label>
                                <GlassInput value={editName} onChange={(e) => setEditName(e.target.value)} />
                              </div>
                              <div>
                                <label className="text-xs text-white/40 mb-1 block">{t('settings.users.editForm.roleLabel')}</label>
                                <div className="flex items-center gap-2 h-10 px-3 rounded-lg border border-white/10 bg-white/5">
                                  <Checkbox
                                    id={`admin-check-${user.username}`}
                                    checked={editIsAdmin}
                                    onCheckedChange={(c) => setEditIsAdmin(!!c)}
                                    disabled={user.uid === 0}
                                  />
                                  <label
                                    htmlFor={`admin-check-${user.username}`}
                                    className="text-sm text-white cursor-pointer select-none"
                                  >
                                    {t('settings.users.editForm.administrator')}
                                  </label>
                                </div>
                              </div>
                            </div>
                            <div>
                              <label className="text-xs text-white/40 mb-1 block">{t('settings.users.editForm.newPasswordLabel')}</label>
                              <GlassInput
                                type="password"
                                value={editPassword}
                                onChange={(e) => setEditPassword(e.target.value)}
                                placeholder="••••••••"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-white/40 mb-1 block">{t('settings.users.editForm.passwordHintLabel')}</label>
                              <GlassInput value={editHint} onChange={(e) => setEditHint(e.target.value)} />
                            </div>
                          </div>
                          <div className="flex justify-end pt-2">
                            <GlassButton
                              onClick={() => {
                                updateUser(
                                  user.username,
                                  {
                                    fullName: editName,
                                    password: editPassword || undefined,
                                    passwordHint: editHint,
                                    isAdmin: editIsAdmin,
                                  },
                                  activeUser
                                );
                                setEditingUser(null);
                              }}
                              style={{ backgroundColor: accentColor }}
                            >
                              {t('settings.users.editForm.saveChanges')}
                            </GlassButton>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'wifi' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Wi-Fi</h2>
            <div className="bg-black/25 rounded-xl px-5 py-4 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-white">Wi-Fi</div>
                <div className="text-xs text-emerald-400">Connected • Korvana-5G</div>
              </div>
              <Checkbox defaultChecked />
            </div>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              {['Korvana-5G', 'Home_Fiber_2.4G', 'Guest_Network'].map((net, i) => (
                <div key={net} className="py-3.5 flex items-center justify-between">
                  <span className="text-sm text-white flex items-center gap-2"><Wifi className="w-4 h-4 text-white/70" /> {net}</span>
                  <span className="text-xs text-white/50">{i === 0 ? 'Connected' : 'Secured'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'bluetooth' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Bluetooth</h2>
            <div className="bg-black/25 rounded-xl px-5 py-4 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-white">Bluetooth</div>
                <div className="text-xs text-white/50">Discoverable as “Korvana Mac”</div>
              </div>
              <Checkbox defaultChecked />
            </div>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              {[
                { name: 'AirPods Pro', status: 'Connected' },
                { name: 'Magic Keyboard', status: 'Connected' },
                { name: 'Magic Trackpad', status: 'Not Connected' },
              ].map((dev) => (
                <div key={dev.name} className="py-3.5 flex items-center justify-between">
                  <span className="text-sm text-white">{dev.name}</span>
                  <span className={cn('text-xs', dev.status === 'Connected' ? 'text-emerald-400' : 'text-white/40')}>{dev.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'vpn' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">VPN</h2>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              {['Korvana Guard VPN', 'Work WireGuard'].map((vpn) => (
                <div key={vpn} className="py-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-sm text-white">{vpn}</div>
                    <div className="text-xs text-white/50">IKEv2 / WireGuard</div>
                  </div>
                  <Checkbox />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'battery' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Battery</h2>
            <div className="bg-black/25 rounded-xl p-5 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white">Battery Level</span>
                <span className="text-sm font-medium text-emerald-400">80%</span>
              </div>
              <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '80%' }} />
              </div>
              <div className="text-xs text-white/50">Power Source: Power Adapter • Battery Health: Normal</div>
            </div>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              <div className="py-3.5 flex items-center justify-between">
                <span className="text-sm text-white">Low Power Mode</span>
                <Checkbox />
              </div>
              <div className="py-3.5 flex items-center justify-between">
                <span className="text-sm text-white">Slightly dim the display on battery</span>
                <Checkbox defaultChecked />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'general' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">General</h2>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              {[
                { label: 'Software Update', val: 'Korvana OS is up to date' },
                { label: 'Language & Region', val: locale.toUpperCase() },
                { label: 'Date & Time', val: 'Automatic' },
                { label: 'AirDrop & Handoff', val: 'Contacts Only' },
              ].map((row) => (
                <div key={row.label} className="py-3.5 flex items-center justify-between">
                  <span className="text-sm text-white">{row.label}</span>
                  <span className="text-xs text-white/50">{row.val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'accessibility' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Accessibility</h2>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              <div className="py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm text-white">Reduce Motion</div>
                  <div className="text-xs text-white/50">Minimize window and Dock animations.</div>
                </div>
                <Checkbox checked={reduceMotion} onCheckedChange={(v) => setReduceMotion(Boolean(v))} />
              </div>
              <div className="py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm text-white">Reduce Transparency</div>
                  <div className="text-xs text-white/50">Turn off glass blur effects across the OS.</div>
                </div>
                <Checkbox checked={!blurEnabled} onCheckedChange={(v) => setBlurEnabled(!Boolean(v))} />
              </div>
              <div className="py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm text-white">Disable Drop Shadows</div>
                  <div className="text-xs text-white/50">Simplify window and icon borders.</div>
                </div>
                <Checkbox checked={disableShadows} onCheckedChange={(v) => setDisableShadows(Boolean(v))} />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'menu-bar' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Menu Bar</h2>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              {[
                'Show Wi-Fi in Menu Bar',
                'Show Bluetooth in Menu Bar',
                'Show Battery Percentage',
                'Show Control Center',
                'Automatically hide and show the menu bar',
              ].map((label, i) => (
                <div key={label} className="py-3.5 flex items-center justify-between">
                  <span className="text-sm text-white">{label}</span>
                  <Checkbox defaultChecked={i < 4} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'wallpaper' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Wallpaper</h2>
            <div className="grid grid-cols-2 gap-4">
              {WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => setWallpaper(wp.id)}
                  className={cn(
                    'rounded-xl overflow-hidden border-2 transition-all text-left bg-black/20',
                    wallpaper === wp.id ? 'border-blue-500 ring-2 ring-blue-500/30' : 'border-white/10 hover:border-white/30'
                  )}
                >
                  <img src={wp.src} alt={wp.name} className="w-full h-32 object-cover" />
                  <div className="px-3 py-2 text-xs text-white">{wp.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'sound' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Sound</h2>
            <div className="bg-black/25 rounded-xl p-5 border border-white/10 space-y-4">
              <div>
                <div className="flex justify-between text-sm text-white mb-2">
                  <span>Output Volume</span>
                  <span className="text-xs text-white/50">75%</span>
                </div>
                <input type="range" min={0} max={100} defaultValue={75} className="w-full accent-blue-500 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <span className="text-sm text-white">Play sound on startup</span>
                <Checkbox defaultChecked />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <span className="text-sm text-white">Play user interface sound effects</span>
                <Checkbox defaultChecked />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'focus' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Focus</h2>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              {['Do Not Disturb', 'Personal', 'Work', 'Sleep'].map((mode) => (
                <div key={mode} className="py-3.5 flex items-center justify-between">
                  <span className="text-sm text-white">{mode}</span>
                  <Checkbox />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'screen-time' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Screen Time</h2>
            <div className="bg-black/25 rounded-xl p-5 border border-white/10">
              <div className="text-3xl font-semibold text-white">2h 14m</div>
              <div className="text-xs text-white/50 mt-1">Today’s active screen time on Korvana OS</div>
            </div>
          </div>
        )}

        {activeSection === 'lock-screen' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Lock Screen</h2>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              <div className="py-3.5 flex items-center justify-between">
                <span className="text-sm text-white">Start Screen Saver when inactive</span>
                <span className="text-xs text-white/50">After 5 minutes</span>
              </div>
              <div className="py-3.5 flex items-center justify-between">
                <span className="text-sm text-white">Require password after screen saver begins</span>
                <span className="text-xs text-white/50">Immediately</span>
              </div>
              <div className="py-3.5 flex items-center justify-between">
                <span className="text-sm text-white">Show large clock on Lock Screen</span>
                <Checkbox defaultChecked />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'touch-id' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Touch ID &amp; Password</h2>
            <div className="bg-black/25 rounded-xl px-5 border border-white/10 divide-y divide-white/5">
              {[
                'Use Touch ID for unlocking your Mac',
                'Use Touch ID for Korvana Pay',
                'Use Touch ID for password autofill',
              ].map((label) => (
                <div key={label} className="py-3.5 flex items-center justify-between">
                  <span className="text-sm text-white">{label}</span>
                  <Checkbox defaultChecked />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'keyboard' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Keyboard</h2>
            <div className="bg-black/25 rounded-xl p-5 border border-white/10 space-y-4">
              <div>
                <div className="flex justify-between text-sm text-white mb-2"><span>Key repeat rate</span><span className="text-xs text-white/50">Fast</span></div>
                <input type="range" min={1} max={10} defaultValue={7} className="w-full accent-blue-500 cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-sm text-white mb-2"><span>Delay until repeat</span><span className="text-xs text-white/50">Short</span></div>
                <input type="range" min={1} max={10} defaultValue={4} className="w-full accent-blue-500 cursor-pointer" />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'trackpad' && (
          <div className="space-y-4">
            <h2 className="text-2xl text-white">Trackpad</h2>
            <div className="bg-black/25 rounded-xl p-5 border border-white/10 space-y-4">
              <div>
                <div className="flex justify-between text-sm text-white mb-2"><span>Tracking speed</span><span className="text-xs text-white/50">Medium</span></div>
                <input type="range" min={1} max={10} defaultValue={6} className="w-full accent-blue-500 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <span className="text-sm text-white">Tap to click</span>
                <Checkbox defaultChecked />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <span className="text-sm text-white">Natural scrolling</span>
                <Checkbox defaultChecked />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'storage' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.storage')}</h2>
            <div className="bg-black/20 rounded-xl border border-white/5">
              <EmptyState
                icon={HardDrive}
                title={t('settings.placeholders.storageTitle')}
                description={t('settings.placeholders.storageDescription')}
              />
            </div>
          </div>
        )}

        {activeSection === 'about' && (
          <div>
            <h2 className="text-2xl text-white mb-6">{t('settings.sections.about')} {pkg.build.productName}</h2>
            {/* System Info */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <h3 className="text-lg text-white mb-4">System Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center gap-4 flex-wrap">
                  <span className="text-white/60">{t('settings.about.version')}</span>
                  <span className="text-white font-mono text-sm">{pkg.version}</span>
                </div>
                {/* Dynamic Build Info */}
                <div className="flex justify-between items-center gap-4 flex-wrap">
                  <span className="text-white/60">{t('settings.about.framework')}</span>
                  <span className="text-white text-right text-sm">React {React.version} + Vite</span>
                </div>
                {typeof process !== 'undefined' && process.versions && process.versions.electron ? (
                  <>
                    <div className="flex justify-between items-center gap-4 flex-wrap">
                      <span className="text-white/60">{t('settings.about.electron')}</span>
                      <span className="text-white font-mono text-sm">{process.versions.electron}</span>
                    </div>
                    <div className="flex justify-between items-center gap-4 flex-wrap">
                      <span className="text-white/60">{t('settings.about.chrome')}</span>
                      <span className="text-white font-mono text-sm">{process.versions.chrome}</span>
                    </div>
                    <div className="flex justify-between items-center gap-4 flex-wrap">
                      <span className="text-white/60">{t('settings.about.node')}</span>
                      <span className="text-white font-mono text-sm">{process.versions.node}</span>
                    </div>
                    <div className="flex justify-between items-center gap-4 flex-wrap">
                      <span className="text-white/60">{t('settings.about.v8')}</span>
                      <span className="text-white font-mono text-sm">{process.versions.v8}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between items-center gap-4 flex-wrap">
                    <span className="text-white/60">{t('settings.about.environment')}</span>
                    <span className="text-white text-right text-sm">{t('settings.about.browserMode')}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <div>
                  <span className="text-white block">{t('settings.about.developerMode')}</span>
                  <span className="text-white/60 text-sm">{t('settings.about.developerModeDescription')}</span>
                </div>
                <Checkbox
                  checked={devMode}
                  onCheckedChange={(checked) => setDevMode(checked === true)}
                />
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <div>
                  <span className="text-white block">{t('settings.about.exposeRootUser')}</span>
                  <span className="text-white/60 text-sm">{t('settings.about.exposeRootUserDescription')}</span>
                </div>
                <Checkbox
                  checked={exposeRoot}
                  onCheckedChange={(checked) => setExposeRoot(checked === true)}
                />
              </div>
            </div>

            {/* Memory Usage */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 border border-white/5">
              <h3 className="text-lg text-white mb-4">{t('settings.about.memoryUsage')}</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center gap-4 flex-wrap">
                  <span className="text-white/60">{t('settings.about.preferencesSoft')}</span>
                  <span className="text-white text-right">{formatBytes(storageStats.softMemory.bytes)} ({storageStats.softMemory.keys} items)</span>
                </div>
                <div className="flex justify-between items-center gap-4 flex-wrap">
                  <span className="text-white/60">{t('settings.about.filesystemHard')}</span>
                  <span className="text-white text-right">{formatBytes(storageStats.hardMemory.bytes)} ({storageStats.hardMemory.keys} items)</span>
                </div>
                <div className="flex justify-between items-center gap-4 flex-wrap border-t border-white/10 pt-3">
                  <span className="text-white/80 font-medium">{t('settings.about.total')}</span>
                  <span className="text-white font-medium text-right">{formatBytes(storageStats.total.bytes)}</span>
                </div>
              </div>
            </div>

            {/* Danger Zone Accordion */}
            <Accordion type="single" collapsible className="bg-black/20 rounded-xl border border-red-500/30 overflow-hidden">
              <AccordionItem value="danger-zone" className="border-none">
                <AccordionTrigger className="w-full px-6! py-4 text-red-400 hover:no-underline hover:text-red-300">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    <span className="text-lg font-medium">{t('settings.danger.title')}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6! pb-6">
                  <div className="space-y-6">
                    {/* Soft Reset */}
                    <div className="bg-black/30 rounded-lg p-4 border border-white/10">
                      <div className="flex items-center gap-2 mb-2">
                        <RefreshCw className="w-5 h-5 text-white" />
                        <h4 className="text-white font-medium">{t('settings.danger.softResetTitle')}</h4>
                      </div>
                      <p className="text-sm text-white/60 mb-4">
                        {t('settings.danger.softResetDescription')}
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {!showSoftConfirm ? (
                          <GlassButton
                            onClick={() => setShowSoftConfirm(true)}
                            className="w-full sm:w-auto"
                            style={{ backgroundColor: accentColor }}
                          >
                            {t('settings.danger.resetPreferences')}
                          </GlassButton>
                        ) : (
                          <>
                            <GlassButton
                              onClick={() => setShowSoftConfirm(false)}
                              variant="ghost"
                              className="w-full sm:w-auto"
                            >
                              {t('settings.users.cancel')}
                            </GlassButton>
                            <GlassButton
                              onClick={() => {
                                softReset();
                                setShowSoftConfirm(false);
                                window.location.reload();
                              }}
                              className="w-full sm:w-auto"
                              style={{ backgroundColor: accentColor }}
                            >
                              {t('settings.danger.confirmReset')}
                            </GlassButton>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Hard Reset */}
                    <div className="bg-black/30 rounded-lg p-4 border border-red-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Trash2 className="w-5 h-5 text-red-500" />
                        <h4 className="text-white font-medium">{t('settings.danger.hardResetTitle')}</h4>
                      </div>
                      <p className="text-sm text-white/60 mb-2">
                        {t('settings.danger.hardResetDescription')}
                      </p>
                      <p className="text-sm text-red-400 mb-4">
                        {t('settings.danger.hardResetWarning')}
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {!showHardConfirm ? (
                          <GlassButton
                            onClick={() => setShowHardConfirm(true)}
                            variant="danger"
                            className="w-full sm:w-auto"
                          >
                            {t('settings.danger.factoryReset')}
                          </GlassButton>
                        ) : (
                          <>
                            <GlassButton
                              onClick={() => setShowHardConfirm(false)}
                              variant="ghost"
                              className="w-full sm:w-auto"
                            >
                              {t('settings.users.cancel')}
                            </GlassButton>
                            <GlassButton
                              onClick={() => {
                                hardReset();
                                setShowHardConfirm(false);
                                window.location.reload();
                              }}
                              variant="danger"
                              className="w-full sm:w-auto"
                            >
                              {t('settings.danger.deleteEverything')}
                            </GlassButton>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        )}
      </div>
    );
  };

  return (
    <AppTemplate
      sidebar={settingsSidebar}
      content={content}
      activeItem={activeSection}
      onItemClick={setActiveSection}
      contentClassName="overflow-y-auto"
    />
  );
}

import { AppMenuConfig } from '../types';

export const settingsMenuConfig: AppMenuConfig = {
  menus: ['File', 'Edit', 'View', 'Window', 'Help'],
  items: {
    'File': [
      { label: 'Close Window', labelKey: 'menubar.items.closeWindow', shortcut: '⌘W', action: 'close-window' }
    ],
    'View': [
      { label: 'General', labelKey: 'settings.sidebar.general', action: 'view-general' },
      { label: 'Appearance', labelKey: 'settings.sidebar.appearance', action: 'view-appearance' },
      { label: 'Display', labelKey: 'settings.sidebar.display', action: 'view-display' }
    ]
  }
};