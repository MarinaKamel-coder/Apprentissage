import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/roles.middleware.js";
import { Role } from "../generated/prisma/client.js";
import prisma from "../prisma/client"; // Adaptez selon votre export prisma

const router = Router();

// GET /categories -> Public : pour alimenter les listes déroulantes du front
router.get("/", async (req, res) => {
  try {
    const categories = await prisma.categorie.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération" });
  }
});

// POST /categories -> Protégé : Enseignant ou Admin uniquement
router.post(
  "/",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  async (req, res) => {
    try {
      const { name } = req.body;
      if (!name) return res.status(400).json({ message: "Le nom est requis" });

      const newCategory = await prisma.categorie.create({
        data: { name }
      });
      res.status(201).json(newCategory);
    } catch (error: unknown) {
    // On vérifie si l'erreur vient de Prisma et possède un code
    if (typeof error === 'object' && error !== null && 'code' in error) {
        const prismaError = error as { code: string };
        if (prismaError.code === 'P2002') {
        return res.status(400).json({ message: "Cette catégorie existe déjà" });
        }
    }

    res.status(500).json({ message: "Erreur serveur lors de la création" });}
}
);

router.delete(
  "/:id",
  authMiddleware,
  requireRole(Role.admin),
  async (req, res) => {
    try {
      const { id } = req.params;

      // 1. On vérifie explicitement que l'ID est présent
      if (!id) {
        return res.status(400).json({ message: "ID de catégorie manquant" });
      }

      // 2. On effectue la suppression
      // L'id est maintenant garanti d'être une string (non undefined)
      await prisma.categorie.delete({
        where: { id: id as string } // Ou simplement { id }
      });

      res.status(200).json({ message: "Catégorie supprimée avec succès" });
    } catch (error: unknown) {
      // Gestion de l'erreur si l'ID n'existe pas en base
      res.status(404).json({ message: "Catégorie non trouvée ou déjà supprimée" });
    }
  }
);

export default router;