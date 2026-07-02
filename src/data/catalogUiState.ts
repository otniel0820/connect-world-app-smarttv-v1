
export interface CatalogUiState {
  genre: string | null;
  search: string;
  page: number;
  focusedKey?: string;
}

const cache = new Map<string, CatalogUiState>();

export function getCatalogState(key: string): CatalogUiState {
  return cache.get(key) ?? { genre: null, search: '', page: 1 };
}

export function setCatalogState(key: string, patch: Partial<CatalogUiState>): void {
  cache.set(key, { ...getCatalogState(key), ...patch });
}

export function clearCatalogState(): void {
  cache.clear();
}
