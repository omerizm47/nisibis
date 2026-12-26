import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Dakikada bir ve uygulamaya her dönüşte tazelenen şimdiki zaman (epoch ms). */
export function useNow(): number {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 60_000);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') tick();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);

  return now;
}
