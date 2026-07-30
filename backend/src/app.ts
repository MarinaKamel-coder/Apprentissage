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
import { upload } from './middlewares/uploadAvatar.middleware';
import { uploadFormationImage } from './controllers/formation.controller';
import { uploadCoursImage } from './controllers/cours.controller';

const app = express();

// Origines autorisées: CORS_ORIGIN (séparées par des virgules) en prod,
// sinon les ports de dev Vite par défaut.
const envOrigins = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean);
const allowedOrigins = envOrigins && envOrigins.length > 0
  ? envOrigins
  : ['http://localhost:4173', 'http://localhost:5173'];

const corsOptions = {
  origin: allowedOrigins,
  credentials: true
};

// Enable CORS
app.use(cors(corsOptions));

// =======================
// Middlewares globaux
// =======================

app.use(express.json());

// =======================
// Middleware pour les uploads de fichiers
// =======================
app.use("/uploads", (req, res, next) => {
  // allow CORS for images
  res.header("Access-Control-Allow-Origin", "http://localhost:5173");
  next();
}, express.static(path.join(process.cwd(), "uploads")));

app.post('/formations/:id/image', upload.single('image'), uploadFormationImage);
app.post('/cours/:id/image', upload.single('image'), uploadCoursImage);


app.use('/api/auth', authRoutes); 
app.use('/api/test', testRoutes);  

// =======================
// Routes protégées → JWT requis
// =======================
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/formations', authMiddleware, formationRoutes);
app.use('/api/lecons', authMiddleware, leconRoutes);
app.use('/api/cours', authMiddleware, coursRoutes);
app.use('/api/categories', authMiddleware, categorieRoutes);
app.use('/api/quiz', authMiddleware, quizRoutes);
app.use('/api/questions', authMiddleware, questionRoutes);
app.use('/api/reponses', authMiddleware, reponseRoutes);
// Pas d'authMiddleware ici: /api/inscriptions/catalogue doit rester public
// (page d'accueil). Le reste des routes du router est protégé en interne.
app.use('/api/inscriptions', inscriptionRoutes);

// =======================
// Middleware pour gérer les routes non trouvées
// =======================
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});





export default app;
