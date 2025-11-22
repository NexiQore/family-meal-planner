// Day View Component - Swipeable day-by-day meal view

import { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Chip,
    IconButton,
    CircularProgress,
    SwipeableDrawer,
} from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { PlannedMeal } from '../../shared/api/mealApi';

interface DayViewProps {
    meals: PlannedMeal[];
    isLoading?: boolean;
    onMealClick?: (meal: PlannedMeal) => void;
    onDateChange?: (date: Date) => void;
}

const DAY_NAMES = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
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

export default function DayView({ meals, isLoading, onMealClick, onDateChange }: DayViewProps) {
    const [currentDate, setCurrentDate] = useState<Date>(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    });

    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);

    // Group meals by date
    const mealsByDate = meals.reduce((acc, meal) => {
        const date = meal.date;
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(meal);
        return acc;
    }, {} as Record<string, PlannedMeal[]>);

    // Get current day's meals
    const currentDateStr = currentDate.toISOString().split('T')[0];
    const currentDayMeals = mealsByDate[currentDateStr] || [];

    // Sort meals by meal_type (breakfast, lunch, dinner, snack)
    const sortedMeals = [...currentDayMeals].sort((a, b) => {
        const order = ['breakfast', 'lunch', 'dinner', 'snack'];
        return order.indexOf(a.meal_type) - order.indexOf(b.meal_type);
    });

    const handlePreviousDay = () => {
        const prevDate = new Date(currentDate);
        prevDate.setDate(prevDate.getDate() - 1);
        prevDate.setHours(0, 0, 0, 0);
        setCurrentDate(prevDate);
        onDateChange?.(prevDate);
    };

    const handleNextDay = () => {
        const nextDate = new Date(currentDate);
        nextDate.setDate(nextDate.getDate() + 1);
        nextDate.setHours(0, 0, 0, 0);
        setCurrentDate(nextDate);
        onDateChange?.(nextDate);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;

        const distance = touchStart - touchEnd;
        const minSwipeDistance = 50;

        if (distance > minSwipeDistance) {
            handleNextDay();
        } else if (distance < -minSwipeDistance) {
            handlePreviousDay();
        }
    };

    const getDayName = (date: Date) => {
        const dayOfWeek = date.getDay();
        return DAY_NAMES[dayOfWeek === 0 ? 6 : dayOfWeek - 1];
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('de-DE', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                position: 'relative',
                minHeight: '100vh',
                backgroundColor: '#f5f5f5',
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Date Navigation Header */}
            <Paper
                elevation={2}
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#fff',
                }}
            >
                <IconButton onClick={handlePreviousDay} size="small">
                    <ArrowBackIosIcon />
                </IconButton>
                <Box sx={{ textAlign: 'center', flex: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                        {getDayName(currentDate)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {formatDate(currentDate)}
                    </Typography>
                </Box>
                <IconButton onClick={handleNextDay} size="small">
                    <ArrowForwardIosIcon />
                </IconButton>
            </Paper>

            {/* Meals List */}
            <Box sx={{ p: 2 }}>
                {sortedMeals.length === 0 ? (
                    <Paper
                        elevation={1}
                        sx={{
                            p: 4,
                            textAlign: 'center',
                            backgroundColor: '#fff',
                        }}
                    >
                        <Typography variant="body1" color="text.secondary">
                            Keine Mahlzeiten für diesen Tag geplant
                        </Typography>
                    </Paper>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {sortedMeals.map((meal) => (
                            <Paper
                                key={meal.id}
                                elevation={2}
                                sx={{
                                    p: 2,
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: 4,
                                    },
                                    backgroundColor: '#fff',
                                }}
                                onClick={() => onMealClick?.(meal)}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                                            {meal.recipe?.title || 'Kein Rezept'}
                                        </Typography>
                                        {meal.recipe?.description && (
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                {meal.recipe.description}
                                            </Typography>
                                        )}
                                    </Box>
                                    <Chip
                                        label={MEAL_TYPE_LABELS[meal.meal_type] || meal.meal_type}
                                        size="small"
                                        sx={{
                                            backgroundColor: MEAL_TYPE_COLORS[meal.meal_type] || '#757575',
                                            color: 'white',
                                            ml: 1,
                                        }}
                                    />
                                </Box>

                                {meal.mealAlternatives && meal.mealAlternatives.length > 0 && (
                                    <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid #e0e0e0' }}>
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                            Alternativen:
                                        </Typography>
                                        {meal.mealAlternatives.map((alt) => (
                                            <Typography key={alt.id} variant="caption" color="text.secondary">
                                                • {alt.recipe?.title || 'Kein Rezept'}
                                            </Typography>
                                        ))}
                                    </Box>
                                )}

                                {meal.recipe?.tags && meal.recipe.tags.length > 0 && (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                                        {meal.recipe.tags.slice(0, 3).map((tag, idx) => (
                                            <Chip key={idx} label={tag} size="small" variant="outlined" />
                                        ))}
                                    </Box>
                                )}
                            </Paper>
                        ))}
                    </Box>
                )}
            </Box>
        </Box>
    );
}

