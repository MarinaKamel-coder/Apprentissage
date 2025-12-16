import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import testRoutes from './routes/test.routes';
const app = express();
/**
 * TODO:
 * - Créer l'application Express
 * - Ajouter middlewares globaux (JSON, CORS)
 * - Lier les routes (auth, autres)
 * - Démarrer le serveur sur le port défini
 */

// Middlewares globaux
app.use(cors());          // Autoriser les requêtes cross-origin (frontend)
app.use(express.json());  

app.use('/test', testRoutes);

// Routes
app.use('/auth', authRoutes); // Routes pour l'authentification
// app.use('/courses', coursesRoutes); 

// Middleware pour gérer les routes non trouvées
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

export default app;