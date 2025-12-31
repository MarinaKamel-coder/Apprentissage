import type { Request, Response } from "express";
import prisma from "../prisma/client.js";

// Créer une question → admin ou enseignant
export async function createQuestion(req: Request, res: Response) {
  const { text, options, answer, quizId } = req.body;

  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });
  if (!text || !Array.isArray(options) || !answer || !quizId)
    return res.status(400).json({ message: "Tous les champs sont requis." });
  if (!options.includes(answer))
    return res.status(400).json({ message: "La réponse doit être dans les options." });

  try {
    const quizExist = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { lecon: true },
    });

    if (!quizExist) return res.status(404).json({ message: "Quiz introuvable." });

    if (req.user.role === "enseignant") {
      if (!quizExist.lecon) return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (quizExist.lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — vous n’êtes pas le créateur du quiz." });
    }

    const question = await prisma.question.create({
      data: { text, options, answer, quizId },
    });

    res.status(201).json({ question, message: "Question créée avec succès." });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la création de la question.", details: error.message });
  }
}

// Lire toutes les questions
export async function getAllQuestions(req: Request, res: Response) {
  try {
    const questions = await prisma.question.findMany({
      include: { quiz: true }, // inclut le quiz associé si nécessaire
    });
    res.status(200).json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur lors de la récupération des questions." });
  }
}

// Lire une question par ID
export async function getQuestionById(req: Request, res: Response) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ message: "ID requis." });

  try {
    const question = await prisma.question.findUnique({
      where: { id },
      include: { quiz: true },
    });

    if (!question) return res.status(404).json({ message: "Question introuvable." });

    res.status(200).json(question);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Lire toutes les questions d’un quiz
export async function getQuestionsByQuiz(req: Request, res: Response) {
  const { quizId } = req.params;
  if (!quizId) return res.status(400).json({ message: "Quiz ID requis." });

  try {
    const questions = await prisma.question.findMany({
      where: { quizId },
      include: { quiz: true },
    });

    res.status(200).json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Mettre à jour une question → admin ou enseignant
export async function updateQuestion(req: Request, res: Response) {
  const { id } = req.params;
  const { text, options, answer } = req.body;

  if (!id) return res.status(400).json({ message: "ID requis." });
  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });
  if (!text || !Array.isArray(options) || !answer)
    return res.status(400).json({ message: "Tous les champs sont requis." });
  if (!options.includes(answer))
    return res.status(400).json({ message: "La réponse doit être dans les options." });

  try {
    const questionExist = await prisma.question.findUnique({
      where: { id },
      include: { quiz: { include: { lecon: true } } },
    });

    if (!questionExist) return res.status(404).json({ message: "Question introuvable." });

    if (req.user.role === "enseignant") {
      if (!questionExist.quiz?.lecon)
        return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (questionExist.quiz.lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — vous n’êtes pas le créateur du quiz." });
    }

    const question = await prisma.question.update({
      where: { id },
      data: { text, options, answer },
    });

    res.status(200).json({ question, message: "Question mise à jour avec succès." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la mise à jour de la question." });
  }
}

// Supprimer une question → admin ou enseignant
export async function deleteQuestion(req: Request, res: Response) {
  const { id } = req.params;

  if (!id) return res.status(400).json({ message: "ID requis." });
  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });

  try {
    const questionExist = await prisma.question.findUnique({
      where: { id },
      include: { quiz: { include: { lecon: true } } },
    });

    if (!questionExist) return res.status(404).json({ message: "Question introuvable." });

    if (req.user.role === "enseignant") {
      if (!questionExist.quiz?.lecon)
        return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (questionExist.quiz.lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — vous n’êtes pas le créateur du quiz." });
    }

    await prisma.question.delete({ where: { id } });
    res.status(200).json({ message: "Question supprimée avec succès." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression de la question." });
  }
}
