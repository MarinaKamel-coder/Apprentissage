import type { Categorie } from "./categorie";
import type { Cours } from "./cours";

export interface Formation {
    inscriptions: any;
    ImageUrl: any;
    id: string;
    title: string;
    description: string | null;
    // Prisma utilise ce nom pour la relation Many-to-Many
    inheritedCategories: Categorie[]; 
    // Le backend renvoie les objets cours complets (pas juste l'ID)
    cours: Cours[]; 
    teacherId: string;
    createdAt: string;
    modifiedAt: string;
}