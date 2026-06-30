// Almacenamiento local — portado desde lib/core/storage/local_storage.dart.
// Usa window.localStorage (síncrono y persistente en el runtime del TV).
// Mismas keys conceptuales que las Hive boxes de la app Flutter.

const StorageKeys = {
  xtreamUrl: 'xtream_url',
  xtreamUsername: 'xtream_username',
  xtreamPassword: 'xtream_password',
  username: 'username',
  subscriptionType: 'subscription_type',
  expiresAt: 'expires_at',
  favorites: 'favorites',
  continueWatching: 'continue_watching',
  hideAdultContent: 'hide_adult_content',
  parentalPin: 'parental_pin',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / modo privado: ignorar */
  }
}

// ── Credenciales Xtream ──────────────────────────────────────────────────────
export function getXtreamUrl(): string | null {
  return localStorage.getItem(StorageKeys.xtreamUrl);
}
export function getXtreamUsername(): string | null {
  return localStorage.getItem(StorageKeys.xtreamUsername);
}
export function getXtreamPassword(): string | null {
  return localStorage.getItem(StorageKeys.xtreamPassword);
}
export function saveCredentials(url: string, username: string, password: string): void {
  localStorage.setItem(StorageKeys.xtreamUrl, url);
  localStorage.setItem(StorageKeys.xtreamUsername, username);
  localStorage.setItem(StorageKeys.xtreamPassword, password);
}

export function isAuthenticated(): boolean {
  return (
    getXtreamUrl() != null && getXtreamUsername() != null && getXtreamPassword() != null
  );
}

// ── Perfil ───────────────────────────────────────────────────────────────────
export function getUsername(): string | null {
  return localStorage.getItem(StorageKeys.username);
}
export function saveUsername(v: string): void {
  localStorage.setItem(StorageKeys.username, v);
}
export function getSubscriptionType(): string | null {
  return localStorage.getItem(StorageKeys.subscriptionType);
}
export function saveSubscriptionType(v: string): void {
  localStorage.setItem(StorageKeys.subscriptionType, v);
}
export function getExpiresAt(): string | null {
  return localStorage.getItem(StorageKeys.expiresAt);
}
export function saveExpiresAt(isoDate: string | null): void {
  if (isoDate) localStorage.setItem(StorageKeys.expiresAt, isoDate);
  else localStorage.removeItem(StorageKeys.expiresAt);
}
export function isSubscriptionExpired(): boolean {
  const raw = getExpiresAt();
  if (!raw) return false;
  const d = new Date(raw);
  if (isNaN(d.getTime())) return false;
  return Date.now() > d.getTime();
}

// ── Control parental (PIN local) ──────────────────────────────────────────────
export function getHideAdultContent(): boolean {
  return localStorage.getItem(StorageKeys.hideAdultContent) === 'true';
}
export function saveHideAdultContent(v: boolean): void {
  localStorage.setItem(StorageKeys.hideAdultContent, v ? 'true' : 'false');
}
export function getParentalPin(): string | null {
  return localStorage.getItem(StorageKeys.parentalPin);
}
export function saveParentalPin(pin: string): void {
  localStorage.setItem(StorageKeys.parentalPin, pin);
}
export function clearParentalPin(): void {
  localStorage.removeItem(StorageKeys.parentalPin);
}
export function verifyParentalPin(pin: string): boolean {
  return getParentalPin() === pin;
}

// ── Favoritos ─────────────────────────────────────────────────────────────────
export function getFavoriteIds(): string[] {
  return readJson<string[]>(StorageKeys.favorites, []);
}
export function toggleFavorite(id: string): void {
  const ids = getFavoriteIds();
  const i = ids.indexOf(id);
  if (i >= 0) ids.splice(i, 1);
  else ids.push(id);
  writeJson(StorageKeys.favorites, ids);
}
export function isFavorite(id: string): boolean {
  return getFavoriteIds().includes(id);
}

// ── Continue watching: { id: [positionMs, durationMs] } ─────────────────────────
type CwMap = Record<string, [number, number]>;

export function getContinueWatchingMap(): CwMap {
  return readJson<CwMap>(StorageKeys.continueWatching, {});
}
export function getContinueWatchingEntry(id: string): [number, number] | null {
  const m = getContinueWatchingMap();
  return m[id] ?? null;
}
export function saveContinueWatching(id: string, positionMs: number, durationMs: number): void {
  const m = getContinueWatchingMap();
  m[id] = [positionMs, durationMs];
  writeJson(StorageKeys.continueWatching, m);
}
export function getContinueWatchingIds(): string[] {
  return Object.keys(getContinueWatchingMap());
}

// ── Progreso de series: { seriesId: {season, episodeId} } ───────────────────────
const SERIES_PROGRESS_KEY = 'series_progress';
type SeriesProgress = Record<string, { season: number; episodeId: string }>;

export function saveSeriesLastEpisode(seriesId: string, season: number, episodeId: string): void {
  const m = readJson<SeriesProgress>(SERIES_PROGRESS_KEY, {});
  m[seriesId] = { season, episodeId };
  writeJson(SERIES_PROGRESS_KEY, m);
}
export function getSeriesLastEpisode(seriesId: string): { season: number; episodeId: string } | null {
  const m = readJson<SeriesProgress>(SERIES_PROGRESS_KEY, {});
  return m[seriesId] ?? null;
}

// ── Limpiar todo (logout) ───────────────────────────────────────────────────────
export function clearAll(): void {
  Object.values(StorageKeys).forEach((k) => localStorage.removeItem(k));
  localStorage.removeItem(SERIES_PROGRESS_KEY);
}
