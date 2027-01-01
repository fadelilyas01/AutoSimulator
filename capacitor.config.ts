/**
 * Configuration Capacitor pour empaqueter l'application en natif iOS & Android.
 * Installation:
 *   npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
 *   npm run build && npx cap add ios && npx cap add android && npx cap sync
 */
const config = {
  appId: 'ca.autoecole.simulator',
  appName: 'Auto-École QC ON',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'automatic',
  },
};

export default config;
