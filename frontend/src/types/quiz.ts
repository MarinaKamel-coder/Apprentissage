import type { User } from "./user";
import type { Question } from "./question";
import type { Lecon } from "./lecon";



export interface Quiz {
    id: string;
    title: string;
    description?: string;
    teacherId: User['id'];
    leconId: Lecon['id'];
    lecon?: Lecon;
    questions: Question[];
    createdAt: string;
    modifiedAt: string;
}