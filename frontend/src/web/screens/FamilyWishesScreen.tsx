// Wünsche der ganzen Familie (Demo-Ansicht, Keynote)

import { Box, Chip, Container, Paper, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import BlockIcon from '@mui/icons-material/Block';
import { FAMILY } from '../../shared/demoFamily';

export default function FamilyWishesScreen() {
    return (
        <Container maxWidth="md" sx={{ mt: 1, mb: 1 }}>
            <Paper elevation={0} sx={{ overflow: 'hidden', border: '1px solid #E6DFCF' }}>
                <Box sx={{ background: 'linear-gradient(135deg, #1F4D3A 0%, #2F6B4F 100%)', color: '#fff', px: 2, py: 1.25, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
                    <Typography variant="h5" component="h1" sx={{ whiteSpace: 'nowrap', fontSize: '1.25rem' }}>Wünsche der Familie</Typography>
                    <Typography variant="body2" sx={{ opacity: 0.85, whiteSpace: 'nowrap' }}>{FAMILY.length} Personen</Typography>
                </Box>
                <Box sx={{ px: 1.5, py: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    {FAMILY.map((person, index) => (
                        <Box key={person.name} sx={{ display: 'grid', gridTemplateColumns: '38px 1fr', gap: 1.25, alignItems: 'start', py: 0.75, borderBottom: index < FAMILY.length - 1 ? '1px solid #EFE9DA' : 'none' }}>
                            <Box sx={{ width: 38, height: 38, borderRadius: '50%', bgcolor: person.farbe, color: '#fff', fontWeight: 800, display: 'grid', placeItems: 'center', fontSize: 16 }}>{person.name.slice(0, 1)}</Box>
                            <Box sx={{ minWidth: 0 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                    <Typography sx={{ fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>{person.name} <Box component="span" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: 12 }}>· {person.rolle}</Box></Typography>
                                    <Chip size="small" label={person.ziel} sx={{ height: 20, fontSize: 11, bgcolor: '#FBF3DC', color: '#5A4513', border: '1px solid #C9A24B' }} />
                                </Box>
                                <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start', mt: 0.25 }}>
                                    <FavoriteIcon sx={{ fontSize: 13, color: '#B23A3A', mt: '3px' }} />
                                    <Typography sx={{ fontSize: 13, lineHeight: 1.3, textWrap: 'pretty' }}>{person.wunsch}</Typography>
                                </Box>
                                {person.abneigung !== 'nichts' && (
                                    <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center', mt: 0.15, color: '#7A2A2A' }}>
                                        <BlockIcon sx={{ fontSize: 12 }} />
                                        <Typography sx={{ fontSize: 12, fontWeight: 600 }}>Kein: {person.abneigung}</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Paper>
        </Container>
    );
}
