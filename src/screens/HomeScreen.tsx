import { useEffect, useMemo } from 'react';
import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useChannels, useMovies, useSeries, movieToItem, seriesToItem, channelToItem } from '@/data/queries';
import { buildContinueWatching } from '@/data/continueWatching';
import { HOME_ROW_LIMIT } from '@/api/xtreamApi';
import { ContentRow } from '@/components/ContentRow';
import { FeaturedBanner } from '@/components/FeaturedBanner';
import { Spinner } from '@/components/Spinner';
import './HomeScreen.css';

export function HomeScreen() {
  const movies = useMovies();
  const series = useSeries();
  const channels = useChannels();

  const movieItems = useMemo(
    () => (movies.data ?? []).slice(0, HOME_ROW_LIMIT).map(movieToItem),
    [movies.data],
  );
  const seriesItems = useMemo(
    () => (series.data ?? []).slice(0, HOME_ROW_LIMIT).map(seriesToItem),
    [series.data],
  );
  const channelItems = useMemo(
    () => (channels.data ?? []).slice(0, HOME_ROW_LIMIT).map(channelToItem),
    [channels.data],
  );
  const cwItems = useMemo(
    () => buildContinueWatching(movies.data ?? [], series.data ?? []),
    [movies.data, series.data],
  );

  const loading = movies.isLoading && series.isLoading && channels.isLoading;
  const featured = movies.data?.[0];

  // Foco inicial: primera tarjeta de la primera fila disponible.
  const firstRowKey = cwItems.length
    ? 'ROW_CW'
    : movieItems.length
      ? 'ROW_MOVIES'
      : seriesItems.length
        ? 'ROW_SERIES'
        : channelItems.length
          ? 'ROW_LIVE'
          : null;

  useEffect(() => {
    if (firstRowKey) setFocus(firstRowKey);
  }, [firstRowKey]);

  if (loading) return <Spinner />;

  return (
    <div className="home">
      <FeaturedBanner movie={featured} />
      {cwItems.length > 0 && (
        <ContentRow title="Continuar viendo" items={cwItems} rowKey="ROW_CW" />
      )}
      <ContentRow title="Películas HD · 4K" items={movieItems} rowKey="ROW_MOVIES" />
      <ContentRow title="Series HD · 4K" items={seriesItems} rowKey="ROW_SERIES" />
      <ContentRow title="En vivo" items={channelItems} rowKey="ROW_LIVE" variant="channel" />
    </div>
  );
}
