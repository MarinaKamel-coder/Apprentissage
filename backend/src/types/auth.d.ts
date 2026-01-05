// types/auth.d.ts

import type { Role } from '@prisma/client';

/**
 * Requête pour s'inscrire
 */
export interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role; // etudiant | enseignant | admin
}

/**
 * Requête pour se connecter
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Payload pour le JWT
 */
export interface JwtPayload {
  id: string;
  email: string;
  role: Role;
  iat?: number; // timestamp émis
  exp?: number; // timestamp expiration
}

/**
 * Réponse typée pour login/signup
 */
export interface AuthResponse {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: Role;
  };
  token?: string;
}
