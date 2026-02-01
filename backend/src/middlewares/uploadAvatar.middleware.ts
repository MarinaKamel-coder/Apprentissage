import multer from "multer";
import path from "path";
import prisma from "../prisma/client.js";
import type { Request, Response } from "express";

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), "uploads")); // backend/uploads
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const upload = multer({ storage });

// Controller for avatar
export const uploadAvatar = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!req.file) return res.status(400).json({ message: "Fichier manquant" });

  const avatarUrl = `/uploads/${req.file.filename}`; // frontend can access

  try {
    const updated = await prisma.user.update({
      where: { id : id as string },
      data: { avatarUrl },
      select: { id: true, firstName: true, lastName: true, email: true, role: true, avatarUrl: true },
    });

    res.status(200).json({ user: updated, avatarUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
