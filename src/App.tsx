import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAppStore } from '@/store/appStore';
import { isSubscriptionExpired } from '@/storage/localStore';
import { LoginScreen } from '@/screens/LoginScreen';
import { SubscriptionExpiredScreen } from '@/screens/SubscriptionExpiredScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { MoviesScreen } from '@/screens/MoviesScreen';
import { SeriesScreen } from '@/screens/SeriesScreen';
import { LiveTvScreen } from '@/screens/LiveTvScreen';
import { SearchScreen } from '@/screens/SearchScreen';
import { DetailScreen } from '@/screens/DetailScreen';
import { PlayerScreen } from '@/screens/PlayerScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { AppShell } from '@/components/AppShell';

function RequireAuth({ children }: { children: ReactNode }) {
  const authenticated = useAppStore((s) => s.authenticated);
  const isDemo = useAppStore((s) => s.isDemo);
  const location = useLocation();

  if (!authenticated) return <Navigate to="/login" replace />;
  // Suscripción vencida solo aplica a cuentas reales (no demo).
  if (!isDemo && isSubscriptionExpired()) {
    return <Navigate to="/subscription-expired" replace />;
  }
  return <AppShell key={location.pathname}>{children}</AppShell>;
}

export function App() {
  const authenticated = useAppStore((s) => s.authenticated);

  return (
    <>
      <div className="app-bg" />
      <Routes>
        <Route
          path="/login"
          element={authenticated ? <Navigate to="/" replace /> : <LoginScreen />}
        />
        <Route path="/subscription-expired" element={<SubscriptionExpiredScreen />} />

        <Route path="/" element={<RequireAuth><HomeScreen /></RequireAuth>} />
        <Route path="/movies" element={<RequireAuth><MoviesScreen /></RequireAuth>} />
        <Route path="/series" element={<RequireAuth><SeriesScreen /></RequireAuth>} />
        <Route path="/live" element={<RequireAuth><LiveTvScreen /></RequireAuth>} />
        <Route path="/search" element={<RequireAuth><SearchScreen /></RequireAuth>} />

        {/* Detalle y reproductor van a pantalla completa (sin AppShell/navbar). */}
        <Route path="/detail/:kind/:id" element={<DetailGuard />} />
        <Route path="/player/:streamId" element={<PlayerGuard />} />
        <Route path="/profile" element={<RequireAuth><ProfileScreen /></RequireAuth>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

// Detalle y player no usan AppShell (sin navbar), pero requieren sesión.
function DetailGuard() {
  const authenticated = useAppStore((s) => s.authenticated);
  if (!authenticated) return <Navigate to="/login" replace />;
  return <DetailScreen />;
}
function PlayerGuard() {
  const authenticated = useAppStore((s) => s.authenticated);
  if (!authenticated) return <Navigate to="/login" replace />;
  return <PlayerScreen />;
}
