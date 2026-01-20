import type { Lecon } from "./lecon";

export interface Cours {
  id: string;
  title: string;
  description: string;
  categorieId: string;
  teacherId: string;
  formationId: string | null; 
  createdAt: string;
  modifiedAt: string;
  lecons: Lecon[]; 
}