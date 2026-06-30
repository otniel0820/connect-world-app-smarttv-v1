import { useEffect, useState } from 'react';

// Devuelve el valor tras `delay` ms sin cambios (búsqueda con debounce, 300ms por defecto).
export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
