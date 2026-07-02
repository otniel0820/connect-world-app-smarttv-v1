import { useMemo, useState } from 'react';
import { useChannels, useMovies, useSeries, movieToItem, seriesToItem, channelToItem } from '@/data/queries';
import { useDebounced } from '@/hooks/useDebounced';
import { SearchBar } from '@/components/SearchBar';
import { PosterGrid } from '@/components/PosterGrid';
import { ScreenFocusBoundary } from '@/components/ScreenFocusBoundary';
import './SearchScreen.css';

export function SearchScreen() {
  const movies = useMovies();
  const series = useSeries();
  const channels = useChannels();

  const [query, setQuery] = useState('');
  const q = useDebounced(query, 300).trim().toLowerCase();

  const movieResults = useMemo(
    () => (q ? (movies.data ?? []).filter((m) => m.title.toLowerCase().includes(q)).map(movieToItem) : []),
    [movies.data, q],
  );
  const seriesResults = useMemo(
    () => (q ? (series.data ?? []).filter((s) => s.title.toLowerCase().includes(q)).map(seriesToItem) : []),
    [series.data, q],
  );
  const channelResults = useMemo(
    () => (q ? (channels.data ?? []).filter((c) => c.name.toLowerCase().includes(q)).map(channelToItem) : []),
    [channels.data, q],
  );

  const total = movieResults.length + seriesResults.length + channelResults.length;

  return (
    <ScreenFocusBoundary
      focusKey="SEARCH_SCREEN"
      className="search-screen"
      directions={['left', 'right', 'down']}
    >
      <div className="search-top">
        <SearchBar value={query} onChange={setQuery} focusKey="SEARCH_INPUT" autoFocus />
      </div>

      {q === '' && <div className="search-hint">Escribí para buscar en todo el catálogo.</div>}
      {q !== '' && total === 0 && <div className="search-hint">No hay resultados para “{query}”.</div>}

      {movieResults.length > 0 && (
        <section className="search-section">
          <h2 className="search-section-title">Películas</h2>
          <PosterGrid items={movieResults} groupKey="SEARCH_MOVIES" />
        </section>
      )}
      {seriesResults.length > 0 && (
        <section className="search-section">
          <h2 className="search-section-title">Series</h2>
          <PosterGrid items={seriesResults} groupKey="SEARCH_SERIES" />
        </section>
      )}
      {channelResults.length > 0 && (
        <section className="search-section">
          <h2 className="search-section-title">Canales</h2>
          <PosterGrid items={channelResults} groupKey="SEARCH_CHANNELS" variant="channel" />
        </section>
      )}
    </ScreenFocusBoundary>
  );
}
