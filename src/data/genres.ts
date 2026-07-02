
export interface GenreOption {
  key: string;
  label: string;
}

const DIACRITICS = /[̀-ͯ]/g;

export function cleanGenreLabel(raw: string): string {
  return raw.replace(/^[\s.\-_/|]+/, '').replace(/\s+/g, ' ').trim();
}

export function normalizeGenreKey(raw: string | undefined): string {
  if (!raw) return '';
  return cleanGenreLabel(raw).toLowerCase().normalize('NFD').replace(DIACRITICS, '');
}

export function buildGenreOptions<T>(items: T[], getGenre: (t: T) => string | undefined): GenreOption[] {
  const groups = new Map<string, Map<string, number>>();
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
