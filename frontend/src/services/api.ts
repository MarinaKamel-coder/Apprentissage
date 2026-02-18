import { API_BASE_URL } from '../config';
import type { User } from '../types/user';
import type { Formation } from '../types/formation';
import type { Cours } from '../types/cours';
import type { Lecon } from '../types/lecon';
import type { Quiz } from '../types/quiz';
import type { Question } from '../types/question';
import type { Reponse } from '../types/reponse';

/**
 * UTILS: Récupère dynamiquement le token depuis le localStorage 
 * et génère les headers pour les requêtes protégées.
 */
export const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token"); // use token directly
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
};



// =======================
// --- AUTHENTIFICATION ---
// =======================

export async function signUp(data: any): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur inscription');
  return result.user || result;
}

export async function signIn(data: any): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  
  const result = await res.json(); 
  if (!res.ok) throw new Error(result.message || 'Erreur connexion');

  localStorage.setItem('token', result.token);
  localStorage.setItem('user', JSON.stringify(result.user));

  return result.user; 
}

// =======================
// --- FORMATIONS ---
// =======================

export async function getAllFormations(): Promise<Formation[]> {
  const res = await fetch(`${API_BASE_URL}/api/formations`, { 
    method: 'GET',
    headers: getAuthHeaders() 
  });
  if (!res.ok) throw new Error('Impossible de charger les formations');
  return res.json();
}

export async function createFormation(data: any): Promise<{ formation: Formation; message: string }> {
  const res = await fetch(`${API_BASE_URL}/api/formations`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur création formation');
  
  // On renvoie l'objet complet pour que la modale puisse lire .formation.id
  return result; 
}
export async function updateFormation(id: string, data: any) {
  const res = await fetch(`${API_BASE_URL}/api/formations/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(), // Utilise ta fonction habituelle pour le Bearer Token
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur mise à jour');
  return result.formation; // On renvoie l'objet formation extrait
}

export async function deleteFormation(id: string) {
  const res = await fetch(`${API_BASE_URL}/api/formations/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur suppression');
  return result;
}

// =======================
// --- COURS ---
// =======================

export async function getAllCours(): Promise<Cours[]> {
  const res = await fetch(`${API_BASE_URL}/api/cours`, { 
    method: 'GET',
    headers: getAuthHeaders() 
  });
  if (!res.ok) throw new Error('Impossible de charger les cours');
  return res.json();
}

export async function createCours(data: any): Promise<Cours> {
  const res = await fetch(`${API_BASE_URL}/api/cours`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur création cours');
  return result;
}

export async function updateCours(id: string, data: any): Promise<Cours> {
  const res = await fetch(`${API_BASE_URL}/api/cours/${id}`, {
    method: 'PUT', 
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur mise à jour cours');
  return result.cours;
}

export const uploadCoursImage = async (id: string, file: File) => {
  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${API_BASE_URL}/api/cours/${id}/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Erreur upload image cours");
  }

  return res.json();
};

export async function deleteCours(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/cours/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    const result = await res.json().catch(() => ({}));
    throw new Error(result.message || 'Erreur lors de la suppression du cours');
  }
}

// =======================
// --- LEÇONS ---
// =======================

export async function createLecon(data: Partial<Lecon>): Promise<Lecon> {
  const res = await fetch(`${API_BASE_URL}/api/lecons`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur création leçon');
  return res.json();
}

export async function updateLecon(id: string, data: Partial<Lecon>): Promise<Lecon> {
  const res = await fetch(`${API_BASE_URL}/api/lecons/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur mise à jour leçon');
  return res.json();
}

export async function deleteLecon(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/lecons/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Erreur lors de la suppression');
}

// =======================
// --- QUIZ (COMPLET) ---
// =======================

export async function getAllQuizzes(): Promise<Quiz[]> {
  const res = await fetch(`${API_BASE_URL}/api/quiz`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Erreur chargement des quiz');
  return res.json();
}

export async function createQuiz(data: Partial<Quiz>): Promise<{ quiz: Quiz }> {
  const res = await fetch(`${API_BASE_URL}/api/quiz`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur création quiz');
  return result;
}

export async function updateQuiz(id: string, data: Partial<Quiz>): Promise<Quiz> {
  const res = await fetch(`${API_BASE_URL}/api/quiz/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur mise à jour quiz');
  return result;
}

export async function deleteQuiz(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/quiz/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const result = await res.json();
    throw new Error(result.message || 'Erreur lors de la suppression du quiz');
  }
}
// =======================
// --- QUESTIONS ---
// =======================

export async function createQuestion(data: { 
  text: string; 
  quizId: string; 
  responses: { text: string; bonneReponse: boolean }[]
}): Promise<Question> {
  const res = await fetch(`${API_BASE_URL}/api/questions`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur question');
  return result;
}

export async function updateQuestion(id: string, data: Partial<Question>): Promise<Question> {
  const res = await fetch(`${API_BASE_URL}/api/questions/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur lors de la mise à jour de la question');
  return res.json();
}

export async function deleteQuestion(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/questions/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Erreur lors de la suppression de la question');
}

// =======================
// --- RÉPONSES ---
// =======================

export async function createReponse(data: Partial<Reponse>): Promise<Reponse> {
  const res = await fetch(`${API_BASE_URL}/api/reponses`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur lors de la création de la réponse');
  return res.json();
}

export async function updateReponse(id: string, data: Partial<Reponse>): Promise<Reponse> {
  const res = await fetch(`${API_BASE_URL}/api/reponses/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur lors de la mise à jour de la réponse');
  return res.json();
}
// =======================
// --- CATEGORIES ---
// =======================

export async function getAllCategories(): Promise<any[]> {
  const res = await fetch(`${API_BASE_URL}/api/categories`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Erreur chargement catégories');
  return res.json();
}

export async function createCategorie(name: string): Promise<any> {
  const res = await fetch(`${API_BASE_URL}/api/categories`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ name }),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || 'Erreur création catégorie');
  return result;
}

// =======================
// --- USERS ---
// =======================

export async function updateUser(userId: string, data: Partial<User>): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Erreur mise à jour utilisateur" }));
    throw new Error(error.message || "Erreur mise à jour utilisateur");
  }

  return res.json();
}
