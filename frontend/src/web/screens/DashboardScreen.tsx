// Dashboard Screen

import { Container, Typography, Paper, Box, Button, Grid, Card, CardContent } from '@mui/material';
import { useAuth } from '../../shared/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import PersonIcon from '@mui/icons-material/Person';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ChatIcon from '@mui/icons-material/Chat';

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

        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} sm={6}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 6,
                },
              }}
              onClick={() => navigate('/profile')}
            >
              <CardContent>
                <PersonIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Profil
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Deine Ernährungseinstellungen verwalten
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Card
              sx={{
                cursor: 'not-allowed',
                opacity: 0.6,
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 6,
                },
              }}
              onClick={() => {
                // Coming soon - could show a toast notification
              }}
            >
              <CardContent>
                <CalendarTodayIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Wochenplan
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Plan für diese Woche generieren
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Bald verfügbar
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Card
              sx={{
                cursor: 'not-allowed',
                opacity: 0.6,
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 6,
                },
              }}
              onClick={() => {
                // Coming soon
              }}
            >
              <CardContent>
                <ShoppingCartIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Einkaufsliste
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Automatisch generierte Liste
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Bald verfügbar
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 6,
                },
              }}
              onClick={() => navigate('/chat')}
            >
              <CardContent>
                <ChatIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Planungs-Chat
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Wünsche und Präferenzen besprechen
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
}

