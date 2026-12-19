import { useCallback, useEffect, useState } from 'react';

const getRemainingSeconds = (expiresAt: number | null): number => {
  if (!expiresAt) return 0;
  const diff = Math.ceil((expiresAt - Date.now()) / 1000);
  return diff > 0 ? diff : 0;
};

export const useCoolDown = (key: string, seconds: number) => {
  const [expiresAt, setExpiresAt] = useState<number | null>(() => {
    const saved = localStorage.getItem(key);
    if (!saved) return null;

    const parsed = Number(saved);
    if (Number.isNaN(parsed) || parsed <= Date.now()) {
      localStorage.removeItem(key);
      return null;
    }

    return parsed;
  });

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getRemainingSeconds(expiresAt),
  );

  const start = useCallback(() => {
    const targetTime = Date.now() + seconds * 1000;
    localStorage.setItem(key, targetTime.toString());
    setExpiresAt(targetTime);
    setSecondsLeft(seconds);
  }, [key, seconds]);

  useEffect(() => {
    if (!expiresAt) return;

    const timer = setInterval(() => {
      const remaining = getRemainingSeconds(expiresAt);
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        localStorage.removeItem(key);
        setExpiresAt(null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt, key]);

  return {
    start,
    secondsLeft,
    isActive: secondsLeft > 0,
  };
};
