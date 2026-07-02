import { useEffect, useRef, useState } from 'react';
import {
  FocusContext,
  useFocusable,
  setFocus,
  getCurrentFocusKey,
} from '@noriginmedia/norigin-spatial-navigation';
import { FocusButton } from './FocusButton';
import { useBackHandler } from '@/tv/useBackHandler';
import { exitApp } from '@/tv/keys';
import './ParentalPinModal.css';

export function ExitConfirmModal() {
  const [open, setOpen] = useState(false);
  const prevFocus = useRef<string | null>(null);
  const { ref, focusKey, focusSelf } = useFocusable({
    trackChildren: true,
    saveLastFocusedChild: true,
    isFocusBoundary: true,
  });

  function close() {
    setOpen(false);
    if (prevFocus.current) setFocus(prevFocus.current);
  }

  useBackHandler(() => {
    if (open) {
      close();
    } else {
      prevFocus.current = getCurrentFocusKey() ?? null;
      setOpen(true);
    }
    return true;
  }, [open]);

  useEffect(() => {
    if (open) focusSelf();
  }, [open, focusSelf]);

  if (!open) return null;

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="modal-backdrop">
        <div className="modal" ref={ref}>
          <h2 className="modal-title">¿Salir de Connect World?</h2>
          <p className="modal-text">¿Seguro que querés cerrar la aplicación?</p>
          <div className="modal-actions">
            <FocusButton variant="ghost" onPress={close} autoFocus>
              No, volver
            </FocusButton>
            <FocusButton onPress={exitApp}>Sí, salir</FocusButton>
          </div>
        </div>
      </div>
    </FocusContext.Provider>
  );
}
