import { Router } from "express";
import { requireRole } from "../middlewares/roles.middleware.js";
import type { Request, Response } from "express";
import prisma from "../prisma/client.js"; 
import { Role } from "../generated/prisma/client.js";

const router = Router();

// Lire toutes les formations
router.get("/formations", async (req: Request, res: Response) => {
  const formations = await prisma.formation.findMany({
    include: { lecons: { include: { sections: true, quizzes: true }}},
  });
  res.status(200).json(formations);
});

// Lire une leçon par ID
router.get("/lecons/:id", async (req: Request, res: Response) => {
  const id = req.params.id as string; // <-- ici on force string

  const lecon = await prisma.lecons.findUnique({
    where: { id },
    include: { sections: true, quizzes: true },
  });

  if (!lecon) {
    return res.status(404).json({ message: "Leçon introuvable." });
  }

  res.json(lecon);
});

// Créer une formation → enseignant ou admin seulement
router.post(
  "/formations",
  requireRole(Role.enseignant, Role.admin),
  async (req: Request, res: Response) => {
    const { title, description } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié — token invalide ou absent." });
    }

    const formation = await prisma.formation.create({
      data: {
        title,
        description,
        teacherId: req.user.id,
      },
    });

    res.status(201).json({ 
      formation,
      message: "Formation créée avec succès."
    });
  }
);

// Ajouter une leçon à une formation → enseignant ou admin seulement
router.post(
  "/lecons",
  requireRole(Role.enseignant, Role.admin),
  async (req: Request, res: Response) => {
    const { title, category, formationId } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié — token invalide ou absent." });
    }

    // Vérifier que l'enseignant ne crée une leçon que pour sa propre formation
    if (req.user.role === Role.enseignant) {
      const formation = await prisma.formation.findUnique({
        where: { id: formationId },
        select: { teacherId: true }
      });

      if (!formation || formation.teacherId !== req.user.id) {
        return res.status(403).json({ message: "Accès refusé — cette formation ne vous appartient pas." });
      }
    }

    const lecon = await prisma.lecons.create({
      data: {
        title,
        category,
        formationId,
      },
    });

    res.status(201).json({ 
      lecon,
      message: "Leçon ajoutée avec succès."
    });
  }
);

// Ajouter une section à une leçon → enseignant ou admin seulement
router.post(
  "/sections",
  requireRole(Role.enseignant, Role.admin),
  async (req: Request, res: Response) => {
    const { title, content, leconId } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié — token invalide ou absent." });
    }

    // Teacher ne peut ajouter une section qu’à sa propre leçon
    if (req.user.role === Role.enseignant) {
      const lecon = await prisma.lecons.findUnique({
        where: { id: leconId },
        select: { formationId: true }
      });

      if (!lecon) {
        return res.status(404).json({ message: "Leçon introuvable." });
      }

      const formation = await prisma.formation.findUnique({
        where: { id: lecon.formationId! },
        select: { teacherId: true }
      });

      if (!formation || formation.teacherId !== req.user.id) {
        return res.status(403).json({ message: "Accès refusé — cette leçon ne fait pas partie de votre formation." });
      }
    }

    const section = await prisma.section.create({
      data: {
        title,
        content,
        leconId,
      },
    });

    res.status(201).json({ 
      section,
      message: "Section ajoutée avec succès."
    });
  }
);

export default router;
