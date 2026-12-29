declare module 'swiper/css';
declare module 'swiper/css/pagination';

interface TelegramWebApp {
  readonly isFullscreen: boolean;
  readonly platform: string;
  ready(): void;
  expand(): void;
  initData: string;
  setHeaderColor(color: string): void;
  requestFullscreen(): void;
  isVersionAtLeast(version: string): boolean;
}

interface Window {
  Telegram?: {
    WebApp: TelegramWebApp;
  };
}
