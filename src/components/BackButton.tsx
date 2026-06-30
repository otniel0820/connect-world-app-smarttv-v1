import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import './BackButton.css';

interface Props {
  onBack: () => void;
  focusKey?: string;
}

// Botón Atrás visible (además del botón Back del control remoto).
export function BackButton({ onBack, focusKey }: Props) {
  const { ref, focused } = useFocusable({
    focusKey,
    onEnterPress: onBack,
    onFocus: () => ref.current?.scrollIntoView({ block: 'nearest' }),
  });
  return (
    <div
      ref={ref}
      className={`back-btn ${focused ? 'is-focused' : ''}`}
      onClick={onBack}
      role="button"
      aria-label="Atrás"
    >
      <span className="back-btn-arrow">‹</span>
      <span className="back-btn-label">Atrás</span>
    </div>
  );
}
