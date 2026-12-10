import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Container, Grid, Paper, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { isDemoMode } from '../../shared/demoMode';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPlannedMeals, PlannedMeal } from '../../shared/api/mealApi';

const gangOrder = ['vorspeise', 'hauptgang', 'dessert'];
const gangLabels: Record<string, string> = { vorspeise: 'Vorspeise', hauptgang: 'Hauptgang', dessert: 'Dessert' };
const gangOf = (meal: PlannedMeal) => meal.recipe?.tags.find((tag) => tag.startsWith('gang:'))?.slice(5) || 'hauptgang';

function MealCard({ meal }: { meal: PlannedMeal }) {
  return (
    <Card sx={{ height: '100%', borderLeft: '6px solid', borderColor: 'primary.main' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="h5" fontWeight={700}>{meal.recipe?.title}</Typography>
          <Typography variant="h6" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}><AccessTimeIcon fontSize="small" /> {meal.meal_time}</Typography>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ my: 1 }}>{meal.recipe?.description}</Typography>
        <Typography variant="h6">{meal.recipe?.servings} Portionen</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
          {meal.recipe?.tags.filter((tag) => !tag.startsWith('gang:') && !tag.startsWith('spur:')).map((tag) => (
            <Chip key={tag} label={tag} color={tag === 'vegan' ? 'success' : 'default'} />
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}

export default function MenuScreen() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const date = params.get('date') || '2026-12-24';
  const query = useQuery({ queryKey: ['menu', date], queryFn: () => getPlannedMeals(date, date) });
  const meals = query.data || [];
  const hasVeganTrack = meals.some((meal) => meal.recipe?.tags.includes('spur:vegan'));
  const people = meals.filter((meal) => gangOf(meal) === 'hauptgang').reduce((sum, meal) => sum + (meal.recipe?.servings || 0), 0);
  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Container maxWidth="lg" sx={{ my: 4 }}><Paper elevation={3} sx={{ p: 4 }}>
      {!isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
      <Typography variant="h3" component="h1" gutterBottom>Weihnachtsmenü, {formattedDate}, {people} Personen</Typography>
      {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
      {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
      {!query.isLoading && gangOrder.map((gang) => {
        const all = meals.filter((meal) => gangOf(meal) === gang && !meal.recipe?.tags.includes('spur:vegan'));
        const vegan = meals.filter((meal) => gangOf(meal) === gang && meal.recipe?.tags.includes('spur:vegan'));
        if (!all.length && !vegan.length) return null;
        return <Box key={gang} sx={{ mt: 4 }}>
          <Typography variant="h4" sx={{ mb: 2 }}>{gangLabels[gang]}</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={hasVeganTrack ? 6 : 12}>
              {hasVeganTrack && <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>Für alle</Typography>}
              <Grid container spacing={2}>{all.map((meal) => <Grid item xs={12} key={meal.id}><MealCard meal={meal} /></Grid>)}</Grid>
            </Grid>
            {hasVeganTrack && <Grid item xs={12} md={6}>
              <Typography variant="h6" color="success.main" sx={{ mb: 1 }}>Vegan</Typography>
              <Grid container spacing={2}>{vegan.map((meal) => <Grid item xs={12} key={meal.id}><MealCard meal={meal} /></Grid>)}</Grid>
            </Grid>}
          </Grid>
        </Box>;
      })}
    </Paper></Container>
  );
}
