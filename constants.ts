
import { DayPlan, UserProfile } from './types';

export const DEFAULT_WORKOUT_PLAN: DayPlan[] = [
  {
    id: 'd1',
    title: 'Dia 1 — Força Base + Core (Máquinas)',
    exercises: [
      { id: 'd1-1', name: 'Leg Press 45º', details: '4×12' },
      { id: 'd1-2', name: 'Remada Baixa na Polia', details: '4×12' },
      { id: 'd1-3', name: 'Supino Máquina', details: '4×10 (horizontal/inclinada)' },
      { id: 'd1-4', name: 'Abdominal Máquina', details: '4×15' },
      { id: 'd1-5', name: 'Panturrilha', details: '4×20 (em pé ou no leg)' },
      { id: 'd1-liss', name: 'LISS noturno', details: '30–45′ caminhada', isLiss: true },
    ],
  },
  {
    id: 'd2',
    title: 'Dia 2 — Posterior + Glúteo + Peito',
    exercises: [
      { id: 'd2-1', name: 'Cadeira Flexora', details: '4×12' },
      { id: 'd2-2', name: 'Hack Machine', details: '3×12 (leve→moderado)' },
      { id: 'd2-3', name: 'Elevação Lateral (máquina)', details: '3×15' },
      { id: 'd2-4', name: 'Supino Máquina', details: '3×10' },
      { id: 'd2-5', name: 'Abdominal Máquina', details: '3×15' },
      { id: 'd2-liss', name: 'LISS noturno', details: '30–45′ caminhada', isLiss: true },
    ],
  },
  {
    id: 'd3',
    title: 'Dia 3 — Metabólico + Queima',
    exercises: [
      { id: 'd3-1', name: 'Elíptico', details: '6 min ritmo firme' },
      { id: 'd3-2', name: 'Leg Press 45º', details: '3×15' },
      { id: 'd3-3', name: 'Remada Baixa na Polia', details: '3×12' },
      { id: 'd3-4', name: 'Peck Deck', details: '3×12' },
      { id: 'd3-5', name: 'Máquina de Oblíquos/Rotação', details: '3×15' },
      { id: 'd3-liss', name: 'LISS noturno', details: '30–45′ caminhada', isLiss: true },
    ],
  },
  {
    id: 'd4',
    title: 'Dia 4 — Recuperação Ativa',
    exercises: [
      { id: 'd4-1', name: 'Esteira levemente inclinada', details: '20–30 min' },
      { id: 'd4-2', name: 'Cadeira Flexora leve', details: '3×20' },
      { id: 'd4-3', name: 'Polia alta leve', details: '3×15 (mobilidade escapular)' },
      { id: 'd4-4', name: 'Remada baixa leve', details: '3×15' },
      { id: 'd4-liss', name: 'LISS noturno', details: '30 min (leve)', isLiss: true },
    ],
  },
  {
    id: 'd5',
    title: 'Dia 5 — Pernas + Ombro + Core',
    exercises: [
      { id: 'd5-1', name: 'Leg Press 45º', details: '4×12' },
      { id: 'd5-2', name: 'Hack Machine', details: '3×10' },
      { id: 'd5-3', name: 'Cadeira Extensora', details: '3×15' },
      { id: 'd5-4', name: 'Elevação Lateral (máquina)', details: '4×12' },
      { id: 'd5-5', name: 'Abdominal Máquina', details: '4×15' },
      { id: 'd5-liss', name: 'LISS noturno', details: '30–45′ caminhada', isLiss: true },
    ],
  },
  {
    id: 'd6',
    title: 'Dia 6 — Metabólico de Corte',
    exercises: [
      { id: 'd6-1', name: 'Elíptico', details: '6 min ritmo forte' },
      { id: 'd6-2', name: 'Leg Press', details: '3×15' },
      { id: 'd6-3', name: 'Remada Baixa', details: '3×12' },
      { id: 'd6-4', name: 'Supino Máquina', details: '3×12' },
      { id: 'd6-5', name: 'Panturrilha', details: '3×20' },
      { id: 'd6-liss', name: 'LISS noturno', details: '45′ caminhada', isLiss: true },
    ],
  },
  {
    id: 'd7',
    title: 'Dia 7 — Circuito Total (Sem impacto)',
    exercises: [
      { id: 'd7-1', name: 'Ergômetro/Elíptico', details: '2 min' },
      { id: 'd7-2', name: 'Remada Baixa', details: '12 reps' },
      { id: 'd7-3', name: 'Supino Máquina', details: '12 reps' },
      { id: 'd7-4', name: 'Abdominal Máquina', details: '15 reps' },
      { id: 'd7-5', name: 'Cadeira Flexora', details: '12 reps' },
      { id: 'd7-liss', name: 'LISS noturno', details: '30–45′ caminhada', isLiss: true },
    ],
  },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  name: 'Atleta',
  weight: 80,
  height: 180,
  age: 30,
  bodyFat: 15,
  gender: 'male',
  history: [],
  workoutLogs: {},
};
