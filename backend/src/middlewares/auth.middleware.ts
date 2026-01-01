import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { Role } from '../generated/prisma/client.js';

// Définir un type pour req.user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: Role; 
      };
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Token manquant' });

  const token = authHeader.split(' ')[1]; // Bearer <token>
  if (!token) return res.status(401).json({ message: 'Token manquant' });


  try {
    const payload = verifyToken(token) as { id: string; email: string; role: Role};
    req.user = payload; // maintenant req.user.role correspond à l'enum Prisma
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalide' });
  }
};



