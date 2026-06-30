import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { init as initSpatial } from '@noriginmedia/norigin-spatial-navigation';
import { HashRouter } from 'react-router-dom';
import { installRemoteKeyListener } from '@/tv/keys';
import { App } from '@/App';
import '@/styles/theme.css';
import '@/styles/global.css';

// Navegación espacial por D-pad (flechas + Enter).
initSpatial({
  debug: false,
  visualDebug: false,
  // En TV solo hay teclado/D-pad; desactivamos foco por puntero salvo en webOS Magic Remote.
  shouldFocusDOMNode: true,
});

installRemoteKeyListener();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

// HashRouter: las apps de TV se sirven desde file:// — el routing por hash evita
// problemas de rutas absolutas en Tizen/webOS.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <App />
      </HashRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
