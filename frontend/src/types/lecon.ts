import type { User } from "./user";
import type { Cours } from "./cours";
import type { Quiz } from "./quiz";

export interface Lecon {
    id: string;
    title: string;
    description?: string;
    body?: string;
    teacherId: User['id'];
    coursId: Cours['id'];
    quiz?: Quiz['id'];
}