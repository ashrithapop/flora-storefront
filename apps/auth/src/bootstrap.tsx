// Standalone entry. The shell loads ./App directly and never runs this file.
import '@flora/ui/base.css';

import { basePaths } from '@flora/contracts';
import { endSession } from '@flora/store';
import { StandaloneApp } from '@flora/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Without the shell there is no Log out button, and these pages are only for
// guests. In development, log out on each refresh so the pages stay available.
if (import.meta.env.DEV) endSession();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StandaloneApp name="Log in" basePath={basePaths.auth}>
      <App />
    </StandaloneApp>
  </StrictMode>,
);
