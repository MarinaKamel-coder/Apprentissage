import { Router } from 'express';
import type { Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Route protégée pour tests JWT
router.get('/protected-route', authMiddleware, (req: Request, res: Response) => {
  res.status(200).json({ message: 'Accès autorisé', user: req.user });
});

export default router;

