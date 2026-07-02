import { useEffect, useState } from 'react';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { FocusTextField } from './FocusTextField';
import { FocusButton } from './FocusButton';
import { useBackHandler } from '@/tv/useBackHandler';
import './ParentalPinModal.css';

type Mode = 'create' | 'verify';

interface Props {
  mode: Mode;
  expectedPin?: string;
  onSuccess: (pin: string) => void;
  onCancel: () => void;
}

export function ParentalPinModal({ mode, expectedPin, onSuccess, onCancel }: Props) {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { ref, focusKey, focusSelf } = useFocusable({
    trackChildren: true,
    saveLastFocusedChild: true,
    isFocusBoundary: true,
  });

  useEffect(() => {
    focusSelf();
  }, [focusSelf]);

  useBackHandler(() => {
    onCancel();
    return true;
  }, [onCancel]);

  function submit() {
    setError(null);
    if (!/^\d{4}$/.test(pin)) {
      setError('El PIN debe tener 4 dígitos.');
      return;
    }
    if (mode === 'create') {
      if (pin !== confirm) {
        setError('Los PIN no coinciden.');
        return;
      }
      onSuccess(pin);
    } else {
      if (pin !== expectedPin) {
        setError('PIN incorrecto.');
        return;
      }
      onSuccess(pin);
    }
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="modal-backdrop">
        <div className="modal" ref={ref}>
          <h2 className="modal-title">
            {mode === 'create' ? 'Crear PIN parental' : 'Ingresá tu PIN'}
          </h2>
          <FocusTextField
            label="PIN (4 dígitos)"
            type="password"
            value={pin}
            onChange={(v) => setPin(v.replace(/\D/g, '').slice(0, 4))}
            focusKey="PIN_1"
          />
          {mode === 'create' && (
            <FocusTextField
              label="Confirmar PIN"
              type="password"
              value={confirm}
              onChange={(v) => setConfirm(v.replace(/\D/g, '').slice(0, 4))}
              focusKey="PIN_2"
            />
          )}
          {error && <div className="login-error">{error}</div>}
          <div className="modal-actions">
            <FocusButton onPress={submit}>Aceptar</FocusButton>
            <FocusButton variant="ghost" onPress={onCancel}>
              Cancelar
            </FocusButton>
          </div>
        </div>
      </div>
    </FocusContext.Provider>
  );
}
