import { useEffect, useState } from 'react';
import { categoriesApi } from '../services/api.js';

// Sorted alphabetically to match what the backend returns —
// prevents a visible reorder when the API response replaces the fallback.
const FALLBACK = [
  'Functions in Python',
  'Introduction',
  'Object Oriented Programming in Python',
  'Python File Processing Operations',
  'Python Program Control',
  'Python Statements Construction',
  'Strings, Lists, Tuple and Dictionaries',
];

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
