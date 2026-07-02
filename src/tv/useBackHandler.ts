import { useEffect } from 'react';
import { pushBackHandler } from './keys';

export function useBackHandler(handler: () => boolean, deps: unknown[] = []): void {
  useEffect(() => {
    const remove = pushBackHandler(handler);
    return remove;
  }, deps);
}
