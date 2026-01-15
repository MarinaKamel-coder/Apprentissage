import type { Categorie } from "./categorie";
import type { Cours } from "./cours";

export interface Formation {
    id: string;
    title: string;
    description: string;
    categoryId: Categorie['id'];
    cours: Cours['id'];
    createdAt: string;
    modifiedAt: string;
}