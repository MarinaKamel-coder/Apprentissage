import type { Cours } from './cours';

export type CourseUI = Partial<Cours> & {
  id: string | number;
  title: string;
  description: string;
  thumbnail: string;
  progress: number;
  type: 'image' | 'video';
  duration?: string;
  categorieName?: string;
  lessonCount?: number;
  quizCount?: number;
  hasVideo?: boolean;
};
