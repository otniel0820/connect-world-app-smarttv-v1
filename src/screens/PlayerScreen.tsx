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
const SCRUB_COMMIT_MS = 700;

function seekStep(streak: number, duration: number): number {
  if (streak >= 12) return Math.max(60, duration * 0.05);
  if (streak >= 5) return Math.max(30, duration * 0.02);
  return SEEK_SECONDS;
}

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

  const [scrubbing, setScrubbing] = useState(false);
  const [scrubPos, setScrubPos] = useState(0);
  const scrubActive = useRef(false);
  const scrubPosRef = useRef(0);
  const scrubStreak = useRef(0);
  const scrubTimer = useRef<number | undefined>(undefined);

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

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const { url } = buildStreamInfo(decodedId);
    setError(null);

    const isHls = url.toLowerCase().includes('.m3u8');
    let cancelled = false;

    if (isHls) {
      void import('hls.js')
        .then(({ default: Hls }) => {
          if (cancelled || !videoRef.current) return;
          const vid = videoRef.current;
          if (Hls.isSupported()) {
            const hls = new Hls({ maxBufferLength: 30, enableWorker: true });
            hlsRef.current = hls;
            hls.on(Hls.Events.ERROR, (_e, data) => {
              console.error('[hls]', data.type, data.details, 'fatal=', data.fatal);
              if (data.fatal) setError('No se pudo reproducir el canal.');
            });
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              vid.play().catch(() => setPlaying(false));
            });
            hls.loadSource(url);
            hls.attachMedia(vid);
          } else if (vid.canPlayType('application/vnd.apple.mpegurl')) {
            vid.src = url;
          } else {
            setError('Este dispositivo no puede reproducir HLS.');
          }
        })
        .catch((e) => {
          console.error('hls.js no se pudo cargar', e);
          setError('No se pudo cargar el reproductor HLS.');
        });
    } else {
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

  useEffect(() => {
    if (isLive) return;
    const t = window.setInterval(persist, SAVE_INTERVAL_MS);
    return () => clearInterval(t);
  }, [persist, isLive]);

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

  const commitScrub = useCallback(() => {
    if (scrubTimer.current) {
      clearTimeout(scrubTimer.current);
      scrubTimer.current = undefined;
    }
    const v = videoRef.current;
    if (v && scrubActive.current) {
      v.currentTime = scrubPosRef.current;
      persist();
    }
    scrubActive.current = false;
    scrubStreak.current = 0;
    setScrubbing(false);
  }, [persist]);

  const nudge = useCallback((dir: number) => {
    const v = videoRef.current;
    if (!v || isLive) return;
    const dur = v.duration || 0;
    if (!isFinite(dur) || dur <= 0) return;
    const base = scrubActive.current ? scrubPosRef.current : v.currentTime;
    scrubStreak.current += 1;
    const step = seekStep(scrubStreak.current, dur);
    const next = Math.max(0, Math.min(dur, base + dir * step));
    scrubActive.current = true;
    scrubPosRef.current = next;
    setScrubPos(next);
    setScrubbing(true);
    if (scrubTimer.current) clearTimeout(scrubTimer.current);
    scrubTimer.current = window.setTimeout(commitScrub, SCRUB_COMMIT_MS);
  }, [isLive, commitScrub]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const code = e.keyCode;
      if (isBackKey(code)) return;
      bumpControls();
      if (isPlayPauseKey(code) || isEnterKey(code)) {
        e.preventDefault();
        if (scrubActive.current) commitScrub();
        else togglePlay();
      } else if (code === KeyCodes.ARROW_DOWN) {
        e.preventDefault();
        togglePlay();
      } else if (isRewindKey(code)) {
        e.preventDefault();
        nudge(-1);
      } else if (isFastForwardKey(code)) {
        e.preventDefault();
        nudge(1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bumpControls, togglePlay, nudge, commitScrub]);

  useEffect(() => () => {
    if (scrubTimer.current) clearTimeout(scrubTimer.current);
  }, []);

  const displayPos = scrubbing ? scrubPos : position;
  const pct = duration > 0 ? (displayPos / duration) * 100 : 0;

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
              <span className={`player-time ${scrubbing ? 'is-scrubbing' : ''}`}>{fmt(displayPos)}</span>
              <div className={`player-track ${scrubbing ? 'is-scrubbing' : ''}`}>
                <div className="player-track-fill" style={{ width: `${pct}%` }} />
                <div className="player-track-handle" style={{ left: `${pct}%` }} />
              </div>
              <span className="player-time">{fmt(duration)}</span>
            </>
          ) : (
            <span className="player-live">EN VIVO</span>
          )}
        </div>
        <div className="player-help">
          {isLive
            ? 'OK pausa · Atrás salir'
            : '◄ ► buscar (mantené para ir más rápido) · OK confirma / pausa · Atrás salir'}
        </div>
      </div>
    </div>
  );
}
