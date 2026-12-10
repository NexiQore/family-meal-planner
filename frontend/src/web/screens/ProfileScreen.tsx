// Profile Screen - Overview and Edit

import { isDemoMode } from '../../shared/demoMode';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Paper, Typography, Box, Chip, Button, Alert, CircularProgress, Avatar, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import StarIcon from '@mui/icons-material/Star';
import DiamondOutlinedIcon from '@mui/icons-material/DiamondOutlined';
import EcoOutlinedIcon from '@mui/icons-material/Spa';
import BoltIcon from '@mui/icons-material/Bolt';
import { useProfile, useUpdateProfile } from '../../shared/hooks/useProfile';
import { DIET_TYPE_LABELS, ALLERGY_LABELS, GOAL_LABELS } from '../../shared/constants/validation';
import ProfileEditDialog from '../components/ProfileEditDialog';

const FESTIVE_GOALS = [
    { key: 'simple', icon: <BoltIcon fontSize="small" />, hint: 'entspannt, sicher, schnell' },
    { key: 'exclusive', icon: <DiamondOutlinedIcon fontSize="small" />, hint: 'hochwertig, mit Akzent' },
    { key: 'stars', icon: <StarIcon fontSize="small" />, hint: 'raffiniert, machbar' },
    { key: 'down_to_earth', icon: <EcoOutlinedIcon fontSize="small" />, hint: 'vertraute Klassiker' },
] as const;

const GOAL_SENTENCE = 'Besonders auf Sterneniveau, bodenständig und einfach zuzubereiten';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Box sx={{ mt: 2.5 }}>
            <Typography variant="overline" sx={{ display: 'block', color: 'text.secondary', fontWeight: 700, letterSpacing: '.08em', mb: 1, lineHeight: 1.4 }}>
                {title}
            </Typography>
            {children}
        </Box>
    );
}

export default function ProfileScreen() {
    const { data: profile, isLoading, error } = useProfile();
    const update = useUpdateProfile();
    const [editOpen, setEditOpen] = useState(false);
    const navigate = useNavigate();

    if (isLoading) {
        return (
            <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
                <CircularProgress />
            </Container>
        );
    }
    if (error) {
        return (
            <Container maxWidth="md" sx={{ mt: 4 }}>
                <Alert severity="error">Fehler beim Laden des Profils</Alert>
            </Container>
        );
    }
    if (!profile) return null;

    const goals = profile.goals || [];
    const toggleGoal = (key: string) => {
        const next = goals.includes(key) ? goals.filter((goal) => goal !== key) : [...goals, key];
        update.mutate({ goals: next });
    };
    const name = (profile.display_name || 'Martin').replace(/\s*\(.*\)\s*$/, '');
    const otherGoals = goals.filter((goal) => !FESTIVE_GOALS.some((entry) => entry.key === goal));

    return (
        <Container maxWidth="md" sx={{ mt: { xs: 1.5, sm: 4 }, mb: 3 }}>
            <Paper elevation={0} sx={{ overflow: 'hidden', border: '1px solid #E6DFCF' }}>
                <Box sx={{ background: 'linear-gradient(135deg, #1F4D3A 0%, #2F6B4F 100%)', color: '#fff', px: 2.5, pt: 2, pb: 2.5, position: 'relative' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                            {!isDemoMode() && (
                                <IconButton onClick={() => navigate('/dashboard')} sx={{ color: '#fff' }} aria-label="Zurück"><ArrowBackIcon /></IconButton>
                            )}
                            <Typography variant="h5" component="h1" sx={{ whiteSpace: 'nowrap', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                                Mein Profil
                            </Typography>
                        </Box>
                        <Button
                            size="small"
                            startIcon={<EditIcon />}
                            onClick={() => setEditOpen(true)}
                            sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,.16)', minHeight: 36, py: 0.5, px: 1.5, '&:hover': { bgcolor: 'rgba(255,255,255,.26)' }, whiteSpace: 'nowrap' }}
                        >
                            Bearbeiten
                        </Button>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2.5 }}>
                        <Avatar
                            src="/martin.webp"
                            alt={name}
                            sx={{ width: 84, height: 84, border: '3px solid #C9A24B', boxShadow: '0 4px 14px rgba(0,0,0,.3)' }}
                        >
                            {name.slice(0, 1)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="h5" sx={{ whiteSpace: 'nowrap', fontSize: { xs: '1.4rem', sm: '1.7rem' } }}>{name}</Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8, whiteSpace: 'nowrap' }}>Familie Muster · Weihnachten 2026</Typography>
                            <Chip
                                size="small"
                                label={DIET_TYPE_LABELS[profile.diet_type as keyof typeof DIET_TYPE_LABELS] || profile.diet_type}
                                sx={{ mt: 0.75, bgcolor: '#F1E2B8', color: '#5A4513' }}
                            />
                        </Box>
                    </Box>
                </Box>

                <Box sx={{ px: 2.5, pt: 0.5, pb: 3 }}>
                    <Section title="Ziele für das Festessen">
                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                            {FESTIVE_GOALS.map(({ key, icon, hint }) => {
                                const on = goals.includes(key);
                                return (
                                    <Box
                                        key={key}
                                        role="button"
                                        aria-pressed={on}
                                        onClick={() => toggleGoal(key)}
                                        sx={{
                                            display: 'flex', alignItems: 'center', gap: 1, px: 1.25, py: 1.25, borderRadius: 3, cursor: 'pointer', userSelect: 'none',
                                            border: '1.5px solid', borderColor: on ? '#C9A24B' : '#E0D9C8',
                                            bgcolor: on ? '#FBF3DC' : '#FAF8F2', color: on ? '#5A4513' : 'text.secondary',
                                            fontWeight: 700, whiteSpace: 'nowrap', transition: 'all .15s',
                                        }}
                                    >
                                        {icon}
                                        <Box sx={{ minWidth: 0 }}>
                                            <Box component="span" sx={{ display: 'block', lineHeight: 1.2 }}>{GOAL_LABELS[key as keyof typeof GOAL_LABELS]}</Box>
                                            <Box component="span" sx={{ display: 'block', fontSize: 11, fontWeight: 500, opacity: 0.8, lineHeight: 1.3, whiteSpace: 'normal' }}>{hint}</Box>
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', mt: 1.5, p: 1.5, borderRadius: 3, bgcolor: '#EEF5F0', color: '#1F4D3A' }}>
                            <AutoAwesomeIcon fontSize="small" sx={{ mt: '2px', color: '#C9A24B' }} />
                            <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap', fontSize: { xs: 9.5, sm: 14 } }}>{GOAL_SENTENCE}</Typography>
                        </Box>
                        {otherGoals.length > 0 && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
                                {otherGoals.map((goal) => (
                                    <Chip key={goal} variant="outlined" color="primary" label={GOAL_LABELS[goal as keyof typeof GOAL_LABELS] || goal} />
                                ))}
                            </Box>
                        )}
                    </Section>

                    <Section title="Abneigungen">
                        {profile.dislikes && profile.dislikes.length > 0 ? (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {profile.dislikes.map((dislike, index) => (
                                    <Chip key={index} label={dislike} sx={{ bgcolor: '#F6E3E1', color: '#7A2A2A' }} />
                                ))}
                            </Box>
                        ) : (
                            <Typography variant="body2" color="text.secondary">Keine Abneigungen angegeben</Typography>
                        )}
                    </Section>

                    <Section title="Allergien & Unverträglichkeiten">
                        {profile.allergies && profile.allergies.length > 0 ? (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {profile.allergies.map((allergy) => (
                                    <Chip key={allergy} color="warning" variant="outlined" label={ALLERGY_LABELS[allergy as keyof typeof ALLERGY_LABELS] || allergy} />
                                ))}
                            </Box>
                        ) : (
                            <Typography variant="body2" color="text.secondary">Keine Allergien angegeben</Typography>
                        )}
                    </Section>

                    {profile.health_restrictions && (
                        <Section title="Gesundheitsbedingte Einschränkungen">
                            <Alert severity="warning">
                                {profile.health_restrictions_description || 'Gesundheitsbedingte Einschränkungen aktiviert'}
                            </Alert>
                        </Section>
                    )}
                </Box>
            </Paper>

            <ProfileEditDialog open={editOpen} onClose={() => setEditOpen(false)} profile={profile} />
        </Container>
    );
}
