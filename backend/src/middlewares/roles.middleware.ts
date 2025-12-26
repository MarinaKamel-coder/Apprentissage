import type { Request, Response, NextFunction } from 'express';
import type { Role } from '../generated/prisma/client.js';

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié — token invalide ou absent" });
    }

    const userRole = typeof req.user.role === "boolean"
      ? (req.user.role ? "enseignant" : "etudiant") // fallback si boolean traîne encore
      : req.user.role;

    if (!roles.includes(userRole as Role)) {
      return res.status(403).json({ message: "Accès refusé — permissions insuffisantes" });
    }

    next();
  };
}
