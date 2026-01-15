import type { Quiz } from "./quiz";

export interface Question {
    id: string;
    questionText: string;
    options: string[];
    correctAnswerIndex: string;
    quizId: Quiz['id'];
}