// Validation constants for profiles

export const DIET_TYPES = ['omnivore', 'vegetarian', 'vegan', 'pescetarian'] as const;
export type DietType = typeof DIET_TYPES[number];

export const ALLERGIES = [
    'gluten',
    'lactose',
    'nuts',
    'soy',
    'eggs',
    'fish',
    'shellfish',
    'celery',
    'mustard',
    'sesame',
    'sulfites',
    'lupins',
    'molluscs',
] as const;
export type Allergy = typeof ALLERGIES[number];

export const GOALS = [
    'light',
    'high_protein',
    'low_carb',
    'quick',
    'complex',
    'simple',
    'exclusive',
    'stars',
    'down_to_earth',
] as const;
export type Goal = typeof GOALS[number];

export function validateDietType(type: string): type is DietType {
    return DIET_TYPES.includes(type as DietType);
}

export function validateAllergies(allergies: string[]): boolean {
    return Array.isArray(allergies) && allergies.every(a => ALLERGIES.includes(a as Allergy));
}

export function validateGoals(goals: string[]): boolean {
    return Array.isArray(goals) && goals.every(g => GOALS.includes(g as Goal));
}

