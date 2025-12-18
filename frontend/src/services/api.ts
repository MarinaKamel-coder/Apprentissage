/* src/services/api.ts */
import { API_BASE_URL } from '../config';
import type { User } from '../types/user';
import type { Role } from '../types/role';

export async function signUp(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: Role;
}): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    // On essaie de récupérer le message d'erreur du backend s'il existe
    throw new Error(result.message || 'Erreur inscription');
  }

  // Retourne result.user si présent, sinon l'objet complet
  return result.user || result;
}

export async function signIn(data: {
  email: string;
  password: string;
}): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || 'Erreur connexion');
  }

  // Extraction cruciale ici pour éviter le "role is undefined"
  return result.user || result;
}