import { Router } from "express";
import {
  createReponse,
  getReponsesByQuestion,
  updateReponse,
  deleteReponse,
} from "../controllers/reponse.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", authMiddleware, createReponse);
router.get("/question/:questionID", getReponsesByQuestion);
router.put("/:id", authMiddleware, updateReponse);
router.delete("/:id", authMiddleware, deleteReponse);

export default router;
