import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import './AppShell.css';

// Layout principal de pantallas con navbar (home, películas, series, live, búsqueda, perfil).
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-content">{children}</main>
    </div>
  );
}
