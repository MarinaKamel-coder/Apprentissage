import { Router } from 'express';
import { signup, login, refreshToken, logout } from '../controllers/auth.controller'
// middelware import from middlewares/ (after addressing it's script)

const router = Router();

/**
 * TODO:
 * - Définir les routes /auth/signup, /auth/login, /auth/refresh, /auth/logout
 * - Lier les routes aux fonctions du controller
 * - Ajouter middleware auth si nécessaire
 */

router.post('/signup', signup);
router.post('/login', login);

//placeholder (stack auth)
router.post('/refresh', refreshToken);
//placeholder (stack auth)
router.post('/logout', logout)

export default router;