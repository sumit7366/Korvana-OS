import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.korvanaos.launcher',
  appName: 'Korvana OS Launcher',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
