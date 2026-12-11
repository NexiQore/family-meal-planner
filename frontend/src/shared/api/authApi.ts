// Authentication API client

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface RegisterRequest {
  email: string;
  password: string;
  display_name?: string;
  tenant_name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user_id: string;
  tenant_id: string;
  is_new_user?: boolean;
}

export interface User {
  user_id: string;
  email?: string;
  phone_number?: string;
  display_name?: string;
  tenant_id: string;
  role: string;
  auth_method: string;
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Registrierung fehlgeschlagen');
  }

  return response.json();
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Anmeldung fehlgeschlagen');
  }

  return response.json();
}

export async function getCurrentUser(): Promise<User> {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('Kein Anmeldeschlüssel gefunden');
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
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
    throw new Error(error.error?.message || 'Fehler beim Laden des Benutzers');
  }

  return response.json();
}
