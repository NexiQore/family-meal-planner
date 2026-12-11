import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Container, Grid, Paper, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { getDemoScenario, isDemoMode } from '../../shared/demoMode';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPlannedMeals, PlannedMeal } from '../../shared/api/mealApi';
import { useEffect } from 'react';
import StarIcon from '@mui/icons-material/Star';
import { stageScroll } from '../../shared/stageBridge';

const gangOrder = ['vorspeise', 'hauptgang', 'dessert'];
const gangLabels: Record<string, string> = { vorspeise: 'Vorspeise', hauptgang: 'Hauptgang', dessert: 'Dessert' };
const gangOf = (meal: PlannedMeal) => meal.recipe?.tags.find((tag) => tag.startsWith('gang:'))?.slice(5) || 'hauptgang';

function MealCard({ meal }: { meal: PlannedMeal }) {
  const navigate = useNavigate();
  const wish = (meal.recipe?.tags.find((tag) => tag.startsWith('wunsch:')) || '').slice(7);
  return (
    <Card onClick={() => navigate(`/meals/${meal.id}`)} sx={{ height: '100%', cursor: 'pointer', border: '1px solid #E6DFCF', boxShadow: '0 2px 10px rgba(42,58,51,.07)', borderLeft: '5px solid', borderLeftColor: 'secondary.main' }}>
      <CardContent sx={{ '&:last-child': { pb: 2 }, p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5 }}>
          <Typography sx={{ fontSize: { xs: 17, sm: 20 }, fontWeight: 700, lineHeight: 1.3, textWrap: 'balance' }}>{meal.recipe?.title}</Typography>
          <Typography sx={{ whiteSpace: 'nowrap', fontWeight: 700, color: 'text.secondary', fontSize: 14, display: 'flex', alignItems: 'center', gap: 0.5, pt: 0.25 }}><AccessTimeIcon sx={{ fontSize: 16 }} />{meal.meal_time}</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, textWrap: 'pretty' }}>{meal.recipe?.description}</Typography>
        {wish && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1, color: '#7A2A2A' }}>
            <FavoriteIcon sx={{ fontSize: 14, color: '#B23A3A' }} /><Typography variant="body2" sx={{ fontWeight: 600 }}>Wunsch: {wish}</Typography>
          </Box>
        )}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, mt: 1.25 }}>
          <Typography variant="body2" sx={{ fontWeight: 700, mr: 0.5 }}>{meal.recipe?.servings} Portionen</Typography>
          {meal.recipe?.tags.filter((tag) => !tag.startsWith('gang:') && !tag.startsWith('spur:') && !tag.startsWith('wunsch:')).map((tag) => (
            <Chip key={tag} size="small" label={tag} color={tag === 'vegan' ? 'success' : 'default'} />
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}

const DAYS = [
  { date: '2026-12-24', label: 'Heiligabend' },
  { date: '2026-12-25', label: '1. Feiertag' },
  { date: '2026-12-26', label: '2. Feiertag' },
];

const HOLIDAY_NAMES: Record<string, string> = { '2026-12-24': 'Heiligabend', '2026-12-25': '1. Feiertag', '2026-12-26': '2. Feiertag' };
const TAGE: Record<string, string> = { '2026-12-24': '24.12.', '2026-12-25': '25.12.', '2026-12-26': '26.12.' };

// Demo: alle drei Feiertage untereinander, per postMessage von der Bühne scrollbar
function MenuDays() {
  const [params] = useSearchParams();
  const startDate = params.get('date');
  const scenario = getDemoScenario();
  const isEightPeople = scenario === 'a';
  const visibleDays = isEightPeople ? ['2026-12-25'] : Object.keys(TAGE);
  const query = useQuery({ queryKey: ['menu-days'], queryFn: () => getPlannedMeals('2026-12-24', '2026-12-26') });
  const all = query.data || [];
  useEffect(() => {
    if (!query.data || isEightPeople || !startDate || !TAGE[startDate]) return;
    const el = document.querySelector(`[data-tag="${TAGE[startDate]}"]`) as HTMLElement | null;
    if (el) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 8));
  }, [isEightPeople, query.data, startDate]);
  useEffect(() => {
    if (!query.data || params.get('scroll') !== '1') return;
    const down = window.setTimeout(() => stageScroll(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), 4800), 900);
    const up = window.setTimeout(() => stageScroll(0, 3200), 6500);
    return () => { window.clearTimeout(down); window.clearTimeout(up); };
  }, [params, query.data]);
  return (
    <Container maxWidth="lg" sx={{ my: 1.5 }}>
      <Paper elevation={0} sx={{ p: 2, border: '1px solid #E6DFCF' }}>
        <Box sx={{ animation: isEightPeople ? 'menuTitleIn .6s ease both' : undefined, '@keyframes menuTitleIn': { from: { opacity: 0, transform: 'translateY(-8px)' }, to: { opacity: 1, transform: 'translateY(0)' } } }}>
          <Typography variant="h4" component="h1" sx={{ whiteSpace: 'nowrap' }}>{isEightPeople ? 'Planung für 8' : 'Weihnachtsmenü'}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{isEightPeople ? 'Menü und Mengen aktualisiert' : '24. bis 26. Dezember'}</Typography>
        </Box>
        {query.isLoading && <Box sx={{ textAlign: 'center', p: 6 }}><CircularProgress /></Box>}
        {visibleDays.map((day) => {
          const list = all.filter((meal) => (meal.date || '').slice(0, 10) === day).sort((a, b) => (a.meal_time || '').localeCompare(b.meal_time || '') || gangOrder.indexOf(gangOf(a)) - gangOrder.indexOf(gangOf(b)));
          if (!list.length) return null;
          const long = new Date(`${day}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
          return (
            <Box key={day} data-tag={TAGE[day]} sx={{ mt: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.25 }}>
                <Typography variant="h6" sx={{ whiteSpace: 'nowrap' }}>{long}</Typography>
                <Chip size="small" icon={<StarIcon sx={{ fontSize: 14, color: '#A8842F !important' }} />} label={HOLIDAY_NAMES[day]} sx={{ bgcolor: '#FBF3DC', color: '#5A4513', border: '1px solid #C9A24B' }} />
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                {list.map((meal, index) => {
                  const wish = (meal.recipe?.tags.find((tag) => tag.startsWith('wunsch:')) || '').slice(7);
                  return (
                    <Box key={meal.id} sx={{ p: 1.5, bgcolor: '#fff', border: '1px solid #E6DFCF', borderLeft: '5px solid #C9A24B', borderRadius: 3, boxShadow: '0 2px 8px rgba(42,58,51,.06)', ...(isEightPeople && day === '2026-12-25' ? { opacity: 0, animation: 'menuCardIn .6s ease forwards', animationDelay: `${.55 + index * .7}s`, '@keyframes menuCardIn': { from: { opacity: 0, transform: 'translateX(18px)', backgroundColor: '#FBF3DC' }, to: { opacity: 1, transform: 'translateX(0)', backgroundColor: '#fff' } } } : {}) }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#A8842F' }}>{gangLabels[gangOf(meal)]}</Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 800, color: 'text.secondary' }}>{meal.meal_time}</Typography>
                      </Box>
                      <Typography sx={{ fontWeight: 700, lineHeight: 1.3, fontSize: 16, textWrap: 'balance' }}>{meal.recipe?.title}</Typography>
                      {isEightPeople && day === '2026-12-25' && <Chip size="small" label={`${meal.recipe?.servings || 8} Portionen`} sx={{ mt: .75, bgcolor: '#EEF5F0', color: '#1F4D3A' }} />}
                      {wish && <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600, color: '#7A2A2A' }}>♥ Wunsch: {wish}</Typography>}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          );
        })}
        <Box sx={{ mt: 2.5, p: 1.5, bgcolor: '#EEF5F0', borderRadius: 3 }}>
          <Typography sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', color: '#2F6B4F' }}>Weitere Wünsche als Optionen</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: .65, mt: 1 }}>
            {['Garnelen', 'Glutenfreie Pasta', 'Käsefondue', 'Steak', 'Sushi', 'Raclette'].map((option) => <Chip key={option} size="small" label={option} sx={{ bgcolor: '#fff' }} />)}
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}

export default function MenuScreen() {
  if (isDemoMode()) return <MenuDays />;
  return <MenuScreenClassic />;
}

function MenuScreenClassic() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const date = params.get('date') || '2026-12-25';
  const query = useQuery({ queryKey: ['menu', date], queryFn: () => getPlannedMeals(date, date) });
  const meals = (query.data || []).filter((meal) => (meal.date || '').slice(0, 10) === date);
  const hasVeganTrack = meals.some((meal) => meal.recipe?.tags.includes('spur:vegan'));
  const people = meals.filter((meal) => gangOf(meal) === 'hauptgang').reduce((sum, meal) => sum + (meal.recipe?.servings || 0), 0);
  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

  return (
    <Container maxWidth="lg" sx={{ my: { xs: 1.5, sm: 4 } }}><Paper elevation={0} sx={{ p: { xs: 2, sm: 4 }, border: '1px solid #E6DFCF' }}>
      {!isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
      <Typography variant="h4" component="h1" sx={{ whiteSpace: 'nowrap' }}>Weihnachtsmenü</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, mb: 1.5 }}>{formattedDate} · {people} Personen</Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
        {DAYS.map((day) => <Chip key={day.date} label={day.label} onClick={() => setParams({ date: day.date })} color={day.date === date ? 'secondary' : 'default'} variant={day.date === date ? 'filled' : 'outlined'} sx={{ fontWeight: 700, color: day.date === date ? '#fff' : undefined }} />)}
      </Box>
      {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
      {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
      {!query.isLoading && gangOrder.map((gang) => {
        const all = meals.filter((meal) => gangOf(meal) === gang && !meal.recipe?.tags.includes('spur:vegan'));
        const vegan = meals.filter((meal) => gangOf(meal) === gang && meal.recipe?.tags.includes('spur:vegan'));
        if (!all.length && !vegan.length) return null;
        return <Box key={gang} sx={{ mt: 2.5 }}>
          <Typography sx={{ mb: 1, fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'secondary.dark' }}>{gangLabels[gang]}</Typography>
          <Grid container spacing={2}>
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
