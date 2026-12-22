import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Loads data from an API path and gives back a reload function
export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true; // ignore answers that arrive after the path has changed
    api(path)
      .then((result) => { if (current) { setData(result); setError(''); } })
      .catch((err) => { if (current) setError(err.message); });
    return () => { current = false; };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}
