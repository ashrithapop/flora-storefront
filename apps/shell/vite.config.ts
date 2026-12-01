import { defineShellConfig } from '../../vite.shared.ts';

export default defineShellConfig(3000, [
  {
    name: 'flora_home',
    envKey: 'VITE_HOME_REMOTE_URL',
    defaultUrl: 'http://localhost:3001/remoteEntry.js',
  },
  {
    name: 'flora_categories',
    envKey: 'VITE_CATEGORIES_REMOTE_URL',
    defaultUrl: 'http://localhost:3002/remoteEntry.js',
  },
  {
    name: 'flora_profile',
    envKey: 'VITE_PROFILE_REMOTE_URL',
    defaultUrl: 'http://localhost:3003/remoteEntry.js',
  },
  {
    name: 'flora_checkout',
    envKey: 'VITE_CHECKOUT_REMOTE_URL',
    defaultUrl: 'http://localhost:3004/remoteEntry.js',
  },
  {
    name: 'flora_auth',
    envKey: 'VITE_AUTH_REMOTE_URL',
    defaultUrl: 'http://localhost:3005/remoteEntry.js',
  },
]);
