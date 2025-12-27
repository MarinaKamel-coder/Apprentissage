import type { User } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: User; // optionnel car authMiddleware peut ne pas le définir
    }
  }
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: string;
      email: string;
      role: Role;
    } | User;
  }
}
