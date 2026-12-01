// Standalone entry. The shell loads ./App directly and never runs this file.
import '@flora/ui/base.css';

import { basePaths } from '@flora/contracts';
import { startSession } from '@flora/store';
import { StandaloneApp, standaloneUser } from '@flora/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Login is in another app, so use a sample customer. Vite removes this from
// production builds.
if (import.meta.env.DEV) startSession(standaloneUser);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StandaloneApp name="My Profile" basePath={basePaths.profile}>
      <App />
    </StandaloneApp>
  </StrictMode>,
);
