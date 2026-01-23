import type { Request, Response } from "express";
import prisma from "../prisma/client.js";

// Créer une question → admin ou enseignant
export async function createQuestion(req: Request, res: Response) {
  const { text, responses, quizId } = req.body;
  // responses = [{ text: "...", bonneReponse: true/false }, ...]

  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });

  if (!text || !Array.isArray(responses) || responses.length < 2 || !quizId)
    return res.status(400).json({ message: "Champs invalides ou manquants." });

  const correctCount = responses.filter(r => r.bonneReponse === true).length;
  if (correctCount !== 1)
    return res.status(400).json({ message: "Il doit y avoir exactement une bonne réponse." });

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
      data: {
        text,
        quizId,
        options: {
          create: responses.map((r: any) => ({
            text: r.text,
            bonneReponse: r.bonneReponse,
          })),
        },
      },
      include: { options: true },
    });

    res.status(201).json({ question, message: "Question créée avec succès." });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la création de la question.", details: error.message });
  }
}


//Lire les questions pas quiz
export async function getQuestionsByQuiz(req: Request, res: Response) {
  
  const { quizId } = req.params;

  if (!quizId)
    return res.status(400).json({ message: "quizId requis." });

  try {
    const questions = await prisma.question.findMany({
      where: { quizId: req.params.quizId as string },
      include: { options: true, quiz: true },
    });
    res.status(200).json(questions);

  }catch(error){
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Lire toutes les questions
export async function getAllQuestions(req: Request, res: Response) {
  try {
    const questions = await prisma.question.findMany({
      include: { options: true, quiz: true },
    });
    res.status(200).json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Lire une question par ID
export async function getQuestionById(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const question = await prisma.question.findUnique({
      where: { id : id as string },
      include: { options: true, quiz: true },
    });

    if (!question) return res.status(404).json({ message: "Question introuvable." });

    res.status(200).json(question);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Mettre à jour une question + réponses
export async function updateQuestion(req: Request, res: Response) {
  const { id } = req.params;
  const { text, responses } = req.body;

  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé." });

  if (!text || !Array.isArray(responses))
    return res.status(400).json({ message: "Données invalides." });

  const correctCount = responses.filter(r => r.bonneReponse === true).length;
  if (correctCount !== 1)
    return res.status(400).json({ message: "Il doit y avoir exactement une bonne réponse." });

  try {
    const questionExist = await prisma.question.findUnique({
      where: { id : id as string },
      include: { quiz: { include: { lecon: true } } },
    });

    if (!questionExist) return res.status(404).json({ message: "Question introuvable." });

    if (req.user.role === "enseignant") {
      if (!questionExist.quiz?.lecon)
        return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (questionExist.quiz.lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — vous n’êtes pas le créateur du quiz." });
    }

    // Supprimer anciennes réponses
    await prisma.reponse.deleteMany({ where: { questionID: id as string } });

    // Mettre à jour question + recréer réponses
    const question = await prisma.question.update({
      where: { id : id as string },
      data: {
        text,
        options: {
          create: responses.map((r: any) => ({
            text: r.text,
            bonneReponse: r.bonneReponse,
          })),
        },
      },
      include: { options: true },
    });

    res.status(200).json({ question, message: "Question mise à jour avec succès." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la mise à jour." });
  }
}

// Supprimer une question
export async function deleteQuestion(req: Request, res: Response) {
  const { id } = req.params;

  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé." });

  try {
    const questionExist = await prisma.question.findUnique({
      where: { id : id as string },
      include: { quiz: { include: { lecon: true } } },
    });

    if (!questionExist) return res.status(404).json({ message: "Question introuvable." });

    if (req.user.role === "enseignant") {
      if (!questionExist.quiz?.lecon)
        return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (questionExist.quiz.lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — vous n’êtes pas le créateur du quiz." });
    }

    await prisma.question.delete({ where: { id : id as string } });
    res.status(200).json({ message: "Question supprimée avec succès." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}
