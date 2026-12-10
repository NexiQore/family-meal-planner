import { Alert, Box, Chip, CircularProgress, Container, Paper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { getWishes } from '../../shared/api/demoDataApi';

const cleanName = (name: string) => name.replace(/\s*\(.*\)\s*$/, '');

export default function WishesScreen() {
  const query = useQuery({ queryKey: ['wishes'], queryFn: getWishes });
  return <Container maxWidth="lg" sx={{ my: { xs: 3, sm: 4 } }}><Paper elevation={3} sx={{ p: { xs: 2, sm: 4 } }}>
    <Typography variant="h4" component="h1" gutterBottom>Wünsche für den 24. Dezember</Typography>
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    {(query.data || []).map((person) => <Box key={person.id} sx={{ py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Typography variant="h6" fontWeight={700}>{cleanName(person.name)}</Typography>
      {person.wishes.map((wish) => <Typography key={wish} variant="body1">Wunsch: {wish}</Typography>)}
      {person.dislikes.length > 0 && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
        {person.dislikes.map((item) => <Chip key={item} size="small" color="warning" variant="outlined" label={`Verträgt kein(e) ${item}`} />)}
      </Box>}
    </Box>)}
  </Paper></Container>;
}
