import { getContinueWatchingMap, getSeriesLastEpisode } from '@/storage/localStore';
import type { ContentItem, Movie, Series } from '@/types/models';
import { movieToItem, seriesToItem } from './queries';

export interface CwItem extends ContentItem {
  progress: number;
}

export function buildContinueWatching(movies: Movie[], series: Series[]): CwItem[] {
  const cw = getContinueWatchingMap();
  const items: CwItem[] = [];

  const movieById = new Map(movies.map((m) => [m.id, m]));
  for (const [id, [pos, dur]] of Object.entries(cw)) {
    if (id.startsWith('vod:')) {
      const m = movieById.get(id);
      if (m) items.push({ ...movieToItem(m), progress: dur > 0 ? pos / dur : 0 });
    }
  }

  for (const s of series) {
    const last = getSeriesLastEpisode(s.id);
    if (!last) continue;
    const entry = cw[last.episodeId];
    const progress = entry && entry[1] > 0 ? entry[0] / entry[1] : 0;
    items.push({ ...seriesToItem(s), progress });
  }

  return items;
}
