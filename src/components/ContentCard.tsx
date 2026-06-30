import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import type { ContentItem } from '@/types/models';
import './ContentCard.css';

interface Props {
  item: ContentItem;
  focusKey?: string;
  onFocus?: (item: ContentItem) => void;
  variant?: 'poster' | 'channel';
}

export function ContentCard({ item, focusKey, onFocus, variant = 'poster' }: Props) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  function open() {
    if (item.kind === 'channel') {
      navigate(`/player/${encodeURIComponent(item.id)}`);
    } else {
      navigate(`/detail/${item.kind}/${encodeURIComponent(item.id)}`);
    }
  }

  const { ref, focused } = useFocusable({
    focusKey,
    onEnterPress: open,
    onFocus: () => {
      ref.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
      onFocus?.(item);
    },
  });

  return (
    <div
      ref={ref}
      className={`card card--${variant} ${focused ? 'is-focused' : ''}`}
      onClick={open}
    >
      <div className="card-thumb">
        {item.imageUrl && !imgError ? (
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="card-fallback">{item.title}</div>
        )}
      </div>
      <div className="card-title">{item.title}</div>
    </div>
  );
}
