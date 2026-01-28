import type { Request, Response } from "express";
import prisma from "../prisma/client.js";
// Import pour récupérer la déclaration de req.user
import "../middlewares/auth.middleware.js";

// Inscrire un étudiant à un cours
export async function inscrireCours(req: Request, res: Response) {
  const { coursId } = req.body;

  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  if (req.user.role !== "etudiant") {
    return res.status(403).json({ message: "Seuls les étudiants peuvent s'inscrire." });
  }

  if (!coursId) {
    return res.status(400).json({ message: "L'ID du cours est requis." });
  }

  try {
    // Vérifier que le cours existe
    const cours = await prisma.cours.findUnique({ where: { id: coursId } });
    if (!cours) {
      return res.status(404).json({ message: "Cours introuvable." });
    }

    // Vérifier si déjà inscrit
    const existante = await prisma.inscription.findUnique({
      where: { userId_coursId: { userId: req.user.id, coursId } }
    });
    if (existante) {
      return res.status(400).json({ message: "Vous êtes déjà inscrit à ce cours." });
    }

    const inscription = await prisma.inscription.create({
      data: {
        userId: req.user.id,
        coursId,
      },
      include: { cours: true }
    });

    res.status(201).json({ inscription, message: "Inscription au cours réussie." });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de l'inscription.", details: error.message });
  }
}

// Inscrire un étudiant à une formation
export async function inscrireFormation(req: Request, res: Response) {
  const { formationId } = req.body;

  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  if (req.user.role !== "etudiant") {
    return res.status(403).json({ message: "Seuls les étudiants peuvent s'inscrire." });
  }

  if (!formationId) {
    return res.status(400).json({ message: "L'ID de la formation est requis." });
  }

  try {
    // Vérifier que la formation existe
    const formation = await prisma.formation.findUnique({ where: { id: formationId } });
    if (!formation) {
      return res.status(404).json({ message: "Formation introuvable." });
    }

    // Vérifier si déjà inscrit
    const existante = await prisma.inscription.findUnique({
      where: { userId_formationId: { userId: req.user.id, formationId } }
    });
    if (existante) {
      return res.status(400).json({ message: "Vous êtes déjà inscrit à cette formation." });
    }

    const inscription = await prisma.inscription.create({
      data: {
        userId: req.user.id,
        formationId,
      },
      include: { formation: true }
    });

    res.status(201).json({ inscription, message: "Inscription à la formation réussie." });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de l'inscription.", details: error.message });
  }
}

// Récupérer les inscriptions de l'utilisateur connecté
export async function getMesInscriptions(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  try {
    const inscriptions = await prisma.inscription.findMany({
      where: { userId: req.user.id },
      include: {
        cours: { include: { categorie: true, lecons: true } },
        formation: { include: { cours: true, inheritedCategories: true } }
      }
    });

    res.status(200).json(inscriptions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Récupérer le catalogue (cours et formations auxquels l'étudiant n'est PAS inscrit)
export async function getCatalogue(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  try {
    // Récupérer les IDs des cours/formations déjà inscrits
    const inscriptions = await prisma.inscription.findMany({
      where: { userId: req.user.id },
      select: { coursId: true, formationId: true }
    });

    const coursInscrits = inscriptions
      .filter(i => i.coursId)
      .map(i => i.coursId as string);
    const formationsInscrites = inscriptions
      .filter(i => i.formationId)
      .map(i => i.formationId as string);

    // Récupérer les cours non inscrits
    const cours = await prisma.cours.findMany({
      where: { id: { notIn: coursInscrits } },
      include: { categorie: true, lecons: true }
    });

    // Récupérer les formations non inscrites
    const formations = await prisma.formation.findMany({
      where: { id: { notIn: formationsInscrites } },
      include: { cours: true, inheritedCategories: true }
    });

    res.status(200).json({ cours, formations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Se désinscrire d'un cours
export async function desinscrireCours(req: Request, res: Response) {
  const { coursId } = req.params;

  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  try {
    await prisma.inscription.delete({
      where: { userId_coursId: { userId: req.user.id, coursId } }
    });

    res.status(200).json({ message: "Désinscription réussie." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la désinscription." });
  }
}

// Se désinscrire d'une formation
export async function desinscrireFormation(req: Request, res: Response) {
  const { formationId } = req.params;

  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  try {
    await prisma.inscription.delete({
      where: { userId_formationId: { userId: req.user.id, formationId } }
    });

    res.status(200).json({ message: "Désinscription réussie." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la désinscription." });
  }
}
