import type { Request, Response, NextFunction } from 'express';

/**
 * TODO:
 * - Vérifier le rôle de l'utilisateur (STUDENT / TEACHER)
 * - Retourner 403 si rôle non autorisé
 * - Utiliser après auth.middleware
 */

interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: boolean; // false = student, true = teacher
    };
}

export const authorizeTeacher = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    if (req.user.role !== true) {
        return res.status(403).json({ message: 'Access denied (teacher only)'})
    }

    next(); // user is teacher == continue
}