// Profile Edit Dialog Component

import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Checkbox,
    FormGroup,
    Chip,
    Box,
    Typography,
    Alert,
    CircularProgress,
} from '@mui/material';
import { useUpdateProfile } from '../../shared/hooks/useProfile';
import {
    DIET_TYPES,
    DIET_TYPE_LABELS,
    ALLERGIES,
    ALLERGY_LABELS,
    GOALS,
    GOAL_LABELS,
} from '../../shared/constants/validation';
import { Profile } from '../../shared/api/profileApi';

interface ProfileEditDialogProps {
    open: boolean;
    onClose: () => void;
    profile: Profile;
}

export default function ProfileEditDialog({ open, onClose, profile }: ProfileEditDialogProps) {
    const updateProfile = useUpdateProfile();
    const [dietType, setDietType] = useState(profile.diet_type);
    const [allergies, setAllergies] = useState<string[]>(profile.allergies || []);
    const [healthRestrictions, setHealthRestrictions] = useState(profile.health_restrictions);
    const [healthRestrictionsDescription, setHealthRestrictionsDescription] = useState(
        profile.health_restrictions_description || ''
    );
    const [dislikes, setDislikes] = useState<string[]>(profile.dislikes || []);
    const [goals, setGoals] = useState<string[]>(profile.goals || []);
    const [dislikeInput, setDislikeInput] = useState('');

    useEffect(() => {
        if (open) {
            setDietType(profile.diet_type);
            setAllergies(profile.allergies || []);
            setHealthRestrictions(profile.health_restrictions);
            setHealthRestrictionsDescription(profile.health_restrictions_description || '');
            setDislikes(profile.dislikes || []);
            setGoals(profile.goals || []);
        }
    }, [open, profile]);

    const handleAllergyToggle = (allergy: string) => {
        setAllergies((prev) =>
            prev.includes(allergy) ? prev.filter((a) => a !== allergy) : [...prev, allergy]
        );
    };

    const handleGoalToggle = (goal: string) => {
        setGoals((prev) =>
            prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
        );
    };

    const handleAddDislike = () => {
        if (dislikeInput.trim() && !dislikes.includes(dislikeInput.trim())) {
            setDislikes([...dislikes, dislikeInput.trim()]);
            setDislikeInput('');
        }
    };

    const handleRemoveDislike = (dislike: string) => {
        setDislikes(dislikes.filter((d) => d !== dislike));
    };

    const handleSave = async () => {
        try {
            await updateProfile.mutateAsync({
                diet_type: dietType,
                allergies,
                health_restrictions: healthRestrictions,
                health_restrictions_description: healthRestrictionsDescription || null,
                dislikes,
                goals,
            });
            onClose();
        } catch (error) {
            // Error handling is done by the mutation
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Profil bearbeiten</DialogTitle>
            <DialogContent>
                {updateProfile.isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {(updateProfile.error as Error)?.message || 'Fehler beim Speichern'}
                    </Alert>
                )}

                {/* Ernährungstyp */}
                <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Ernährungstyp</InputLabel>
                    <Select
                        value={dietType}
                        label="Ernährungstyp"
                        onChange={(e) => setDietType(e.target.value)}
                    >
                        {DIET_TYPES.map((type) => (
                            <MenuItem key={type} value={type}>
                                {DIET_TYPE_LABELS[type]}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                {/* Allergien */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Allergien & Unverträglichkeiten
                    </Typography>
                    <FormGroup>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {ALLERGIES.map((allergy) => (
                                <FormControlLabel
                                    key={allergy}
                                    control={
                                        <Checkbox
                                            checked={allergies.includes(allergy)}
                                            onChange={() => handleAllergyToggle(allergy)}
                                        />
                                    }
                                    label={ALLERGY_LABELS[allergy]}
                                />
                            ))}
                        </Box>
                    </FormGroup>
                </Box>

                {/* Gesundheitsvorgaben */}
                <Box sx={{ mb: 3 }}>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={healthRestrictions}
                                onChange={(e) => setHealthRestrictions(e.target.checked)}
                            />
                        }
                        label="Gesundheitsbedingte Einschränkungen"
                    />
                    {healthRestrictions && (
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Beschreibung"
                            value={healthRestrictionsDescription}
                            onChange={(e) => setHealthRestrictionsDescription(e.target.value)}
                            sx={{ mt: 2 }}
                            placeholder="Beschreibe deine gesundheitsbedingten Einschränkungen..."
                        />
                    )}
                </Box>

                {/* Abneigungen */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Abneigungen
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                        {dislikes.map((dislike, index) => (
                            <Chip
                                key={index}
                                label={dislike}
                                onDelete={() => handleRemoveDislike(dislike)}
                                variant="outlined"
                            />
                        ))}
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <TextField
                            size="small"
                            placeholder="z.B. Brokkoli"
                            value={dislikeInput}
                            onChange={(e) => setDislikeInput(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddDislike();
                                }
                            }}
                            sx={{ flexGrow: 1 }}
                        />
                        <Button variant="outlined" onClick={handleAddDislike}>
                            Hinzufügen
                        </Button>
                    </Box>
                </Box>

                {/* Ziele */}
                <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        Ziele
                    </Typography>
                    <FormGroup>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {GOALS.map((goal) => (
                                <FormControlLabel
                                    key={goal}
                                    control={
                                        <Checkbox
                                            checked={goals.includes(goal)}
                                            onChange={() => handleGoalToggle(goal)}
                                        />
                                    }
                                    label={GOAL_LABELS[goal]}
                                />
                            ))}
                        </Box>
                    </FormGroup>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Abbrechen</Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={updateProfile.isPending}
                    startIcon={updateProfile.isPending ? <CircularProgress size={20} /> : null}
                >
                    Speichern
                </Button>
            </DialogActions>
        </Dialog>
    );
}

