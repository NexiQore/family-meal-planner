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

        let start: Date;
        let end: Date;

        try {
            start = new Date(startDate);
            end = new Date(endDate);

            // Normalize dates to start of day
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);

            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                throw new Error(`Invalid date format: startDate=${startDate}, endDate=${endDate}`);
            }
        } catch (dateError) {
            console.error('[GET /planned] Date parsing error:', dateError);
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Ungültiges Datumsformat',
                    details: dateError instanceof Error ? dateError.message : String(dateError)
                }
            });
        }

        console.log(`[GET /planned] Query params: startDate=${startDate}, endDate=${endDate}, tenantId=${tenantId}`);
        console.log(`[GET /planned] Parsed dates: start=${start.toISOString()}, end=${end.toISOString()}`);

        // Get week plans that overlap with the date range
        let weekPlans;
        try {
            weekPlans = await prisma.weekPlan.findMany({
                where: {
                    tenantId,
                },
            });
        } catch (dbError) {
            console.error('[GET /planned] Database error fetching week plans:', dbError);
            throw dbError;
        }

        console.log(`[GET /planned] Found ${weekPlans.length} week plans for tenant`);

        // Filter week plans that overlap with the requested date range
        const relevantWeekPlanIds = weekPlans
            .filter((wp: { id: string; weekStartDate: Date }) => {
                // weekStartDate is a Date object from Prisma
                const weekStart = new Date(wp.weekStartDate);
                weekStart.setUTCHours(0, 0, 0, 0);
                const weekEnd = new Date(weekStart);
                weekEnd.setUTCDate(weekEnd.getUTCDate() + 6);
                weekEnd.setUTCHours(23, 59, 59, 999);
                // Check if week overlaps with requested range
                const overlaps = weekStart <= end && weekEnd >= start;
                console.log(`[GET /planned] Week plan ${wp.id}: ${weekStart.toISOString()} - ${weekEnd.toISOString()}, overlaps=${overlaps}`);
                return overlaps;
            })
            .map((wp: { id: string }) => wp.id);

        console.log(`[GET /planned] Found ${relevantWeekPlanIds.length} relevant week plans`);

        if (relevantWeekPlanIds.length === 0) {
            console.log('[GET /planned] No relevant week plans found, returning empty array');
            return res.json([]);
        }

        console.log(`[GET /planned] Querying planned meals for week plan IDs: ${relevantWeekPlanIds.join(', ')}`);

        // Get planned meals from relevant week plans
        let plannedMeals;
        try {
            plannedMeals = await prisma.plannedMeal.findMany({
            where: {
                weekPlanId: {
                    in: relevantWeekPlanIds,
                },
            },
            select: {
                id: true,
                dayOfWeek: true,
                mealTime: true,
                mealType: true,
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
                    select: {
                        id: true,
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
            orderBy: [
                { dayOfWeek: 'asc' },
                { mealTime: 'asc' },
            ],
            });
        } catch (dbError) {
            console.error('[GET /planned] Database error fetching planned meals:', dbError);
            throw dbError;
        }

        console.log(`[GET /planned] Found ${plannedMeals.length} planned meals`);

        // Transform to match frontend expectations
        const transformedMeals = plannedMeals
            .map((meal: {
                id: string;
                dayOfWeek: number;
                mealTime: string | null;
                mealType: string | null;
                mainDish: any;
                alternatives: Array<{ id: string; alternativeDish: any }>;
                weekPlan: { weekStartDate: Date };
            }) => {
                try {
                    // weekStartDate is a Date object from Prisma
                    const weekStart = new Date(meal.weekPlan.weekStartDate);
                    weekStart.setUTCHours(0, 0, 0, 0);

                    // Calculate meal date: weekStart + dayOfWeek (0 = Monday, 6 = Sunday)
                    const mealDate = new Date(weekStart);
                    mealDate.setUTCDate(weekStart.getUTCDate() + meal.dayOfWeek);
                    mealDate.setUTCHours(0, 0, 0, 0);

                    const mealDateStr = mealDate.toISOString().split('T')[0];
                    const mealDateObj = new Date(mealDateStr + 'T00:00:00.000Z');
                    mealDateObj.setUTCHours(0, 0, 0, 0);

                    // Filter by date range (compare as UTC dates)
                    const startUTC = new Date(start.toISOString().split('T')[0] + 'T00:00:00.000Z');
                    const endUTC = new Date(end.toISOString().split('T')[0] + 'T23:59:59.999Z');

                    if (mealDateObj < startUTC || mealDateObj > endUTC) {
                        return null;
                    }

                    return {
                        id: meal.id,
                        date: mealDateStr,
                        meal_type: (meal.mealType || 'dinner') as 'breakfast' | 'lunch' | 'dinner' | 'snack',
                        meal_time: meal.mealTime || null,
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
                            .filter((alt: { alternativeDish: any }) => alt.alternativeDish !== null)
                            .map((alt: { id: string; alternativeDish: any }) => ({
                                id: alt.id,
                                recipe: alt.alternativeDish ? {
                                    id: alt.alternativeDish.id,
                                    title: alt.alternativeDish.title,
                                    servings: alt.alternativeDish.servings,
                                } : null,
                            })),
                    };
                } catch (transformError) {
                    console.error(`[GET /planned] Error transforming meal ${meal.id}:`, transformError);
                    return null;
                }
            })
            .filter((meal: any): meal is NonNullable<typeof meal> => meal !== null)
            .sort((a: { date: string }, b: { date: string }) => {
                // Sort by date
                const dateA = new Date(a.date).getTime();
                const dateB = new Date(b.date).getTime();
                return dateA - dateB;
            });

        console.log(`[GET /planned] Returning ${transformedMeals.length} transformed meals`);
        res.json(transformedMeals);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : 'No stack trace';

        console.error('❌ [GET /planned] Error:', error);
        console.error('❌ [GET /planned] Error message:', errorMessage);
        console.error('❌ [GET /planned] Error stack:', errorStack);

        // Also send error details in response for debugging
        const errorResponse = {
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Fehler beim Laden der geplanten Mahlzeiten',
                details: errorMessage,
            }
        };

        // Include stack trace in development
        if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV !== 'production') {
            (errorResponse.error as any).stack = errorStack;
        }

        res.status(500).json(errorResponse);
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
            select: {
                id: true,
                dayOfWeek: true,
                mealTime: true,
                mealType: true,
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
                        ingredients: true,
                        instructions: true,
                    },
                },
                alternatives: {
                    select: {
                        id: true,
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
        });

        if (!plannedMeal) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Geplante Mahlzeit nicht gefunden' } });
        }

        // Gleiche Form wie die Liste (recipe, date), damit die Detailansicht das Rezept anzeigt
        const mealDate = new Date(plannedMeal.weekPlan.weekStartDate);
        mealDate.setUTCHours(0, 0, 0, 0);
        mealDate.setUTCDate(mealDate.getUTCDate() + plannedMeal.dayOfWeek);
        res.json({
            id: plannedMeal.id,
            date: mealDate.toISOString().split('T')[0],
            meal_type: plannedMeal.mealType || 'dinner',
            meal_time: plannedMeal.mealTime || null,
            recipe: plannedMeal.mainDish ? {
                id: plannedMeal.mainDish.id,
                title: plannedMeal.mainDish.title,
                description: plannedMeal.mainDish.description,
                servings: plannedMeal.mainDish.servings,
                prep_time_minutes: plannedMeal.mainDish.prepTimeMinutes,
                cook_time_minutes: plannedMeal.mainDish.cookTimeMinutes,
                difficulty: plannedMeal.mainDish.difficulty,
                tags: plannedMeal.mainDish.tags,
                ingredients: plannedMeal.mainDish.ingredients,
                instructions: plannedMeal.mainDish.instructions,
            } : null,
            notes: null,
            mealAlternatives: plannedMeal.alternatives
                .filter((alt) => alt.alternativeDish !== null)
                .map((alt) => ({ id: alt.id, recipe: alt.alternativeDish })),
        });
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
        const plannedMeal = await (prisma.plannedMeal as any).create({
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
                    await (prisma.mealAlternative as any).create({
                        data: {
                            plannedMealId: plannedMeal.id,
                            recipeId: altRecipeId,
                        },
                    });
                }
            }
        }

        const result = await (prisma.plannedMeal as any).findUnique({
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
        const { date, meal_type, meal_time, recipe_id, notes, alternatives } = req.body;

        console.log(`[PATCH /planned/:id] Updating meal ${mealId} with data:`, { meal_time, meal_type, recipe_id });

        // Verify meal exists and belongs to tenant through week plan
        const existingMeal = await prisma.plannedMeal.findFirst({
            where: {
                id: mealId,
                weekPlan: {
                    tenantId,
                },
            },
            select: {
                id: true,
                weekPlanId: true,
                dayOfWeek: true,
            },
        });

        if (!existingMeal) {
            return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Geplante Mahlzeit nicht gefunden' } });
        }

        // Determine meal type from meal_time if provided
        let updatedMealType: string | undefined = meal_type;
        if (meal_time && !meal_type) {
            const hour = parseInt(meal_time.split(':')[0]);
            if (hour >= 6 && hour < 11) {
                updatedMealType = 'breakfast';
            } else if (hour >= 11 && hour < 15) {
                updatedMealType = 'lunch';
            } else if (hour >= 15 && hour < 22) {
                updatedMealType = 'dinner';
            } else {
                updatedMealType = 'snack';
            }
        }

        // Build update data
        const updateData: any = {};
        if (meal_time !== undefined) updateData.mealTime = meal_time;
        if (updatedMealType !== undefined) {
            const validMealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
            if (!validMealTypes.includes(updatedMealType)) {
                return res.status(400).json({
                    error: { code: 'VALIDATION_ERROR', message: 'Ungültiger Mahlzeittyp' },
                });
            }
            updateData.mealType = updatedMealType;
        }
        if (recipe_id !== undefined) {
            // Verify recipe belongs to tenant
            const recipe = await prisma.recipe.findFirst({
                where: {
                    id: recipe_id,
                    tenantId,
                },
            });
            if (!recipe) {
                return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Rezept nicht gefunden' } });
            }
            updateData.mainDishId = recipe_id;
        }
        if (notes !== undefined) updateData.notes = notes || null;

        // Check if there's anything to update
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Keine Daten zum Aktualisieren bereitgestellt' },
            });
        }

        console.log(`[PATCH /planned/:id] Updating meal ${mealId} with:`, JSON.stringify(updateData, null, 2));

        // Update meal
        const updatedMeal = await prisma.plannedMeal.update({
            where: { id: mealId },
            data: updateData,
            select: {
                id: true,
                dayOfWeek: true,
                mealTime: true,
                mealType: true,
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
                    select: {
                        id: true,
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
        });

        // Transform to match frontend expectations
        const weekStart = new Date(updatedMeal.weekPlan.weekStartDate);
        weekStart.setUTCHours(0, 0, 0, 0);
        const mealDate = new Date(weekStart);
        mealDate.setUTCDate(weekStart.getUTCDate() + updatedMeal.dayOfWeek);
        mealDate.setUTCHours(0, 0, 0, 0);
        const mealDateStr = mealDate.toISOString().split('T')[0];

        const transformedMeal = {
            id: updatedMeal.id,
            date: mealDateStr,
            meal_type: (updatedMeal.mealType || 'dinner') as 'breakfast' | 'lunch' | 'dinner' | 'snack',
            meal_time: updatedMeal.mealTime || null,
            recipe: updatedMeal.mainDish ? {
                id: updatedMeal.mainDish.id,
                title: updatedMeal.mainDish.title,
                description: updatedMeal.mainDish.description,
                servings: updatedMeal.mainDish.servings,
                prep_time_minutes: updatedMeal.mainDish.prepTimeMinutes,
                cook_time_minutes: updatedMeal.mainDish.cookTimeMinutes,
                difficulty: updatedMeal.mainDish.difficulty,
                tags: updatedMeal.mainDish.tags,
            } : null,
            notes: null,
            mealAlternatives: updatedMeal.alternatives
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

        // Update alternatives if provided
        if (alternatives !== undefined) {
            // Delete existing alternatives
            await prisma.mealAlternative.deleteMany({
                where: { plannedMealId: mealId },
            });

            // Create new alternatives
            if (Array.isArray(alternatives) && alternatives.length > 0) {
                // Get first user in tenant for alternatives
                const firstUser = await prisma.user.findFirst({
                    where: { tenantId },
                });
                
                if (!firstUser) {
                    return res.status(400).json({
                        error: { code: 'VALIDATION_ERROR', message: 'Kein Benutzer im Tenant gefunden' },
                    });
                }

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
                                userId: firstUser.id,
                                alternativeDishId: altRecipeId,
                            },
                        });
                    }
                }
            }
            
            // Re-fetch meal with updated alternatives
            const mealWithAlternatives = await prisma.plannedMeal.findUnique({
                where: { id: mealId },
                select: {
                    id: true,
                    dayOfWeek: true,
                    mealTime: true,
                    mealType: true,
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
                        select: {
                            id: true,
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
            });
            
            if (mealWithAlternatives) {
                const weekStart = new Date(mealWithAlternatives.weekPlan.weekStartDate);
                weekStart.setUTCHours(0, 0, 0, 0);
                const mealDate = new Date(weekStart);
                mealDate.setUTCDate(weekStart.getUTCDate() + mealWithAlternatives.dayOfWeek);
                mealDate.setUTCHours(0, 0, 0, 0);
                const mealDateStr = mealDate.toISOString().split('T')[0];

                const transformedMealWithAlternatives = {
                    id: mealWithAlternatives.id,
                    date: mealDateStr,
                    meal_type: (mealWithAlternatives.mealType || 'dinner') as 'breakfast' | 'lunch' | 'dinner' | 'snack',
                    meal_time: mealWithAlternatives.mealTime || null,
                    recipe: mealWithAlternatives.mainDish ? {
                        id: mealWithAlternatives.mainDish.id,
                        title: mealWithAlternatives.mainDish.title,
                        description: mealWithAlternatives.mainDish.description,
                        servings: mealWithAlternatives.mainDish.servings,
                        prep_time_minutes: mealWithAlternatives.mainDish.prepTimeMinutes,
                        cook_time_minutes: mealWithAlternatives.mainDish.cookTimeMinutes,
                        difficulty: mealWithAlternatives.mainDish.difficulty,
                        tags: mealWithAlternatives.mainDish.tags,
                    } : null,
                    notes: null,
                    mealAlternatives: mealWithAlternatives.alternatives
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
                
                return res.json(transformedMealWithAlternatives);
            }
        }

        res.json(transformedMeal);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : 'No stack trace';
        
        console.error('❌ [PATCH /planned/:id] Error:', error);
        console.error('❌ [PATCH /planned/:id] Error message:', errorMessage);
        console.error('❌ [PATCH /planned/:id] Error stack:', errorStack);
        
        const errorResponse = {
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Fehler beim Aktualisieren der geplanten Mahlzeit',
                details: errorMessage,
            }
        };

        if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV !== 'production') {
            (errorResponse.error as any).stack = errorStack;
        }

        res.status(500).json(errorResponse);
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
