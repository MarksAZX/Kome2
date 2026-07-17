import { useState, useEffect } from 'react';
import { subscribeToSync } from '../db';

export function useLiveQuery<T>(querier: () => T | Promise<T>, deps: any[] = []): T | undefined {
  const [data, setData] = useState<T>();

  useEffect(() => {
    let mounted = true;
    
    const update = async () => {
      try {
        const result = await querier();
        if (mounted) {
          setData(result);
        }
      } catch (e) {
        console.error("useLiveQuery error:", e);
      }
    };

    update();
    const unsub = subscribeToSync(update);
    
    return () => {
      mounted = false;
      unsub();
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  return data;
}
