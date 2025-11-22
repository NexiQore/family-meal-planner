// Meal Planning routes

import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { prisma } from '../utils/prisma';

const router = express.Router();

// Get planned meals for a date range
router.get('/planned', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const tenantId = req.user!.tenant_id;
        const startDate = req.query.start_date as string;
        const endDate = req.query.end_date as string;

        if (!startDate || !endDate) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'start_date und end_date sind erforderlich' },
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        // Get week plans that overlap with the date range
        const weekPlans = await prisma.weekPlan.findMany({
            where: {
                tenantId,
            },
        });

        // Filter week plans that overlap with the requested date range
        const relevantWeekPlanIds = weekPlans
            .filter((wp) => {
                const weekStart = new Date(wp.weekStartDate);
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekEnd.getDate() + 6);
                weekEnd.setHours(23, 59, 59, 999);
                // Check if week overlaps with requested range
                return weekStart <= end && weekEnd >= start;
            })
            .map((wp) => wp.id);

        if (relevantWeekPlanIds.length === 0) {
            return res.json([]);
        }

        // Get planned meals from relevant week plans
        const plannedMeals = await prisma.plannedMeal.findMany({
            where: {
                weekPlanId: {
                    in: relevantWeekPlanIds,
                },
            },
            include: {
                mainDish: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        servings: true,
                        prepTimeMinutes: true,
                        cookTimeMinutes: true,
                        difficulty: true,
                        tags: true,
                    },
                },
                alternatives: {
                    include: {
                        alternativeDish: {
                            select: {
                                id: true,
                                title: true,
                                servings: true,
                            },
                        },
                    },
                },
                weekPlan: {
                    select: {
                        weekStartDate: true,
                    },
                },
            },
            orderBy: {
                dayOfWeek: 'asc',
            },
        });

        // Transform to match frontend expectations
        const transformedMeals = plannedMeals
            .map((meal) => {
                const weekStart = new Date(meal.weekPlan.weekStartDate);
                const mealDate = new Date(weekStart);
                mealDate.setDate(weekStart.getDate() + meal.dayOfWeek);
                mealDate.setHours(0, 0, 0, 0);

                const mealDateStr = mealDate.toISOString().split('T')[0];
                const mealDateObj = new Date(mealDateStr);
                mealDateObj.setHours(0, 0, 0, 0);

                // Filter by date range
                if (mealDateObj < start || mealDateObj > end) {
                    return null;
                }

                return {
                    id: meal.id,
                    date: mealDateStr,
                    meal_type: 'dinner' as const, // Default, as schema doesn't have meal_type
                    recipe: meal.mainDish ? {
                        id: meal.mainDish.id,
                        title: meal.mainDish.title,
                        description: meal.mainDish.description,
                        servings: meal.mainDish.servings,
                        prep_time_minutes: meal.mainDish.prepTimeMinutes,
                        cook_time_minutes: meal.mainDish.cookTimeMinutes,
                        difficulty: meal.mainDish.difficulty,
                        tags: meal.mainDish.tags,
                    } : null,
                    notes: null,
                    mealAlternatives: meal.alternatives
                        .filter((alt) => alt.alternativeDish !== null)
                        .map((alt) => ({
                            id: alt.id,
                            recipe: alt.alternativeDish ? {
                                id: alt.alternativeDish.id,
                                title: alt.alternativeDish.title,
                                servings: alt.alternativeDish.servings,
                            } : null,
                        })),
                };
            })
            .filter((meal): meal is NonNullable<typeof meal> => meal !== null)
            .sort((a, b) => {
                // Sort by date
                const dateA = new Date(a.date).getTime();
                const dateB = new Date(b.date).getTime();
                return dateA - dateB;
            });

        res.json(transformedMeals);
    } catch (error) {
        console.error('Get planned meals error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden der geplanten Mahlzeiten' } });
    }
});

// Get planned meal by ID
router.get('/planned/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const tenantId = req.user!.tenant_id;
        const mealId = req.params.id;

        // Find meal through week plan to verify tenant access
        const plannedMeal = await prisma.plannedMeal.findFirst({
            where: {
                id: mealId,
                weekPlan: {
                    tenantId,
                },
            },
            include: {
                mainDish: true,
                alternatives: {
                    include: {
                        alternativeDish: true,
                    },
                },
                weekPlan: {
                    select: {
                        weekStartDate: true,
                    },
                },
            },
        });

        if (!plannedMeal) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Geplante Mahlzeit nicht gefunden' } });
        }

        res.json(plannedMeal);
    } catch (error) {
        console.error('Get planned meal error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden der geplanten Mahlzeit' } });
    }
});

// Create planned meal
router.post('/planned', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const tenantId = req.user!.tenant_id;
        const { date, meal_type, recipe_id, notes, alternatives } = req.body;

        if (!date || !meal_type || !recipe_id) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Datum, Mahlzeittyp und Rezept-ID sind erforderlich' },
            });
        }

        const validMealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
        if (!validMealTypes.includes(meal_type)) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Ungültiger Mahlzeittyp' },
            });
        }

        // Verify recipe exists and belongs to tenant
        const recipe = await prisma.recipe.findFirst({
            where: {
                id: recipe_id,
                tenantId,
            },
        });

        if (!recipe) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Rezept nicht gefunden' } });
        }

        // Create planned meal
        const plannedMeal = await prisma.plannedMeal.create({
            data: {
                tenantId,
                date: new Date(date),
                mealType: meal_type,
                recipeId: recipe_id,
                notes: notes || null,
            },
            include: {
                recipe: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        servings: true,
                        prepTimeMinutes: true,
                        cookTimeMinutes: true,
                        difficulty: true,
                        tags: true,
                    },
                },
            },
        });

        // Create alternatives if provided
        if (alternatives && Array.isArray(alternatives) && alternatives.length > 0) {
            for (const altRecipeId of alternatives) {
                const altRecipe = await prisma.recipe.findFirst({
                    where: {
                        id: altRecipeId,
                        tenantId,
                    },
                });

                if (altRecipe) {
                    await prisma.mealAlternative.create({
                        data: {
                            plannedMealId: plannedMeal.id,
                            recipeId: altRecipeId,
                        },
                    });
                }
            }
        }

        const result = await prisma.plannedMeal.findUnique({
            where: { id: plannedMeal.id },
            include: {
                recipe: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        servings: true,
                        prepTimeMinutes: true,
                        cookTimeMinutes: true,
                        difficulty: true,
                        tags: true,
                    },
                },
                mealAlternatives: {
                    include: {
                        recipe: {
                            select: {
                                id: true,
                                title: true,
                                servings: true,
                            },
                        },
                    },
                },
            },
        });

        res.json(result);
    } catch (error) {
        console.error('Create planned meal error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Erstellen der geplanten Mahlzeit' } });
    }
});

// Update planned meal
router.patch('/planned/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const tenantId = req.user!.tenant_id;
        const mealId = req.params.id;
        const { date, meal_type, recipe_id, notes, alternatives } = req.body;

        // Verify meal exists and belongs to tenant through week plan
        const existingMeal = await prisma.plannedMeal.findFirst({
            where: {
                id: mealId,
                weekPlan: {
                    tenantId,
                },
            },
        });

        if (!existingMeal) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Geplante Mahlzeit nicht gefunden' } });
        }

        // Update meal
        const updateData: any = {};
        if (date) updateData.date = new Date(date);
        if (meal_type) {
            const validMealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
            if (!validMealTypes.includes(meal_type)) {
                return res.status(400).json({
                    error: { code: 'VALIDATION_ERROR', message: 'Ungültiger Mahlzeittyp' },
                });
            }
            updateData.mealType = meal_type;
        }
        if (recipe_id !== undefined) {
            // Verify recipe exists
            const recipe = await prisma.recipe.findFirst({
                where: {
                    id: recipe_id,
                    tenantId,
                },
            });
            if (!recipe) {
                return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Rezept nicht gefunden' } });
            }
            updateData.recipeId = recipe_id;
        }
        if (notes !== undefined) updateData.notes = notes || null;

        const updatedMeal = await prisma.plannedMeal.update({
            where: { id: mealId },
            data: updateData,
            include: {
                recipe: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        servings: true,
                        prepTimeMinutes: true,
                        cookTimeMinutes: true,
                        difficulty: true,
                        tags: true,
                    },
                },
                mealAlternatives: {
                    include: {
                        recipe: {
                            select: {
                                id: true,
                                title: true,
                                servings: true,
                            },
                        },
                    },
                },
            },
        });

        // Update alternatives if provided
        if (alternatives !== undefined) {
            // Delete existing alternatives
            await prisma.mealAlternative.deleteMany({
                where: { plannedMealId: mealId },
            });

            // Create new alternatives
            if (Array.isArray(alternatives) && alternatives.length > 0) {
                for (const altRecipeId of alternatives) {
                    const altRecipe = await prisma.recipe.findFirst({
                        where: {
                            id: altRecipeId,
                            tenantId,
                        },
                    });

                    if (altRecipe) {
                        await prisma.mealAlternative.create({
                            data: {
                                plannedMealId: mealId,
                                recipeId: altRecipeId,
                            },
                        });
                    }
                }
            }
        }

        const result = await prisma.plannedMeal.findUnique({
            where: { id: mealId },
            include: {
                recipe: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        servings: true,
                        prepTimeMinutes: true,
                        cookTimeMinutes: true,
                        difficulty: true,
                        tags: true,
                    },
                },
                mealAlternatives: {
                    include: {
                        recipe: {
                            select: {
                                id: true,
                                title: true,
                                servings: true,
                            },
                        },
                    },
                },
            },
        });

        res.json(result);
    } catch (error) {
        console.error('Update planned meal error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Aktualisieren der geplanten Mahlzeit' } });
    }
});

// Delete planned meal
router.delete('/planned/:id', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const tenantId = req.user!.tenant_id;
        const mealId = req.params.id;

        // Verify meal exists and belongs to tenant through week plan
        const existingMeal = await prisma.plannedMeal.findFirst({
            where: {
                id: mealId,
                weekPlan: {
                    tenantId,
                },
            },
        });

        if (!existingMeal) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Geplante Mahlzeit nicht gefunden' } });
        }

        await prisma.plannedMeal.delete({
            where: { id: mealId },
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Delete planned meal error:', error);
        res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Löschen der geplanten Mahlzeit' } });
    }
});

export default router;

