import { useEffect, useState } from 'react';
import { Avatar, Box, Chip, Container, LinearProgress, Paper, Typography } from '@mui/material';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CallSplitIcon from '@mui/icons-material/CallSplit';
import { getDemoScenario } from '../../shared/demoMode';

type Message = { from: 'Martin' | 'ELLA'; text: string };

const DUCK_MESSAGES: Message[] = [
  { from: 'Martin', text: 'Ella, die Haut wird schon ziemlich dunkel.' },
  { from: 'ELLA', text: 'Reduziere die Hitze. Wir prüfen die Entenbrust gleich noch einmal, bevor wir sie wenden. Ich passe den weiteren Ablauf entsprechend an.' },
  { from: 'Martin', text: 'Kann ich parallel schon die Soße vorbereiten?' },
  { from: 'ELLA', text: 'Ja. Ich habe Dir die Vorbereitung der Soße als nächsten parallelen Arbeitsschritt eingeblendet.' },
];

const RISOTTO_MESSAGES: Message[] = [
  { from: 'Martin', text: 'Ella, das Risotto wird schon ziemlich fest.' },
  { from: 'ELLA', text: 'Reduziere die Hitze und gib etwas Brühe dazu. Wir prüfen die Konsistenz gleich noch einmal.' },
  { from: 'Martin', text: 'Kann ich parallel schon den Feldsalat vorbereiten?' },
  { from: 'ELLA', text: 'Ja. Ich habe Dir den Feldsalat als nächsten parallelen Arbeitsschritt eingeblendet.' },
];

// Tempo der Handy-Animation zentral (Keynote 11.12.: Gesamtdauer halbiert, vorher 1,6/7,0/13,5/20,0 s)
const MESSAGE_DELAYS_MS = [800, 3300, 6200, 9100];
const FADE_MS = 300;
const EASE = 'cubic-bezier(.22,.61,.36,1)';

export default function LiveCookingScreen() {
  const scenario = getDemoScenario();
  const isReplacement = scenario === 'c';
  const messages = isReplacement ? RISOTTO_MESSAGES : DUCK_MESSAGES;
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    const delays = MESSAGE_DELAYS_MS.map((delay, index) => window.setTimeout(() => setVisible(index + 1), delay));
    return () => delays.forEach(window.clearTimeout);
  }, [scenario]);
  const heatAdjusted = visible >= 2;
  const parallel = visible >= 4;
  const title = isReplacement ? 'Pilzrisotto zubereiten' : scenario === 'a' ? 'Entenbrust für 8 Personen' : 'Entenbrust zubereiten';
  const current = isReplacement
    ? 'Risottoreis glasig dünsten und Brühe nach und nach einrühren.'
    : scenario === 'd'
      ? 'Entenbrust in der Pfanne braten; Klöße und Soße parallel starten.'
      : scenario === 'b'
        ? 'Entenbrust ohne Backofen auf der Hautseite in der Pfanne kontrolliert garen.'
        : 'Entenbrust auf der Hautseite in eine kalte Pfanne legen und langsam erhitzen.';
  const status = scenario === 'd' ? '45-Minuten-Plan' : scenario === 'b' ? 'Nur Herd & Pfanne' : scenario === 'a' ? '8 Personen' : isReplacement ? 'Ersatzgericht' : '1. Feiertag';

  return <Container maxWidth="sm" sx={{ p: '0 !important', maxWidth: '390px !important', minHeight: 844, bgcolor: '#F6F1E8' }}>
    <Paper square elevation={0} sx={{ minHeight: 844, bgcolor: '#F6F1E8' }}>
      <Box sx={{ px: 2, pt: 2.5, pb: 2, bgcolor: '#173D30', color: '#fff' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Typography sx={{ fontWeight: 800 }}>Live-Kochassistent</Typography><Chip label="Schritt 3 von 7" size="small" sx={{ color: '#173D30', bgcolor: '#F1E2B8', fontWeight: 800 }} /></Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'center', mt: 1.2 }}><Typography variant="h5" sx={{ fontSize: 21 }}>{title}</Typography><Typography sx={{ fontSize: 10.5, color: '#F1E2B8', fontWeight: 800, whiteSpace: 'nowrap' }}>{status}</Typography></Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.25, mb: .5 }}><Typography sx={{ fontSize: 12 }}>Fortschritt</Typography><Typography sx={{ fontSize: 12, fontWeight: 800 }}>43 %</Typography></Box>
        <LinearProgress variant="determinate" value={43} sx={{ height: 7, borderRadius: 5, bgcolor: 'rgba(255,255,255,.18)', '& .MuiLinearProgress-bar': { bgcolor: '#C9A24B' } }} />
      </Box>
      <Box sx={{ px: 1.5, py: 1.4 }}>
        <Box sx={{ p: 1.4, bgcolor: '#fff', borderRadius: 3, border: '1px solid #E6DFCF' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: .6, mb: .7, color: 'text.secondary' }}><Typography sx={{ fontSize: 11, fontWeight: 800 }}>2</Typography><Typography sx={{ fontSize: 11 }}>{isReplacement ? 'Pilze kräftig anbraten' : 'Apfelrotkohl und Soßenansatz vorbereiten'}</Typography></Box>
          <Typography sx={{ fontSize: 10.5, letterSpacing: '.1em', textTransform: 'uppercase', color: '#756B5D', fontWeight: 800 }}>Aktueller Arbeitsschritt</Typography>
          <Typography sx={{ mt: .45, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35 }}>{current}</Typography>
          <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: .6 }}>
            <Box sx={{ display: 'flex', gap: .8, alignItems: 'center', color: heatAdjusted ? '#8E3B46' : '#756B5D', transition: `all ${FADE_MS}ms ${EASE}`, fontWeight: heatAdjusted ? 800 : 600 }}><LocalFireDepartmentIcon sx={{ fontSize: 18 }} /><Typography sx={{ fontSize: 12.5 }}>{heatAdjusted ? 'Hitze reduziert · Garzustand prüfen' : 'Langsam erhitzen'}</Typography></Box>
            <Box sx={{ display: 'flex', gap: .8, alignItems: 'center', color: '#2F6B4F', opacity: parallel ? 1 : 0, transform: parallel ? 'translateY(0)' : 'translateY(8px)', transition: `all ${FADE_MS}ms ${EASE}`, fontWeight: 800 }}><CallSplitIcon sx={{ fontSize: 18 }} /><Typography sx={{ fontSize: 12.5 }}>Parallel: {isReplacement ? 'Feldsalat vorbereiten' : 'Soße vorbereiten'}</Typography></Box>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: .6, mt: .8, pt: .7, borderTop: '1px solid #EFE9DA', color: 'text.secondary' }}><Typography sx={{ fontSize: 11, fontWeight: 800 }}>4</Typography><Typography sx={{ fontSize: 11 }}>{isReplacement ? 'Parmesan und Pilze unterheben' : 'Entenbrust ruhen lassen und Garzustand prüfen'}</Typography></Box>
        </Box>
        <Typography sx={{ mt: 1.3, mb: .7, fontSize: 10.5, letterSpacing: '.1em', textTransform: 'uppercase', color: '#756B5D', fontWeight: 800 }}>Live-Dialog mit ELLA</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: .75 }}>
          {messages.slice(0, visible).map((message, index) => <Box key={`${message.from}-${index}`} sx={{ display: 'flex', flexDirection: message.from === 'Martin' ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: .65, animation: `messageIn ${FADE_MS}ms ${EASE} both`, '@keyframes messageIn': { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } } }}>
            <Avatar sx={{ width: 25, height: 25, fontSize: 10, bgcolor: message.from === 'ELLA' ? '#2F6B4F' : '#657DA0', fontWeight: 800 }}>{message.from === 'ELLA' ? 'E' : 'M'}</Avatar>
            <Box sx={{ maxWidth: '82%', px: 1.15, py: .75, borderRadius: message.from === 'Martin' ? '14px 14px 3px 14px' : '14px 14px 14px 3px', bgcolor: message.from === 'Martin' ? '#E8EEF6' : '#fff', border: '1px solid #E6DFCF' }}><Typography sx={{ fontSize: 10, fontWeight: 800, color: message.from === 'ELLA' ? '#2F6B4F' : '#657DA0' }}>{message.from}</Typography><Typography sx={{ fontSize: 11.5, lineHeight: 1.3 }}>{message.text}</Typography></Box>
          </Box>)}
        </Box>
      </Box>
    </Paper>
  </Container>;
}
