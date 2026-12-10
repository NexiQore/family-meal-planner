// Meal Detail Screen - Shows detailed information about a planned meal

import { getDemoScenario, isDemoMode } from '../../shared/demoMode';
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
    List,
    ListItem,
    ListItemText,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { usePlannedMeal } from '../../shared/hooks/useMeals';
import { useEffect } from 'react';
import { stageScroll } from '../../shared/stageBridge';

const MEAL_TYPE_LABELS: Record<string, string> = {
    breakfast: 'Frühstück',
    lunch: 'Mittagessen',
    dinner: 'Abendessen',
    snack: 'Snack',
};

export default function MealDetailScreen() {
    const { mealId } = useParams<{ mealId: string }>();
    const navigate = useNavigate();
    const { data: meal, isLoading, error } = usePlannedMeal(mealId || '', !!mealId);
    const replacement = isDemoMode() && getDemoScenario() === 'c';

    useEffect(() => {
        if (!replacement || !meal) return;
        const down = window.setTimeout(() => stageScroll(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), 1900), 2600);
        const up = window.setTimeout(() => stageScroll(0, 1500), 5400);
        return () => { window.clearTimeout(down); window.clearTimeout(up); };
    }, [meal, replacement]);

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

    const recipe = meal.recipe;
    const wish = (recipe?.tags.find((tag) => tag.startsWith('wunsch:')) || '').slice(7);
    const visibleTags = (recipe?.tags || []).filter((tag) => !tag.startsWith('gang:') && !tag.startsWith('spur:') && !tag.startsWith('wunsch:'));
    const isDuckRecipe = recipe?.tags.includes('ente');
    const dateLabel = new Date(`${meal.date}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
    const facts = [
        recipe?.servings ? { icon: <PeopleIcon fontSize="small" />, text: `${recipe.servings} Portionen` } : null,
        recipe?.prep_time_minutes ? { icon: <AccessTimeIcon fontSize="small" />, text: `${recipe.prep_time_minutes} Min Vorlauf` } : null,
        recipe?.cook_time_minutes ? { icon: <AccessTimeIcon fontSize="small" />, text: `${recipe.cook_time_minutes} Min Zubereitung` } : null,
    ].filter(Boolean) as { icon: JSX.Element; text: string }[];
    const label = { fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'secondary.dark', mb: 1 } as const;

    return (
        <Container maxWidth="md" sx={{ mt: { xs: 1.5, sm: 4 }, mb: 3 }}>
            <Paper elevation={0} sx={{ overflow: 'hidden', border: '1px solid #E6DFCF', animation: replacement ? 'recipeIn .65s ease both' : undefined, '@keyframes recipeIn': { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } } }}>
                <Box sx={{ background: 'linear-gradient(135deg, #1F4D3A 0%, #2F6B4F 100%)', color: '#fff', px: 2.5, py: 2.5 }}>
                    {!isDemoMode() && (
                        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/week-plan')} sx={{ color: '#fff', mb: 1, ml: -1 }}>Zurück</Button>
                    )}
                    <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '.14em', textTransform: 'uppercase', color: '#F1E2B8' }}>
                        {MEAL_TYPE_LABELS[meal.meal_type] || meal.meal_type} · {dateLabel}{meal.meal_time ? ` · ${meal.meal_time}` : ''}
                    </Typography>
                    <Typography variant="h4" component="h1" sx={{ mt: 0.75, textWrap: 'balance', fontSize: { xs: '1.45rem', sm: '1.9rem' } }}>
                        {recipe?.title || 'Kein Rezept'}
                    </Typography>
                    {replacement && <Chip size="small" label="Neues Menü · Alternative bestätigt" sx={{ mt: 1.5, bgcolor: '#F1E2B8', color: '#173D30', fontWeight: 800, animation: 'replacementIn .7s .5s ease both', '@keyframes replacementIn': { from: { opacity: 0, transform: 'translateX(-16px)' }, to: { opacity: 1, transform: 'translateX(0)' } } }} />}
                    {wish && (
                        <Chip size="small" icon={<FavoriteIcon sx={{ fontSize: 14, color: '#B23A3A !important' }} />} label={`Wunsch: ${wish}`} sx={{ mt: 1.5, bgcolor: '#FBF3DC', color: '#5A4513' }} />
                    )}
                </Box>

                {isDuckRecipe && <Box component="img" src="/entenbrust-weihnachten.png" alt="Entenbrust mit Apfelrotkohl, Klößen und Soße" sx={{ display: 'block', width: '100%', height: { xs: 205, sm: 300 }, objectFit: 'cover' }} />}

                <Box sx={{ px: 2.5, py: 2.5 }}>
                    {recipe?.description && (
                        <Typography variant="body1" color="text.secondary" sx={{ textWrap: 'pretty' }}>{recipe.description}</Typography>
                    )}

                    {facts.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                            {facts.map((fact) => (
                                <Box key={fact.text} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, px: 1.5, py: 0.75, borderRadius: 3, bgcolor: '#EEF5F0', color: '#1F4D3A', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>
                                    {fact.icon}{fact.text}
                                </Box>
                            ))}
                        </Box>
                    )}

                    {visibleTags.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 2 }}>
                            {visibleTags.map((tag) => <Chip key={tag} label={tag} size="small" variant="outlined" />)}
                        </Box>
                    )}

                    {isDuckRecipe && <Box sx={{ mt: 2.5, p: 1.5, borderRadius: 3, bgcolor: '#FBF3DC', borderLeft: '4px solid #C9A24B' }}>
                        <Typography sx={{ ...label, mb: .5 }}>Vorbereitung</Typography>
                        <Typography variant="body2">Rotkohl und Soßenansatz am Vortag zubereiten. Entenbrust 30 Minuten vor dem Braten aus dem Kühlschrank nehmen und trocken tupfen.</Typography>
                    </Box>}

                    {recipe?.ingredients && recipe.ingredients.length > 0 && (
                        <Box sx={{ mt: 3, ...(replacement ? { animation: 'recipeSectionIn .6s 1.2s ease both', '@keyframes recipeSectionIn': { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } } } : {}) }}>
                            <Typography sx={label}>Zutaten</Typography>
                            {recipe.ingredients.map((item) => (
                                <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderBottom: '1px solid #EFE9DA' }}>
                                    <Typography sx={{ fontWeight: 600 }}>{item.name}</Typography>
                                    <Typography color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{item.amount} {item.unit}</Typography>
                                </Box>
                            ))}
                        </Box>
                    )}

                    {recipe?.instructions && recipe.instructions.length > 0 && (
                        <Box sx={{ mt: 3, ...(replacement ? { animation: 'recipeSectionIn .6s 2s ease both' } : {}) }}>
                            <Typography sx={label}>Zubereitung</Typography>
                            {recipe.instructions.map((entry) => (
                                <Box key={entry.step} sx={{ display: 'grid', gridTemplateColumns: '30px 1fr', gap: 1.25, py: 0.75 }}>
                                    <Box sx={{ width: 26, height: 26, borderRadius: '50%', bgcolor: '#C9A24B', color: '#fff', fontWeight: 800, fontSize: 13, display: 'grid', placeItems: 'center' }}>{entry.step}</Box>
                                    <Typography sx={{ textWrap: 'pretty' }}>{entry.instruction}{entry.time_minutes ? ` (${entry.time_minutes} Min)` : ''}</Typography>
                                </Box>
                            ))}
                        </Box>
                    )}

                    {meal.mealAlternatives && meal.mealAlternatives.length > 0 && (
                        <Box sx={{ mt: 3 }}>
                            <Typography sx={label}>Alternativen</Typography>
                            <List disablePadding>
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

                    {meal.notes && (
                        <Box sx={{ mt: 3 }}>
                            <Typography sx={label}>Notizen</Typography>
                            <Typography variant="body2" color="text.secondary">{meal.notes}</Typography>
                        </Box>
                    )}
                </Box>
            </Paper>
        </Container>
    );
}
