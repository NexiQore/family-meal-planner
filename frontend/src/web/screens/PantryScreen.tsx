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
    { title: 'Haben wir', items: query.data?.available || [], icon: <CheckCircleIcon color="success"  />, color: 'success.main' },
    { title: 'Fehlt', items: query.data?.missing || [], icon: <CancelIcon color="error"  />, color: 'error.main' },
  ];
  return <Container maxWidth="lg" sx={{ my: { xs: 1.5, sm: 4 } }}><Paper elevation={0} sx={{ p: { xs: 2, sm: 4 }, border: '1px solid #E6DFCF' }}>
    {!isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
    <Typography variant="h4" component="h1" sx={{ whiteSpace: 'nowrap' }}>Vorräte</Typography>
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    <Grid container spacing={2} sx={{ mt: 0.5 }}>{columns.map((column) => <Grid item xs={12} md={6} key={column.title}>
      <Paper variant="outlined" sx={{ p: 2, borderColor: '#E6DFCF', bgcolor: '#FAF8F2' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>{column.icon}<Typography variant="h5" color={column.color}>{column.title}</Typography></Box>
        {column.items.map((item) => <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 600 }} color={column.title === 'Fehlt' ? 'error.main' : 'text.primary'}>{item.name}</Typography><Typography color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{item.amount} {item.unit}</Typography>
        </Box>)}
      </Paper>
    </Grid>)}</Grid>
  </Paper></Container>;
}
