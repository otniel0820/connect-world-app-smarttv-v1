// Resuelve los items de "Continuar viendo" a partir del catálogo y el storage.
// CW guarda { encodedId: [posMs, durMs] }. Las películas hacen match directo por id.
// Los episodios (ep:) se mapean a su serie vía series_progress.
import { getContinueWatchingMap, getSeriesLastEpisode } from '@/storage/localStore';
import type { ContentItem, Movie, Series } from '@/types/models';
import { movieToItem, seriesToItem } from './queries';

export interface CwItem extends ContentItem {
  progress: number; // 0..1
}

export function buildContinueWatching(movies: Movie[], series: Series[]): CwItem[] {
  const cw = getContinueWatchingMap();
  const items: CwItem[] = [];

  // Películas: match directo por id.
  const movieById = new Map(movies.map((m) => [m.id, m]));
  for (const [id, [pos, dur]] of Object.entries(cw)) {
    if (id.startsWith('vod:')) {
      const m = movieById.get(id);
      if (m) items.push({ ...movieToItem(m), progress: dur > 0 ? pos / dur : 0 });
    }
  }

  // Series: las que tienen progreso registrado.
  for (const s of series) {
    const last = getSeriesLastEpisode(s.id);
    if (!last) continue;
    const entry = cw[last.episodeId];
    const progress = entry && entry[1] > 0 ? entry[0] / entry[1] : 0;
    items.push({ ...seriesToItem(s), progress });
  }

  return items;
}
