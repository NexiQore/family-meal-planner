import { AuthResponse } from './authApi';

export async function demoLogin(scenario: string): Promise<AuthResponse> {
  const response = await fetch(`/api/demo/login?s=${encodeURIComponent(scenario)}`);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message || 'Demo-Anmeldung fehlgeschlagen');
  }
  return response.json();
}
