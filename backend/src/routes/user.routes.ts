import { Router } from 'express';
import prisma from '../prisma/client.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/roles.middleware.js';

const router = Router();

// =======================
// Lire tous les utilisateurs → Admin ou Teacher seulement (Teacher ne voit que les étudiants ?)
// =======================
router.get('/', authMiddleware, requireRole('enseignant', 'admin'), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, firstName: true, lastName: true, role: true }
    });
    res.status(200).json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// =======================
// Lire un seul utilisateur
// =======================
router.get('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis" });

  try {
    // Étudiant peut lire seulement son profil
    if (req.user!.role === 'etudiant' && req.user!.id !== id) {
      return res.status(403).json({ message: "Accès refusé — vous ne pouvez voir que votre profil" });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, firstName: true, lastName: true, role: true }
    });

    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

    res.status(200).json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// =======================
// Modifier son profil (Student, Teacher, Admin)
// =======================
router.put('/:id', authMiddleware, requireRole('etudiant', 'enseignant', 'admin'), async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis" });

  // Student & Teacher ne peuvent modifier que leur propre profil
  if (req.user!.role !== 'admin' && req.user!.id !== id) {
    return res.status(403).json({ message: "Accès refusé — modification non autorisée" });
  }

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: req.body,
      select: { id: true, email: true, firstName: true, lastName: true, role: true }
    });

    res.status(200).json({ user: updated, message: "Profil mis à jour avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// =======================
// Supprimer un utilisateur → Admin seulement
// =======================
router.delete('/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis" });

  try {
    await prisma.user.delete({ where: { id } });
    res.status(200).json({ message: "Utilisateur supprimé avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

export default router;

