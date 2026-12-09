// Profile API client

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface Profile {
    user_id: string;
    display_name?: string;
    diet_type: string;
    allergies: string[];
    health_restrictions: boolean;
    health_restrictions_description?: string | null;
    dislikes: string[];
    goals: string[];
}

export interface UpdateProfileRequest {
    diet_type?: string;
    allergies?: string[];
    health_restrictions?: boolean;
    health_restrictions_description?: string | null;
    dislikes?: string[];
    goals?: string[];
}

export async function getProfile(): Promise<Profile> {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error('Kein Anmeldeschlüssel gefunden');
    }

    const response = await fetch(`${API_BASE_URL}/profiles/me`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden des Profils');
    }

    return response.json();
}

export async function updateProfile(data: UpdateProfileRequest): Promise<Profile> {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error('Kein Anmeldeschlüssel gefunden');
    }

    const response = await fetch(`${API_BASE_URL}/profiles/me`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Aktualisieren des Profils');
    }

    return response.json();
}

export async function getTenantProfiles(): Promise<Profile[]> {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error('Kein Anmeldeschlüssel gefunden');
    }

    const response = await fetch(`${API_BASE_URL}/profiles`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            throw new Error('Die Anmeldung ist abgelaufen');
        }
        const error = await response.json();
        throw new Error(error.error?.message || 'Fehler beim Laden der Profile');
    }

    return response.json();
}
