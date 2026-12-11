// Family Meal Planner - Frontend Entry Point

import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './web/App';
import { theme } from './web/theme';
import './index.css';
import { isDemoMode } from './shared/demoMode';

// Demo im iPhone-Rahmen der Bühne: Platz für die Dynamic Island
if (isDemoMode() && window.matchMedia('(max-width: 600px)').matches) document.body.style.paddingTop = '28px';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>
);

