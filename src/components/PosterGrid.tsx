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
}

export function PosterGrid({
  items,
  groupKey,
  variant = 'poster',
  hasMore,
  onLoadMore,
  emptyLabel = 'No hay resultados.',
}: Props) {
  const { ref, focusKey } = useFocusable({
    focusKey: groupKey,
    trackChildren: true,
    saveLastFocusedChild: true,
  });

  if (items.length === 0) {
    return <div className="grid-empty">{emptyLabel}</div>;
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div className={`poster-grid poster-grid--${variant}`} ref={ref}>
        {items.map((item) => (
          <ContentCard
            key={item.id}
            item={item}
            variant={variant}
            focusKey={`${groupKey}_${item.id}`}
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
