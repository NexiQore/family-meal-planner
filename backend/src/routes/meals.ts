// Meal Planning routes

import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { checkTenantAccess } from '../middleware/tenantAccess';
import { prisma } from '../utils/prisma';

const router = express.Router();

// Get planned meals for a date range
router.get('/planned', authenticateToken, checkTenantAccess, async (req: AuthRequest, res) => {
  try {
    const tenantId = req.user!.tenant_id;
    const startDate = req.query.start_date as string;
    const endDate = req.query.end_date as string;

    if (!startDate || !endDate) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'start_date und end_date sind erforderlich' },
      });
    }

    const plannedMeals = await prisma.plannedMeal.findMany({
      where: {
        tenantId,
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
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
      orderBy: {
        date: 'asc',
      },
    });

    res.json(plannedMeals);
  } catch (error) {
    console.error('Get planned meals error:', error);
    res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Fehler beim Laden der geplanten Mahlzeiten' } });
  }
});

// Get planned meal by ID
router.get('/planned/:id', authenticateToken, checkTenantAccess, async (req: AuthRequest, res) => {
  try {
    const tenantId = req.user!.tenant_id;
    const mealId = req.params.id;

    const plannedMeal = await prisma.plannedMeal.findFirst({
      where: {
        id: mealId,
        tenantId,
      },
      include: {
        recipe: true,
        mealAlternatives: {
          include: {
            recipe: true,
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
router.post('/planned', authenticateToken, checkTenantAccess, async (req: AuthRequest, res) => {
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
router.patch('/planned/:id', authenticateToken, checkTenantAccess, async (req: AuthRequest, res) => {
  try {
    const tenantId = req.user!.tenant_id;
    const mealId = req.params.id;
    const { date, meal_type, recipe_id, notes, alternatives } = req.body;

    // Verify meal exists and belongs to tenant
    const existingMeal = await prisma.plannedMeal.findFirst({
      where: {
        id: mealId,
        tenantId,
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
router.delete('/planned/:id', authenticateToken, checkTenantAccess, async (req: AuthRequest, res) => {
  try {
    const tenantId = req.user!.tenant_id;
    const mealId = req.params.id;

    // Verify meal exists and belongs to tenant
    const existingMeal = await prisma.plannedMeal.findFirst({
      where: {
        id: mealId,
        tenantId,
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

