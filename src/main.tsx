import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { trackInputModality } from '@mirai-code-dev/ui';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@/styles/index.css';
import { Providers } from '@/providers/providers';

trackInputModality();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers />
  </StrictMode>,
);
