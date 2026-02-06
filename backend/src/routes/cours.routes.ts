import { Router } from "express";
import {
  createCours,
  getCoursById,
  getAllCours,
  updateCours,
  deleteCours,
  uploadCoursImage,
} from "../controllers/cours.controller.js";
import { requireRole } from "../middlewares/roles.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { Role } from "../generated/prisma/client.js";
import { upload } from "../middlewares/uploadAvatar.middleware.js";

const router = Router();

// Public
router.get("/", getAllCours);
router.get("/:id", getCoursById);

// Protégé → enseignant ou admin (authMiddleware sera exécuté avant)
router.post(
  "/",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  createCours
);

router.put(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  updateCours
);

// Upload image for a cours
router.post("/:id/image", upload.single("image"), uploadCoursImage);

router.delete(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  deleteCours
);

export default router;
