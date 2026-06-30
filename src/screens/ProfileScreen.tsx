import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useAppStore } from '@/store/appStore';
import {
  useChannels,
  useMovies,
  useSeries,
  movieToItem,
  seriesToItem,
  channelToItem,
} from '@/data/queries';
import { buildContinueWatching } from '@/data/continueWatching';
import {
  getExpiresAt,
  getFavoriteIds,
  getHideAdultContent,
  getParentalPin,
  getUsername,
  getXtreamUrl,
  saveHideAdultContent,
  saveParentalPin,
  clearParentalPin,
} from '@/storage/localStore';
import type { ContentItem } from '@/types/models';
import { FocusButton } from '@/components/FocusButton';
import { PosterGrid } from '@/components/PosterGrid';
import { ParentalPinModal } from '@/components/ParentalPinModal';
import './ProfileScreen.css';

export function ProfileScreen() {
  const navigate = useNavigate();
  const logout = useAppStore((s) => s.logout);
  const isDemo = useAppStore((s) => s.isDemo);

  const movies = useMovies();
  const series = useSeries();
  const channels = useChannels();

  const [pinModal, setPinModal] = useState<null | 'create' | 'verify'>(null);
  const [parentalOn, setParentalOn] = useState(getHideAdultContent());

  const { ref, focusKey } = useFocusable({ trackChildren: true, saveLastFocusedChild: true });

  // Resolver favoritos contra el catálogo.
  const favItems = useMemo<ContentItem[]>(() => {
    const ids = new Set(getFavoriteIds());
    const out: ContentItem[] = [];
    (movies.data ?? []).forEach((m) => ids.has(m.id) && out.push(movieToItem(m)));
    (series.data ?? []).forEach((s) => ids.has(s.id) && out.push(seriesToItem(s)));
    (channels.data ?? []).forEach((c) => ids.has(c.id) && out.push(channelToItem(c)));
    return out;
  }, [movies.data, series.data, channels.data]);

  const cwItems = useMemo(
    () => buildContinueWatching(movies.data ?? [], series.data ?? []),
    [movies.data, series.data],
  );

  const username = getUsername() ?? 'Usuario';
  const serverUrl = getXtreamUrl();
  const exp = getExpiresAt();
  const expLabel = exp ? new Date(exp).toLocaleDateString() : null;
  const expired = exp ? Date.now() > new Date(exp).getTime() : false;

  function toggleParental() {
    if (parentalOn) {
      // desactivar: verificar PIN
      setPinModal('verify');
    } else {
      // activar: crear PIN
      setPinModal('create');
    }
  }

  function onPinSuccess(pin: string) {
    if (pinModal === 'create') {
      saveParentalPin(pin);
      saveHideAdultContent(true);
      setParentalOn(true);
    } else {
      clearParentalPin();
      saveHideAdultContent(false);
      setParentalOn(false);
    }
    setPinModal(null);
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="profile" ref={ref}>
        <div className="profile-header">
          <div className="profile-avatar">{username.charAt(0).toUpperCase()}</div>
          <div>
            <h1 className="profile-name">{username}</h1>
            {serverUrl && <div className="profile-server">{serverUrl}</div>}
            {isDemo && <div className="profile-demo">Modo demo</div>}
          </div>
        </div>

        <div className="profile-cards">
          <div className="profile-card">
            <div className="profile-card-label">Suscripción</div>
            <div className={`profile-badge ${expired ? 'is-expired' : 'is-active'}`}>
              {expired ? 'Vencida' : 'Activa'}
            </div>
            {expLabel && <div className="profile-card-sub">Vence: {expLabel}</div>}
          </div>

          <div className="profile-card">
            <div className="profile-card-label">Control parental</div>
            <div className="profile-card-sub">{parentalOn ? 'Activado' : 'Desactivado'}</div>
            <FocusButton variant="secondary" onPress={toggleParental}>
              {parentalOn ? 'Desactivar' : 'Activar'}
            </FocusButton>
          </div>

          <div className="profile-card">
            <div className="profile-card-label">Sesión</div>
            <FocusButton onPress={handleLogout}>Cerrar sesión</FocusButton>
          </div>
        </div>

        {cwItems.length > 0 && (
          <section className="profile-section">
            <h2 className="profile-section-title">Continuar viendo</h2>
            <PosterGrid items={cwItems} groupKey="PROFILE_CW" />
          </section>
        )}

        <section className="profile-section">
          <h2 className="profile-section-title">Favoritos ({favItems.length})</h2>
          <PosterGrid
            items={favItems}
            groupKey="PROFILE_FAVS"
            emptyLabel="Todavía no agregaste favoritos."
          />
        </section>
      </div>

      {pinModal && (
        <ParentalPinModal
          mode={pinModal}
          expectedPin={getParentalPin() ?? undefined}
          onSuccess={onPinSuccess}
          onCancel={() => setPinModal(null)}
        />
      )}
    </FocusContext.Provider>
  );
}
