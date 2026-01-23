import type { Request, Response } from 'express';
import prisma from "../prisma/client.js";



export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.categorie.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération des catégories" });
  }
};

export const createCategorie = async (req: Request, res: Response) => {

    if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  // Vérification des permissions
  if (!["admin", "enseignant"].includes(req.user.role)) {
    return res.status(403).json({ message: "Accès refusé — rôle non autorisé." });
  }

  try {
    const { name } = req.body;
    const existing = await prisma.categorie.findUnique({ where: { name } });
    
    if (existing) {
      return res.status(400).json({ message: "Cette catégorie existe déjà" });
    }

    const newCategory = await prisma.categorie.create({
      data: { name }
    });
    res.status(201).json(newCategory);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la création" });
  }
};

