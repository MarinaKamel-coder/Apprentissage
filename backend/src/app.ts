import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import testRoutes from './routes/test.routes';
import formationRoutes from './routes/formation.routes.js';
import leconRoutes from './routes/lecon.routes.js';
import coursRoutes from './routes/cours.routes.js';
import quizRoutes from './routes/quiz.routes.js';
import authRoutes from './routes/auth.routes.js';


const app = express();

// =======================
// Middlewares globaux
// =======================
app.use(cors());          // Autoriser les requêtes cross-origin (frontend)
app.use(express.json());  

// =======================
// Routes
// =======================
app.use('/test', testRoutes);
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/formations', formationRoutes);
app.use('/lecons', leconRoutes);
app.use('/cours', coursRoutes);
app.use('/quiz', quizRoutes);
app.use('/auth', authRoutes);

// =======================
// Middleware pour gérer les routes non trouvées
// =======================
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

export default app;