import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import testRoutes from './routes/test.routes';
import formationRoutes from './routes/formation.routes.js';
import leconRoutes from './routes/lecon.routes.js';
import coursRoutes from './routes/cours.routes.js';
import categorieRoutes from "./routes/categorie.routes.js";
import quizRoutes from './routes/quiz.routes.js';
import { authMiddleware } from './middlewares/auth.middleware.js';
import questionRoutes from './routes/question.routes';
import reponseRoutes from './routes/reponse.routes';
import inscriptionRoutes from './routes/inscription.routes.js';
import path from "path";

const app = express();

// =======================
// Middlewares globaux
// =======================
app.use(cors());
app.use(express.json());

// =======================
// Routes publiques
// =======================
app.use('/auth', authRoutes); 
app.use('/test', testRoutes); 

// =======================
// Routes protégées → JWT requis
// =======================
app.use('/users', authMiddleware, userRoutes);
app.use('/formations', formationRoutes);

app.use('/lecons', leconRoutes);
app.use('/cours', coursRoutes);
app.use("/categories", categorieRoutes);

// Quiz, questions, reponses
app.use("/quiz", quizRoutes);
app.use('/questions', questionRoutes);
app.use('/reponses', reponseRoutes);

// Inscriptions (étudiants)
app.use('/inscriptions', inscriptionRoutes);

// =======================
// Middleware pour gérer les routes non trouvées
// =======================
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

// =======================
// Middleware pour les uploads de fichiers
// =======================
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));



export default app;
