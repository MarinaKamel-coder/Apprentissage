import type { Request, Response } from 'express';
import prisma from '../prisma/client';
import { hashPassword, comparePassword } from '../utils/passwords';
import { generateToken } from '../utils/jwt';
/**
 * Auth Controller
 * ----------------
 * Ce fichier contient toute la logique liée à l'authentification :
 * - Inscription (sign up)
 * - Connexion (sign in)
 * - Rafraîchissement de session
 * - Déconnexion
 *
 * Le contrôleur communique avec :
 * - Prisma → accès à la base de données
 * - utils/passwords → hash et comparaison des mots de passe
 *

/**
 * TODO:
 * - Gérer l'inscription des utilisateurs (hash mot de passe)
 * - Gérer la connexion (vérification mot de passe, renvoyer token)
 * - Gérer le refresh token
 * - Gérer la déconnexion
 */


/**
 * Interface TypeScript pour la requête d'inscription
 * Sert à documenter les champs attendus lors du sign up
 *
 * role:
 * - true  → enseignant
 * - false → étudiant
 */

interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: boolean; 
}


/**
 * Interface TypeScript pour la requête de connexion
 */
interface LoginRequest {
  email: string;
  password: string;
}

/**
 * SIGN UP
 * -------
 * - Vérifie si l'email existe déjà
 * - Hash le mot de passe avant stockage
 * - Crée l'utilisateur en base de données
 *
 * À terme :
 * - Stack Auth prendra en charge la gestion du token
 */

// Sign up
export const signup = async (req: Request, res: Response) => {
  const { firstName, lastName, email, password, role } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({where: { email }});
    if (existingUser) {
        return res.status(400).json({ message: 'Email already used' });
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
    data: { firstName, lastName, email, password: hashedPassword, role },
    });

    // JWT 

    return res.status(201).json({ user});
    } catch (error) {
        return res.status(500).json({ message: 'Signup failed', error });
    }

};
/**
 * LOG IN
 * ------
 * - Vérifie l'existence de l'utilisateur
 * - Compare le mot de passe hashé
 * - Retourne l'utilisateur si valide
 *
 * À terme :
 * -  genere un token
 */

// Log in 
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const validPassword = await comparePassword(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error });
  }
};

/**
 * REFRESH TOKEN
 * -------------
 * Endpoint placeholder.
 * Sera géré par Stack Auth.
 */

export const refreshToken = async (req: Request, res: Response) => {
  return res.status(200).json({ message: 'Refresh token endpoint (Stack Auth)' });
};


/**
 * LOGOUT
 * ------
 * Endpoint placeholder.
 * La déconnexion sera principalement côté client (suppression du token/session).
 */

export const logout = async (req: Request, res: Response) => {
  return res.status(200).json({ message: 'Logout endpoint (Stack Auth)' });
};
