import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { init as initSpatial } from '@noriginmedia/norigin-spatial-navigation';
import { HashRouter } from 'react-router-dom';
import { installRemoteKeyListener } from '@/tv/keys';
import { App } from '@/App';
import '@/styles/theme.css';
import '@/styles/global.css';

initSpatial({
  debug: false,
  visualDebug: false,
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

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <App />
      </HashRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
