import type { Request, Response } from "express";
import prisma from "../prisma/client.js";

// =======================
// Lire tous les utilisateurs → Admin ou Teacher seulement
// =======================
export async function getAllUsers(req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, firstName: true, lastName: true, role: true }
    });
    res.status(200).json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// =======================
// Lire un seul utilisateur
// =======================
export async function getUserById(req: Request, res: Response) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis" });

  try {
    // Étudiant peut lire seulement son profil
    if (req.user!.role === 'etudiant' && req.user!.id !== id) {
      return res.status(403).json({ message: "Accès refusé — vous ne pouvez voir que votre profil" });
    }

    const user = await prisma.user.findUnique({
      where: { id : id as string },
      select: { id: true, email: true, firstName: true, lastName: true, role: true }
    });

    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

    res.status(200).json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// =======================
// Modifier son profil (Student, Teacher, Admin)
// =======================
export async function updateUser(req: Request, res: Response) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis" });

  // Student & Teacher ne peuvent modifier que leur propre profil
  if (req.user!.role !== 'admin' && req.user!.id !== id) {
    return res.status(403).json({ message: "Accès refusé — modification non autorisée" });
  }

  try {
    const updated = await prisma.user.update({
      where: { id :   id as string },
      data: req.body,
      select: { id: true, email: true, firstName: true, lastName: true, role: true, avatarUrl: true }
    });

    res.status(200).json({ user: updated, message: "Profil mis à jour avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// =======================
// Supprimer un utilisateur → Admin seulement
// =======================
export async function deleteUser(req: Request, res: Response) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis" });

  try {
    await prisma.user.delete({ where: { id : id as string } });
    res.status(200).json({ message: "Utilisateur supprimé avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}
