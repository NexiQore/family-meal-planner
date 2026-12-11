import { Box, Chip, Container, LinearProgress, Paper, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PeopleIcon from '@mui/icons-material/People';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { getDemoScenario } from '../../shared/demoMode';

type Scenario = 'basis' | 'a' | 'b' | 'c' | 'd';
type Change = { icon: JSX.Element; title: string; detail: string; tone?: string };

const DATA: Record<Scenario, { eyebrow: string; title: string; status: string; changes: Change[] }> = {
  basis: {
    eyebrow: 'Plan für den 1. Feiertag', title: 'Alles vorbereitet', status: '6 Personen', changes: [
      { icon: <RestaurantIcon />, title: 'Drei Gänge', detail: 'Kürbissuppe · Entenbrust · Bratapfel' },
      { icon: <ShoppingCartIcon />, title: 'Einkauf abgeglichen', detail: 'Butter, Mehl und Kartoffeln sind im Vorrat' },
      { icon: <AccessTimeIcon />, title: 'Zeitplan steht', detail: 'Vorbereitung ab 15:00 · Essen um 19:00' },
    ],
  },
  a: {
    eyebrow: 'Challenge A · Überraschungsbesuch', title: 'Aus 6 werden 8', status: 'Plan aktualisiert', changes: [
      { icon: <PeopleIcon />, title: '8 Personen', detail: 'Zwei zusätzliche Entenportionen' },
      { icon: <RestaurantIcon />, title: 'Menü angepasst', detail: 'Suppe gestreckt · Rotkohl und Klöße großzügiger' },
      { icon: <ShoppingCartIcon />, title: 'Einkauf ergänzt', detail: '+2 Entenbrüste · +4 Klöße · zusätzliche Beilagen' },
      { icon: <AccessTimeIcon />, title: 'Früher beginnen', detail: 'Suppe vorbereiten · Ente in zwei Durchgängen' },
    ],
  },
  b: {
    eyebrow: 'Challenge B · Technischer Ausfall', title: 'Backofen nicht verfügbar', status: 'Herd & Pfanne', changes: [
      { icon: <RestaurantIcon />, title: 'Ente aus der Pfanne', detail: 'Langsam auf der Hautseite garen' },
      { icon: <AutoAwesomeIcon />, title: 'Dessert ersetzt', detail: 'Bratapfel wird zum Apfelkompott mit Vanilleeis' },
      { icon: <AccessTimeIcon />, title: 'Geräte neu belegt', detail: 'Drei Herdplatten · keine Ofenschritte' },
      { icon: <ShoppingCartIcon />, title: 'Einkauf aktualisiert', detail: 'Marzipan und Mandeln entfallen · Vanilleeis bleibt' },
    ],
  },
  c: {
    eyebrow: 'Challenge C · Begrenzte Ressourcen', title: 'Ente nicht verfügbar', status: 'Ersatzmenü', changes: [
      { icon: <ShoppingCartIcon />, title: 'Vorrat geprüft', detail: 'Risottoreis, Pilze, Parmesan und Feldsalat vorhanden' },
      { icon: <RestaurantIcon />, title: 'Neues Hauptgericht', detail: 'Pilzrisotto mit Parmesan und Feldsalat' },
      { icon: <AutoAwesomeIcon />, title: 'Rezept ersetzt', detail: 'Festlich, glutenfrei und für 6 Personen' },
      { icon: <ShoppingCartIcon />, title: 'Einkauf angepasst', detail: 'Ente entfernt · frische Kräuter und Zitrone ergänzt' },
    ],
  },
  d: {
    eyebrow: 'Challenge D · Zeitdruck', title: 'Noch 45 Minuten', status: 'Countdown läuft', changes: [
      { icon: <AccessTimeIcon />, title: 'Suppe gestrichen', detail: 'Ein Gang weniger · sofort loslegen' },
      { icon: <RestaurantIcon />, title: 'Beilagen vereinfacht', detail: 'Vorbereiteter Rotkohl · schnelle Klöße' },
      { icon: <AutoAwesomeIcon />, title: 'Ente aus der Pfanne', detail: 'Direkte Hitze, Garzustand kontrollieren' },
      { icon: <AccessTimeIcon />, title: 'Parallel arbeiten', detail: 'Klöße und Soße laufen gleichzeitig' },
    ],
  },
};

export default function ChallengeScreen() {
  const raw = getDemoScenario();
  const scenario = (raw in DATA ? raw : 'basis') as Scenario;
  const data = DATA[scenario];
  return <Container maxWidth="sm" sx={{ p: '0 !important', maxWidth: '390px !important', minHeight: 844, bgcolor: '#F6F1E8' }}>
    <Paper square elevation={0} sx={{ minHeight: 844, bgcolor: '#F6F1E8' }}>
      <Box sx={{ px: 2, pt: 3, pb: 2.5, color: '#fff', bgcolor: '#173D30' }}>
        <Typography sx={{ fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: '#F1E2B8', fontWeight: 800 }}>{data.eyebrow}</Typography>
        <Typography variant="h4" sx={{ fontSize: 27, mt: .5, lineHeight: 1.15 }}>{data.title}</Typography>
        <Chip label={data.status} sx={{ mt: 1.5, color: '#173D30', bgcolor: '#F1E2B8', fontWeight: 800 }} />
      </Box>
      <Box sx={{ px: 1.5, py: 2 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '.1em', color: '#756B5D', textTransform: 'uppercase', mb: 1 }}>ELLA passt den Plan an</Typography>
        <LinearProgress variant="determinate" value={100} sx={{ height: 5, borderRadius: 4, mb: 2, bgcolor: '#E4DDD0', '& .MuiLinearProgress-bar': { bgcolor: '#C9A24B', animation: 'planProgress 4.8s ease both', transformOrigin: 'left' }, '@keyframes planProgress': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } } }} />
        {data.changes.map((item, index) => <Box key={item.title} sx={{ display: 'grid', gridTemplateColumns: '43px 1fr', gap: 1.2, alignItems: 'center', p: 1.35, mb: 1, bgcolor: '#fff', borderRadius: 3, border: '1px solid #E6DFCF', boxShadow: '0 3px 12px rgba(42,58,51,.07)', opacity: 0, animation: 'changeIn .55s ease forwards', animationDelay: `${.7 + index * 1.05}s`, '@keyframes changeIn': { from: { opacity: 0, transform: 'translateY(18px)' }, to: { opacity: 1, transform: 'translateY(0)' } } }}>
          <Box sx={{ width: 43, height: 43, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#EEF5F0', color: '#2F6B4F', '& svg': { fontSize: 22 } }}>{item.icon}</Box>
          <Box><Typography sx={{ fontWeight: 800, fontSize: 15 }}>{item.title}</Typography><Typography sx={{ fontSize: 12.5, color: 'text.secondary', lineHeight: 1.35 }}>{item.detail}</Typography></Box>
        </Box>)}
      </Box>
    </Paper>
  </Container>;
}
