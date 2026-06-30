// Cliente Xtream Codes — portado 1:1 desde lib/services/xtream_service.dart.
// Llama directamente a {server}/player_api.php del proveedor del usuario.
// No hay backend propio.
import type {
  Catalog,
  Channel,
  Movie,
  Series,
  SeriesEpisode,
  StreamInfo,
  XtreamAccount,
} from '@/types/models';
import {
  getXtreamUrl,
  getXtreamUsername,
  getXtreamPassword,
} from '@/storage/localStore';

const CONNECT_TIMEOUT_MS = 30_000;
export const HOME_ROW_LIMIT = 20;
export const CATALOG_PAGE_SIZE = 100;

// ── fetch con timeout ──────────────────────────────────────────────────────────
async function fetchJson(url: string, timeoutMs = CONNECT_TIMEOUT_MS): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 401 || res.status === 403) {
      throw new Error('Usuario o contraseña incorrectos');
    }
    if (!res.ok) throw new Error(`Error del servidor (${res.status})`);
    return await res.json();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('No se pudo conectar al servidor');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function buildUrl(base: string, params: Record<string, string | number>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => qs.append(k, String(v)));
  return `${base}?${qs.toString()}`;
}

function normalizeUrl(url: unknown): string | undefined {
  if (typeof url !== 'string' || url.length === 0) return undefined;
  return url;
}

function toNum(v: unknown): number | undefined {
  if (v == null) return undefined;
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  return isNaN(n) ? undefined : n;
}

function toInt(v: unknown, fallback: number): number {
  if (v == null) return fallback;
  const n = typeof v === 'number' ? Math.trunc(v) : parseInt(String(v), 10);
  return isNaN(n) ? fallback : n;
}

// ── Credenciales actuales (desde localStore) ────────────────────────────────────
function creds() {
  return {
    server: getXtreamUrl() ?? '',
    username: getXtreamUsername() ?? '',
    password: getXtreamPassword() ?? '',
  };
}
function apiUrl(): string {
  return `${creds().server}/player_api.php`;
}
function baseParams(): Record<string, string> {
  const c = creds();
  return { username: c.username, password: c.password };
}

// ── Auth ─────────────────────────────────────────────────────────────────────
export async function authenticate(
  serverUrl: string,
  username: string,
  password: string,
): Promise<XtreamAccount> {
  const url = buildUrl(`${serverUrl}/player_api.php`, { username, password });
  const data = await fetchJson(url);
  if (typeof data !== 'object' || data == null) {
    throw new Error('Respuesta inesperada del servidor');
  }
  const userInfo = (data as Record<string, unknown>)['user_info'];
  if (typeof userInfo !== 'object' || userInfo == null) {
    throw new Error('Credenciales inválidas');
  }
  const info = userInfo as Record<string, unknown>;
  const auth = info['auth'];
  if (auth === 0 || auth === '0' || auth === false) {
    throw new Error('Usuario o contraseña incorrectos');
  }
  const status = info['status'] != null ? String(info['status']) : 'Unknown';
  let expiresAt: Date | undefined;
  const expDate = info['exp_date'];
  if (expDate != null && expDate !== '0' && expDate !== '') {
    const ts = parseInt(String(expDate), 10);
    if (!isNaN(ts) && ts > 0) expiresAt = new Date(ts * 1000);
  }
  return { username, status, expiresAt };
}

// ── Categorías (id -> nombre) ───────────────────────────────────────────────────
async function fetchCategories(action: string): Promise<Record<string, string>> {
  try {
    const data = await fetchJson(buildUrl(apiUrl(), { ...baseParams(), action }));
    if (!Array.isArray(data)) return {};
    const map: Record<string, string> = {};
    for (const item of data) {
      if (typeof item !== 'object' || item == null) continue;
      const m = item as Record<string, unknown>;
      const id = m['category_id'] != null ? String(m['category_id']) : undefined;
      const name = m['category_name'] != null ? String(m['category_name']) : undefined;
      if (id && name) map[id] = name;
    }
    return map;
  } catch {
    return {};
  }
}

// ── Canales en vivo ─────────────────────────────────────────────────────────────
export async function getLiveStreams(): Promise<Channel[]> {
  const [categories, data] = await Promise.all([
    fetchCategories('get_live_categories'),
    fetchJson(buildUrl(apiUrl(), { ...baseParams(), action: 'get_live_streams' })),
  ]);
  if (!Array.isArray(data)) return [];
  return data
    .filter((e) => typeof e === 'object' && e != null)
    .map((e) => {
      const m = e as Record<string, unknown>;
      const streamId = m['stream_id'] != null ? String(m['stream_id']) : '';
      const catId = m['category_id'] != null ? String(m['category_id']) : '';
      return {
        id: `live:${streamId}`,
        name: m['name'] != null ? String(m['name']) : '',
        logoUrl: normalizeUrl(m['stream_icon']),
        groupTitle: categories[catId] ?? catId,
        epgId: m['epg_channel_id'] != null ? String(m['epg_channel_id']) : undefined,
      } as Channel;
    });
}

// ── Películas (VOD) ───────────────────────────────────────────────────────────
export async function getVodStreams(): Promise<Movie[]> {
  const [categories, data] = await Promise.all([
    fetchCategories('get_vod_categories'),
    fetchJson(buildUrl(apiUrl(), { ...baseParams(), action: 'get_vod_streams' })),
  ]);
  if (!Array.isArray(data)) return [];
  return data
    .filter((e) => typeof e === 'object' && e != null)
    .map((e) => {
      const m = e as Record<string, unknown>;
      const streamId = m['stream_id'] != null ? String(m['stream_id']) : '';
      const ext = m['container_extension'] != null ? String(m['container_extension']) : 'mp4';
      const catId = m['category_id'] != null ? String(m['category_id']) : '';
      return {
        id: `vod:${streamId}:${ext}`,
        title: m['name'] != null ? String(m['name']) : '',
        posterUrl: normalizeUrl(m['stream_icon']),
        genre: categories[catId] ?? catId,
        rating: toNum(m['rating']),
      } as Movie;
    });
}

// ── Series ─────────────────────────────────────────────────────────────────────
export async function getSeriesList(): Promise<Series[]> {
  const [categories, data] = await Promise.all([
    fetchCategories('get_series_categories'),
    fetchJson(buildUrl(apiUrl(), { ...baseParams(), action: 'get_series' })),
  ]);
  if (!Array.isArray(data)) return [];
  return data
    .filter((e) => typeof e === 'object' && e != null)
    .map((e) => {
      const m = e as Record<string, unknown>;
      const seriesId = m['series_id'] != null ? String(m['series_id']) : '';
      const catId = m['category_id'] != null ? String(m['category_id']) : '';
      let backdropUrl: string | undefined;
      const bp = m['backdrop_path'];
      if (Array.isArray(bp) && bp.length > 0) backdropUrl = normalizeUrl(bp[0]);
      const genreRaw = m['genre'] != null ? String(m['genre']) : '';
      return {
        id: seriesId,
        title: m['name'] != null ? String(m['name']) : '',
        posterUrl: normalizeUrl(m['cover']),
        backdropUrl,
        overview: m['plot'] != null ? String(m['plot']) : undefined,
        genre: genreRaw.length > 0 ? genreRaw : categories[catId] ?? catId,
        releaseYear: m['releaseDate'] != null ? String(m['releaseDate']) : undefined,
        rating: toNum(m['rating']),
      } as Series;
    });
}

// ── Episodios de una serie ───────────────────────────────────────────────────
export async function getSeriesEpisodes(seriesId: string): Promise<SeriesEpisode[]> {
  try {
    const data = await fetchJson(
      buildUrl(apiUrl(), { ...baseParams(), action: 'get_series_info', series_id: seriesId }),
    );
    if (typeof data !== 'object' || data == null) return [];
    const episodesMap = (data as Record<string, unknown>)['episodes'];
    if (typeof episodesMap !== 'object' || episodesMap == null) return [];

    const episodes: SeriesEpisode[] = [];
    for (const seasonEps of Object.values(episodesMap as Record<string, unknown>)) {
      if (!Array.isArray(seasonEps)) continue;
      for (const ep of seasonEps) {
        if (typeof ep !== 'object' || ep == null) continue;
        const m = ep as Record<string, unknown>;
        const streamId = m['id'] != null ? String(m['id']) : '';
        const ext = m['container_extension'] != null ? String(m['container_extension']) : 'mkv';
        const infoRaw = m['info'];
        const info = (typeof infoRaw === 'object' && infoRaw != null ? infoRaw : {}) as Record<string, unknown>;
        episodes.push({
          id: `ep:${streamId}:${ext}`,
          title: m['title'] != null ? String(m['title']) : `Episodio ${m['episode_num'] ?? ''}`,
          season: toInt(m['season'], 1),
          episode: toInt(m['episode_num'], 1),
          overview: info['plot'] != null ? String(info['plot']) : undefined,
          coverUrl: normalizeUrl(info['movie_image']),
          durationSecs: toNum(info['duration_secs']) != null ? Math.trunc(toNum(info['duration_secs'])!) : undefined,
        });
      }
    }
    episodes.sort((a, b) => (a.season - b.season) || (a.episode - b.episode));
    return episodes;
  } catch {
    return [];
  }
}

// ── Constructor de URL reproducible (sin red) ────────────────────────────────────
// Espejo de buildStreamInfo() de la app Flutter.
export function buildStreamInfo(encodedId: string): StreamInfo {
  const c = creds();
  const parts = encodedId.split(':');
  const type = parts[0] ?? '';
  let url: string;
  switch (type) {
    case 'live': {
      const sid = parts[1] ?? '';
      url = `${c.server}/live/${c.username}/${c.password}/${sid}.m3u8`;
      break;
    }
    case 'vod': {
      const sid = parts[1] ?? '';
      const ext = parts[2] ?? 'mp4';
      url = `${c.server}/movie/${c.username}/${c.password}/${sid}.${ext}`;
      break;
    }
    case 'ep': {
      const sid = parts[1] ?? '';
      const ext = parts[2] ?? 'mkv';
      url = `${c.server}/series/${c.username}/${c.password}/${sid}.${ext}`;
      break;
    }
    default:
      url = encodedId; // fallback: tratar como URL cruda
  }
  return { id: encodedId, url };
}

// ── EPG corto ─────────────────────────────────────────────────────────────────
export async function getShortEpg(streamId: string, limit = 4): Promise<Record<string, unknown>[]> {
  try {
    const data = await fetchJson(
      buildUrl(apiUrl(), { ...baseParams(), action: 'get_short_epg', stream_id: streamId, limit }),
    );
    if (typeof data !== 'object' || data == null) return [];
    const listings = (data as Record<string, unknown>)['epg_listings'];
    if (!Array.isArray(listings)) return [];
    return listings.filter((e) => typeof e === 'object' && e != null) as Record<string, unknown>[];
  } catch {
    return [];
  }
}

// ── Catálogo home (subset) ───────────────────────────────────────────────────
export async function getHomeCatalog(limit = HOME_ROW_LIMIT): Promise<Catalog> {
  const [channels, movies, series] = await Promise.all([
    getLiveStreams(),
    getVodStreams(),
    getSeriesList(),
  ]);
  return {
    channels: channels.slice(0, limit),
    movies: movies.slice(0, limit),
    series: series.slice(0, limit),
    featured: movies.slice(0, 5),
  };
}
