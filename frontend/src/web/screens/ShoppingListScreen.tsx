import { Alert, Box, Button, Checkbox, CircularProgress, Container, Divider, Paper, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isDemoMode } from '../../shared/demoMode';
import { useNavigate } from 'react-router-dom';
import { getShoppingList, toggleShoppingItem } from '../../shared/api/demoDataApi';

const categories = ['Gemüse', 'Fleisch', 'Milch', 'Trocken', 'Dessert', 'Sonstiges'];

export default function ShoppingListScreen() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['shopping-list'], queryFn: getShoppingList });
  const toggle = useMutation({ mutationFn: toggleShoppingItem, onSuccess: () => client.invalidateQueries({ queryKey: ['shopping-list'] }) });
  const items = query.data?.items || [];

  return <Container maxWidth="md" sx={{ my: 4 }}><Paper elevation={3} sx={{ p: 4 }}>
    {!isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
    <Typography variant="h3" component="h1" gutterBottom>Einkaufsliste, {items.length} Punkte</Typography>
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    {categories.map((category) => {
      const grouped = items.filter((item) => (item.category || 'Sonstiges') === category);
      if (!grouped.length) return null;
      return <Box key={category} sx={{ mt: 3 }}>
        <Typography variant="h4" color="primary.dark">{category}</Typography><Divider sx={{ my: 1 }} />
        {grouped.map((item) => <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
          <Checkbox checked={item.checked} onChange={() => toggle.mutate(item.id)} size="large" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ textDecoration: item.checked ? 'line-through' : 'none' }}>{item.name}</Typography>
            {item.note && <Typography variant="body1" color="text.secondary" fontStyle="italic">{item.note}</Typography>}
          </Box>
          <Typography variant="h6">{item.amount} {item.unit}</Typography>
        </Box>)}
      </Box>;
    })}
  </Paper></Container>;
}
