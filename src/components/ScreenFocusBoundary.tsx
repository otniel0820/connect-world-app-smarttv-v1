import type { ReactNode } from 'react';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';

type Direction = 'up' | 'down' | 'left' | 'right';

interface Props {
  focusKey?: string;
  className?: string;
  directions?: Direction[];
  children: ReactNode;
}

export function ScreenFocusBoundary({ focusKey: fk, className, directions, children }: Props) {
  const { ref, focusKey } = useFocusable({
    focusKey: fk,
    trackChildren: true,
    saveLastFocusedChild: true,
    isFocusBoundary: true,
    focusBoundaryDirections: directions,
  });
  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </FocusContext.Provider>
  );
}
