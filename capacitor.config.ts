import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.oneaddtwo.inkfolkclash',
  appName: 'Inkfolk Clash',
  webDir: 'dist',
  backgroundColor: '#F3ECE0',
  server: {
    androidScheme: 'https',
  },
  ios: {
    contentInset: 'never',
    allowsLinkPreview: false,
    scrollEnabled: false,
  },
  android: {
    backgroundColor: '#F3ECE0',
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
};

export default config;