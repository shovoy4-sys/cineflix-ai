import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Handle Adsgram and Telegram environment errors gracefully in web preview
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reasonStr = String(event.reason?.message || event.reason || '');
    if (
      event.reason?.name === 'AdsgramError' || 
      reasonStr.includes('AdsgramError') || 
      reasonStr.includes('Telegram environment') ||
      reasonStr.includes('launch parameters')
    ) {
      console.warn('Handled Adsgram non-Telegram environment notice:', event.reason);
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

