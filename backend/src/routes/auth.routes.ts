import { Router } from 'express';
import { signup, login, refreshToken, logout } from '../controllers/auth.controller'
// middelware import from middlewares/ (after addressing it's script)

/**
 * TODO:
 * - Définir les routes /auth/signup, /auth/login, /auth/refresh, /auth/logout
 * - Lier les routes aux fonctions du controller
 * - Ajouter middleware auth si nécessaire
 */


const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

export default router;