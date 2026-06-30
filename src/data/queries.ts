// Capa de datos sobre TanStack Query. Equivale a los raw providers de Riverpod:
// rawLiveStreamsProvider / rawMoviesProvider / rawSeriesProvider.
// Se invalidan automáticamente al cambiar `catalogVersion` (login/logout).
import { useQuery } from '@tanstack/react-query';
import {
  getLiveStreams,
  getVodStreams,
  getSeriesList,
  getSeriesEpisodes,
} from '@/api/xtreamApi';
import { demoChannels, demoMovies, demoSeries, demoEpisodes } from '@/api/demoData';
import { useAppStore } from '@/store/appStore';
import type { Channel, ContentItem, Movie, Series, SeriesEpisode } from '@/types/models';

function useCacheKey() {
  const version = useAppStore((s) => s.catalogVersion);
  const isDemo = useAppStore((s) => s.isDemo);
  return { version, isDemo };
}

export function useMovies() {
  const { version, isDemo } = useCacheKey();
  return useQuery<Movie[]>({
    queryKey: ['movies', version, isDemo],
    queryFn: () => (isDemo ? Promise.resolve(demoMovies) : getVodStreams()),
  });
}

export function useSeries() {
  const { version, isDemo } = useCacheKey();
  return useQuery<Series[]>({
    queryKey: ['series', version, isDemo],
    queryFn: () => (isDemo ? Promise.resolve(demoSeries) : getSeriesList()),
  });
}

export function useChannels() {
  const { version, isDemo } = useCacheKey();
  return useQuery<Channel[]>({
    queryKey: ['channels', version, isDemo],
    queryFn: () => (isDemo ? Promise.resolve(demoChannels) : getLiveStreams()),
  });
}

export function useSeriesEpisodes(seriesId: string | undefined) {
  const { version, isDemo } = useCacheKey();
  return useQuery<SeriesEpisode[]>({
    queryKey: ['episodes', seriesId, version, isDemo],
    enabled: !!seriesId,
    queryFn: () =>
      isDemo
        ? Promise.resolve(demoEpisodes[seriesId as string] ?? [])
        : getSeriesEpisodes(seriesId as string),
  });
}

// ── Mapeo a ContentItem (para tarjetas/filas/grids) ─────────────────────────────
export function movieToItem(m: Movie): ContentItem {
  return {
    id: m.id,
    title: m.title,
    imageUrl: m.posterUrl,
    kind: 'movie',
    subtitle: m.releaseYear ?? m.genre,
    rating: m.rating,
  };
}
export function seriesToItem(s: Series): ContentItem {
  return {
    id: s.id,
    title: s.title,
    imageUrl: s.posterUrl ?? s.backdropUrl,
    kind: 'series',
    subtitle: s.releaseYear ?? s.genre,
    rating: s.rating,
  };
}
export function channelToItem(c: Channel): ContentItem {
  return {
    id: c.id,
    title: c.name,
    imageUrl: c.logoUrl,
    kind: 'channel',
    subtitle: c.groupTitle,
  };
}

// ── Derivados: géneros y grupos ─────────────────────────────────────────────────
export function genreCounts(items: { genre?: string }[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const it of items) {
    const g = it.genre?.trim();
    if (!g) continue;
    map.set(g, (map.get(g) ?? 0) + 1);
  }
  return new Map([...map.entries()].sort((a, b) => a[0].localeCompare(b[0])));
}

export function channelGroups(channels: Channel[]): string[] {
  const set = new Set<string>();
  for (const c of channels) {
    const g = c.groupTitle?.trim();
    if (g) set.add(g);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}
