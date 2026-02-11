import type { Quiz } from "./quiz";
import type { Cours } from "./cours";

export interface Lecon {
    id: string;
    title: string;
    description?: string | null; 
    published: boolean;
    body?: string | null;        
    videoUrl?: string | null;    
    teacherId: string;           
    coursId: string;
    cours?: Cours;
    quizId?: string | null;      
    quiz?: Quiz | null;    
    createdAt: Date;      
}