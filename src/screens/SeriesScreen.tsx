import { useSeries, seriesToItem } from '@/data/queries';
import { CatalogScreen } from './CatalogScreen';
import type { Series } from '@/types/models';

export function SeriesScreen() {
  const query = useSeries();
  return (
    <CatalogScreen<Series>
      title="Series"
      keyPrefix="SERIES"
      query={query}
      toItem={seriesToItem}
      getGenre={(s) => s.genre}
      getTitle={(s) => s.title}
    />
  );
}
