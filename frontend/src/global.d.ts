declare module 'swiper/css';
declare module 'swiper/css/pagination';

interface TelegramWebApp {
  readonly isFullscreen: boolean;
  ready(): void;
  expand(): void;
  requestFullscreen(): void;
  isVersionAtLeast(version: string): boolean;
}

interface Window {
  Telegram?: {
    WebApp: TelegramWebApp;
  };
}
