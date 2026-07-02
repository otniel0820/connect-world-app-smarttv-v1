import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import type { GenreOption } from '@/data/genres';
import './GenreChips.css';

interface Props {
  genres: GenreOption[];
  selected: string | null;
  onSelect: (genreKey: string | null) => void;
  groupKey: string;
}

function Chip({
  label,
  active,
  onSelect,
  focusKey,
}: {
  label: string;
  active: boolean;
  onSelect: () => void;
  focusKey: string;
}) {
  const { ref, focused } = useFocusable({
    focusKey,
    onEnterPress: onSelect,
    onFocus: () => ref.current?.scrollIntoView({ block: 'nearest', inline: 'center' }),
  });
  return (
    <div
      ref={ref}
      className={`chip ${active ? 'is-active' : ''} ${focused ? 'is-focused' : ''}`}
      onClick={onSelect}
    >
      {label}
    </div>
  );
}

export function GenreChips({ genres, selected, onSelect, groupKey }: Props) {
  const { ref, focusKey } = useFocusable({
    focusKey: groupKey,
    trackChildren: true,
    saveLastFocusedChild: true,
    isFocusBoundary: true,
    focusBoundaryDirections: ['left', 'right'],
  });

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="chips" ref={ref}>
        <Chip
          label="Todos"
          active={selected === null}
          onSelect={() => onSelect(null)}
          focusKey={`${groupKey}_all`}
        />
        {genres.map((g) => (
          <Chip
            key={g.key}
            label={g.label}
            active={selected === g.key}
            onSelect={() => onSelect(g.key)}
            focusKey={`${groupKey}_${g.key}`}
          />
        ))}
      </div>
    </FocusContext.Provider>
  );
}
