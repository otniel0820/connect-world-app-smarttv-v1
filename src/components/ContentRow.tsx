import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import type { ContentItem } from '@/types/models';
import { ContentCard } from './ContentCard';
import './ContentRow.css';

interface Props {
  title: string;
  items: ContentItem[];
  rowKey: string;
  variant?: 'poster' | 'channel';
  onItemFocus?: (item: ContentItem) => void;
}

export function ContentRow(props: Props) {
  if (props.items.length === 0) return null;
  return <ContentRowInner {...props} />;
}

function ContentRowInner({ title, items, rowKey, variant = 'poster', onItemFocus }: Props) {
  const { ref, focusKey } = useFocusable({
    focusKey: rowKey,
    trackChildren: true,
    saveLastFocusedChild: true,
    isFocusBoundary: true,
    focusBoundaryDirections: ['left', 'right'],
  });

  return (
    <FocusContext.Provider value={focusKey}>
      <section className="content-row" ref={ref}>
        <h2 className="content-row-title">{title}</h2>
        <div className="content-row-scroller">
          {items.map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              variant={variant}
              focusKey={`${rowKey}_${item.id}`}
              onFocus={onItemFocus}
            />
          ))}
        </div>
      </section>
    </FocusContext.Provider>
  );
}
