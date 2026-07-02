
export interface Channel {
  id: string;
  name: string;
  logoUrl?: string;
  groupTitle?: string;
  epgId?: string;
}

export interface Movie {
  id: string;
  title: string;
  posterUrl?: string;
  backdropUrl?: string;
  overview?: string;
  genre?: string;
  releaseYear?: string;
  rating?: number;
  durationMinutes?: number;
}

export interface Series {
  id: string;
  title: string;
  posterUrl?: string;
  backdropUrl?: string;
  overview?: string;
  genre?: string;
  releaseYear?: string;
  rating?: number;
  seasons?: number;
}

export interface SeriesEpisode {
  id: string;
  title: string;
  season: number;
  episode: number;
  overview?: string;
  coverUrl?: string;
  durationSecs?: number;
}

export interface StreamInfo {
  id: string;
  url: string;
}

export interface Catalog {
  channels: Channel[];
  movies: Movie[];
  series: Series[];
  featured: Movie[];
}

export interface XtreamAccount {
  username: string;
  status: string;
  expiresAt?: Date;
}

export type ContentKind = 'movie' | 'series' | 'channel';

export interface ContentItem {
  id: string;
  title: string;
  imageUrl?: string;
  kind: ContentKind;
  subtitle?: string;
  rating?: number;
}

export function isAccountActive(account: XtreamAccount): boolean {
  return account.status.toLowerCase() === 'active';
}

export function episodeDurationLabel(ep: SeriesEpisode): string {
  const secs = ep.durationSecs;
  if (!secs || secs <= 0) return '';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
