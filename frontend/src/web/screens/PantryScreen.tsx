import { Alert, Box, Button, CircularProgress, Container, Grid, Paper, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { useQuery } from '@tanstack/react-query';
import { isDemoMode } from '../../shared/demoMode';
import { useNavigate } from 'react-router-dom';
import { getPantry } from '../../shared/api/demoDataApi';

export default function PantryScreen() {
  const navigate = useNavigate();
  const query = useQuery({ queryKey: ['pantry'], queryFn: getPantry });
  const columns = [
    { title: 'Haben wir', items: query.data?.available || [], icon: <CheckCircleIcon color="success" fontSize="large" />, color: 'success.main' },
    { title: 'Fehlt', items: query.data?.missing || [], icon: <CancelIcon color="error" fontSize="large" />, color: 'error.main' },
  ];
  return <Container maxWidth="lg" sx={{ my: 4 }}><Paper elevation={3} sx={{ p: 4 }}>
    {!isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
    <Typography variant="h3" component="h1" gutterBottom>Vorräte</Typography>
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    <Grid container spacing={4} sx={{ mt: 1 }}>{columns.map((column) => <Grid item xs={12} md={6} key={column.title}>
      <Paper variant="outlined" sx={{ p: 3, minHeight: 360 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>{column.icon}<Typography variant="h4" color={column.color}>{column.title}</Typography></Box>
        {column.items.map((item) => <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" color={column.title === 'Fehlt' ? 'error.main' : 'text.primary'}>{item.name}</Typography><Typography variant="h6" color="text.secondary">{item.amount} {item.unit}</Typography>
        </Box>)}
      </Paper>
    </Grid>)}</Grid>
  </Paper></Container>;
}
