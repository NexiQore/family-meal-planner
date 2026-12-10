// Material-UI Theme Configuration
// Based on PRD Section 18 (Design System)

import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#2F6B4F',
      dark: '#1F4D3A',
      light: '#8DBFA3',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#C9A24B',
      dark: '#A8842F',
      light: '#F1E2B8',
    },
    success: {
      main: '#2F6B4F',
    },
    warning: {
      main: '#C9A24B',
    },
    error: {
      main: '#B23A3A',
    },
    info: {
      main: '#42A5F5',
    },
    background: {
      default: '#F4EFE5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#2A3A33',
      secondary: '#6B7A72',
    },
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h4: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.25, '@media (max-width:600px)': { fontSize: '1.3rem' } },
    h5: { fontWeight: 700, lineHeight: 1.25, '@media (max-width:600px)': { fontSize: '1.15rem' } },
    h6: { fontWeight: 700, lineHeight: 1.3, '@media (max-width:600px)': { fontSize: '1.02rem' } },
    h1: {
      fontSize: '2.25rem',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h2: {
      fontSize: '1.75rem',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 700,
      lineHeight: 1.25,
      '@media (max-width:600px)': { fontSize: '1.45rem' },
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          padding: '10px 20px',
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.95rem',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        rounded: { borderRadius: 20 },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: { '@media (max-width:600px)': { paddingLeft: 14, paddingRight: 14 } },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600, borderRadius: 999 } },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 2px 10px rgba(42, 58, 51, 0.08)',
        },
      },
    },
  },
});

