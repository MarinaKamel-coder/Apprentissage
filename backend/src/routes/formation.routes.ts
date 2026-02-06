import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/roles.middleware.js";
import { upload } from "../middlewares/uploadAvatar.middleware.js";
import { Role } from "../generated/prisma/client.js";


import {
  getAllFormations,
  getFormationById,
  createFormation,
  updateFormation,
  deleteFormation,
  uploadFormationImage 
} from "../controllers/formation.controller.js";

const router = Router();

// Routes publiques
router.get("/", getAllFormations);           // Lire toutes les formations
router.get("/:id", getFormationById);       // Lire une formation spécifique

// Routes protégées → enseignants ou admin seulement
router.post(
  "/",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  createFormation
);

router.put(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  updateFormation
);
// POST /formations/:id/image
router.post(
  "/:id/image",
  authMiddleware,
  upload.single("image"),
  uploadFormationImage
);

router.delete(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  deleteFormation
);

export default router;
