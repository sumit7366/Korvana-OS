import { useState, useEffect } from 'react';

export type DeviceMode = 'mobile' | 'tablet' | 'desktop';

function getDeviceMode(width: number): DeviceMode {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

export function useDeviceMode() {
  const [mode, setMode] = useState<DeviceMode>(() => getDeviceMode(window.innerWidth));
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setWindowSize({ width, height });
      setMode(getDeviceMode(width));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    deviceMode: mode,
    isMobile: mode === 'mobile',
    isTablet: mode === 'tablet',
    isDesktop: mode === 'desktop',
    windowSize,
  };
}
