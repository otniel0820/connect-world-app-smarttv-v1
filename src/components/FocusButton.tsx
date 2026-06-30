import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import './FocusButton.css';

interface Props {
  children: ReactNode;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  focusKey?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  style?: CSSProperties;
  className?: string;
  onFocus?: () => void;
}

export function FocusButton({
  children,
  onPress,
  variant = 'primary',
  focusKey,
  autoFocus,
  disabled,
  style,
  className,
  onFocus,
}: Props) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey,
    focusable: !disabled,
    onEnterPress: () => {
      if (!disabled) onPress();
    },
    onFocus: () => {
      ref.current?.scrollIntoView({ block: 'nearest' });
      onFocus?.();
    },
  });

  useEffect(() => {
    if (autoFocus) focusSelf();
  }, [autoFocus, focusSelf]);

  return (
    <div
      ref={ref}
      className={`focus-btn focus-btn--${variant} ${focused ? 'is-focused' : ''} ${
        disabled ? 'is-disabled' : ''
      } ${className ?? ''}`}
      style={style}
      onClick={() => !disabled && onPress()}
      role="button"
    >
      {children}
    </div>
  );
}
