import { Router } from "express";
import { requireRole } from "../middlewares/roles.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { Role } from "../generated/prisma/client.js";


import {
  getAllFormations,
  getLeconById,
  createFormation,
  createLecon,
  createSection,
} from "../controllers/content.controller.js"
const router = Router();

router.get("/formations", getAllFormations);
router.get("/lecons/:id", getLeconById);

router.post("/formations", authMiddleware, requireRole(Role.enseignant, Role.admin), createFormation);
router.post("/lecons", authMiddleware, requireRole(Role.enseignant, Role.admin), createLecon);
router.post("/sections", authMiddleware, requireRole(Role.enseignant, Role.admin), createSection);

export default router;

