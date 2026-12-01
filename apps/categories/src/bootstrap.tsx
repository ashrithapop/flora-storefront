// Standalone entry. The shell loads ./App directly and never runs this file.
import '@flora/ui/base.css';

import { basePaths } from '@flora/contracts';
import { StandaloneApp } from '@flora/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StandaloneApp name="Categories" basePath={basePaths.categories}>
      <App />
    </StandaloneApp>
  </StrictMode>,
);
