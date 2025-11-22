// Week Plan Generation Service
// Parses LLM responses and creates WeekPlan + PlannedMeal records

import { prisma } from '../utils/prisma';

export interface LLMMealPlanDay {
  day: string;
  day_of_week: number; // 0 = Monday, 6 = Sunday
  meal_time?: string; // Format: "HH:MM" (e.g., "18:00")
  mainDish: {
    title: string;
    description?: string;
    ingredients?: Array<{ name: string; amount: string; unit: string }>;
  };
  alternatives?: Array<{
    user_id?: string;
    alternativeDish: {
      title: string;
      description?: string;
      ingredients?: Array<{ name: string; amount: string; unit: string }>;
    };
    reason?: string;
  }>;
}

export interface LLMMealPlan {
  weekPlan: LLMMealPlanDay[];
}

/**
 * Parse meal plan from LLM response text
 * Tries to extract JSON from the response
 */
export function parseMealPlanFromLLMResponse(responseText: string): LLMMealPlan | null {
  try {
    // Try to find JSON in the response (might be wrapped in markdown code blocks)
    let jsonText = responseText.trim();
    
    // Remove markdown code blocks if present
    const jsonMatch = jsonText.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1];
    }
    
    // Try to find JSON object in the text
    const jsonObjectMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonObjectMatch) {
      jsonText = jsonObjectMatch[0];
    }
    
    const parsed = JSON.parse(jsonText);
    
    // Validate structure
    if (parsed.weekPlan && Array.isArray(parsed.weekPlan)) {
      return parsed as LLMMealPlan;
    }
    
    return null;
  } catch (error) {
    console.error('Error parsing meal plan from LLM response:', error);
    return null;
  }
}

/**
 * Create WeekPlan and PlannedMeal records from parsed meal plan
 */
export async function createWeekPlanFromLLM(
  tenantId: string,
  weekStartDate: Date,
  mealPlan: LLMMealPlan
): Promise<{ weekPlanId: string; plannedMealIds: string[] }> {
  // Normalize weekStartDate to Monday
  const monday = new Date(weekStartDate);
  const dayOfWeek = monday.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday = 1
  monday.setDate(monday.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  
  // Check if week plan already exists
  const existingWeekPlan = await prisma.weekPlan.findUnique({
    where: {
      tenantId_weekStartDate: {
        tenantId,
        weekStartDate: monday,
      },
    },
  });
  
  let weekPlanId: string;
  
  if (existingWeekPlan) {
    // Update existing week plan
    await prisma.weekPlan.update({
      where: { id: existingWeekPlan.id },
      data: {
        status: 'generated',
        generatedAt: new Date(),
      },
    });
    weekPlanId = existingWeekPlan.id;
    
    // Delete existing planned meals
    await prisma.plannedMeal.deleteMany({
      where: { weekPlanId },
    });
  } else {
    // Create new week plan
    const weekPlan = await prisma.weekPlan.create({
      data: {
        tenantId,
        weekStartDate: monday,
        status: 'generated',
        generatedAt: new Date(),
      },
    });
    weekPlanId = weekPlan.id;
  }
  
  // Create recipes and planned meals
  const plannedMealIds: string[] = [];
  
  for (const day of mealPlan.weekPlan) {
    // Create or find recipe for main dish
    let mainDishId: string | null = null;
    
    if (day.mainDish?.title) {
      // Check if recipe already exists
      let recipe = await prisma.recipe.findFirst({
        where: {
          tenantId,
          title: day.mainDish.title,
        },
      });
      
      if (!recipe) {
        // Create new recipe
        recipe = await prisma.recipe.create({
          data: {
            tenantId,
            title: day.mainDish.title,
            description: day.mainDish.description || null,
            servings: 4, // Default
            prepTimeMinutes: null,
            cookTimeMinutes: null,
            difficulty: 'medium',
            ingredients: day.mainDish.ingredients || [],
            instructions: [],
            tags: [],
          },
        });
      }
      
      mainDishId = recipe.id;
    }
    
    // Determine meal type from meal_time
    let mealType: string | null = null;
    if (day.meal_time) {
      const hour = parseInt(day.meal_time.split(':')[0]);
      if (hour >= 6 && hour < 11) {
        mealType = 'breakfast';
      } else if (hour >= 11 && hour < 15) {
        mealType = 'lunch';
      } else if (hour >= 15 && hour < 22) {
        mealType = 'dinner';
      } else {
        mealType = 'snack';
      }
    }
    
    // Create planned meal
    const plannedMeal = await prisma.plannedMeal.create({
      data: {
        weekPlanId,
        dayOfWeek: day.day_of_week,
        mealTime: day.meal_time || null,
        mealType: mealType || 'dinner', // Default to dinner if no time specified
        mainDishId,
        tags: [],
        status: 'planned',
      },
    });
    
    plannedMealIds.push(plannedMeal.id);
    
    // Create alternatives if provided
    if (day.alternatives && day.alternatives.length > 0) {
      for (const alt of day.alternatives) {
        if (alt.alternativeDish?.title) {
          // Find user by user_id if provided, otherwise use first user in tenant
          let userId: string;
          if (alt.user_id) {
            const user = await prisma.user.findFirst({
              where: {
                tenantId,
                id: alt.user_id,
              },
            });
            if (user) {
              userId = user.id;
            } else {
              // Fallback to first user in tenant
              const firstUser = await prisma.user.findFirst({
                where: { tenantId },
              });
              if (!firstUser) continue;
              userId = firstUser.id;
            }
          } else {
            const firstUser = await prisma.user.findFirst({
              where: { tenantId },
            });
            if (!firstUser) continue;
            userId = firstUser.id;
          }
          
          // Check if alternative recipe already exists
          let altRecipe = await prisma.recipe.findFirst({
            where: {
              tenantId,
              title: alt.alternativeDish.title,
            },
          });
          
          if (!altRecipe) {
            // Create new alternative recipe
            altRecipe = await prisma.recipe.create({
              data: {
                tenantId,
                title: alt.alternativeDish.title,
                description: alt.alternativeDish.description || null,
                servings: 4,
                prepTimeMinutes: null,
                cookTimeMinutes: null,
                difficulty: 'medium',
                ingredients: alt.alternativeDish.ingredients || [],
                instructions: [],
                tags: [],
              },
            });
          }
          
          // Create meal alternative
          await prisma.mealAlternative.create({
            data: {
              plannedMealId: plannedMeal.id,
              userId,
              alternativeDishId: altRecipe.id,
              reason: alt.reason || null,
            },
          });
        }
      }
    }
  }
  
  return { weekPlanId, plannedMealIds };
}

/**
 * Detect if LLM response contains a meal plan
 */
export function detectMealPlanInResponse(responseText: string): boolean {
  const lowerText = responseText.toLowerCase();
  
  // Check for common meal plan indicators
  const indicators = [
    'weekplan',
    'wochenplan',
    'meal plan',
    'essensplan',
    '"weekplan"',
    '"week_plan"',
    'day_of_week',
    'maindish',
    'main_dish',
  ];
  
  return indicators.some((indicator) => lowerText.includes(indicator));
}

