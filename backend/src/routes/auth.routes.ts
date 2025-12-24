import { Router } from 'express';
import { signup, login } from '../controllers/auth.controller'
// middelware import from middlewares/ (after addressing it's script)


const router = Router();

router.post('/signup', signup);
router.post('/login', login);


export default router;