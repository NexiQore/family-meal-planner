// Profile Screen - Overview and Edit

import { isDemoMode } from '../../shared/demoMode';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    Box,
    Chip,
    Button,
    Grid,
    Alert,
    CircularProgress,
    Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useProfile, useUpdateProfile } from '../../shared/hooks/useProfile';
import { DIET_TYPE_LABELS, ALLERGY_LABELS, GOAL_LABELS } from '../../shared/constants/validation';
import ProfileEditDialog from '../components/ProfileEditDialog';

export default function ProfileScreen() {
    const { data: profile, isLoading, error } = useProfile();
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

    if (!profile) {
        return null;
    }

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {!isDemoMode() && (<Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate('/dashboard')}
                            sx={{ minWidth: 'auto' }}
                        >
                            Zurück
                        </Button>)}
                        <Typography variant="h4" component="h1">
                            Mein Profil
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        startIcon={<EditIcon />}
                        onClick={() => setEditOpen(true)}
                    >
                        Bearbeiten
                    </Button>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Ernährungstyp */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Ernährungstyp
                    </Typography>
                    <Chip
                        label={DIET_TYPE_LABELS[profile.diet_type as keyof typeof DIET_TYPE_LABELS] || profile.diet_type}
                        color="primary"
                        sx={{ fontSize: '1rem', py: 2.5 }}
                    />
                </Box>

                {/* Allergien */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Allergien & Unverträglichkeiten
                    </Typography>
                    {profile.allergies && profile.allergies.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {profile.allergies.map((allergy) => (
                                <Chip
                                    key={allergy}
                                    label={ALLERGY_LABELS[allergy as keyof typeof ALLERGY_LABELS] || allergy}
                                    color="warning"
                                    variant="outlined"
                                />
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            Keine Allergien angegeben
                        </Typography>
                    )}
                </Box>

                {/* Gesundheitsvorgaben */}
                {profile.health_restrictions && (
                    <Box sx={{ mb: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Gesundheitsbedingte Einschränkungen
                        </Typography>
                        <Alert severity="warning" sx={{ mt: 1 }}>
                            {profile.health_restrictions_description || 'Gesundheitsbedingte Einschränkungen aktiviert'}
                        </Alert>
                    </Box>
                )}

                {/* Abneigungen */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Abneigungen
                    </Typography>
                    {profile.dislikes && profile.dislikes.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {profile.dislikes.map((dislike, index) => (
                                <Chip key={index} label={dislike} variant="outlined" />
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            Keine Abneigungen angegeben
                        </Typography>
                    )}
                </Box>

                {/* Ziele */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Ziele
                    </Typography>
                    {profile.goals && profile.goals.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {profile.goals.map((goal) => (
                                <Chip
                                    key={goal}
                                    label={GOAL_LABELS[goal as keyof typeof GOAL_LABELS] || goal}
                                    color="success"
                                    variant="outlined"
                                />
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            Keine Ziele angegeben
                        </Typography>
                    )}
                </Box>
            </Paper>

            <ProfileEditDialog
                open={editOpen}
                onClose={() => setEditOpen(false)}
                profile={profile}
            />
        </Container>
    );
}

