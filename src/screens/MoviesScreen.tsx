import { useMovies, movieToItem } from '@/data/queries';
import { CatalogScreen } from './CatalogScreen';
import type { Movie } from '@/types/models';

export function MoviesScreen() {
  const query = useMovies();
  return (
    <CatalogScreen<Movie>
      title="Películas"
      keyPrefix="MOVIES"
      query={query}
      toItem={movieToItem}
      getGenre={(m) => m.genre}
      getTitle={(m) => m.title}
    />
  );
}
