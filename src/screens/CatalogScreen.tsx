import { useEffect, useMemo, useRef, useState } from 'react';
import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import type { UseQueryResult } from '@tanstack/react-query';
import { CATALOG_PAGE_SIZE } from '@/api/xtreamApi';
import { getCatalogState, setCatalogState } from '@/data/catalogUiState';
import { buildGenreOptions, normalizeGenreKey } from '@/data/genres';
import { useDebounced } from '@/hooks/useDebounced';
import type { ContentItem } from '@/types/models';
import { SearchBar } from '@/components/SearchBar';
import { GenreChips } from '@/components/GenreChips';
import { PosterGrid } from '@/components/PosterGrid';
import { Spinner } from '@/components/Spinner';
import { ScreenFocusBoundary } from '@/components/ScreenFocusBoundary';
import './CatalogScreen.css';

interface Props<T> {
  title: string;
  keyPrefix: string;
  query: UseQueryResult<T[]>;
  toItem: (t: T) => ContentItem;
  getGenre: (t: T) => string | undefined;
  getTitle: (t: T) => string;
  variant?: 'poster' | 'channel';
}

export function CatalogScreen<T>({
  title,
  keyPrefix,
  query,
  toItem,
  getGenre,
  getTitle,
  variant = 'poster',
}: Props<T>) {
  const [search, setSearch] = useState(() => getCatalogState(keyPrefix).search);
  const [genre, setGenre] = useState<string | null>(() => getCatalogState(keyPrefix).genre);
  const [page, setPage] = useState(() => getCatalogState(keyPrefix).page);
  const debouncedSearch = useDebounced(search, 300);

  useEffect(() => {
    setCatalogState(keyPrefix, { genre, search, page });
  }, [keyPrefix, genre, search, page]);

  const all = query.data ?? [];

  const genres = useMemo(() => buildGenreOptions(all, getGenre), [all, getGenre]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return all.filter((t) => {
      if (genre && normalizeGenreKey(getGenre(t)) !== genre) return false;
      if (q && !getTitle(t).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [all, genre, debouncedSearch, getGenre, getTitle]);

  const visible = filtered.slice(0, page * CATALOG_PAGE_SIZE);
  const items = visible.map(toItem);
  const hasMore = filtered.length > visible.length;

  const ready = !query.isLoading && !query.isError;
  const didFocus = useRef(false);
  useEffect(() => {
    if (!ready || didFocus.current) return;
    didFocus.current = true;
    const saved = getCatalogState(keyPrefix);
    const restoreCard =
      saved.focusedKey && items.some((it) => `${keyPrefix}_GRID_${it.id}` === saved.focusedKey);
    if (restoreCard) {
      setFocus(saved.focusedKey!);
    } else {
      setFocus(items.length > 0 ? `${keyPrefix}_GRID` : `${keyPrefix}_GENRES`);
    }
  }, [ready, keyPrefix, items]);

  if (query.isLoading) return <Spinner />;
  if (query.isError) {
    return <div className="catalog-error">No se pudo cargar el catálogo.</div>;
  }

  return (
    <ScreenFocusBoundary
      focusKey={`${keyPrefix}_SCREEN`}
      className="catalog"
      directions={['left', 'right', 'down']}
    >
      <div className="catalog-header">
        <h1 className="catalog-title">{title}</h1>
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder={`Buscar en ${title.toLowerCase()}…`}
          focusKey={`${keyPrefix}_SEARCH`}
        />
      </div>
      <GenreChips
        genres={genres}
        selected={genre}
        onSelect={(g) => {
          setGenre(g);
          setPage(1);
        }}
        groupKey={`${keyPrefix}_GENRES`}
      />
      <PosterGrid
        items={items}
        groupKey={`${keyPrefix}_GRID`}
        variant={variant}
        hasMore={hasMore}
        onLoadMore={() => setPage((p) => p + 1)}
        onItemFocus={(id) =>
          setCatalogState(keyPrefix, { focusedKey: `${keyPrefix}_GRID_${id}` })
        }
      />
    </ScreenFocusBoundary>
  );
}
