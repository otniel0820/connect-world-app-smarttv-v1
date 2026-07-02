import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useMovies, useSeries, useSeriesEpisodes } from '@/data/queries';
import {
  getContinueWatchingEntry,
  isFavorite,
  toggleFavorite,
  saveSeriesLastEpisode,
  getSeriesLastEpisode,
} from '@/storage/localStore';
import { useBackHandler } from '@/tv/useBackHandler';
import { episodeDurationLabel, type SeriesEpisode } from '@/types/models';
import { FocusButton } from '@/components/FocusButton';
import { BackButton } from '@/components/BackButton';
import { Spinner } from '@/components/Spinner';
import './DetailScreen.css';

export function DetailScreen() {
  const { kind = '', id = '' } = useParams();
  const navigate = useNavigate();
  const decodedId = decodeURIComponent(id);

  useBackHandler(() => {
    navigate(-1);
    return true;
  }, []);

  const { ref, focusKey } = useFocusable({
    trackChildren: true,
    saveLastFocusedChild: true,
    isFocusBoundary: true,
  });

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="detail screen" ref={ref}>
        <div className="detail-back">
          <BackButton onBack={() => navigate(-1)} focusKey="DETAIL_BACK" />
        </div>
        {kind === 'movie' ? (
          <MovieDetail id={decodedId} />
        ) : (
          <SeriesDetail id={decodedId} />
        )}
      </div>
    </FocusContext.Provider>
  );
}

function FavButton({ id }: { id: string }) {
  const [fav, setFav] = useState(isFavorite(id));
  return (
    <FocusButton
      variant="secondary"
      onPress={() => {
        toggleFavorite(id);
        setFav(isFavorite(id));
      }}
    >
      {fav ? '★ En favoritos' : '☆ Favorito'}
    </FocusButton>
  );
}

function MovieDetail({ id }: { id: string }) {
  const navigate = useNavigate();
  const movies = useMovies();
  const movie = movies.data?.find((m) => m.id === id);

  if (movies.isLoading) return <Spinner />;
  if (!movie) return <div className="detail-missing">No se encontró el contenido.</div>;

  const cw = getContinueWatchingEntry(id);
  const resumeMs = cw && cw[0] > 30_000 ? cw[0] : 0;
  const meta = [movie.releaseYear, movie.genre, movie.rating ? `★ ${movie.rating}` : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <Backdrop image={movie.backdropUrl ?? movie.posterUrl} />
      <div className="detail-info">
        <h1 className="detail-title">{movie.title}</h1>
        {meta && <div className="detail-meta">{meta}</div>}
        {movie.overview && <p className="detail-overview">{movie.overview}</p>}
        <div className="detail-actions">
          <FocusButton onPress={() => navigate(`/player/${encodeURIComponent(id)}`)} autoFocus>
            ► Reproducir
          </FocusButton>
          {resumeMs > 0 && (
            <FocusButton
              variant="secondary"
              onPress={() => navigate(`/player/${encodeURIComponent(id)}`)}
            >
              Continuar
            </FocusButton>
          )}
          <FavButton id={id} />
        </div>
      </div>
    </>
  );
}

function SeriesDetail({ id }: { id: string }) {
  const series = useSeries();
  const s = series.data?.find((x) => x.id === id);
  const episodes = useSeriesEpisodes(id);
  const saved = useMemo(() => getSeriesLastEpisode(id), [id]);
  const [season, setSeason] = useState<number | null>(saved?.season ?? null);

  const seasons = useMemo(() => {
    const set = new Set<number>();
    (episodes.data ?? []).forEach((e) => set.add(e.season));
    return [...set].sort((a, b) => a - b);
  }, [episodes.data]);

  useEffect(() => {
    if (season != null && seasons.length > 0 && !seasons.includes(season)) {
      setSeason(null);
    }
  }, [season, seasons]);

  const activeSeason = season ?? seasons[0] ?? 1;
  const seasonEpisodes = (episodes.data ?? []).filter((e) => e.season === activeSeason);

  const focusEpisodeId =
    saved && activeSeason === saved.season && seasonEpisodes.some((e) => e.id === saved.episodeId)
      ? saved.episodeId
      : seasonEpisodes[0]?.id;

  if (series.isLoading) return <Spinner />;
  if (!s) return <div className="detail-missing">No se encontró la serie.</div>;

  const meta = [s.releaseYear, s.genre, s.rating ? `★ ${s.rating}` : null].filter(Boolean).join(' · ');

  return (
    <>
      <Backdrop image={s.backdropUrl ?? s.posterUrl} />
      <div className="detail-info">
        <h1 className="detail-title">{s.title}</h1>
        {meta && <div className="detail-meta">{meta}</div>}
        {s.overview && <p className="detail-overview">{s.overview}</p>}

        {seasons.length > 1 && (
          <div className="season-row">
            {seasons.map((sn) => (
              <FocusButton
                key={sn}
                variant={sn === activeSeason ? 'primary' : 'secondary'}
                onPress={() => setSeason(sn)}
              >
                Temporada {sn}
              </FocusButton>
            ))}
          </div>
        )}

        {episodes.isLoading ? (
          <Spinner />
        ) : seasonEpisodes.length === 0 ? (
          <div className="detail-missing">No hay episodios disponibles.</div>
        ) : (
          <div className="episode-list">
            {seasonEpisodes.map((ep) => (
              <EpisodeRow key={ep.id} ep={ep} seriesId={id} autoFocus={ep.id === focusEpisodeId} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function EpisodeRow({
  ep,
  seriesId,
  autoFocus,
}: {
  ep: SeriesEpisode;
  seriesId: string;
  autoFocus: boolean;
}) {
  const navigate = useNavigate();
  const open = () => {
    saveSeriesLastEpisode(seriesId, ep.season, ep.id);
    navigate(`/player/${encodeURIComponent(ep.id)}`);
  };
  const { ref, focused, focusSelf } = useFocusable({
    onEnterPress: open,
    onFocus: () => ref.current?.scrollIntoView({ block: 'nearest' }),
  });
  useEffect(() => {
    if (autoFocus) focusSelf();
  }, [autoFocus, focusSelf]);
  const dur = episodeDurationLabel(ep);
  return (
    <div
      ref={ref}
      className={`episode ${focused ? 'is-focused' : ''}`}
      onClick={open}
      data-autofocus={autoFocus || undefined}
    >
      <div className="episode-num">{ep.episode}</div>
      <div className="episode-body">
        <div className="episode-title">{ep.title}</div>
        {(ep.overview || dur) && (
          <div className="episode-sub">
            {dur && <span className="episode-dur">{dur}</span>}
            {ep.overview && <span className="episode-plot">{ep.overview}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

function Backdrop({ image }: { image?: string }) {
  return (
    <div className="detail-backdrop">
      {image && <img src={image} alt="" />}
      <div className="detail-backdrop-overlay" />
    </div>
  );
}
