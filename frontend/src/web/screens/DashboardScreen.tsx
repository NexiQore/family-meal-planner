// Dashboard Screen

import { Container, Typography, Paper, Box, Button } from '@mui/material';
import { useAuth } from '../../shared/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Willkommen, {user?.display_name || user?.email || 'Benutzer'}!
          </Typography>
          <Button variant="outlined" onClick={handleLogout}>
            Abmelden
          </Button>
        </Box>

        <Typography variant="body1" color="text.secondary" paragraph>
          Family Meal Planner MVP - Dashboard
        </Typography>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Nächste Schritte:
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • Profil erstellen<br />
            • Wochenplan generieren<br />
            • Rezepte ansehen<br />
            • Einkaufsliste erstellen
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}

