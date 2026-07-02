import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useRef, type ReactNode } from 'react';
import './FocusTextField.css';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  type?: 'text' | 'password' | 'url';
  focusKey?: string;
  trailing?: ReactNode;
}

export function FocusTextField({
  value,
  onChange,
  placeholder,
  label,
  type = 'text',
  focusKey,
  trailing,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { ref, focused } = useFocusable({
    focusKey,
    onEnterPress: () => {
      const active = document.activeElement as HTMLElement | null;
      if (active && active !== inputRef.current) active.blur?.();
      inputRef.current?.focus();
    },
    onFocus: () => ref.current?.scrollIntoView({ block: 'nearest' }),
    onBlur: () => inputRef.current?.blur(),
  });

  return (
    <div className="field-wrap">
      {label && <span className="field-label">{label}</span>}
      <div
        ref={ref}
        className={`field ${focused ? 'is-focused' : ''}`}
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          className="field-input"
          type={type}
          value={value}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          onChange={(e) => onChange(e.target.value)}
        />
        {trailing}
      </div>
    </div>
  );
}
