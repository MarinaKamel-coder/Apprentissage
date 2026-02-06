import type { Lecon } from "./lecon";


export interface Cours {
  ImageUrl: any;
  ImageUrl: any;
  cours: any;
  id: string;
  title: string;
  description: string;
  categorieId: string;
  inscriptions?: any[];
  // Champs manquants nécessaires pour les relations
  teacherId: string;
  formationId: string | null; 
  createdAt: string;
  modifiedAt: string;
 categorie?: {
    id: string;
    name: string;
  };
  formation?: {
    id: string;
    title: string;
  };
  lecons: Lecon[]; 
}