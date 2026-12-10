// Meal Planning API client

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface Recipe {
    id: string;
    title: string;
    description?: string;
    servings: number;
    prep_time_minutes?: number;
    cook_time_minutes?: number;
    difficulty?: string;
    tags: string[];
    ingredients?: { name: string; amount: number; unit: string }[];
    instructions?: { step: number; instruction: string; time_minutes?: number }[];
}

export interface MealAlternative {
    id: string;
    recipe: {
        id: string;
        title: string;
        servings: number;
    };
}

export interface PlannedMeal {
    id: string;
    date: string;
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    meal_time?: string | null; // Format: "HH:MM" (e.g., "18:00")
    recipe: Recipe | null;
    notes?: string | null;
    mealAlternatives?: MealAlternative[];
}

export interface CreatePlannedMealRequest {
    date: string;
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    recipe_id: string;
    notes?: string;
    alternatives?: string[];
}

export interface UpdatePlannedMealRequest {
    date?: string;
    meal_type?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    meal_time?: string | null; // Format: "HH:MM" (e.g., "18:00")
    recipe_id?: string;
    notes?: string;
    alternatives?: string[];
}

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error('Kein Anmeldeschlüssel gefunden');
    }
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
}

export async function getPlannedMeals(startDate: string, endDate: string): Promise<PlannedMeal[]> {
    const response = await fetch(
        `${API_BASE_URL}/meals/planned?start_date=${startDate}&end_date=${endDate}`,
        {
            headers: getAuthHeaders(),
        }
    );

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden der geplanten Mahlzeiten');
    }

    return response.json();
}

export async function getPlannedMeal(mealId: string): Promise<PlannedMeal> {
    const response = await fetch(`${API_BASE_URL}/meals/planned/${mealId}`, {
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden der geplanten Mahlzeit');
    }

    return response.json();
}

export async function createPlannedMeal(data: CreatePlannedMealRequest): Promise<PlannedMeal> {
    const response = await fetch(`${API_BASE_URL}/meals/planned`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Erstellen der geplanten Mahlzeit');
    }

    return response.json();
}

export async function updatePlannedMeal(mealId: string, data: UpdatePlannedMealRequest): Promise<PlannedMeal> {
    const response = await fetch(`${API_BASE_URL}/meals/planned/${mealId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Aktualisieren der geplanten Mahlzeit');
    }

    return response.json();
}

export async function deletePlannedMeal(mealId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/meals/planned/${mealId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Löschen der geplanten Mahlzeit');
    }
}
