// Estado global de la app (auth + modo demo + invalidación de caché).
// Equivale a authNotifierProvider + demoModeProvider + providerVersionProvider de Flutter.
import { create } from 'zustand';
import { authenticate } from '@/api/xtreamApi';
import * as store from '@/storage/localStore';

interface AppState {
  authenticated: boolean;
  isDemo: boolean;
  username: string | null;
  expiresAt: string | null;
  // Se incrementa en login/logout para invalidar todas las queries de catálogo.
  catalogVersion: number;

  login: (serverUrl: string, username: string, password: string) => Promise<void>;
  loginDemo: () => void;
  logout: () => void;
  refreshFromStorage: () => void;
}

function normalizeServerUrl(url: string): string {
  let u = url.trim();
  if (!/^https?:\/\//i.test(u)) u = `http://${u}`;
  // quitar barra final
  return u.replace(/\/+$/, '');
}

export const useAppStore = create<AppState>((set, get) => ({
  authenticated: store.isAuthenticated(),
  isDemo: false,
  username: store.getUsername(),
  expiresAt: store.getExpiresAt(),
  catalogVersion: 0,

  login: async (serverUrl, username, password) => {
    const url = normalizeServerUrl(serverUrl);
    const account = await authenticate(url, username, password);
    store.saveCredentials(url, username, password);
    store.saveUsername(account.username || username);
    store.saveSubscriptionType(account.status.toLowerCase() === 'active' ? 'active' : account.status);
    store.saveExpiresAt(account.expiresAt ? account.expiresAt.toISOString() : null);
    set((s) => ({
      authenticated: true,
      isDemo: false,
      username: account.username || username,
      expiresAt: store.getExpiresAt(),
      catalogVersion: s.catalogVersion + 1,
    }));
  },

  loginDemo: () => {
    set((s) => ({
      authenticated: true,
      isDemo: true,
      username: 'Demo',
      expiresAt: null,
      catalogVersion: s.catalogVersion + 1,
    }));
  },

  logout: () => {
    store.clearAll();
    set((s) => ({
      authenticated: false,
      isDemo: false,
      username: null,
      expiresAt: null,
      catalogVersion: s.catalogVersion + 1,
    }));
  },

  refreshFromStorage: () => {
    set({
      authenticated: store.isAuthenticated() || get().isDemo,
      username: store.getUsername(),
      expiresAt: store.getExpiresAt(),
    });
  },
}));
