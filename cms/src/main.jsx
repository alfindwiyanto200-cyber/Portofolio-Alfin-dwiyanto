import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

async function start() {
  // Dev-only fake GitHub API (VITE_MOCK=1). Removed from production builds.
  if (import.meta.env.DEV && import.meta.env.VITE_MOCK) await import('./dev-mock.js');

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

start();
