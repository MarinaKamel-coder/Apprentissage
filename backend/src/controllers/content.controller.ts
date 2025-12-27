import type { Request, Response } from "express";
import prisma from "../prisma/client.js";
import { Role } from "../generated/prisma/client.js";

// Créer une formation → enseignant ou admin seulement
export async function createFormation(req: Request, res: Response) {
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

  res.status(201).json({ formation, message: "Formation créée avec succès." });
}

// Lire une formation par ID
export async function getFormationById(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "ID requis" });
  }

  const formation = await prisma.formation.findUnique({
    where: { id },
    include: { lecons: { include: { sections: true, quizzes: true } } },
  });

  if (!formation) {
    return res.status(404).json({ message: "Formation introuvable" });
  }

  res.status(200).json({ ...formation });
}


// Lire toutes les formations
export async function getAllFormations(req: Request, res: Response) {
  const formations = await prisma.formation.findMany({
    include: { lecons: { include: { sections: true, quizzes: true } } },
  });
  res.status(200).json(formations);
}

// Lire une leçon par ID
export async function getLeconById(req: Request, res: Response) {
  const id = req.params.id as string; // forcer en string

  if (!id) {
    return res.status(400).json({ message: 'ID requis' });
  }

  try {
    const lecon = await prisma.lecons.findUnique({
      where: { id },
      include: { sections: true, quizzes: true },
    });

    if (!lecon) {
      return res.status(404).json({ message: 'Leçon introuvable' });
    }

    res.status(200).json(lecon); 
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}



// Ajouter une leçon à une formation → enseignant ou admin seulement
export async function createLecon(req: Request, res: Response) {
  const { title, category, formationId } = req.body;

  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié — token invalide ou absent." });
  }

  // Vérifier que l'enseignant ne crée une leçon que pour sa propre formation
  if (req.user.role === Role.enseignant) {
    const formation = await prisma.formation.findUnique({
      where: { id: formationId },
      select: { teacherId: true },
    });

    if (!formation || formation.teacherId !== req.user.id) {
      return res.status(403).json({ message: "Accès refusé — cette formation ne vous appartient pas." });
    }
  }

  const lecon = await prisma.lecons.create({
    data: { title, category, formationId },
  });

  res.status(201).json({ lecon, message: "Leçon ajoutée avec succès." });
}

// Ajouter une section à une leçon → enseignant ou admin seulement
export async function createSection(req: Request, res: Response) {
  const { title, content, leconId } = req.body;

  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié — token invalide ou absent." });
  }

  if (req.user.role === Role.enseignant) {
    const lecon = await prisma.lecons.findUnique({
      where: { id: leconId },
      select: { formationId: true },
    });

    if (!lecon) return res.status(404).json({ message: "Leçon introuvable." });

    const formation = await prisma.formation.findUnique({
      where: { id: lecon.formationId! },
      select: { teacherId: true },
    });

    if (!formation || formation.teacherId !== req.user.id) {
      return res.status(403).json({ message: "Accès refusé — cette leçon ne fait pas partie de votre formation." });
    }
  }

  const section = await prisma.section.create({
    data: { title, content, leconId },
  });

  res.status(201).json({ section, message: "Section ajoutée avec succès." });
}
