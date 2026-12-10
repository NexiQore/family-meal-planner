import express from 'express';
import { prisma } from '../utils/prisma';
import { generateToken } from '../utils/jwt';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();
const scenarios = new Set(['basis', 'a', 'b', 'c', 'd']);
const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

router.get('/login', async (req, res) => {
  const host = req.headers.host || '';
  if (!loopbackAddresses.has(req.socket.remoteAddress || '') || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route nicht gefunden' } });
  }

  const scenario = String(req.query.s || '');
  if (!scenarios.has(scenario)) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Unbekanntes Szenario' } });
  }

  const user = await prisma.user.findUnique({ where: { email: `demo-${scenario}@example.test` } });
  if (!user) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Demo-Daten fehlen' } });
  }

  const token = generateToken({ user_id: user.id, tenant_id: user.tenantId, role: user.role });
  return res.json({ token, user_id: user.id, tenant_id: user.tenantId });
});

// Demo-Ansicht Wünsche: Familienmitglieder mit Unverträglichkeiten und Wünschen (goals mit Präfix "wunsch:")
router.get('/wishes', authenticateToken, async (req: AuthRequest, res) => {
  const users = await prisma.user.findMany({
    where: { tenantId: req.user!.tenant_id },
    include: { profile: true },
    orderBy: { createdAt: 'asc' },
  });
  return res.json(users.map((user) => ({
    id: user.id,
    name: user.displayName,
    dislikes: user.profile?.dislikes || [],
    wishes: (user.profile?.goals || []).filter((goal) => goal.startsWith('wunsch:')).map((goal) => goal.slice(7)),
  })));
});

// Demo-Ansicht Rezepte: die Gänge des 24.12. mit Zutaten und Schritten
router.get('/recipes', authenticateToken, async (req: AuthRequest, res) => {
  const meals = await prisma.plannedMeal.findMany({
    where: { dayOfWeek: 3, mainDishId: { not: null }, weekPlan: { tenantId: req.user!.tenant_id, weekStartDate: new Date('2026-12-21T00:00:00.000Z') } },
    include: { mainDish: true },
    orderBy: { mealTime: 'asc' },
  });
  return res.json(meals.map((meal) => ({
    id: meal.id,
    time: meal.mealTime,
    title: meal.mainDish!.title,
    description: meal.mainDish!.description,
    servings: meal.mainDish!.servings,
    tags: meal.mainDish!.tags,
    ingredients: meal.mainDish!.ingredients,
    instructions: meal.mainDish!.instructions,
  })));
});

export default router;
