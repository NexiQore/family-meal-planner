// Wünsche der ganzen Familie (Demo-Ansicht, Keynote)

import { Box, Chip, Container, Paper, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import GroupIcon from '@mui/icons-material/Group';
import { useSearchParams } from 'react-router-dom';
import { FAMILY } from '../../shared/demoFamily';

export default function FamilyWishesScreen() {
    const [params] = useSearchParams();
    const focus = (params.get('fokus') || window.location.hash.slice(1)).toLocaleLowerCase('de-DE');
    return (
        <Container maxWidth="sm" sx={{ p: '0 !important', width: '100%', maxWidth: '390px !important', minHeight: 844, bgcolor: '#F6F1E8' }}>
            <Paper elevation={0} square sx={{ minHeight: 844, overflow: 'hidden', border: 0, bgcolor: '#F6F1E8' }}>
                <Box sx={{ background: 'linear-gradient(135deg, #173D30 0%, #2F6B4F 100%)', color: '#fff', px: 2, pt: 2.25, pb: 1.5, display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 1 }}>
                    <Box><Typography sx={{ fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: '#F1E2B8', fontWeight: 800 }}>Weihnachten 2026</Typography><Typography variant="h5" component="h1" sx={{ whiteSpace: 'nowrap', fontSize: '1.28rem' }}>Wünsche der anderen</Typography></Box>
                    <Chip icon={<GroupIcon sx={{ color: '#F1E2B8 !important' }} />} label="9 Personen" size="small" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,.13)' }} />
                </Box>
                <Box sx={{ px: 1.25, py: 1.1, display: 'flex', flexDirection: 'column', gap: 0.7 }}>
                    {FAMILY.map((person) => (
                        <Box id={person.id} data-person={person.id} key={person.name} sx={{ display: 'grid', gridTemplateColumns: '38px 1fr', gap: 1.1, alignItems: 'center', px: 1, py: 0.7, minHeight: 76, bgcolor: '#fff', borderRadius: 2.5, border: '2px solid', borderColor: focus === person.id || focus === person.name.toLocaleLowerCase('de-DE') ? '#C9A24B' : 'transparent', boxShadow: focus === person.id || focus === person.name.toLocaleLowerCase('de-DE') ? '0 0 0 3px rgba(201,162,75,.22), 0 5px 16px rgba(42,58,51,.14)' : '0 2px 7px rgba(42,58,51,.07)', transform: focus === person.id || focus === person.name.toLocaleLowerCase('de-DE') ? 'scale(1.015)' : 'none', transition: 'all .35s ease' }}>
                            <Box sx={{ width: 38, height: 38, borderRadius: '50%', bgcolor: person.farbe, color: '#fff', fontWeight: 800, display: 'grid', placeItems: 'center', fontSize: 16, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.25)' }}>{person.name.slice(0, 1)}</Box>
                            <Box sx={{ minWidth: 0 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                    <Typography sx={{ fontWeight: 800, fontSize: 14.5, lineHeight: 1.15 }}>{person.name} <Box component="span" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: 11 }}>· {person.rolle}</Box></Typography>
                                    {person.hinweis && <Chip size="small" label={person.hinweis} sx={{ height: 19, fontSize: 10, bgcolor: person.id === 'ella' ? '#E8EEF6' : '#EAF4EC', color: '#244C38' }} />}
                                </Box>
                                <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start', mt: 0.25 }}>
                                    <FavoriteIcon sx={{ fontSize: 13, color: '#B23A3A', mt: '3px' }} />
                                    <Typography sx={{ fontSize: 12.5, lineHeight: 1.25, fontWeight: 600 }}>{person.wunsch}</Typography>
                                </Box>
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Paper>
        </Container>
    );
}
