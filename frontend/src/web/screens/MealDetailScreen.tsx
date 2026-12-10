// Meal Detail Screen - Shows detailed information about a planned meal

import { isDemoMode } from '../../shared/demoMode';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    Box,
    Button,
    Chip,
    CircularProgress,
    Alert,
    Divider,
    List,
    ListItem,
    ListItemText,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';
import { usePlannedMeal } from '../../shared/hooks/useMeals';

const MEAL_TYPE_LABELS: Record<string, string> = {
    breakfast: 'Frühstück',
    lunch: 'Mittagessen',
    dinner: 'Abendessen',
    snack: 'Snack',
};

const MEAL_TYPE_COLORS: Record<string, string> = {
    breakfast: '#FFB74D',
    lunch: '#66BB6A',
    dinner: '#42A5F5',
    snack: '#AB47BC',
};

export default function MealDetailScreen() {
    const { mealId } = useParams<{ mealId: string }>();
    const navigate = useNavigate();
    const { data: meal, isLoading, error } = usePlannedMeal(mealId || '', !!mealId);

    if (isLoading) {
        return (
            <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    if (error || !meal) {
        return (
            <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
                <Alert severity="error">
                    {(error as Error)?.message || 'Mahlzeit nicht gefunden'}
                </Alert>
                {!isDemoMode() && (<Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/week-plan')}
                    sx={{ mt: 2 }}
                >
                    Zurück zum Wochenplan
                </Button>)}
            </Container>
        );
    }

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    {!isDemoMode() && (<Button
                        variant="outlined"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate('/week-plan')}
                    >
                        Zurück
                    </Button>)}
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h4" component="h1" gutterBottom>
                            {meal.recipe?.title || 'Kein Rezept'}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                            <Chip
                                label={MEAL_TYPE_LABELS[meal.meal_type] || meal.meal_type}
                                sx={{
                                    backgroundColor: MEAL_TYPE_COLORS[meal.meal_type] || '#757575',
                                    color: 'white',
                                }}
                            />
                            <Chip
                                label={new Date(meal.date).toLocaleDateString('de-DE', {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                })}
                                variant="outlined"
                            />
                        </Box>
                    </Box>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Description */}
                {meal.recipe?.description && (
                    <Box sx={{ mb: 3 }}>
                        <Typography variant="body1" color="text.secondary">
                            {meal.recipe.description}
                        </Typography>
                    </Box>
                )}

                {/* Recipe Details */}
                {meal.recipe && (
                    <>
                        <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap' }}>
                            {meal.recipe.servings && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <PeopleIcon color="action" />
                                    <Typography variant="body2" color="text.secondary">
                                        {meal.recipe.servings} Portionen
                                    </Typography>
                                </Box>
                            )}
                            {meal.recipe.prep_time_minutes && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <AccessTimeIcon color="action" />
                                    <Typography variant="body2" color="text.secondary">
                                        {meal.recipe.prep_time_minutes} Min Vorbereitung
                                    </Typography>
                                </Box>
                            )}
                            {meal.recipe.cook_time_minutes && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <AccessTimeIcon color="action" />
                                    <Typography variant="body2" color="text.secondary">
                                        {meal.recipe.cook_time_minutes} Min Zubereitung
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        {/* Tags */}
                        {meal.recipe.tags && meal.recipe.tags.length > 0 && (
                            <Box sx={{ mb: 3 }}>
                                <Typography variant="subtitle2" gutterBottom>
                                    Tags:
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                    {meal.recipe.tags.map((tag, idx) => (
                                        <Chip key={idx} label={tag} size="small" variant="outlined" />
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </>
                )}

                {/* Alternatives */}
                {meal.mealAlternatives && meal.mealAlternatives.length > 0 && (
                    <Box sx={{ mt: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Alternativen
                        </Typography>
                        <List>
                            {meal.mealAlternatives.map((alt) => (
                                <ListItem key={alt.id} sx={{ pl: 0 }}>
                                    <ListItemText
                                        primary={alt.recipe?.title || 'Kein Rezept'}
                                        secondary={alt.recipe?.servings ? `${alt.recipe.servings} Portionen` : undefined}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </Box>
                )}

                {/* Notes */}
                {meal.notes && (
                    <Box sx={{ mt: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Notizen
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {meal.notes}
                        </Typography>
                    </Box>
                )}
            </Paper>
        </Container>
    );
}

