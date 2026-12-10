// Timeline Day View Component - Shows meals on a timeline from 06:00 to 24:00

import { isDemoMode } from '../../shared/demoMode';
import { useState, useEffect, useRef } from 'react';
import {
    Box,
    Paper,
    Typography,
    Chip,
    IconButton,
    CircularProgress,
} from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { PlannedMeal } from '../../shared/api/mealApi';
import { useUpdatePlannedMeal } from '../../shared/hooks/useMeals';

interface TimelineDayViewProps {
    meals: PlannedMeal[];
    isLoading?: boolean;
    onMealClick?: (meal: PlannedMeal) => void;
    onDateChange?: (date: Date) => void;
    onWeekChange?: (weekStart: Date) => void;
    initialDate?: Date;
}

const DAY_NAMES_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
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

const toLocalDateString = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Generate time slots from 06:00 to 24:00
// We have 19 hour marks: 06:00, 07:00, ..., 24:00
// This represents 18 hours of time (06:00 to 24:00 = 18 hours)
const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 6; hour <= 24; hour++) {
        slots.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    return slots;
};

const TIME_SLOTS = generateTimeSlots();
const TOTAL_HOURS = 18; // 06:00 to 24:00 = 18 hours

export default function TimelineDayView({
    meals,
    isLoading,
    onMealClick,
    onDateChange,
    onWeekChange,
    initialDate
}: TimelineDayViewProps) {
    const updateMealMutation = useUpdatePlannedMeal();
    const [currentDate, setCurrentDate] = useState<Date>(() => {
        const today = initialDate ? new Date(initialDate) : new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    });

    const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
        const today = initialDate ? new Date(initialDate) : new Date();
        const dayOfWeek = today.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const monday = new Date(today);
        monday.setDate(today.getDate() + diff);
        monday.setHours(0, 0, 0, 0);
        return monday;
    });

    const timelineRef = useRef<HTMLDivElement>(null);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);
    const [draggedMeal, setDraggedMeal] = useState<PlannedMeal | null>(null);
    const [dragPosition, setDragPosition] = useState<number | null>(null);
    const [dragOffset, setDragOffset] = useState<number>(0); // Offset from mouse to card top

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
    const currentDateStr = toLocalDateString(currentDate);
    const currentDayMeals = mealsByDate[currentDateStr] || [];

    // Sort meals by meal_time
    const sortedMeals = [...currentDayMeals].sort((a, b) => {
        if (!a.meal_time && !b.meal_time) return 0;
        if (!a.meal_time) return 1;
        if (!b.meal_time) return -1;
        return a.meal_time.localeCompare(b.meal_time);
    });

    // Calculate position for meal on timeline (use timeToPosition helper)
    const getMealPosition = (mealTime: string | null | undefined): number => {
        return timeToPosition(mealTime);
    };

    // Convert position percentage to time string with 15-minute snapping
    const positionToTime = (position: number): string => {
        const startMinutes = 6 * 60; // 06:00
        const endMinutes = 24 * 60; // 24:00
        const totalRange = endMinutes - startMinutes;
        const totalMinutes = startMinutes + (position / 100) * totalRange;

        // Snap to 15-minute intervals
        const snappedMinutes = Math.round(totalMinutes / 15) * 15;
        const hours = Math.floor(snappedMinutes / 60);
        const minutes = snappedMinutes % 60;

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    };

    // Convert time string to position percentage
    const timeToPosition = (time: string | null | undefined): number => {
        if (!time) return 0;
        const [hours, minutes] = time.split(':').map(Number);
        const totalMinutes = hours * 60 + minutes;
        const startMinutes = 6 * 60; // 06:00
        const endMinutes = 24 * 60; // 24:00
        const totalRange = endMinutes - startMinutes;
        const position = ((totalMinutes - startMinutes) / totalRange) * 100;
        return Math.max(0, Math.min(100, position));
    };

    // Handle drag start
    const handleDragStart = (e: React.DragEvent, meal: PlannedMeal) => {
        try {
            setDraggedMeal(meal);
            e.dataTransfer.effectAllowed = 'move';
            
            // Calculate offset from mouse position to card top
            if (timelineRef.current) {
                const rect = timelineRef.current.getBoundingClientRect();
                const mouseY = e.clientY - rect.top;
                const cardPosition = getMealPosition(meal.meal_time);
                const cardTopPixels = (cardPosition / 100) * rect.height;
                const offset = mouseY - cardTopPixels;
                setDragOffset(offset);
                
                // Set initial drag position based on current meal position (don't jump on start)
                setDragPosition(cardPosition);
            } else {
                // Fallback if timelineRef is not available
                setDragOffset(0);
                setDragPosition(getMealPosition(meal.meal_time));
            }
            
            // Make drag image invisible
            const dragImage = document.createElement('div');
            dragImage.style.position = 'absolute';
            dragImage.style.top = '-1000px';
            document.body.appendChild(dragImage);
            e.dataTransfer.setDragImage(dragImage, 0, 0);
            document.body.removeChild(dragImage);
        } catch (error) {
            console.error('Error in handleDragStart:', error);
            // Ensure we still set the dragged meal even if calculation fails
            setDraggedMeal(meal);
            setDragOffset(0);
            setDragPosition(getMealPosition(meal.meal_time));
        }
    };

    // Handle drag over timeline
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        if (!timelineRef.current || !draggedMeal) return;
        
        const rect = timelineRef.current.getBoundingClientRect();
        const mouseY = e.clientY - rect.top;
        
        // Calculate position accounting for drag offset (where user clicked on card)
        // Use dragOffset if available, otherwise use 0 (center of card)
        const offset = dragOffset || 0;
        const adjustedY = mouseY - offset;
        const position = (adjustedY / rect.height) * 100;
        const clampedPosition = Math.max(0, Math.min(100, position));
        
        // Snap to 15-minute intervals for visual feedback
        const snappedTime = positionToTime(clampedPosition);
        const snappedPosition = timeToPosition(snappedTime);
        
        setDragPosition(snappedPosition);
    };

    // Handle mouse move for better UX (even when not dragging)
    const handleMouseMove = (e: React.MouseEvent) => {
        if (!draggedMeal || !timelineRef.current) return;
        
        const rect = timelineRef.current.getBoundingClientRect();
        const mouseY = e.clientY - rect.top;
        
        // Calculate position accounting for drag offset
        // Use dragOffset if available, otherwise use 0 (center of card)
        const offset = dragOffset || 0;
        const adjustedY = mouseY - offset;
        const position = (adjustedY / rect.height) * 100;
        const clampedPosition = Math.max(0, Math.min(100, position));
        
        // Snap to 15-minute intervals
        const snappedTime = positionToTime(clampedPosition);
        const snappedPosition = timeToPosition(snappedTime);
        
        setDragPosition(snappedPosition);
    };

    // Handle drop
    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();

        if (!draggedMeal || dragPosition === null) return;

        const newTime = positionToTime(dragPosition);

        try {
            await updateMealMutation.mutateAsync({
                mealId: draggedMeal.id,
                data: {
                    meal_time: newTime,
                },
            });
        } catch (error) {
            console.error('Error updating meal time:', error);
        } finally {
            setDraggedMeal(null);
            setDragPosition(null);
            setDragOffset(0);
        }
    };

    // Handle drag end
    const handleDragEnd = () => {
        setDraggedMeal(null);
        setDragPosition(null);
        setDragOffset(0);
    };

    // Get week days
    const getWeekDays = () => {
        const days = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(currentWeekStart);
            date.setDate(currentWeekStart.getDate() + i);
            days.push(date);
        }
        return days;
    };

    const weekDays = getWeekDays();
    // Nach dem Rendern der Daten die erste Mahlzeit in den sichtbaren Bereich holen.
    useEffect(() => {
        const timeline = timelineRef.current;
        const firstMeal = sortedMeals[0];
        if (!timeline || !firstMeal) return;

        const frame = window.requestAnimationFrame(() => {
            const mealPosition = timeToPosition(firstMeal.meal_time) / 100;
            const mealTop = mealPosition * timeline.scrollHeight;
            const topPadding = isDemoMode() ? 24 : Math.min(220, timeline.clientHeight * 0.3);
            timeline.scrollTop = Math.max(0, mealTop - topPadding);
        });

        return () => window.cancelAnimationFrame(frame);
    }, [currentDateStr, sortedMeals.length, sortedMeals[0]?.id, sortedMeals[0]?.meal_time]);

    const handlePreviousDay = () => {
        const prevDate = new Date(currentDate);
        prevDate.setDate(prevDate.getDate() - 1);
        prevDate.setHours(0, 0, 0, 0);
        setCurrentDate(prevDate);
        
        // Update week start if we moved to previous week
        const dayOfWeek = prevDate.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const monday = new Date(prevDate);
        monday.setDate(prevDate.getDate() + diff);
        monday.setHours(0, 0, 0, 0);
        
        if (monday.getTime() !== currentWeekStart.getTime()) {
            setCurrentWeekStart(monday);
            onWeekChange?.(monday);
        }
        
        onDateChange?.(prevDate);
    };

    const handleNextDay = () => {
        const nextDate = new Date(currentDate);
        nextDate.setDate(nextDate.getDate() + 1);
        nextDate.setHours(0, 0, 0, 0);
        setCurrentDate(nextDate);
        
        // Update week start if we moved to next week
        const dayOfWeek = nextDate.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const monday = new Date(nextDate);
        monday.setDate(nextDate.getDate() + diff);
        monday.setHours(0, 0, 0, 0);
        
        if (monday.getTime() !== currentWeekStart.getTime()) {
            setCurrentWeekStart(monday);
            onWeekChange?.(monday);
        }
        
        onDateChange?.(nextDate);
    };

    const handlePreviousWeek = () => {
        const prevWeek = new Date(currentWeekStart);
        prevWeek.setDate(prevWeek.getDate() - 7);
        setCurrentWeekStart(prevWeek);
        setCurrentDate(prevWeek);
        onWeekChange?.(prevWeek);
        onDateChange?.(prevWeek);
    };

    const handleNextWeek = () => {
        const nextWeek = new Date(currentWeekStart);
        nextWeek.setDate(nextWeek.getDate() + 7);
        setCurrentWeekStart(nextWeek);
        setCurrentDate(nextWeek);
        onWeekChange?.(nextWeek);
        onDateChange?.(nextWeek);
    };

    const handleDayClick = (date: Date) => {
        setCurrentDate(date);
        
        // Update week start to match the clicked day's week
        const dayOfWeek = date.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const monday = new Date(date);
        monday.setDate(date.getDate() + diff);
        monday.setHours(0, 0, 0, 0);
        
        if (monday.getTime() !== currentWeekStart.getTime()) {
            setCurrentWeekStart(monday);
            onWeekChange?.(monday);
        }
        
        onDateChange?.(date);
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
                touchAction: 'pan-y', // Enable vertical scrolling, horizontal swipe
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Week Overview Header */}
            <Paper
                elevation={2}
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 20,
                    p: 1,
                    backgroundColor: '#fff',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <IconButton onClick={handlePreviousWeek} size="small">
                        <ArrowBackIosIcon fontSize="small" />
                    </IconButton>
                    <Typography variant="body2" color="text.secondary">
                        {currentWeekStart.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })} -{' '}
                        {new Date(currentWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE', {
                            day: '2-digit',
                            month: '2-digit',
                        })}
                    </Typography>
                    <IconButton onClick={handleNextWeek} size="small">
                        <ArrowForwardIosIcon fontSize="small" />
                    </IconButton>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-around', gap: 0.5 }}>
                    {weekDays.map((day, index) => {
                        const dayStr = toLocalDateString(day);
                        const isToday = dayStr === toLocalDateString(new Date());
                        const isSelected = dayStr === currentDateStr;
                        const dayMeals = mealsByDate[dayStr] || [];

                        return (
                            <Box
                                key={index}
                                onClick={() => handleDayClick(day)}
                                sx={{
                                    flex: 1,
                                    textAlign: 'center',
                                    p: 1,
                                    borderRadius: 1,
                                    cursor: 'pointer',
                                    backgroundColor: isSelected ? '#4CAF50' : 'transparent',
                                    color: isSelected ? '#fff' : isToday ? '#4CAF50' : 'text.primary',
                                    fontWeight: isSelected || isToday ? 'bold' : 'normal',
                                    border: isToday && !isSelected ? '2px solid #4CAF50' : 'none',
                                    '&:hover': {
                                        backgroundColor: isSelected ? '#4CAF50' : '#f0f0f0',
                                    },
                                }}
                            >
                                <Typography variant="caption" sx={{ display: 'block', fontSize: '0.7rem' }}>
                                    {DAY_NAMES_SHORT[index]}
                                </Typography>
                                <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                                    {day.getDate()}
                                </Typography>
                                {dayMeals.length > 0 && (
                                    <Box
                                        sx={{
                                            width: 4,
                                            height: 4,
                                            borderRadius: '50%',
                                            backgroundColor: isSelected ? '#fff' : '#4CAF50',
                                            mx: 'auto',
                                            mt: 0.5,
                                        }}
                                    />
                                )}
                            </Box>
                        );
                    })}
                </Box>
            </Paper>

            {/* Date Navigation Header */}
            <Paper
                elevation={1}
                sx={{
                    position: 'sticky',
                    top: 80,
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
                        {DAY_NAMES[currentDate.getDay() === 0 ? 6 : currentDate.getDay() - 1]}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {formatDate(currentDate)}
                    </Typography>
                </Box>
                <IconButton onClick={handleNextDay} size="small">
                    <ArrowForwardIosIcon />
                </IconButton>
            </Paper>

            {/* Timeline View */}
            <Box
                ref={timelineRef}
                sx={{
                    height: 'calc(100vh - 200px)',
                    overflowY: 'auto',
                    position: 'relative',
                    p: 2,
                }}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onMouseMove={handleMouseMove}
            >
                {/* Time slots */}
                {/* Use the same coordinate system as meal positioning: 0% = 06:00, 100% = 24:00 */}
                <Box sx={{ position: 'relative', minHeight: isDemoMode() ? '4200px' : '2000px' }}>
                    {TIME_SLOTS.map((time, index) => {
                        // Calculate position using the same system as timeToPosition
                        // Hour 6 (index 0) = 0%, Hour 7 (index 1) = 1/18 * 100%, ..., Hour 24 (index 18) = 18/18 * 100% = 100%
                        const position = (index / TOTAL_HOURS) * 100;
                        
                        return (
                            <Box
                                key={time}
                                sx={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    top: `${position}%`,
                                    borderTop: '1px solid #e0e0e0',
                                    height: '1px',
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    sx={{
                                        position: 'absolute',
                                        left: 0,
                                        top: -8,
                                        color: 'text.secondary',
                                        fontSize: '0.7rem',
                                    }}
                                >
                                    {time}
                                </Typography>
                            </Box>
                        );
                    })}

                    {/* Drop indicator with time label */}
                    {dragPosition !== null && draggedMeal && (
                        <>
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    top: `${dragPosition}%`,
                                    height: '2px',
                                    backgroundColor: '#4CAF50',
                                    zIndex: 10,
                                    pointerEvents: 'none',
                                    '&::before': {
                                        content: '""',
                                        position: 'absolute',
                                        left: 0,
                                        top: '-4px',
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        backgroundColor: '#4CAF50',
                                    },
                                }}
                            />
                            {/* Time label - positioned above the green line */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: 0,
                                    top: `${dragPosition}%`,
                                    transform: 'translateY(-100%)',
                                    backgroundColor: '#4CAF50',
                                    color: 'white',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    fontSize: '0.7rem',
                                    fontWeight: 'bold',
                                    zIndex: 12,
                                    pointerEvents: 'none',
                                    marginLeft: '45px',
                                    marginBottom: '4px',
                                }}
                            >
                                {positionToTime(dragPosition)}
                            </Box>
                        </>
                    )}

                    {/* Meals positioned on timeline */}
                    {sortedMeals.map((meal) => {
                        const isDragging = draggedMeal?.id === meal.id;
                        let position: number;
                        let displayTime: string;
                        
                        if (isDragging && dragPosition !== null) {
                            position = dragPosition;
                            displayTime = positionToTime(dragPosition);
                        } else {
                            position = getMealPosition(meal.meal_time);
                            // Ensure displayed time matches the position (snapped to 15-min intervals)
                            displayTime = positionToTime(position);
                            console.log(`[Meal Card] meal.id=${meal.id}, meal.meal_time=${meal.meal_time}, position=${position.toFixed(2)}%, displayTime=${displayTime}`);
                        }
                        
                        return (
                            <Paper
                                key={meal.id}
                                draggable
                                onDragStart={(e) => handleDragStart(e, meal)}
                                onDragEnd={handleDragEnd}
                                elevation={isDragging ? 8 : 2}
                                sx={{
                                    position: 'absolute',
                                    left: 60,
                                    right: 16,
                                    top: `${position}%`,
                                    p: 1.5,
                                    mb: 1,
                                    cursor: isDragging ? 'grabbing' : 'grab',
                                    transition: isDragging ? 'none' : 'transform 0.2s, box-shadow 0.2s',
                                    backgroundColor: isDragging ? '#f5f5f5' : '#fff',
                                    borderLeft: `4px solid ${MEAL_TYPE_COLORS[meal.meal_type] || '#757575'}`,
                                    opacity: isDragging ? 0.7 : 1,
                                    transform: isDragging ? 'scale(1.05)' : 'none',
                                    zIndex: isDragging ? 20 : 1,
                                    '&:hover': {
                                        transform: isDragging ? 'scale(1.05)' : 'translateX(4px)',
                                        boxShadow: isDragging ? 8 : 4,
                                    },
                                }}
                                onClick={() => !isDragging && onMealClick?.(meal)}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                            {meal.recipe?.title || 'Kein Rezept'}
                                        </Typography>
                                        {displayTime && (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                                <AccessTimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                                <Typography variant="caption" color="text.secondary">
                                                    {displayTime}
                                                </Typography>
                                            </Box>
                                        )}
                                        {meal.recipe?.description && (
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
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
                                            fontSize: '0.65rem',
                                            height: 20,
                                            ml: 1,
                                        }}
                                    />
                                </Box>

                                {meal.mealAlternatives && meal.mealAlternatives.length > 0 && (
                                    <Box sx={{ mt: 1, pt: 0.5, borderTop: '1px solid #e0e0e0' }}>
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                            Alternativen:
                                        </Typography>
                                        {meal.mealAlternatives.map((alt) => (
                                            <Typography key={alt.id} variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>
                                                • {alt.recipe?.title || 'Kein Rezept'}
                                            </Typography>
                                        ))}
                                    </Box>
                                )}
                            </Paper>
                        );
                    })}

                    {sortedMeals.length === 0 && (
                        <Box
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                textAlign: 'center',
                            }}
                        >
                            <Typography variant="body1" color="text.secondary">
                                Keine Mahlzeiten für diesen Tag geplant
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}
