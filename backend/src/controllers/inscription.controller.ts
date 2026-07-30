import type { Request, Response } from "express";
import prisma from "../prisma/client.js";
import "../middlewares/auth.middleware.js";
import { verifyToken } from "../utils/jwt.js";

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
    const cours = await prisma.cours.findUnique({ where: { id: coursId } });
    if (!cours) {
      return res.status(404).json({ message: "Cours introuvable." });
    }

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
    const formation = await prisma.formation.findUnique({ 
      where: { id: formationId },
      include: { cours: { select: { id: true } } } 
    });

    if (!formation) {
      return res.status(404).json({ message: "Formation introuvable." });
    }
  
    const existante = await prisma.inscription.findUnique({
      where: { userId_formationId: { userId: req.user.id, formationId } }
    });
    if (existante) {
      return res.status(400).json({ message: "Vous êtes déjà inscrit à cette formation." });
    }

    const result = await prisma.$transaction(async (tx) => {
      const formationInscription = await tx.inscription.create({
        data: {
          userId: req.user!.id,
          formationId,
        },
        include: { formation: true }
      });

      const coursInscritsData = formation.cours.map(c => ({
        userId: req.user!.id,
        coursId: c.id,
      }));

      if (coursInscritsData.length > 0) {
        await tx.inscription.createMany({
          data: coursInscritsData,
          skipDuplicates: true
        });
      }

      return formationInscription;
    });

    res.status(201).json({ 
      inscription: result, 
      coursAjoute: formation.cours.length, 
      message: "Inscription à la formation réussie." 
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de l'inscription.", details: error.message });
  }
}

// Récupérer les inscriptions de l'utilisateur connecté
export async function getMesInscriptions(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Non authentifié." });

  const isAdminOrTeacher = ["admin", "enseignant"].includes(req.user.role);

  try {
    const inscriptions = await prisma.inscription.findMany({
      where: { userId: req.user.id },
      include: {
        cours: { 
          include: { 
            teacher: { select: { firstName: true, lastName: true } },
            categorie: true, 
            lecons: {
              where: isAdminOrTeacher ? {} : { published: true }
            } 
          } 
        },
        formation: { 
          include: { 
            teacher: { select: { firstName: true, lastName: true } },
            cours: {
              include: {
                teacher: { select: { firstName: true, lastName: true } },
                lecons: {
                  where: isAdminOrTeacher ? {} : { published: true }
                }
              }
            }
          } 
        }
      }
    });

    res.status(200).json(inscriptions);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Récupérer le catalogue (public: un utilisateur non authentifié voit tout,
// un utilisateur connecté voit tout sauf ce à quoi il est déjà inscrit)
export async function getCatalogue(req: Request, res: Response) {
  try {
    let coursInscrits: string[] = [];
    let formationsInscrites: string[] = [];

    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];
    if (token) {
      try {
        const payload = verifyToken(token) as { id: string };
        const inscriptions = await prisma.inscription.findMany({
          where: { userId: payload.id },
          select: { coursId: true, formationId: true }
        });
        coursInscrits = inscriptions.filter(i => i.coursId).map(i => i.coursId as string);
        formationsInscrites = inscriptions.filter(i => i.formationId).map(i => i.formationId as string);
      } catch {
        // Token absent/invalide: on affiche simplement le catalogue complet.
      }
    }

    // Récupérer les cours non inscrits
    const cours = await prisma.cours.findMany({
      where: { id: { notIn: coursInscrits } },
      include: { 
        categorie: true, 
        teacher: {
          select: { firstName: true, lastName: true, avatarUrl: true }
        },
        lecons: {
          where: { published: true }
        },
        inscriptions: true 
      }
    });

    // Récupérer les formations non inscrites
    const formations = await prisma.formation.findMany({
      where: { id: { notIn: formationsInscrites } },
      include: { 
        teacher: {
          select: { firstName: true, lastName: true }
        },
        cours: {
          include: {
            teacher: { select: { firstName: true, lastName: true, avatarUrl: true } },
            lecons: {
              where: { published: true }
            }
          }
        }, 
        inheritedCategories: true, 
        inscriptions: true
      }
    });


    const coursWithCount = cours.map(c => ({ ...c, studentCount: c.inscriptions.length }));
    const formationsWithCount = formations.map(f => ({ ...f, studentCount: f.inscriptions.length }));

    res.status(200).json({ 
      formations: formationsWithCount, 
      cours: coursWithCount
    });
          
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Se désinscrire d'un cours
export async function desinscrireCours(req: Request, res: Response) {
  const { coursId } = req.params;
  if (!req.user) return res.status(401).json({ message: "Non authentifié." });

  try {
    await prisma.inscription.delete({
      where: { userId_coursId: { userId: req.user.id, coursId : coursId as string } }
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
  if (!req.user) return res.status(401).json({ message: "Non authentifié." });

  try {
    await prisma.$transaction(async (tx) => {
      await tx.inscription.delete({
        where: { userId_formationId: { userId: req.user!.id, formationId : formationId as string } }
      });

      const cours = await tx.cours.findMany({
        where: { formationId: formationId as string },
        select: { id: true }
      });

      if (cours.length > 0) {
        await tx.inscription.deleteMany({
          where: {
            userId: req.user!.id,
            coursId: { in: cours.map(c => c.id) }
          }
        });
      }
    });
    res.status(200).json({ message: "Désinscription réussie." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la désinscription." });
  }
}