import { useState } from 'react';
import type { Movie } from '@/types/models';
import './FeaturedBanner.css';

// Banner destacado (primera película con backdrop/poster). Solo visual.
export function FeaturedBanner({ movie }: { movie: Movie | undefined }) {
  const [imgError, setImgError] = useState(false);
  if (!movie) return null;
  const bg = movie.backdropUrl ?? movie.posterUrl;
  return (
    <div className="featured">
      {bg && !imgError && (
        <img className="featured-bg" src={bg} alt="" onError={() => setImgError(true)} />
      )}
      <div className="featured-overlay" />
      <div className="featured-info">
        <h1 className="featured-title">{movie.title}</h1>
        {(movie.genre || movie.releaseYear) && (
          <div className="featured-meta">
            {[movie.releaseYear, movie.genre].filter(Boolean).join(' · ')}
          </div>
        )}
        {movie.overview && <p className="featured-overview">{movie.overview}</p>}
      </div>
    </div>
  );
}
