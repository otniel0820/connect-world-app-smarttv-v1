import { useMemo, useState } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { CATALOG_PAGE_SIZE } from '@/api/xtreamApi';
import { buildGenreOptions, normalizeGenreKey } from '@/data/genres';
import { useDebounced } from '@/hooks/useDebounced';
import type { ContentItem } from '@/types/models';
import { SearchBar } from '@/components/SearchBar';
import { GenreChips } from '@/components/GenreChips';
import { PosterGrid } from '@/components/PosterGrid';
import { Spinner } from '@/components/Spinner';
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

// Catálogo client-side: búsqueda con debounce + filtro por género + paginación.
// Equivale a MoviesCatalogNotifier / SeriesCatalogNotifier de Flutter.
export function CatalogScreen<T>({
  title,
  keyPrefix,
  query,
  toItem,
  getGenre,
  getTitle,
  variant = 'poster',
}: Props<T>) {
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounced(search, 300);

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

  if (query.isLoading) return <Spinner />;
  if (query.isError) {
    return <div className="catalog-error">No se pudo cargar el catálogo.</div>;
  }

  return (
    <div className="catalog">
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
      />
    </div>
  );
}
