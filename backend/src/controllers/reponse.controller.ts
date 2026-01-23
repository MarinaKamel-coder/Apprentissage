import type { Request, Response } from "express";
import prisma from "../prisma/client.js";

// Creer une nouvelle reponse
export async function createReponse(req: Request, res: Response) {
  const { text, bonneReponse, questionID } = req.body;

  if (!req.user) return res.status(401).json({ message: "Non authentifié." });
  if (!["admin", "enseignant"].includes(req.user.role))
    return res.status(403).json({ message: "Accès refusé." });

  if (!text || typeof bonneReponse !== "boolean" || !questionID)
    return res.status(400).json({ message: "Champs invalides ou manquants." });

  try {
    const questionExist = await prisma.question.findUnique({
      where: { id: questionID },
      include: { quiz: { include: { lecon: true } } },
    });

    if (!questionExist) return res.status(404).json({ message: "Question introuvable." });

    if (req.user.role === "enseignant") {
      if (!questionExist.quiz?.lecon)
        return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (questionExist.quiz.lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — pas le créateur." });
    }

    // Optionnel : empêcher plusieurs bonnes réponses
    if (bonneReponse === true) {
      const existingCorrect = await prisma.reponse.findFirst({
        where: { questionID, bonneReponse: true },
      });
      if (existingCorrect)
        return res.status(400).json({ message: "Une bonne réponse existe déjà." });
    }

    const reponse = await prisma.reponse.create({
      data: { text, bonneReponse, questionID },
    });

    res.status(201).json({ reponse, message: "Réponse créée avec succès." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la création de la réponse." });
  }
}

// Lire les reponses d une question 
export async function getReponsesByQuestion(req: Request, res: Response) {
  const { questionID } = req.params;

  if(!questionID) return res.status(400).json({ message: "questionID requis." });

  try{
        const reponses = await prisma.reponse.findMany({
            where : { questionID: questionID as string }
        });

        res.status(200).json(reponses);
  }catch(error){
    console.error(error);
    res.status(500).json({ message: "Erreur serveur." });
  }
}

// Mettre à jour une reponse
export async function updateReponse(req: Request, res: Response) {
  const { id } = req.params;
  const { text, bonneReponse } = req.body;

  if(!req.user) return res.status(401).json({ message: "Non authentifié." });
  if(!["admin", "enseignant"].includes(req.user.role)) return res.status(403).json({ message: "Accès refusé." });

  if(!text || typeof bonneReponse !== "boolean") return res.status(400).json({ message: "Champs invalides ou manquants." });

  try {
    const reponseExist = await prisma.reponse.findUnique({ 
        where: { id: id as string },
        include: { question: { include: { quiz: { include: { lecon: true } } } } } 
    });

    if(!reponseExist) return res.status(404).json({ message: "Reponse introuvable." });

    if(req.user.role === "enseignant") {
        const lecon = reponseExist.question?.quiz?.lecon;
        if(!lecon) 
            return res.status(400).json({ message: "Lecon introuvable." });

        if(lecon.teacherId !== req.user.id) 
            return res.status(403).json({ message: "Accès refusé." });
    }
    const reponse = await prisma.reponse.update({
        where: { id: id as string },
        data: { text, bonneReponse },
        });

        res.status(200).json({ reponse, message: "Réponse mise à jour avec succès." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur lors de la mise à jour." });
    }
}

// supprimer une reponse
export async function deleteReponse(req: Request, res: Response) {
  const { id } = req.params;

  if(!req.user) return res.status(401).json({ message: "Non authentifié." });
  if(!["admin", "enseignant"].includes(req.user.role)) 
    return res.status(403).json({ message: "Accès refusé." });

  try {
    const reponseExist = await prisma.reponse.findUnique({ 
        where: { id: id as string },
        include: { question: { include: { quiz: { include: { lecon: true } } } } } 
    });

    if(!reponseExist) return res.status(404).json({ message: "Reponse introuvable." });

    if (req.user.role === "enseignant") {
      const lecon = reponseExist.question.quiz?.lecon;
      if (!lecon)
        return res.status(400).json({ message: "Quiz non attaché à une leçon." });
      if (lecon.teacherId !== req.user.id)
        return res.status(403).json({ message: "Accès refusé — pas le créateur." });
    }

    await prisma.reponse.delete({ where: { id: id as string } });
    res.status(200).json({ message: "Reponse supprimée avec succès." });

    } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression." });
    }
}