// Wochenplan als ruhige Tagesliste (mobil), Feiertage 24.-26.12. hervorgehoben

import { useEffect, useState } from 'react';
import { Box, Chip, IconButton, Typography, CircularProgress } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import StarIcon from '@mui/icons-material/Star';
import FavoriteIcon from '@mui/icons-material/Favorite';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { PlannedMeal } from '../../shared/api/mealApi';

const DAY_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const GANG_LABELS: Record<string, string> = { vorspeise: 'Vorspeise', hauptgang: 'Hauptgang', dessert: 'Dessert' };
const TYPE_LABELS: Record<string, string> = { breakfast: 'Frühstück', lunch: 'Mittagessen', dinner: 'Abendessen', snack: 'Snack' };
const HOLIDAYS: Record<string, string> = { '12-24': 'Heiligabend', '12-25': '1. Weihnachtstag', '12-26': '2. Weihnachtstag' };

const pad = (n: number) => String(n).padStart(2, '0');
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const holidayOf = (d: Date) => HOLIDAYS[`${pad(d.getMonth() + 1)}-${pad(d.getDate())}`];
const gangOf = (meal: PlannedMeal) => meal.recipe?.tags.find((tag) => tag.startsWith('gang:'))?.slice(5);

interface Props {
    weekStart: Date;
    meals: PlannedMeal[];
    isLoading: boolean;
    initialDate: Date;
    /** false: kein Tag markiert, bis er bewusst angetippt wird (Demo) */
    preselect?: boolean;
    onMealClick: (meal: PlannedMeal) => void;
    onShiftWeek: (days: number) => void;
}

export default function WeekAgenda({ weekStart, meals, isLoading, initialDate, preselect = true, onMealClick, onShiftWeek }: Props) {
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return d; });
    const [selected, setSelected] = useState<string | null>(preselect ? key(initialDate) : null);
    useEffect(() => {
        if (selected !== null && !days.some((d) => key(d) === selected)) setSelected(key(days[0]));
    }, [weekStart]); // eslint-disable-line react-hooks/exhaustive-deps

    const dayMeals = (k: string) => meals.filter((meal) => (meal.date || '').slice(0, 10) === k);
    const selectedDate = days.find((d) => key(d) === selected) || days[0];
    const list = selected === null ? [] : dayMeals(selected).slice().sort((a, b) => (a.meal_time || '').localeCompare(b.meal_time || ''));
    const holiday = selected === null ? undefined : holidayOf(selectedDate);
    const range = `${pad(days[0].getDate())}.${pad(days[0].getMonth() + 1)}. – ${pad(days[6].getDate())}.${pad(days[6].getMonth() + 1)}.`;
    const longDate = selected === null ? '' : selectedDate.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <Box>
            <Box sx={{ bgcolor: '#FAF8F2', border: '1px solid #E6DFCF', borderRadius: 4, p: 1.25 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.5 }}>
                    <IconButton size="small" onClick={() => onShiftWeek(-7)} aria-label="Vorherige Woche"><ChevronLeftIcon /></IconButton>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary', whiteSpace: 'nowrap' }}>{range}</Typography>
                    <IconButton size="small" onClick={() => onShiftWeek(7)} aria-label="Nächste Woche"><ChevronRightIcon /></IconButton>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5, mt: 0.5 }}>
                    {days.map((d, i) => {
                        const k = key(d);
                        const isSel = k === selected;
                        const fest = !!holidayOf(d);
                        const count = dayMeals(k).length;
                        return (
                            <Box
                                key={k}
                                role="button"
                                onClick={() => setSelected(k)}
                                sx={{
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.25, py: 0.75, borderRadius: 2.5, cursor: 'pointer', userSelect: 'none',
                                    border: '1.5px solid', borderColor: fest ? '#C9A24B' : 'transparent',
                                    bgcolor: isSel ? (fest ? '#C9A24B' : '#2F6B4F') : fest ? '#FBF3DC' : 'transparent',
                                    color: isSel ? '#fff' : fest ? '#5A4513' : 'text.primary',
                                }}
                            >
                                <Typography sx={{ fontSize: 11, fontWeight: 600, opacity: 0.8, lineHeight: 1.2 }}>{DAY_SHORT[i]}</Typography>
                                <Typography sx={{ fontSize: 17, fontWeight: 800, lineHeight: 1.2 }}>{d.getDate()}</Typography>
                                <Box sx={{ height: 12, display: 'flex', alignItems: 'center' }}>
                                    {fest ? <StarIcon sx={{ fontSize: 12, color: isSel ? '#fff' : '#C9A24B' }} /> : count > 0 ? <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: isSel ? '#fff' : '#2F6B4F' }} /> : null}
                                </Box>
                            </Box>
                        );
                    })}
                </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 2.5, mb: 1.5, minHeight: 32 }}>
                <Typography variant="h6" sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>{longDate}</Typography>
                {holiday && <Chip size="small" icon={<StarIcon sx={{ fontSize: 14, color: '#A8842F !important' }} />} label={holiday} sx={{ bgcolor: '#FBF3DC', color: '#5A4513', border: '1px solid #C9A24B' }} />}
            </Box>

            {isLoading && <Box sx={{ textAlign: 'center', py: 4 }}><CircularProgress size={28} /></Box>}
            {!isLoading && list.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>{selected === null ? 'Tag antippen, um den Plan zu sehen.' : 'Für diesen Tag ist noch nichts geplant.'}</Typography>
            )}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                {list.map((meal) => {
                    const gang = gangOf(meal);
                    const label = gang ? GANG_LABELS[gang] : TYPE_LABELS[meal.meal_type];
                    const wish = (meal.recipe?.tags.find((tag) => tag.startsWith('wunsch:')) || '').slice(7);
                    return (
                        <Box
                            key={meal.id}
                            onClick={() => onMealClick(meal)}
                            sx={{ display: 'grid', gridTemplateColumns: '48px 1fr', gap: 1.25, p: 1.5, bgcolor: '#fff', border: '1px solid #E6DFCF', borderLeft: '5px solid', borderLeftColor: holiday ? '#C9A24B' : '#2F6B4F', borderRadius: 3, cursor: meal.recipe?.id ? 'pointer' : 'default', boxShadow: '0 2px 8px rgba(42,58,51,.06)' }}
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 0.25 }}>
                                <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography sx={{ fontSize: 14, fontWeight: 800, mt: 0.25 }}>{meal.meal_time || ''}</Typography>
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: holiday ? '#A8842F' : 'primary.main' }}>{label}</Typography>
                                <Typography sx={{ fontWeight: 700, lineHeight: 1.3, fontSize: 16, textWrap: 'balance' }}>{meal.recipe?.title}</Typography>
                                {meal.recipe?.servings ? <Typography variant="body2" color="text.secondary">{meal.recipe.servings} Portionen</Typography> : null}
                                {wish && (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.75, color: '#7A2A2A' }}>
                                        <FavoriteIcon sx={{ fontSize: 14, color: '#B23A3A' }} />
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>Wunsch: {wish}</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}
