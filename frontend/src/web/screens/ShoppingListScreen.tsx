import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Container, Paper, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isDemoMode } from '../../shared/demoMode';
import { useNavigate } from 'react-router-dom';
import { getPantry, getShoppingList, toggleShoppingItem } from '../../shared/api/demoDataApi';

const emojis: [string, string][] = [
  ['kürbis', '🎃'], ['rotkohl', '🥬'], ['orange', '🍊'], ['apfel', '🍎'], ['äpfel', '🍎'], ['ente', '🦆'], ['sahne', '🥛'], ['vanille', '🍮'],
  ['klöße', '🥔'], ['kartoffel', '🥔'], ['haselnüsse', '🌰'], ['marzipan', '🍬'], ['mandel', '🥜'], ['zwiebel', '🧅'], ['mehl', '🌾'], ['zucker', '🍬'],
  ['butter', '🧈'], ['ei', '🥚'], ['käse', '🧀'], ['milch', '🥛'], ['fisch', '🐟'], ['zander', '🐟'],
];
const emojiFor = (name: string, category?: string | null) => {
  const n = name.toLowerCase();
  const hit = emojis.find(([key]) => n.includes(key));
  if (hit) return hit[1];
  return ({ Gemüse: '🥕', Fleisch: '🥩', Milch: '🥛', Trocken: '🛍️', Dessert: '🍰' } as Record<string, string>)[category || ''] || '🛒';
};
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ShoppingListScreen() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['shopping-list'], queryFn: getShoppingList });
  const pantryQuery = useQuery({ queryKey: ['pantry-reconciliation'], queryFn: getPantry });
  const toggle = useMutation({ mutationFn: toggleShoppingItem, onSuccess: () => client.invalidateQueries({ queryKey: ['shopping-list'] }) });
  const items = query.data?.items || [];
  const [leaving, setLeaving] = useState<string[]>([]);
  const demoStarted = useRef(false);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const tap = useCallback((id: string) => {
    setLeaving((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setTimeout(() => { toggle.mutate(id, { onSettled: () => setLeaving((prev) => prev.filter((x) => x !== id)) }); }, 380);
  }, [toggle]);
  const tapRef = useRef(tap);
  tapRef.current = tap;

  const runDemo = useCallback(async () => {
    if (demoStarted.current) return;
    demoStarted.current = true;
    const scrollTo = async (target: number, ms: number) => {
      const from = window.scrollY; const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        const p = (performance.now() - t0) / ms; window.scrollTo(0, from + (target - from) * (p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p))); await wait(16);
      }
      window.scrollTo(0, target);
    };
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    await scrollTo(max, 3500); await wait(500); await scrollTo(0, 2500); await wait(500);
    const open = itemsRef.current.filter((item) => !item.checked).slice(0, 3);
    for (const item of open) {
      const el = document.querySelector(`[data-item="${item.id}"]`);
      if (el) { const y = (el as HTMLElement).getBoundingClientRect().top + window.scrollY - window.innerHeight / 3; await scrollTo(Math.max(0, y), 700); }
      await wait(350); tapRef.current(item.id); await wait(1100);
    }
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => { if (event.data && event.data.t === 'einkauf-demo') { demoStarted.current = false; void runDemo(); } };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [runDemo]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!query.data || (!params.has('auto') && params.get('scroll') !== '1')) return;
    const timer = setTimeout(() => void runDemo(), 2000);
    return () => clearTimeout(timer);
  }, [query.data, runDemo]);

  const open = items.filter((item) => !item.checked);
  const done = items.filter((item) => item.checked);
  const stocked = (pantryQuery.data?.available || []).filter((item) => ['butter', 'mehl', 'kartoffeln'].includes(item.name.toLocaleLowerCase('de-DE')));
  const categories = [...new Set(open.map((item) => item.category || 'Sonstiges'))];
  // Kategorien als sanfte Farbflächen im selben Fluss (kein Abschnittsumbruch); Farben aus dem Keynote-Farbraum, gedämpft
  const tints: Record<string, [string, string, string]> = {
    Gemüse: ['#E3F1E6', '#BFDCC6', '#2F6B4F'], Fleisch: ['#FBE6D6', '#F0C6A6', '#9A4F1D'], Milch: ['#DDF0F5', '#B3DCE8', '#1B6477'],
    Dessert: ['#FBF0D2', '#EFD9A0', '#8A6410'], Trocken: ['#EFE9DA', '#D9CFB5', '#6B5C34'],
  };
  const tintCycle: [string, string, string][] = [['#E3F1E6', '#BFDCC6', '#2F6B4F'], ['#DDF0F5', '#B3DCE8', '#1B6477'], ['#FBE6D6', '#F0C6A6', '#9A4F1D'], ['#FBF0D2', '#EFD9A0', '#8A6410']];
  const tintFor = (category: string) => tints[category] || tintCycle[Math.max(0, categories.indexOf(category)) % tintCycle.length];
  const tile = (item: (typeof items)[number], isDone: boolean) => {
    const out = leaving.includes(item.id);
    const [bg, rand, ink] = isDone ? ['#F1EEE6', '#E6DFCF', '#6B6B6B'] : tintFor(item.category || 'Sonstiges');
    return <Box key={item.id} lang="de" title={item.note || undefined} data-item={item.id} data-kategorie={item.category || 'Sonstiges'} onClick={() => !out && tap(item.id)} sx={{
      cursor: 'pointer', textAlign: 'center', borderRadius: 2.5, p: .75, height: 104, boxSizing: 'border-box', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      bgcolor: bg, border: `1px solid ${rand}`, opacity: isDone ? 0.6 : 1,
      transition: 'transform .38s ease, opacity .38s ease', transform: out ? 'scale(0.2)' : 'none', ...(out ? { opacity: 0 } : {}),
      '&:active': { transform: 'scale(.94)' },
    }}>
      <Box component="span" sx={{ fontSize: 30, lineHeight: 1, filter: isDone ? 'grayscale(1)' : 'none' }}>{emojiFor(item.name, item.category)}</Box>
      <Typography component="span" sx={{ mt: .5, width: '100%', fontWeight: 700, fontSize: 13, lineHeight: 1.12, color: '#1f2a24', hyphens: 'auto', overflowWrap: 'break-word', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', textDecoration: isDone ? 'line-through' : 'none' }}>{item.name}</Typography>
      <Typography component="span" sx={{ fontSize: 11.5, lineHeight: 1.2, color: ink, whiteSpace: 'nowrap' }}>{item.amount} {item.unit}</Typography>
    </Box>;
  };
  const flow = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: .75, mt: 1.5 };

  return <Container maxWidth="md" sx={{ my: { xs: 1.5, sm: 4 } }}><Paper elevation={0} sx={{ p: { xs: 1.5, sm: 4 }, border: '1px solid #E6DFCF' }}>
    {!isDemoMode() && <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 3 }}>Zurück</Button>}
    <Typography variant="h4" component="h1" sx={{ whiteSpace: 'nowrap' }}>Einkaufsliste</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{open.length} offen · {done.length} gekauft</Typography>
    {categories.length > 1 && <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.25, mt: .75, fontSize: 11, color: '#6B6B6B' }} data-testid="einkauf-legende">
      {categories.map((category) => <Box key={category} component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: .5 }}><Box component="span" sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: tintFor(category)[0], border: `1px solid ${tintFor(category)[1]}` }} />{category}</Box>)}
    </Box>}
    {query.isLoading && <Box sx={{ textAlign: 'center', p: 8 }}><CircularProgress /></Box>}
    {query.error && <Alert severity="error">{(query.error as Error).message}</Alert>}
    {stocked.length > 0 && <Box sx={{ mt: 1.5, p: 1.25, borderRadius: 3, bgcolor: '#EEF5F0', border: '1px solid #D6E6D9' }}>
      <Typography sx={{ fontSize: 11, fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', color: '#2F6B4F' }}>Vorratsabgleich · bereits vorhanden</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: .6, mt: .8 }}>{stocked.map((item) => <Chip key={item.id} size="small" label={`✓ ${item.name} entfernt`} sx={{ bgcolor: '#fff' }} />)}</Box>
    </Box>}
    {categories.length > 0 && <Box sx={flow} data-testid="einkauf-grid">
      {categories.flatMap((category) => open.filter((item) => (item.category || 'Sonstiges') === category).map((item) => tile(item, false)))}
    </Box>}
    {!query.isLoading && !open.length && <Typography sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>Alles gekauft 🎉</Typography>}
    {done.length > 0 && <>
      <Typography sx={{ mt: 3, fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'secondary.dark' }}>Zuletzt gekauft</Typography>
      <Box sx={flow}>{done.map((item) => tile(item, true))}</Box>
    </>}
  </Paper></Container>;
}
