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

  return <Container maxWidth="md" sx={{ my: { xs: 1.5, sm: 4 } }}><Paper elevation={0} sx={{ p: { xs: 2, sm: 4 }, border: '1px solid #E6DFCF' }}>
    {!isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
    <Typography variant="h4" component="h1" sx={{ whiteSpace: 'nowrap' }}>Einkaufsliste</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{items.length} Punkte · {items.filter((item) => item.checked).length} erledigt</Typography>
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    {categories.map((category) => {
      const grouped = items.filter((item) => (item.category || 'Sonstiges') === category);
      if (!grouped.length) return null;
      return <Box key={category} sx={{ mt: 2.5 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'secondary.dark' }}>{category}</Typography><Divider sx={{ my: 0.5 }} />
        {grouped.map((item) => <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', py: 0.25 }}>
          <Checkbox checked={item.checked} onChange={() => toggle.mutate(item.id)} sx={{ ml: -1 }} />
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 600, textDecoration: item.checked ? 'line-through' : 'none', opacity: item.checked ? 0.5 : 1 }}>{item.name}</Typography>
            {item.note && <Typography variant="body2" color="text.secondary" fontStyle="italic">{item.note}</Typography>}
          </Box>
          <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap', color: 'text.secondary' }}>{item.amount} {item.unit}</Typography>
        </Box>)}
      </Box>;
    })}
  </Paper></Container>;
}
