import 'dotenv/config';
import app from './server';

/**
 * TODO:
 * - Point d'entrée de l'application
 * - Importer et démarrer le serveur
 */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});


