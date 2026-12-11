import { getDemoScenario, isDemoMode } from '../../shared/demoMode';
import { Alert, Box, Button, Chip, CircularProgress, Container, Paper, Typography, useMediaQuery } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getKochplan } from '../../shared/api/demoDataApi';
import { useEffect } from 'react';
import { stageScroll } from '../../shared/stageBridge';

export default function KochplanScreen() {
  const navigate = useNavigate();
  const narrow = useMediaQuery('(max-width:599.95px)');
  const [params] = useSearchParams();
  const date = params.get('date') || '2026-12-25';
  const scenario = getDemoScenario();
  const animated = isDemoMode() && (scenario === 'b' || scenario === 'd');
  const query = useQuery({ queryKey: ['kochplan', date], queryFn: () => getKochplan(date) });
  const plan = query.data;
  const recipes = plan
    ? Array.from(new Map(plan.steps.map((entry) => [entry.recipe, entry.color])).entries())
    : [];
  useEffect(() => {
    if (!animated || !query.data) return;
    const down = window.setTimeout(() => stageScroll(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), 1800), 2600);
    const up = window.setTimeout(() => stageScroll(0, 1500), 5200);
    return () => { window.clearTimeout(down); window.clearTimeout(up); };
  }, [animated, query.data]);
  return <Container maxWidth="lg" sx={{ my: narrow ? 1.5 : 4 }}><Paper elevation={0} sx={{ p: narrow ? 2 : 4, border: '1px solid #E6DFCF' }}>
    {!narrow && !isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
    <Typography variant="h4" component="h1" sx={{ whiteSpace: 'nowrap' }}>{plan ? 'Zeitplan' : 'Kochplan'}</Typography>
    {plan && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, mb: 1.5 }}>Start {plan.startAt} · Essen um {plan.servedAt} · {plan.totalMinutes} Minuten</Typography>}
    {animated && <Chip label={scenario === 'd' ? '45-Minuten-Ablauf neu berechnet' : 'Ablauf ohne Backofen aktualisiert'} sx={{ mb: 1.5, bgcolor: '#FBF3DC', color: '#5A4513', fontWeight: 800, animation: 'planStatusIn .65s ease both', '@keyframes planStatusIn': { from: { opacity: 0, transform: 'scale(.94)' }, to: { opacity: 1, transform: 'scale(1)' } } }} />}
    {recipes.length > 0 && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: narrow ? 1.5 : 3, rowGap: narrow ? 0.25 : 3, mb: narrow ? 1 : 3 }}>
      {recipes.map(([recipe, color]) => <Box key={recipe} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
        <Typography variant={narrow ? 'body2' : 'h6'}>{recipe}</Typography>
      </Box>)}
    </Box>}
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    {plan && <Box sx={{ mt: narrow ? 1 : 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', ml: narrow ? 0 : 24, mb: 1 }}><Typography variant="body1">{plan.countdown ? `noch ${plan.totalMinutes} min` : plan.startAt}</Typography><Typography variant="body1">{plan.countdown ? 'noch 0 min' : plan.servedAt}</Typography></Box>
      {narrow && plan.steps.map((entry, index) => {
        const left = Math.min(100, (entry.startMinute / plan.totalMinutes) * 100);
        const width = Math.max(3, Math.min(100 - left, (entry.durationMinutes / plan.totalMinutes) * 100));
        return <Box key={entry.id} sx={{ mb: 1.25, ...(animated ? { opacity: 0, p: .75, borderRadius: 2, borderLeft: `4px solid ${entry.color}`, bgcolor: scenario === 'b' ? '#FFF9E8' : '#F6FAF7', animation: 'planRowIn .5s ease forwards', animationDelay: `${.55 + index * .32}s`, '@keyframes planRowIn': { from: { opacity: 0, transform: 'translateY(14px)', backgroundColor: '#FBF3DC' }, to: { opacity: 1, transform: 'translateY(0)', backgroundColor: scenario === 'b' ? '#FFF9E8' : '#F6FAF7' } } } : {}) }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ width: plan.countdown ? 92 : 52, flexShrink: 0, whiteSpace: 'nowrap', lineHeight: 1.3 }}>{plan.countdown ? `noch ${entry.remainingMinutes} min` : entry.startTime}</Typography>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: entry.color, flexShrink: 0 }} />
            <Typography variant="body1" fontWeight={700} sx={{ lineHeight: 1.3 }}>{entry.step}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto', whiteSpace: 'nowrap' }}>{entry.durationMinutes} min</Typography>
          </Box>
          <Box sx={{ height: 6, bgcolor: 'grey.100', position: 'relative', borderRadius: 1, mt: 0.5 }}>
            <Box sx={{ position: 'absolute', left: `${left}%`, width: `${width}%`, height: '100%', bgcolor: entry.color, borderRadius: 1, ...(animated ? { transformOrigin: 'left', animation: 'planBarIn .8s ease both', animationDelay: `${.85 + index * .32}s`, '@keyframes planBarIn': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } } } : {}) }} />
          </Box>
        </Box>;
      })}
      {!narrow && plan.steps.map((entry) => {
        const left = Math.min(100, (entry.startMinute / plan.totalMinutes) * 100);
        const width = Math.max(4, Math.min(100 - left, (entry.durationMinutes / plan.totalMinutes) * 100));
        return <Box key={entry.id} sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 2, alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" textAlign="right">{plan.countdown ? `noch ${entry.remainingMinutes} min` : entry.startTime}</Typography>
          <Box sx={{ height: 58, bgcolor: 'grey.100', position: 'relative', borderRadius: 1 }}>
            <Box title={entry.recipe} sx={{ position: 'absolute', left: `${left}%`, width: `${width}%`, height: '100%', bgcolor: entry.color, color: 'white', borderRadius: 1, px: 2, display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
              <Typography variant="body1" fontWeight={700} noWrap>{entry.step}</Typography>
            </Box>
          </Box>
        </Box>;
      })}
    </Box>}
  </Paper></Container>;
}
