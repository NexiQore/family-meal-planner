import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { setDemoMode, setDemoScenario } from '../../shared/demoMode';
import { getPlannedMeals } from '../../shared/api/mealApi';
import { demoLogin } from '../../shared/api/demoApi';

const destinations: Record<string, string> = {
  wishes: '/wishes',
  wuensche: '/wishes',
  profile: '/profile',
  profil: '/profile',
  week: '/week-plan?date=2026-12-25',
  menu: '/menu?date=2026-12-25',
  shopping: '/shopping',
  einkauf: '/shopping',
  pantry: '/pantry',
  plan: '/kochplan?date=2026-12-25',
  kochplan: '/kochplan?date=2026-12-25',
  challenge: '/challenge',
  zweig: '/challenge',
  koch: '/cook',
  cooking: '/cook',
  dashboard: '/dashboard',
};

export default function DemoEntryScreen() {
  const { scenario = '', view = 'dashboard' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    demoLogin(scenario)
      .then((response) => {
        if (!active) return;
        setDemoMode();
        setDemoScenario(scenario);
        localStorage.setItem('token', response.token);
        queryClient.clear();
        if (view === 'recipe' || view === 'rezept') {
          // bestehende Rezept-/Mahlzeitenansicht des Hauptgangs am 1. Feiertag
          getPlannedMeals('2026-12-25', '2026-12-25').then((all) => {
            const meals = all.filter((meal) => (meal.date || '').slice(0, 10) === '2026-12-25');
            const main = meals.find((meal) => meal.recipe?.tags.includes('gang:hauptgang')) || meals[0];
            if (active) navigate(main ? `/meals/${main.id}` : destinations.dashboard, { replace: true });
          }).catch((reason: Error) => active && setError(reason.message || 'Rezept konnte nicht geladen werden'));
          return;
        }
        const target = new URL(destinations[view] || destinations.dashboard, window.location.origin);
        const incoming = new URLSearchParams(window.location.search);
        incoming.forEach((value, key) => target.searchParams.set(key, value));
        target.hash = window.location.hash;
        navigate(`${target.pathname}${target.search}${target.hash}`, { replace: true });
      })
      .catch((reason: Error) => active && setError(reason.message || 'Demo konnte nicht geladen werden'));
    return () => { active = false; };
  }, [navigate, queryClient, scenario, view]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <Typography variant="h5">{error || 'Laden...'}</Typography>
    </Box>
  );
}
