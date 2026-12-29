import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X } from 'lucide-react';
import { getAllApps, type AppMetadata } from '../config/appRegistry';
import { useFileSystem } from './FileSystemContext';
import { AppIcon } from './ui/AppIcon';
import { useI18n } from '../i18n/index';

interface ApplicationsLauncherProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApp: (appId: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | AppMetadata['category']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'utilities', label: 'Utilities' },
  { id: 'media', label: 'Media' },
  { id: 'development', label: 'Development' },
  { id: 'system', label: 'System' },
];

export const ApplicationsLauncher: React.FC<ApplicationsLauncherProps> = ({
  isOpen,
  onClose,
  onOpenApp,
}) => {
  const { installedApps } = useFileSystem();
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | AppMetadata['category']>('all');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const apps = useMemo(() => {
    return getAllApps().filter((app) => {
      if (!app.isCore && !installedApps.has(app.id)) return false;
      if (category !== 'all' && app.category !== category) return false;
      if (search.trim()) {
        const name = (app.nameKey ? t(app.nameKey) : app.name).toLowerCase();
        return name.includes(search.trim().toLowerCase());
      }
      return true;
    });
  }, [installedApps, category, search, t]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          {/* Subtle backdrop */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

          {/* Floating macOS Applications Glass Window */}
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-3xl max-h-[75vh] flex flex-col rounded-3xl bg-slate-900/65 backdrop-blur-3xl border border-white/25 shadow-2xl text-white overflow-hidden"
          >
            {/* Search Header */}
            <div className="p-4 pb-3 border-b border-white/10 space-y-3">
              <div className="flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15">
                <Search className="w-4 h-4 text-white/60 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Applications"
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="p-0.5 rounded-full hover:bg-white/15 text-white/60"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                      category === cat.id
                        ? 'bg-white/25 text-white border border-white/30 shadow-sm'
                        : 'bg-white/5 text-white/70 hover:bg-white/15 border border-transparent'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Apps Grid */}
            <div className="flex-1 overflow-y-auto p-5">
              {apps.length === 0 ? (
                <div className="py-12 text-center text-sm text-white/50">
                  No applications found
                </div>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-5">
                  {apps.map((app) => {
                    const appName = app.nameKey ? t(app.nameKey) : app.name;
                    return (
                      <button
                        key={app.id}
                        onClick={() => {
                          onOpenApp(app.id);
                          onClose();
                        }}
                        className="flex flex-col items-center gap-2 group"
                      >
                        <div className="transition-transform duration-150 group-hover:scale-110 group-active:scale-95">
                          <AppIcon
                            app={app}
                            size="lg"
                          />
                        </div>
                        <span className="text-[11px] font-medium text-white/90 text-center truncate w-full">
                          {appName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
