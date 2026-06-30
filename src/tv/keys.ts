// Normalización de teclas del control remoto para Tizen (Samsung) y webOS (LG),
// además de teclado en navegador (desarrollo). Las flechas/Enter las maneja
// Norigin Spatial Navigation; aquí cubrimos Back y teclas de reproducción.

export const KeyCodes = {
  ENTER: 13,
  ESC: 27,
  ARROW_LEFT: 37,
  ARROW_UP: 38,
  ARROW_RIGHT: 39,
  ARROW_DOWN: 40,
  // Back / Return
  TIZEN_BACK: 10009,
  WEBOS_BACK: 461,
  // Media (Tizen)
  MEDIA_PLAY: 415,
  MEDIA_PAUSE: 19,
  MEDIA_PLAY_PAUSE: 10252,
  MEDIA_STOP: 413,
  MEDIA_REWIND: 412,
  MEDIA_FAST_FORWARD: 417,
} as const;

export type Platform = 'tizen' | 'webos' | 'browser';

export function detectPlatform(): Platform {
  const w = window as unknown as Record<string, unknown>;
  if (typeof w['tizen'] !== 'undefined') return 'tizen';
  if (typeof w['webOS'] !== 'undefined' || /Web0S/i.test(navigator.userAgent)) return 'webos';
  return 'browser';
}

export function isBackKey(code: number): boolean {
  return code === KeyCodes.TIZEN_BACK || code === KeyCodes.WEBOS_BACK || code === KeyCodes.ESC;
}

export function isEnterKey(code: number): boolean {
  return code === KeyCodes.ENTER;
}

export function isPlayPauseKey(code: number): boolean {
  return (
    code === KeyCodes.MEDIA_PLAY ||
    code === KeyCodes.MEDIA_PAUSE ||
    code === KeyCodes.MEDIA_PLAY_PAUSE
  );
}

export function isRewindKey(code: number): boolean {
  return code === KeyCodes.MEDIA_REWIND || code === KeyCodes.ARROW_LEFT;
}

export function isFastForwardKey(code: number): boolean {
  return code === KeyCodes.MEDIA_FAST_FORWARD || code === KeyCodes.ARROW_RIGHT;
}

// Registra las teclas extra (media/color) en Tizen para que el sistema las
// entregue a la app. En webOS/navegador es no-op.
export function registerTvKeys(): void {
  try {
    const w = window as unknown as {
      tizen?: { tvinputdevice?: { registerKey: (k: string) => void } };
    };
    const dev = w.tizen?.tvinputdevice;
    if (!dev) return;
    ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaStop', 'MediaRewind', 'MediaFastForward'].forEach(
      (k) => {
        try {
          dev.registerKey(k);
        } catch {
          /* tecla no soportada en este modelo */
        }
      },
    );
  } catch {
    /* sin API tizen */
  }
}

// ── Pila de handlers de Back ────────────────────────────────────────────────────
// El handler superior recibe la pulsación de Back. Devuelve true si la consumió.
type BackHandler = () => boolean;
const backStack: BackHandler[] = [];

export function pushBackHandler(handler: BackHandler): () => void {
  backStack.push(handler);
  return () => {
    const i = backStack.lastIndexOf(handler);
    if (i >= 0) backStack.splice(i, 1);
  };
}

function handleBack(): void {
  for (let i = backStack.length - 1; i >= 0; i--) {
    if (backStack[i]()) return;
  }
  // Sin handler: en TV, intentar salir de la app; en navegador, history.back.
  const w = window as unknown as { tizen?: { application?: { getCurrentApplication: () => { exit: () => void } } } };
  if (w.tizen?.application) {
    try {
      w.tizen.application.getCurrentApplication().exit();
      return;
    } catch {
      /* noop */
    }
  }
  window.history.back();
}

let installed = false;

// Instala el listener global de Back y registra teclas de TV. Idempotente.
export function installRemoteKeyListener(): void {
  if (installed) return;
  installed = true;
  registerTvKeys();
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (isBackKey(e.keyCode)) {
      e.preventDefault();
      e.stopPropagation();
      handleBack();
    }
  });
}
