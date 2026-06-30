// Normalización de géneros/grupos que vienen del proveedor Xtream.
// Limpia el texto (quita punto inicial tipo ".2017", espacios) y fusiona variantes
// que solo difieren en mayúsculas/acentos (p. ej. "Accion" y "Acción" → una sola).

export interface GenreOption {
  key: string; // clave normalizada para filtrar (agrupa variantes)
  label: string; // etiqueta a mostrar (limpia)
}

// Marcas diacríticas combinantes (tras normalize('NFD')). Vía escape unicode para
// no insertar caracteres combinantes literales en el código fuente.
const DIACRITICS = /[̀-ͯ]/g;

// Quita prefijos no alfanuméricos (".", "-", "/", espacios) y recorta.
export function cleanGenreLabel(raw: string): string {
  return raw.replace(/^[\s.\-_/|]+/, '').replace(/\s+/g, ' ').trim();
}

// Clave para agrupar: limpia + minúsculas + sin acentos.
export function normalizeGenreKey(raw: string | undefined): string {
  if (!raw) return '';
  return cleanGenreLabel(raw).toLowerCase().normalize('NFD').replace(DIACRITICS, '');
}

// Construye la lista de géneros únicos a partir de los items, fusionando variantes.
// La etiqueta elegida es la variante más frecuente (desempate: la más larga, que
// suele traer acentos/forma completa).
export function buildGenreOptions<T>(items: T[], getGenre: (t: T) => string | undefined): GenreOption[] {
  const groups = new Map<string, Map<string, number>>(); // key -> (label -> count)
  for (const it of items) {
    const raw = getGenre(it);
    const key = normalizeGenreKey(raw);
    if (!key) continue;
    const label = cleanGenreLabel(raw as string);
    const labels = groups.get(key) ?? new Map<string, number>();
    labels.set(label, (labels.get(label) ?? 0) + 1);
    groups.set(key, labels);
  }

  const options: GenreOption[] = [];
  for (const [key, labels] of groups) {
    let best = '';
    let bestCount = -1;
    for (const [label, count] of labels) {
      if (count > bestCount || (count === bestCount && label.length > best.length)) {
        best = label;
        bestCount = count;
      }
    }
    options.push({ key, label: best });
  }
  options.sort((a, b) => a.label.localeCompare(b.label, 'es'));
  return options;
}
