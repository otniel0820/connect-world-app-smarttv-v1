import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type Hls from 'hls.js';
import { buildStreamInfo } from '@/api/xtreamApi';
import {
  getContinueWatchingEntry,
  saveContinueWatching,
} from '@/storage/localStore';
import { useBackHandler } from '@/tv/useBackHandler';
import {
  KeyCodes,
  isBackKey,
  isEnterKey,
  isPlayPauseKey,
  isRewindKey,
  isFastForwardKey,
} from '@/tv/keys';
import './PlayerScreen.css';

const SEEK_SECONDS = 10;
const SAVE_INTERVAL_MS = 5000;
const CONTROLS_TIMEOUT_MS = 3500;

function fmt(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) seconds = 0;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function PlayerScreen() {
  const { streamId = '' } = useParams();
  const navigate = useNavigate();
  const decodedId = decodeURIComponent(streamId);
  const isLive = decodedId.startsWith('live:');

  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimer = useRef<number | undefined>(undefined);

  const [playing, setPlaying] = useState(true);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Persistir progreso (no para live).
  const persist = useCallback(() => {
    const v = videoRef.current;
    if (!v || isLive) return;
    const dur = v.duration;
    if (dur && isFinite(dur) && v.currentTime > 0) {
      saveContinueWatching(decodedId, Math.floor(v.currentTime * 1000), Math.floor(dur * 1000));
    }
  }, [decodedId, isLive]);

  const exit = useCallback(() => {
    persist();
    navigate(-1);
  }, [persist, navigate]);

  useBackHandler(() => {
    exit();
    return true;
  }, [exit]);

  // Cargar stream.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const { url } = buildStreamInfo(decodedId);
    setError(null);

    const isHls = url.toLowerCase().includes('.m3u8');
    let cancelled = false;

    if (isHls) {
      // Para HLS cargamos hls.js (navegadores + TVs con MSE) y usamos HLS nativo
      // solo si el runtime lo soporta y hls.js no (Safari/iOS/algunas TVs).
      void import('hls.js')
        .then(({ default: Hls }) => {
          if (cancelled || !videoRef.current) return;
          const vid = videoRef.current;
          if (Hls.isSupported()) {
            const hls = new Hls({ maxBufferLength: 30, enableWorker: true });
            hlsRef.current = hls;
            hls.on(Hls.Events.ERROR, (_e, data) => {
              // eslint-disable-next-line no-console
              console.error('[hls]', data.type, data.details, 'fatal=', data.fatal);
              if (data.fatal) setError('No se pudo reproducir el canal.');
            });
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              vid.play().catch(() => setPlaying(false));
            });
            hls.loadSource(url);
            hls.attachMedia(vid);
          } else if (vid.canPlayType('application/vnd.apple.mpegurl')) {
            vid.src = url; // HLS nativo (TV / Safari)
          } else {
            setError('Este dispositivo no puede reproducir HLS.');
          }
        })
        .catch((e) => {
          // eslint-disable-next-line no-console
          console.error('hls.js no se pudo cargar', e);
          setError('No se pudo cargar el reproductor HLS.');
        });
    } else {
      // Archivos directos (mp4/mkv) vía pipeline nativo.
      v.src = url;
    }

    const onLoaded = () => {
      setDuration(v.duration || 0);
      const entry = isLive ? null : getContinueWatchingEntry(decodedId);
      if (entry && entry[0] > 30_000) {
        v.currentTime = entry[0] / 1000;
      }
      v.play().catch(() => setPlaying(false));
    };
    const onTime = () => setPosition(v.currentTime);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => setError('No se pudo reproducir el contenido.');

    v.addEventListener('loadedmetadata', onLoaded);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('error', onError);

    return () => {
      v.removeEventListener('loadedmetadata', onLoaded);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('error', onError);
      cancelled = true;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [decodedId, isLive]);

  // Autosave periódico.
  useEffect(() => {
    if (isLive) return;
    const t = window.setInterval(persist, SAVE_INTERVAL_MS);
    return () => clearInterval(t);
  }, [persist, isLive]);

  // Ocultar controles tras inactividad.
  const bumpControls = useCallback(() => {
    setShowControls(true);
    if (controlsTimer.current) clearTimeout(controlsTimer.current);
    controlsTimer.current = window.setTimeout(() => setShowControls(false), CONTROLS_TIMEOUT_MS);
  }, []);

  useEffect(() => {
    bumpControls();
    return () => {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
    };
  }, [bumpControls]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const seek = useCallback((delta: number) => {
    const v = videoRef.current;
    if (!v || isLive) return;
    v.currentTime = Math.max(0, Math.min((v.duration || 0), v.currentTime + delta));
  }, [isLive]);

  // Teclas del control remoto.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const code = e.keyCode;
      if (isBackKey(code)) return; // lo maneja useBackHandler
      bumpControls();
      if (isPlayPauseKey(code) || isEnterKey(code) || code === KeyCodes.ARROW_DOWN) {
        e.preventDefault();
        togglePlay();
      } else if (isRewindKey(code)) {
        e.preventDefault();
        seek(-SEEK_SECONDS);
      } else if (isFastForwardKey(code)) {
        e.preventDefault();
        seek(SEEK_SECONDS);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bumpControls, togglePlay, seek]);

  const pct = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <div className="player" onMouseMove={bumpControls} onClick={togglePlay}>
      <video ref={videoRef} className="player-video" playsInline autoPlay />

      {error && (
        <div className="player-error">
          {error}
          <div className="player-error-hint">Presioná Atrás para volver.</div>
        </div>
      )}

      <div className={`player-controls ${showControls ? 'is-visible' : ''}`}>
        <div className="player-gradient" />
        <button
          className="player-back"
          onClick={(e) => {
            e.stopPropagation();
            exit();
          }}
        >
          ‹ Atrás
        </button>
        <div className="player-bar">
          <button className="player-playbtn" onClick={togglePlay}>
            {playing ? '❚❚' : '►'}
          </button>
          {!isLive ? (
            <>
              <span className="player-time">{fmt(position)}</span>
              <div className="player-track">
                <div className="player-track-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="player-time">{fmt(duration)}</span>
            </>
          ) : (
            <span className="player-live">EN VIVO</span>
          )}
        </div>
        <div className="player-help">◄◄ / ►► retroceder o avanzar 10s · OK pausa · Atrás salir</div>
      </div>
    </div>
  );
}
