import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kome.app',
  appName: 'Kome',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
