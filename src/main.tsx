import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyBusinessDemoSeed, ensureDemoInboxPreview, registerDemoDevHelpers } from './lib/demoSeed';

applyBusinessDemoSeed();
ensureDemoInboxPreview();
registerDemoDevHelpers();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
