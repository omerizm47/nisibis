import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** TalkBack ya da VoiceOver açık mı? */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((v) => {
      if (active) setOn(v);
    });
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  return on;
}
