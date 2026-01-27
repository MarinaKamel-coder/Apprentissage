
import type { Quiz } from "./quiz";

export interface Lecon {
    id: string;
    title: string;
    description?: string | null; 
    published: boolean;
    body?: string | null;        
    videoUrl?: string | null;    
    teacherId: string;           
    coursId: string;
    quizId?: string | null;      
    quiz?: Quiz | null;          
}