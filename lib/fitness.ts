// lib/fitness.ts

// Epley Formula: 1RM = Weight * (1 + Reps / 30)
export function calculate1RM(weight: number, reps: number): number {
  if (reps === 1) return weight
  return Math.round(weight * (1 + reps / 30))
}
