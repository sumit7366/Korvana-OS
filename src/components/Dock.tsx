import { Trash, Trash2, LayoutGrid } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect, useMemo, useRef, memo } from 'react';
import type { WindowState } from '../hooks/useWindowManager';
import { useThemeColors } from '../hooks/useThemeColors';
import { useAppContext } from './AppContext';
import { useFileSystem } from './FileSystemContext';
import { useI18n } from '../i18n/index';
import { cn } from './ui/utils';
import { getDockApps } from '../config/appRegistry';
import { AppIcon } from './ui/AppIcon';

interface DockProps {
  onOpenApp: (appType: string, data?: any) => void;
  onRestoreWindow: (windowId: string) => void;
  onFocusWindow: (windowId: string) => void;
  onOpenApps?: () => void;
  windows: WindowState[];
}

function DockComponent({ onOpenApp, onRestoreWindow, onFocusWindow, onOpenApps, windows }: DockProps) {
  const { t } = useI18n();
  const { blurStyle } = useThemeColors();
  const {
    reduceMotion,
    disableShadows,
    disableGradients,
    accentColor,
    devMode,
    dockPosition,
    dockSize,
    dockMagnification,
    dockAutoHide,
    dockShowIndicators,
  } = useAppContext();

  const isHorizontal = dockPosition === 'bottom' || dockPosition === 'top';
  const [isDockHovered, setIsDockHovered] = useState(false);
  const [mousePos, setMousePos] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const { getNodeAtPath, homePath, installedApps } = useFileSystem();
  const trashNode = getNodeAtPath(`${homePath}/.Trash`);
  const isTrashEmpty = !trashNode?.children || trashNode.children.length === 0;

  const [shouldHide, setShouldHide] = useState(false);

  const visibleApps = useMemo(() => {
    const apps = getDockApps(installedApps);
    if (devMode && installedApps.has('dev-center')) {
      // DevCenter is already in the registry
    }
    return apps;
  }, [installedApps, devMode]);

  const windowsByApp = useMemo(() => {
    const map: Record<string, WindowState[]> = {};
    windows.forEach(w => {
      const appType = w.id.split('-')[0];
      if (!map[appType]) map[appType] = [];
      map[appType].push(w);
    });
    return map;
  }, [windows]);

  const hasIntersection = useMemo(() => {
    return windows.some(w => w.isMaximized && !w.isMinimized);
  }, [windows]);

  useEffect(() => {
    setShouldHide(hasIntersection);
  }, [hasIntersection]);

  const handleAppClick = (appId: string, e: React.MouseEvent) => {
    const appWindows = windowsByApp[appId] || [];

    if (e.altKey) {
      onOpenApp(appId);
      return;
    }

    if (appWindows.length === 0) {
      onOpenApp(appId);
    } else {
      const minimizedWindows = appWindows.filter(w => w.isMinimized);
      const visibleWindows = appWindows.filter(w => !w.isMinimized);

      const globalTopWindow = windows.reduce((max, w) => w.zIndex > max.zIndex ? w : max, windows[0]);
      const isAppFocused = globalTopWindow && globalTopWindow.id.startsWith(appId);

      if (minimizedWindows.length > 0 && (isAppFocused || visibleWindows.length === 0)) {
        const toRestore = minimizedWindows.reduce((max, w) => w.zIndex > max.zIndex ? w : max, minimizedWindows[0]);
        onRestoreWindow(toRestore.id);
        return;
      }

      if (visibleWindows.length > 0) {
        const topWindow = visibleWindows.reduce((max, w) => w.zIndex > max.zIndex ? w : max, visibleWindows[0]);
        onFocusWindow(topWindow.id);
      }
    }
  };

  // Continuous macOS-style magnification curve based on cursor distance
  const getIconSize = (id: string): number => {
    if (reduceMotion || dockMagnification <= 1 || mousePos === null) {
      return dockSize;
    }
    const el = itemRefs.current[id];
    if (!el) return dockSize;
    const rect = el.getBoundingClientRect();
    const center = isHorizontal ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
    const distance = Math.abs(mousePos - center);
    const radius = dockSize * 3.2; // Smooth wave spread over ~3 icons each side
    if (distance >= radius) return dockSize;
    const normalized = Math.cos((distance / radius) * (Math.PI / 2)); // 1 at center -> 0 at edge
    const smooth = normalized * normalized;
    const extra = dockSize * (dockMagnification - 1);
    return dockSize + extra * smooth;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setMousePos(isHorizontal ? e.clientX : e.clientY);
  };

  const handleMouseLeave = () => {
    setIsDockHovered(false);
    setMousePos(null);
    setHoveredId(null);
  };

  const containerPosClass =
    dockPosition === 'bottom'
      ? 'fixed bottom-2.5 left-1/2 -translate-x-1/2 z-9998'
      : dockPosition === 'top'
      ? 'fixed top-8 left-1/2 -translate-x-1/2 z-9998'
      : dockPosition === 'right'
      ? 'fixed right-2.5 top-1/2 -translate-y-1/2 z-9998'
      : 'fixed left-2.5 top-1/2 -translate-y-1/2 z-9998';

  const tooltipPosClass =
    dockPosition === 'bottom'
      ? 'bottom-full mb-3 left-1/2 -translate-x-1/2'
      : dockPosition === 'top'
      ? 'top-full mt-3 left-1/2 -translate-x-1/2'
      : dockPosition === 'right'
      ? 'right-full mr-3 top-1/2 -translate-y-1/2'
      : 'left-full ml-3 top-1/2 -translate-y-1/2';

  const dockBg = 'rgba(26, 26, 28, 0.58)';

  return (
    <div
      className={containerPosClass}
      onMouseEnter={() => setIsDockHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        id="dock-main"
        className={cn(
          'rounded-2xl px-2 py-1.5 border border-white/15 backdrop-blur-2xl',
          !disableShadows && 'shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
        )}
        style={{ background: dockBg, ...blurStyle }}
        initial={{ opacity: 0, y: 12 }}
        animate={{
          opacity: shouldHide || (dockAutoHide && !isDockHovered) ? 0.08 : 1,
          y: dockAutoHide && !isDockHovered && dockPosition === 'bottom' ? 48 : 0,
        }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        <div
          className={cn(
            'flex gap-1.5',
            dockPosition === 'bottom'
              ? 'flex-row items-end'
              : dockPosition === 'top'
              ? 'flex-row items-start'
              : dockPosition === 'right'
              ? 'flex-col items-end'
              : 'flex-col items-start'
          )}
          style={isHorizontal ? { height: dockSize + 4 } : { width: dockSize + 4 }}
        >
          {/* Applications Launcher Icon */}
          {onOpenApps && (() => {
            const size = getIconSize('__apps__');
            return (
              <button
                ref={(el) => { itemRefs.current['__apps__'] = el; }}
                aria-label="Applications"
                className={cn(
                  'relative shrink-0 rounded-xl flex items-center justify-center text-white border border-white/15 bg-linear-to-br from-slate-700/90 to-slate-900/90 transition-[width,height] duration-75 ease-out',
                  !disableShadows && 'shadow-md'
                )}
                style={{ width: size, height: size }}
                onMouseEnter={() => setHoveredId('__apps__')}
                onMouseLeave={() => setHoveredId(null)}
                onClick={onOpenApps}
              >
                <LayoutGrid style={{ width: size * 0.52, height: size * 0.52 }} className="text-white" />
                {hoveredId === '__apps__' && (
                  <div
                    className={cn(
                      'absolute px-2.5 py-1 bg-neutral-900/90 backdrop-blur-md text-white text-xs rounded-lg whitespace-nowrap border border-white/15 pointer-events-none shadow-lg',
                      tooltipPosClass
                    )}
                  >
                    Applications
                  </div>
                )}
              </button>
            );
          })()}

          {/* App Icons */}
          {visibleApps.map((app) => {
            const appWindows = windowsByApp[app.id] || [];
            const hasWindows = appWindows.length > 0;
            const windowCount = appWindows.length;
            const appName = app.nameKey ? t(app.nameKey) : app.name;
            const size = getIconSize(app.id);

            return (
              <div
                key={app.id}
                className={cn('flex items-end gap-1.5', isHorizontal ? 'flex-row' : 'flex-col items-center')}
              >
                {app.id === 'terminal' && (
                  <div
                    className={cn(
                      'bg-white/20 shrink-0 self-center',
                      isHorizontal ? 'w-px mx-0.5' : 'h-px my-0.5'
                    )}
                    style={isHorizontal ? { height: dockSize * 0.72 } : { width: dockSize * 0.72 }}
                  />
                )}

                <button
                  ref={(el) => { itemRefs.current[app.id] = el; }}
                  aria-label={appName}
                  className="relative shrink-0 group flex items-center justify-center transition-[width,height] duration-75 ease-out active:scale-95"
                  style={{ width: size, height: size }}
                  onMouseEnter={() => setHoveredId(app.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={(e) => handleAppClick(app.id, e)}
                >
                  <AppIcon
                    app={app}
                    size="md"
                    className={cn(
                      'w-full! h-full! rounded-[22%]',
                      !disableShadows && 'shadow-md'
                    )}
                    showIcon={true}
                  />

                  {dockShowIndicators && hasWindows && (
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex gap-0.5 z-10">
                      {Array.from({ length: Math.min(windowCount, 3) }).map((_, i) => {
                        const visibleCount = appWindows.filter(w => !w.isMinimized).length;
                        const isVisibleDot = i < visibleCount;
                        return (
                          <div
                            key={i}
                            className={`w-1 h-1 rounded-full ${isVisibleDot ? '' : 'bg-white/70'}`}
                            style={isVisibleDot ? {
                              backgroundColor: accentColor,
                              boxShadow: `0 0 4px ${accentColor}`,
                            } : undefined}
                          />
                        );
                      })}
                    </div>
                  )}

                  {hoveredId === app.id && (
                    <div
                      className={cn(
                        'absolute px-2.5 py-1 bg-neutral-900/90 backdrop-blur-md text-white text-xs rounded-lg whitespace-nowrap border border-white/15 pointer-events-none shadow-lg',
                        tooltipPosClass
                      )}
                    >
                      {appName}
                      {hasWindows && ` (${windowCount})`}
                    </div>
                  )}
                </button>
              </div>
            );
          })}

          {/* Separator */}
          <div
            className={cn(
              'bg-white/20 shrink-0 self-center',
              isHorizontal ? 'w-px mx-0.5' : 'h-px my-0.5'
            )}
            style={isHorizontal ? { height: dockSize * 0.72 } : { width: dockSize * 0.72 }}
          />

          {/* Trash Icon */}
          {(() => {
            const size = getIconSize('__trash__');
            return (
              <button
                ref={(el) => { itemRefs.current['__trash__'] = el; }}
                aria-label={t('fileManager.places.trash')}
                className={cn(
                  'relative shrink-0 rounded-[22%] flex items-center justify-center text-white border border-white/10 transition-[width,height] duration-75 ease-out active:scale-95',
                  !disableShadows && 'shadow-md',
                  !disableGradients && 'bg-linear-to-br from-gray-600/90 to-gray-900/90'
                )}
                style={{
                  width: size,
                  height: size,
                  ...(disableGradients ? { backgroundColor: '#374151' } : {}),
                }}
                onMouseEnter={() => setHoveredId('__trash__')}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onOpenApp('finder', { path: `${homePath}/.Trash` })}
              >
                {isTrashEmpty ? (
                  <Trash style={{ width: size * 0.5, height: size * 0.5 }} />
                ) : (
                  <Trash2 style={{ width: size * 0.5, height: size * 0.5 }} />
                )}
                {hoveredId === '__trash__' && (
                  <div
                    className={cn(
                      'absolute px-2.5 py-1 bg-neutral-900/90 backdrop-blur-md text-white text-xs rounded-lg whitespace-nowrap border border-white/15 pointer-events-none shadow-lg',
                      tooltipPosClass
                    )}
                  >
                    {t('fileManager.places.trash')}
                  </div>
                )}
              </button>
            );
          })()}
        </div>
      </motion.div>
    </div>
  );
}

export const Dock = memo(DockComponent);
