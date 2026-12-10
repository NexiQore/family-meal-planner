import { Alert, Box, Chip, CircularProgress, Container, Paper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { getDemoRecipes } from '../../shared/api/demoDataApi';

const fmt = (n: number) => String(n).replace('.', ',');

export default function RecipeScreen() {
  const query = useQuery({ queryKey: ['demo-recipes'], queryFn: getDemoRecipes });
  const recipes = query.data || [];
  const recipe = recipes.find((r) => r.tags.includes('gang:hauptgang')) || recipes[0];
  return <Container maxWidth="md" sx={{ my: { xs: 3, sm: 4 } }}><Paper elevation={3} sx={{ p: { xs: 2, sm: 4 } }}>
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    {recipe && <>
      <Typography variant="overline" color="text.secondary">Rezept · {recipe.servings} Portionen</Typography>
      <Typography variant="h4" component="h1" gutterBottom>{recipe.title}</Typography>
      {recipe.description && <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>{recipe.description}</Typography>}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>{recipe.tags.filter((t) => !t.startsWith('gang:')).map((t) => <Chip key={t} size="small" label={t} />)}</Box>
      <Typography variant="h6" sx={{ mt: 2 }}>Zutaten</Typography>
      {recipe.ingredients.map((item) => <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography>{item.name}</Typography><Typography color="text.secondary">{fmt(item.amount)} {item.unit}</Typography>
      </Box>)}
      <Typography variant="h6" sx={{ mt: 3 }}>Schritte</Typography>
      {recipe.instructions.map((item) => <Box key={item.step} sx={{ display: 'flex', gap: 1.5, py: 0.75 }}>
        <Typography fontWeight={700} color="primary">{item.step}.</Typography>
        <Typography>{item.instruction} <Typography component="span" color="text.secondary">({item.time_minutes} Min)</Typography></Typography>
      </Box>)}
    </>}
  </Paper></Container>;
}
