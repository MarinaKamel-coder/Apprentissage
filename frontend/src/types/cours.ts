import type { Categorie } from "./categorie";
import type { Lecon } from "./lecon";

export interface Cours {
    id: string;
    title: string;
    description: string;
    categorieId: Categorie['id'];
    createdAt: string;
    modifiedAt: string;
    lecons: Lecon['id'];
    }