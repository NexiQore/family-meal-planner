// Week Plan Screen - Meal Planning Calendar View

import { isDemoMode } from '../../shared/demoMode';
import { useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    Box,
    Button,
    Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import { usePlannedMeals } from '../../shared/hooks/useMeals';
import TimelineDayView from '../components/TimelineDayView';
import WeekAgenda from '../components/WeekAgenda';
import { PlannedMeal } from '../../shared/api/mealApi';

const toLocalDateString = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export default function WeekPlanScreen() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const requestedDate = searchParams.get('date');
    const initialDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate || '')
        ? new Date(`${requestedDate}T12:00:00`)
        : new Date();
    const [startDate, setStartDate] = useState<Date>(() => {
        const today = new Date(initialDate);
        const dayOfWeek = today.getDay();
        const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
        const monday = new Date(today.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        return monday;
    });
    const [endDate, setEndDate] = useState<Date>(() => {
        const end = new Date(startDate);
        end.setDate(end.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        return end;
    });

    const startDateStr = toLocalDateString(startDate);
    const endDateStr = toLocalDateString(endDate);

    const { data: meals, isLoading, error } = usePlannedMeals(startDateStr, endDateStr);

    const handleMealClick = (meal: PlannedMeal) => {
        if (meal.recipe?.id) {
            navigate(`/meals/${meal.id}`);
        }
    };

    const handleDateChange = useCallback((date: Date) => {
        // Update start and end date to include the selected date
        const weekStart = new Date(date);
        const dayOfWeek = weekStart.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        weekStart.setDate(weekStart.getDate() + diff);
        weekStart.setHours(0, 0, 0, 0);
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);
        
        setStartDate(weekStart);
        setEndDate(weekEnd);
    }, []);

    const handleGeneratePlan = () => {
        // Navigate to chat to generate plan (to be implemented)
        navigate('/chat?action=generate-plan');
    };

    return (
        <Container maxWidth="lg" sx={{ mt: { xs: 1.5, sm: 4 }, mb: 3 }}>
            <Paper elevation={isDemoMode() ? 0 : 3} sx={{ p: { xs: 2, sm: 4 }, ...(isDemoMode() ? { border: '1px solid #E6DFCF' } : {}) }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {!isDemoMode() && (<Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate('/dashboard')}
                        >
                            Zurück
                        </Button>)}
                        <Typography variant="h4" component="h1" sx={{ whiteSpace: 'nowrap' }}>
                            Wochenplan
                        </Typography>
                    </Box>
                    {!isDemoMode() && (<Button
                        variant="contained"
                        startIcon={<RefreshIcon />}
                        onClick={handleGeneratePlan}
                    >
                        Plan generieren
                    </Button>)}
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {(error as Error)?.message || 'Fehler beim Laden des Wochenplans'}
                    </Alert>
                )}

                {!isLoading && (!meals || meals.length === 0) ? (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                            Noch kein Wochenplan vorhanden
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            Erstelle einen neuen Plan, um mit der Essensplanung zu beginnen
                        </Typography>
                        <Button
                            variant="contained"
                            size="large"
                            startIcon={<AddIcon />}
                            onClick={handleGeneratePlan}
                        >
                            Ersten Plan erstellen
                        </Button>
                    </Box>
                ) : isDemoMode() ? (
                    <WeekAgenda
                        weekStart={startDate}
                        meals={meals || []}
                        isLoading={isLoading}
                        initialDate={initialDate}
                        preselect={!!requestedDate}
                        onMealClick={handleMealClick}
                        onShiftWeek={(days) => { const d = new Date(startDate); d.setDate(d.getDate() + days); handleDateChange(d); }}
                    />
                ) : (
                    <TimelineDayView
                        initialDate={initialDate}
                        meals={meals || []}
                        isLoading={isLoading}
                        onMealClick={handleMealClick}
                        onDateChange={handleDateChange}
                        onWeekChange={(weekStart) => {
                            const weekEnd = new Date(weekStart);
                            weekEnd.setDate(weekEnd.getDate() + 6);
                            weekEnd.setHours(23, 59, 59, 999);
                            setStartDate(weekStart);
                            setEndDate(weekEnd);
                        }}
                    />
                )}
            </Paper>
        </Container>
    );
}
