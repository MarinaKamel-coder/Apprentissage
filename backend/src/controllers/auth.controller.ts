import type { Request, Response } from 'express';
import prisma from '../prisma/client';
import { hashPassword, comparePassword } from '../utils/passwords';

/**
 * TODO:
 * - Gérer l'inscription des utilisateurs (hash mot de passe)
 * - Gérer la connexion (vérification mot de passe, renvoyer token)
 * - Gérer le refresh token
 * - Gérer la déconnexion
 */
// TypeScript interface sign in 
interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: boolean; // true = teacher, false = student
}
// TypeScript interface log in
interface LoginRequest {
  email: string;
  password: string;
}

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

    // TODO: Integrate Stack Auth 

    return res.status(201).json({ user});
    } catch (error) {
        return res.status(500).json({ message: 'Signup failed', error });
    }

};

// Log in 
export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const validPassword = await comparePassword(password, user.password);
        if (!validPassword)
        return res.status(401).json({ message: 'Invalid credentials' });


        return res.status(200).json({ user });
    } catch (error) {
        return res.status(500).json({ message: 'Login failed', error });
    }
};


export const refreshToken = async (req: Request, res: Response) => {
  return res.status(200).json({ message: 'Refresh token endpoint (Stack Auth)' });
};

export const logout = async (req: Request, res: Response) => {
  return res.status(200).json({ message: 'Logout endpoint (Stack Auth)' });
};
