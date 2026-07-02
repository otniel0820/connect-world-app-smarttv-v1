import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import type { ContentItem } from '@/types/models';
import { ContentCard } from './ContentCard';
import { FocusButton } from './FocusButton';
import './PosterGrid.css';

interface Props {
  items: ContentItem[];
  groupKey: string;
  variant?: 'poster' | 'channel';
  hasMore?: boolean;
  onLoadMore?: () => void;
  emptyLabel?: string;
  onItemFocus?: (id: string) => void;
}

export function PosterGrid(props: Props) {
  if (props.items.length === 0) {
    return <div className="grid-empty">{props.emptyLabel ?? 'No hay resultados.'}</div>;
  }
  return <PosterGridInner {...props} />;
}

function PosterGridInner({
  items,
  groupKey,
  variant = 'poster',
  hasMore,
  onLoadMore,
  onItemFocus,
}: Props) {
  const { ref, focusKey } = useFocusable({
    focusKey: groupKey,
    trackChildren: true,
    saveLastFocusedChild: true,
    isFocusBoundary: true,
    focusBoundaryDirections: ['left', 'right', 'down'],
  });

  return (
    <FocusContext.Provider value={focusKey}>
      <div className={`poster-grid poster-grid--${variant}`} ref={ref}>
        {items.map((item) => (
          <ContentCard
            key={item.id}
            item={item}
            variant={variant}
            focusKey={`${groupKey}_${item.id}`}
            onFocus={onItemFocus ? (it) => onItemFocus(it.id) : undefined}
          />
        ))}
        {hasMore && onLoadMore && (
          <div className="grid-more">
            <FocusButton variant="secondary" onPress={onLoadMore} focusKey={`${groupKey}_more`}>
              Cargar más
            </FocusButton>
          </div>
        )}
      </div>
    </FocusContext.Provider>
  );
}
