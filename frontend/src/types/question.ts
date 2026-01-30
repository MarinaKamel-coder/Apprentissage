import type { Reponse } from "./reponse";

export interface Question {
    id: string;
    text: string;      
    quizId: string;    
    options?: Reponse[];
    responses: Reponse[]; 
}