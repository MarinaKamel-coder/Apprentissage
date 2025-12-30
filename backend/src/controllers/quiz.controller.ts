import type { Request, Response } from "express";
import prisma from "../prisma/client.js";

// Créer un quiz → admin ou enseignant
export async function createQuiz(req: Request, res: Response) {
  const { title, description, leconId } = req.body;

  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });
  if (!title || typeof title !== "string") return res.status(400).json({ message: "Le titre est requis." });
  if (!leconId || typeof leconId !== "string") return res.status(400).json({ message: "Leçon requise." });

  try {
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description: description ?? null,
        lecon: { connect: { id: leconId } }, // associe quiz à la leçon
      },
    });

    res.status(201).json({ quiz, message: "Quiz créé avec succès." });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la création du quiz.", details: error.message });
  }
}

// Lire un quiz par ID
export async function getQuizById(req: Request, res: Response) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis." });

  try {
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: { lecon: true, questions: true },
    });

    if (!quiz) return res.status(404).json({ message: "Quiz introuvable." });

    res.status(200).json(quiz);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Lire tous les quiz
export async function getAllQuizzes(req: Request, res: Response) {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: { lecon: true, questions: true },
    });

    res.status(200).json(quizzes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Mettre à jour un quiz → admin ou enseignant
export async function updateQuiz(req: Request, res: Response) {
  const { id } = req.params;
  const { title, description } = req.body;

  if (!id) return res.status(400).json({ message: "ID requis." });
  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });

  try {
    const quizExist = await prisma.quiz.findUnique({
      where: { id },
      include: { lecon: true },
    });

    if (!quizExist) return res.status(404).json({ message: "Quiz introuvable." });

    // Vérifie que l'enseignant est le créateur de la leçon associée
    if (req.user.role === "enseignant") {
        if (!quizExist.lecon) return res.status(400).json({ message: "Quiz non attaché à une leçon." });
        if (quizExist.lecon.teacherId !== req.user.id)
            return res.status(403).json({ message: "Accès refusé — vous n’êtes pas le créateur de ce quiz." });
    }

    const quiz = await prisma.quiz.update({
      where: { id },
      data: {
        title,
        description,
      },
    });

    res.status(200).json({ quiz, message: "Quiz mis à jour avec succès." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la mise à jour du quiz." });
  }
}

// Supprimer un quiz → admin ou enseignant
export async function deleteQuiz(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) return res.status(400).json({ message: "ID requis." });
  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });

  try {
    const quizExist = await prisma.quiz.findUnique({
      where: { id },
      include: { lecon: true },
    });

    if (!quizExist) return res.status(404).json({ message: "Quiz introuvable." });

    if (req.user.role === "enseignant") {
      if (!quizExist.lecon)
        return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (quizExist.lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — vous n’êtes pas le créateur de ce quiz." });
    }

    await prisma.quiz.delete({ where: { id } });
    res.status(200).json({ message: "Quiz supprimé avec succès." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression du quiz." });
  }
}