import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { setDemoMode } from '../../shared/demoMode';
import { demoLogin } from '../../shared/api/demoApi';

const destinations: Record<string, string> = {
  wishes: '/wishes',
  recipe: '/recipe',
  week: '/week-plan?date=2026-12-24',
  menu: '/menu?date=2026-12-24',
  shopping: '/shopping',
  pantry: '/pantry',
  plan: '/kochplan?date=2026-12-24',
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
        localStorage.setItem('token', response.token);
        queryClient.clear();
        navigate(destinations[view] || destinations.dashboard, { replace: true });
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
