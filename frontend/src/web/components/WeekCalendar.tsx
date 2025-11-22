// Week Calendar Component - Mobile-First Design

import { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Chip,
    IconButton,
    CircularProgress,
    Alert,
} from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { PlannedMeal } from '../../shared/api/mealApi';

interface WeekCalendarProps {
    meals: PlannedMeal[];
    isLoading?: boolean;
    onMealClick?: (meal: PlannedMeal) => void;
    onDateChange?: (startDate: Date, endDate: Date) => void;
}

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

export default function WeekCalendar({ meals, isLoading, onMealClick, onDateChange }: WeekCalendarProps) {
    const [currentWeekStart, setCurrentWeekStart] = useState(() => {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Monday
        const monday = new Date(today.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        return monday;
    });

    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);

    useEffect(() => {
        if (!onDateChange) return;

        const weekEnd = new Date(currentWeekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        // Use requestAnimationFrame to avoid infinite loops
        const timeoutId = setTimeout(() => {
            onDateChange(currentWeekStart, weekEnd);
        }, 0);

        return () => clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentWeekStart]);

    const getWeekDays = () => {
        const days = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(currentWeekStart);
            date.setDate(date.getDate() + i);
            days.push(date);
        }
        return days;
    };

    const getMealsForDate = (date: Date): PlannedMeal[] => {
        const dateStr = date.toISOString().split('T')[0];
        return meals.filter((meal) => {
            const mealDate = new Date(meal.date).toISOString().split('T')[0];
            return mealDate === dateStr;
        });
    };

    const handlePreviousWeek = () => {
        const newStart = new Date(currentWeekStart);
        newStart.setDate(newStart.getDate() - 7);
        setCurrentWeekStart(newStart);
    };

    const handleNextWeek = () => {
        const newStart = new Date(currentWeekStart);
        newStart.setDate(newStart.getDate() + 7);
        setCurrentWeekStart(newStart);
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
        const isLeftSwipe = distance > 50;
        const isRightSwipe = distance < -50;

        if (isLeftSwipe) {
            handleNextWeek();
        }
        if (isRightSwipe) {
            handlePreviousWeek();
        }
    };

    const formatDate = (date: Date): string => {
        const dayNames = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
        const dayName = dayNames[date.getDay()];
        const day = date.getDate();
        const month = date.getMonth() + 1;
        return `${dayName}, ${day}.${month}`;
    };

    const getStatusColor = (dayMeals: PlannedMeal[]): string => {
        if (dayMeals.length === 0) return '#EF5350'; // Red - not planned
        if (dayMeals.some((m) => m.mealAlternatives && m.mealAlternatives.length > 0)) {
            return '#FFB74D'; // Orange - has alternatives
        }
        return '#66BB6A'; // Green - fully planned
    };

    const weekDays = getWeekDays();
    const weekStartStr = weekDays[0].toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
    const weekEndStr = weekDays[6].toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            {/* Week Navigation */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <IconButton onClick={handlePreviousWeek} size="small">
                    <ArrowBackIosIcon />
                </IconButton>
                <Typography variant="h6">
                    Woche {weekStartStr} - {weekEndStr}
                </Typography>
                <IconButton onClick={handleNextWeek} size="small">
                    <ArrowForwardIosIcon />
                </IconButton>
            </Box>

            {/* Swipe Indicator */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <SwapHorizIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                    Wischen zum Navigieren
                </Typography>
            </Box>

            {/* Week Days */}
            <Box
                sx={{
                    display: 'flex',
                    overflowX: 'auto',
                    gap: 2,
                    pb: 2,
                    scrollSnapType: 'x mandatory',
                    '&::-webkit-scrollbar': {
                        height: 8,
                    },
                    '&::-webkit-scrollbar-thumb': {
                        backgroundColor: 'rgba(0,0,0,0.2)',
                        borderRadius: 4,
                    },
                }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {weekDays.map((day, index) => {
                    const dayMeals = getMealsForDate(day);
                    const statusColor = getStatusColor(dayMeals);

                    return (
                        <Paper
                            key={index}
                            elevation={3}
                            sx={{
                                minWidth: '80%',
                                maxWidth: '80%',
                                p: 2,
                                scrollSnapAlign: 'start',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    transform: 'translateY(-2px)',
                                    boxShadow: 6,
                                },
                                borderLeft: `4px solid ${statusColor}`,
                            }}
                            onClick={() => dayMeals.length > 0 && onMealClick?.(dayMeals[0])}
                        >
                            {/* Day Header */}
                            <Typography variant="h6" gutterBottom>
                                {formatDate(day)}
                            </Typography>

                            {/* Status Indicator */}
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Box
                                    sx={{
                                        width: 12,
                                        height: 12,
                                        borderRadius: '50%',
                                        backgroundColor: statusColor,
                                        mr: 1,
                                    }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                    {dayMeals.length === 0
                                        ? 'Nicht geplant'
                                        : dayMeals.some((m) => m.mealAlternatives && m.mealAlternatives.length > 0)
                                            ? 'Mit Alternativen'
                                            : 'Geplant'}
                                </Typography>
                            </Box>

                            {/* Meals */}
                            {dayMeals.length === 0 ? (
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                    Keine Mahlzeit geplant
                                </Typography>
                            ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    {dayMeals.map((meal) => (
                                        <Box key={meal.id}>
                                            {meal.recipe ? (
                                                <>
                                                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                                        {meal.recipe.title}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                                                        <Chip
                                                            label={MEAL_TYPE_LABELS[meal.meal_type] || meal.meal_type}
                                                            size="small"
                                                            sx={{
                                                                backgroundColor: MEAL_TYPE_COLORS[meal.meal_type] || '#757575',
                                                                color: 'white',
                                                                fontSize: '0.7rem',
                                                            }}
                                                        />
                                                        {meal.recipe.tags?.slice(0, 3).map((tag, idx) => (
                                                            <Chip key={idx} label={tag} size="small" variant="outlined" />
                                                        ))}
                                                    </Box>
                                                    {meal.mealAlternatives && meal.mealAlternatives.length > 0 && (
                                                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                                            <SwapHorizIcon sx={{ fontSize: 16, color: '#FFB74D', mr: 0.5 }} />
                                                            <Typography variant="caption" color="text.secondary">
                                                                {meal.mealAlternatives.length} Alternative(n)
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                    {meal.notes && (
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                            {meal.notes}
                                                        </Typography>
                                                    )}
                                                </>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                                    Kein Rezept zugewiesen
                                                </Typography>
                                            )}
                                        </Box>
                                    ))}
                                </Box>
                            )}
                        </Paper>
                    );
                })}
            </Box>
        </Box>
    );
}

