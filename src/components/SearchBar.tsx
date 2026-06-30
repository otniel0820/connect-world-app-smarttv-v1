import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useEffect, useRef } from 'react';
import './SearchBar.css';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  focusKey?: string;
  autoFocus?: boolean;
}

export function SearchBar({ value, onChange, placeholder = 'Buscar…', focusKey, autoFocus }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { ref, focused, focusSelf } = useFocusable({
    focusKey,
    onEnterPress: () => inputRef.current?.focus(),
    onFocus: () => ref.current?.scrollIntoView({ block: 'nearest' }),
  });

  useEffect(() => {
    if (autoFocus) focusSelf();
  }, [autoFocus, focusSelf]);

  return (
    <div
      ref={ref}
      className={`searchbar ${focused ? 'is-focused' : ''}`}
      onClick={() => inputRef.current?.focus()}
    >
      <span className="searchbar-icon">⌕</span>
      <input
        ref={inputRef}
        className="searchbar-input"
        type="text"
        value={value}
        placeholder={placeholder}
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
