import { useEffect } from 'react';
import { pushBackHandler } from './keys';

// Registra un handler de Back mientras el componente está montado.
// `handler` devuelve true si consume el evento (impide que suba en la pila).
export function useBackHandler(handler: () => boolean, deps: unknown[] = []): void {
  useEffect(() => {
    const remove = pushBackHandler(handler);
    return remove;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
