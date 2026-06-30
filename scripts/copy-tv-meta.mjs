// Copia los metadatos de plataforma a dist/ tras `vite build`, para poder
// empaquetar el mismo dist/ como .wgt (Tizen) y .ipk (webOS).
import { existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

if (!existsSync(dist)) {
  console.error('[copy-tv-meta] No existe dist/. Corré "vite build" primero.');
  process.exit(1);
}

function copy(from, to) {
  if (!existsSync(from)) {
    console.warn(`[copy-tv-meta] Aviso: no se encontró ${from} (omitido).`);
    return;
  }
  copyFileSync(from, join(dist, to));
  console.log(`[copy-tv-meta] ${to} ✓`);
}

copy(join(root, 'platform', 'tizen', 'config.xml'), 'config.xml');
copy(join(root, 'platform', 'webos', 'appinfo.json'), 'appinfo.json');

// Icono compartido (debés colocar un PNG 512x512 en platform/icon.png).
const icon = join(root, 'platform', 'icon.png');
if (existsSync(icon)) {
  copy(icon, 'icon.png');
} else {
  console.warn(
    '[copy-tv-meta] Falta platform/icon.png — agregá un PNG (p. ej. 512x512) ' +
      'para el ícono de la app en ambas tiendas.',
  );
}
