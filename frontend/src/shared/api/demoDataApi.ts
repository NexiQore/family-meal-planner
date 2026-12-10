const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface ListItem {
  id: string;
  name: string;
  category?: string | null;
  amount?: string | number | null;
  unit?: string | null;
  note?: string | null;
  checked: boolean;
}

export interface PantryItem {
  id: string;
  name: string;
  amount?: string | number | null;
  unit?: string | null;
}

export interface KochplanStep {
  id: string;
  recipe: string;
  step: string;
  startMinute: number;
  durationMinutes: number;
  startTime: string;
  remainingMinutes: number;
  color: string;
}

export interface Kochplan {
  startAt: string;
  servedAt: string;
  totalMinutes: number;
  countdown: boolean;
  steps: KochplanStep[];
}

function headers() {
  return { Authorization: `Bearer ${localStorage.getItem('token') || ''}`, 'Content-Type': 'application/json' };
}

async function read<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message || 'Daten konnten nicht geladen werden');
  }
  return response.json();
}

export const getShoppingList = async () => read<{ id: string | null; items: ListItem[] }>(await fetch(`${API_BASE_URL}/shopping-list`, { headers: headers() }));
export const toggleShoppingItem = async (id: string) => read<ListItem>(await fetch(`${API_BASE_URL}/shopping-list/items/${id}`, { method: 'PATCH', headers: headers() }));
export const getPantry = async () => read<{ available: PantryItem[]; missing: ListItem[] }>(await fetch(`${API_BASE_URL}/pantry`, { headers: headers() }));
export const getKochplan = async (date: string) => read<Kochplan>(await fetch(`${API_BASE_URL}/kochplan?date=${encodeURIComponent(date)}`, { headers: headers() }));

export interface DemoWish { id: string; name: string; dislikes: string[]; wishes: string[] }
export interface DemoRecipe {
  id: string; time: string | null; title: string; description?: string | null; servings: number; tags: string[];
  ingredients: { name: string; amount: number; unit: string }[];
  instructions: { step: number; instruction: string; time_minutes: number; start_minute: number }[];
}
async function demoGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/demo/${path}`, { headers: headers() });
  if (!response.ok) throw new Error('Demo-Daten konnten nicht geladen werden');
  return response.json();
}
export const getWishes = () => demoGet<DemoWish[]>('wishes');
export const getDemoRecipes = () => demoGet<DemoRecipe[]>('recipes');
