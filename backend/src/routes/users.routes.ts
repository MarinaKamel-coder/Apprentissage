import { Router } from 'express';
import prisma from '../prisma/client.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/roles.middleware.js';

const router = Router();

// Lire tous les utilisateurs → Teacher ou Admin seulement
router.get(
  '/',
  authMiddleware,
  requireRole('enseignant', 'admin'),
  async (req, res) => {
    try {
      const users = await prisma.user.findMany({
        select: { id: true, email: true, firstName: true, lastName: true, role: true }
      });
      res.status(200).json({ users });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }
);

// Lire un seul utilisateur
router.get('/:id', authMiddleware, async (req, res) => {
  const id = req.params.id;

  if (!id) return res.status(400).json({ message: 'Champs requis manquants' });

  // Étudiant peut lire seulement son profil
  if (req.user!.role === 'etudiant' && req.user!.id !== id) {
    return res.status(403).json({ message: "Accès refusé — vous ne pouvez voir que votre profil" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, firstName: true, lastName: true, role: true }
    });

    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

    res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Modifier son profil (student, teacher ou admin)
router.put(
  '/:id',
  authMiddleware,
  requireRole('etudiant', 'enseignant', 'admin'),
  async (req, res) => {
    const id = req.params.id;

    if (!id) return res.status(400).json({ message: 'Champs requis manquants' });

    // Student & teacher ne peuvent modifier que leur propre profil
    if (req.user!.role !== 'admin' && req.user!.id !== id) {
      return res.status(403).json({ message: 'Accès refusé — modification non autorisée' });
    }

    try {
      const updated = await prisma.user.update({
        where: { id },
        data: req.body,
        select: { id: true, email: true, firstName: true, lastName: true, role: true }
      });

      res.status(200).json({ user: updated, message: 'Profil mis à jour avec succès' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  }
);

// Supprimer un utilisateur → admin seulement
router.delete('/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  const id = req.params.id;

  if (!id) return res.status(400).json({ message: 'Champs requis manquants' });

  try {
    await prisma.user.delete({ where: { id } });
    res.status(200).json({ message: 'Utilisateur supprimé avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;
