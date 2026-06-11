import { useState, useEffect } from 'react';
import { store } from '@/store';

let revision = 0;

export function useStore() {
  const [, setRev] = useState(0);

  useEffect(() => {
    const unsub = store.subscribe(() => {
      revision++;
      setRev(revision);
    });
    return () => { unsub(); };
  }, []);

  return store;
}
