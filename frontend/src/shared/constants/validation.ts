// Frontend validation constants

export const DIET_TYPES = ['omnivore', 'vegetarian', 'vegan', 'pescetarian'] as const;
export type DietType = typeof DIET_TYPES[number];

export const DIET_TYPE_LABELS: Record<DietType, string> = {
    omnivore: 'Omnivor',
    vegetarian: 'Vegetarisch',
    vegan: 'Vegan',
    pescetarian: 'Pescetarisch',
};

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

export const ALLERGY_LABELS: Record<Allergy, string> = {
    gluten: '🌾 Gluten',
    lactose: '🥛 Laktose',
    nuts: '🥜 Nüsse',
    soy: '🫘 Soja',
    eggs: '🥚 Eier',
    fish: '🐟 Fisch',
    shellfish: '🦐 Schalentiere',
    celery: '🥬 Sellerie',
    mustard: '🌶️ Senf',
    sesame: '🫘 Sesam',
    sulfites: '🧪 Sulfite',
    lupins: '🫘 Lupinen',
    molluscs: '🐚 Weichtiere',
};

export const GOALS = ['light', 'high_protein', 'low_carb', 'quick', 'complex'] as const;
export type Goal = typeof GOALS[number];

export const GOAL_LABELS: Record<Goal, string> = {
    light: 'Leichte Küche',
    high_protein: 'High Protein',
    low_carb: 'Low Carb',
    quick: 'Schnell',
    complex: 'Aufwändig',
};

