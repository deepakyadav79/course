export interface CourseInput {
  topic: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  language: string;
}

export interface YouTubeResource {
  title: string;
  url?: string | null;
  videoId?: string | null;
  thumbnail?: string | null;
  explanation: string;
  keywords: string[];
}

export interface Assignment {
  title: string;
  description: string;
  expectedOutput: string;
  bonusTask?: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'true-false' | 'scenario';
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  estimatedTime: string;
  difficulty: 'easy' | 'medium' | 'hard';
  resources: YouTubeResource[];
  assignments: Assignment[];
  quiz: QuizQuestion[];
  completed: boolean;
  quizScore?: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  overview: string;
  learningOutcomes: string[];
  prerequisites: string[];
  estimatedDuration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  modules: Module[];
  createdAt: string;
  progress: number;
}

export interface QuizResult {
  moduleId: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  strengths: string[];
  weaknesses: string[];
  conceptGaps: string[];
  suggestions: string[];
  adaptiveRecommendation: 'increase' | 'maintain' | 'simplify';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
