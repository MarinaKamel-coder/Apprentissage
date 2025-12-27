import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import testRoutes from './routes/test.routes';
import contentRoutes from './routes/content.routes';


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
app.use('/content', contentRoutes); // toutes les routes liées aux formations/lecons/sections

// =======================
// Middleware pour gérer les routes non trouvées
// =======================
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

export default app;