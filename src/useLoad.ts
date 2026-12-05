import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Loads data from the API when the page opens. Call reload() after saving something.
export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    api<T>(path)
      .then((result) => {
        setData(result);
        setError('');
      })
      .catch((err) => setError(err.message));
  }, [path]);

  useEffect(reload, [reload]);
  return { data, error, reload };
}
