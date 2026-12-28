import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/index.ts';
import { ErrorBoundary } from './components/ErrorBoundary';

if (import.meta.env.DEV) {
  import('eruda').then((Eruda) => Eruda.default.init());
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  window.location.reload();
});

const webApp = window.Telegram?.WebApp;

if (webApp) {
  document.body.classList.add('telegram-mini-app');
  webApp.ready();

  if (webApp.platform === 'ios' || webApp.platform === 'android') {
    webApp.setHeaderColor('bg_color');

    if (webApp.isVersionAtLeast('8.0')) {
      if (!webApp.isFullscreen) {
        webApp.requestFullscreen();
      }
    } else {
      webApp.expand();
    }
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </ErrorBoundary>,
);
