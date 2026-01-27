import { API_BASE_URL } from '../config';
import type { User } from '../types/user';
import type { Formation } from '../types/formation';
import type { Cours } from '../types/cours';
import type { Lecon } from '../types/lecon';
import type { Quiz } from '../types/quiz';

/**
 * UTILS: Récupère dynamiquement le token depuis le localStorage 
 * et génère les headers pour les requêtes protégées.
 */
const getAuthHeaders = () => {
  const userString = localStorage.getItem('user');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (userString) {
    try {
      const data = JSON.parse(userString);
      
      // On cherche le token soit à la racine, soit dans l'objet user
      const token = data.token || (data.user && data.user.token);
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        console.warn("API Service: Token non trouvé. L'utilisateur doit se reconnecter.");
      }
    } catch (e) {
      console.error("API Service: Erreur de lecture de la session", e);
    }
  }
  return headers;
};

// =======================
// --- AUTHENTIFICATION ---
// =======================

export async function signUp(data: any): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur inscription');
  
  // Note: Le backend ne renvoie pas de token ici, 
  // l'utilisateur devra donc passer par le login.
  return result.user || result;
}

export async function signIn(data: any): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  
  const result = await res.json(); 
  if (!res.ok) throw new Error(result.message || 'Erreur connexion');

  // Sauvegarde l'objet complet { user, token } pour getAuthHeaders
  localStorage.setItem('user', JSON.stringify(result));
  
  return result.user; 
}

// =======================
// --- FORMATIONS ---
// =======================

export async function getAllFormations(): Promise<Formation[]> {
  const res = await fetch(`${API_BASE_URL}/formations`, { 
    method: 'GET',
    headers: getAuthHeaders() 
  });
  if (!res.ok) throw new Error('Impossible de charger les formations');
  return res.json();
}

export async function createFormation(data: any): Promise<Formation> {
  const res = await fetch(`${API_BASE_URL}/formations`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur création formation');
  
  return result;
}

// =======================
// --- COURS ---
// =======================

export async function getAllCours(): Promise<Cours[]> {
  const res = await fetch(`${API_BASE_URL}/cours`, { 
    method: 'GET',
    headers: getAuthHeaders() 
  });
  if (!res.ok) throw new Error('Impossible de charger les cours');
  return res.json();
}

export async function createCours(data: any): Promise<Cours> {
  const res = await fetch(`${API_BASE_URL}/cours`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur création cours');
  return result;
}

export async function updateCours(id: string, data: any): Promise<Cours> {
  const res = await fetch(`${API_BASE_URL}/cours/${id}`, {
    method: 'PUT', 
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur mise à jour cours');
  return result;
}
// =======================
// --- LEÇONS (NOUVEAU) ---
// =======================
export async function createLecon(data: Partial<Lecon>): Promise<Lecon> {
  const res = await fetch(`${API_BASE_URL}/lecons`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur création leçon');
  return res.json();
}

export async function updateLecon(id: string, data: Partial<Lecon>): Promise<Lecon> {
  const res = await fetch(`${API_BASE_URL}/lecons/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}
export async function deleteLecon(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/lecons/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Erreur lors de la suppression');
}

// =======================
// --- QUIZ (NOUVEAU) ---
// =======================
export async function createQuiz(data: any): Promise<Quiz> {
  const res = await fetch(`${API_BASE_URL}/quiz`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur création quiz');
  return res.json();
}

// =======================
// --- CATEGORIES ---
// =======================

export async function getAllCategories(): Promise<any[]> {
  const res = await fetch(`${API_BASE_URL}/categories`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Erreur chargement catégories');
  return res.json();
}

export async function createCategorie(name: string): Promise<any> {
  const res = await fetch(`${API_BASE_URL}/categories`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ name }),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur création catégorie');
  return result;
}