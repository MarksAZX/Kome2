import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.komedev.kome_',
  appName: 'Kome',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
