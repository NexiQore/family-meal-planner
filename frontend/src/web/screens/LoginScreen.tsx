// Login/Register Screen

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/useAuth';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Tabs,
  Tab,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';

export default function LoginScreen() {
  const [tab, setTab] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [error, setError] = useState('');
  
  const { register, login, isRegistering, isLoggingIn } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      await register({
        email,
        password,
        display_name: displayName || undefined,
        tenant_name: tenantName || undefined,
      });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registrierung fehlgeschlagen');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Anmeldung fehlgeschlagen');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 3, color: 'primary.main' }}>
          Family Meal Planner
        </Typography>

        <Tabs value={tab} onChange={(_, newValue) => setTab(newValue)} sx={{ mb: 3 }}>
          <Tab label="Anmelden" />
          <Tab label="Registrieren" />
        </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {tab === 0 ? (
          <Box component="form" onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="E-Mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              margin="normal"
              autoComplete="email"
            />
            <TextField
              fullWidth
              label="Passwort"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              margin="normal"
              autoComplete="current-password"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? <CircularProgress size={24} /> : 'Anmelden'}
            </Button>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleRegister}>
            <TextField
              fullWidth
              label="E-Mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              margin="normal"
              autoComplete="email"
            />
            <TextField
              fullWidth
              label="Passwort"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              margin="normal"
              autoComplete="new-password"
              helperText="Mindestens 8 Zeichen"
            />
            <TextField
              fullWidth
              label="Name (optional)"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Familienname (optional)"
              value={tenantName}
              onChange={(e) => setTenantName(e.target.value)}
              margin="normal"
              helperText="Name für deine Familie/WG"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={isRegistering}
            >
              {isRegistering ? <CircularProgress size={24} /> : 'Registrieren'}
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
}

