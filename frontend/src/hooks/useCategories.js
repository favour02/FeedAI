import { useEffect, useState } from 'react';
import { categoriesApi } from '../services/api.js';

const FALLBACK = ['Data Structures', 'Functions', 'Control Flow', 'Strings', 'File Handling', 'Algorithms'];

export default function useCategories() {
  const [categories, setCategories] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    categoriesApi.list()
      .then((cs) => {
        if (!alive) return;
        const names = cs.map((c) => c.name);
        setCategories(names.length ? names : FALLBACK);
      })
      .catch(() => alive && setCategories(FALLBACK))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  return { categories, loading };
}
