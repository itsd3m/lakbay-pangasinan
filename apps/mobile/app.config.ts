import type { ExpoConfig } from 'expo/config';

/**
 * EXPO_PUBLIC_API_URL is baked into the JavaScript bundle at build time.
 * In development it can be left empty: the app reaches the API on the same computer
 * that runs Metro (see src/api.ts). Production builds must set it (eas.json does).
 */
/** Your Expo project ID (from `npx eas-cli init`). Not a secret. */
const EAS_PROJECT_ID = '';

const config: ExpoConfig = {
  name: 'Lakbay Pangasinan',
  slug: 'lakbay-pangasinan',
  scheme: 'lakbaypangasinan',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  backgroundColor: '#F5F7FB',
  ios: {
    bundleIdentifier: 'ph.lakbaypangasinan.app',
    supportsTablet: true,
    buildNumber: '1',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: 'ph.lakbaypangasinan.app',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#1E3A64',
    },
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-image',
    '@react-native-community/datetimepicker',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#F5F7FB',
      },
    ],
    ['expo-status-bar', {}],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      // Links this app to your Expo account. Paste the ID that `eas init` prints into EAS_PROJECT_ID at the top of this file.
      projectId: process.env.EAS_PROJECT_ID || EAS_PROJECT_ID || undefined,
    },
  },
};

export default config;
