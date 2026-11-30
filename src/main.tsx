import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

if ('serviceWorker' in navigator) {
  const scheduleSw = () => {
    window.setTimeout(() => {
      import('virtual:pwa-register')
        .then(({ registerSW }) => {
          registerSW({ immediate: false });
        })
        .catch(() => undefined);
    }, 1800);
  };

  if (document.readyState === 'complete') {
    scheduleSw();
  } else {
    window.addEventListener('load', scheduleSw, { once: true });
  }
}
