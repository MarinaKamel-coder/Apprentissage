/**
 * TODO:
 * - Étendre Request pour inclure req.user
 * - Définir types pour l'utilisateur (id, email, role)
 */
import type { User } from '@prisma/client';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: string;
      email: string;
      role: boolean;
    } | User;
  }
}
