
export interface Exercise {
  id: string;
  name: string;
  details: string;
  isLiss?: boolean;
}

export interface CustomExercise {
  id: string;
  name: string;
  duration: number; // em minutos
  kcal: number;
}

export interface DayPlan {
  id: string;
  title: string;
  focus?: string;
  exercises: Exercise[];
}

export type BioMood = 'worsening' | 'stagnation' | 'improving' | 'excellent';

export interface BioHistoryEntry {
  id: string;
  date: string; // DD/MM/YYYY
  weight: number;
  bodyFat?: number;
  muscleMass?: number;
  waterPct?: number;
  visceralFat?: number;
  metabolicAge?: number;
  mood: BioMood;
  tip: string;
}

export interface WorkoutLog {
  planId: string; // ID of the DayPlan selected
  completed: string[]; // List of exercise IDs completed on this specific date
  customExercises?: CustomExercise[]; // Exercícios adicionados manualmente via IA
}

export interface UserProfile {
  name: string;
  weight: number; // kg
  height: number; // cm
  age: number;
  bodyFat: number; // %
  gender: 'male' | 'female';
  history: BioHistoryEntry[];
  workoutLogs: { [date: string]: WorkoutLog }; // Key: ISO Date string (YYYY-MM-DD)
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface CalorieCache {
  [exerciseId: string]: number;
}
