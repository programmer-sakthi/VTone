// hooks/useVideoAvailability.ts
import { useState, useEffect } from 'react';

const useVideoAvailability = (uri: string) => {
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let didCancel = false;
    (async () => {
      try {
        const response = await fetch(uri, { method: 'HEAD' });
        const contentType = response.headers.get('Content-Type') || '';
        if (!didCancel) {
          setAvailable(contentType.startsWith('video/'));
        }
      } catch {
        if (!didCancel) setAvailable(false);
      }
    })();
    return () => {
      didCancel = true;
    };
  }, [uri]);

  return available;
};

export default useVideoAvailability;
