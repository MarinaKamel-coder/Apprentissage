import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/roles.middleware.js';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} from '../controllers/user.controller.js';

const router = Router();

router.get('/', authMiddleware, requireRole('enseignant', 'admin'), getAllUsers);
router.get('/:id', authMiddleware, getUserById);
router.put('/:id', authMiddleware, requireRole('etudiant', 'enseignant', 'admin'), updateUser);
router.delete('/:id', authMiddleware, requireRole('admin'), deleteUser);

export default router;


