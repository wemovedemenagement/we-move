import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {prepareInitialPublicPage} from './initialPublicPage';
import './index.css';

async function start() {
  const root = document.getElementById('root')!;
  let initialPage;
  try {
    initialPage = await prepareInitialPublicPage(window.location.pathname);
  } catch {
    // Keep the prerendered public page and its native links usable if a page
    // chunk is unavailable. Never replace that content with a loading screen.
    if (root.hasChildNodes()) {
      console.warn('La page reste accessible ; rechargez-la pour rétablir les fonctions interactives.');
      return;
    }
  }
  createRoot(root).render(<StrictMode><App initialPage={initialPage} /></StrictMode>);
}

void start();
