import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { prisma } from '../utils/prisma';
import { minutesToTime, parseKochplanTags, timeToMinutes } from '../services/kochplanService';

interface Instruction {
  step: number;
  instruction: string;
  time_minutes?: number;
  start_minute?: number;
}

const router = express.Router();

router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  const dateValue = String(req.query.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Ein gültiges Datum ist erforderlich' } });
  }

  const target = new Date(`${dateValue}T00:00:00.000Z`);
  const plans = await prisma.weekPlan.findMany({
    where: { tenantId: req.user!.tenant_id },
    include: { plannedMeals: { include: { mainDish: true }, orderBy: { mealTime: 'asc' } } },
  });
  const plan = plans.find((candidate) => {
    const start = new Date(candidate.weekStartDate);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    return target >= start && target <= end;
  });
  if (!plan) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Kein Kochplan gefunden' } });

  const dayOfWeek = Math.round((target.getTime() - new Date(plan.weekStartDate).getTime()) / 86400000);
  const meals = plan.plannedMeals.filter((meal) => meal.dayOfWeek === dayOfWeek && meal.mainDish);
  if (!meals.length) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Keine Gerichte für diesen Tag gefunden' } });

  let timing;
  try {
    timing = parseKochplanTags(meals.find((meal) => meal.tags.some((tag) => tag.startsWith('start:')))?.tags || []);
  } catch {
    return res.status(422).json({ error: { code: 'INVALID_DEMO_DATA', message: 'Zeitangaben fehlen' } });
  }

  const colors = ['#2E7D32', '#1565C0', '#EF6C00', '#7B1FA2', '#00838F'];
  const steps = meals.flatMap((meal, recipeIndex) => {
    const instructions = meal.mainDish!.instructions as unknown as Instruction[];
    return instructions.map((instruction) => {
      const startMinute = instruction.start_minute || 0;
      const durationMinutes = instruction.time_minutes || 1;
      return {
        id: `${meal.id}-${instruction.step}`,
        recipe: meal.mainDish!.title,
        step: instruction.instruction,
        startMinute,
        durationMinutes,
        startTime: minutesToTime(timeToMinutes(timing.startAt) + startMinute),
        remainingMinutes: Math.max(0, timing.totalMinutes - startMinute),
        color: colors[recipeIndex % colors.length],
      };
    });
  }).sort((a, b) => a.startMinute - b.startMinute);

  return res.json({ date: dateValue, ...timing, steps });
});

export default router;
