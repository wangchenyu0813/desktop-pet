import { create } from 'zustand';

export type PetStats = {
  food: number;
  mood: number;
  health: number;
  points: number;
};

type PetStore = {
  stats: PetStats;
  addFood: (value: number) => void;
  addMood: (value: number) => void;
  addHealth: (value: number) => void;
  addPoints: (value: number) => void;
  spendPoints: (value: number) => boolean;
  setHealth: (value: number) => void;
  decay: () => void;
};

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

export const usePetStore = create<PetStore>((set) => ({
  stats: {
    food: 80,
    mood: 76,
    health: 96,
    points: 0
  },
  addFood: (value) => set((state) => ({ stats: { ...state.stats, food: clamp(state.stats.food + value) } })),
  addMood: (value) => set((state) => ({ stats: { ...state.stats, mood: clamp(state.stats.mood + value) } })),
  addHealth: (value) => set((state) => ({ stats: { ...state.stats, health: clamp(state.stats.health + value) } })),
  addPoints: (value) => set((state) => ({ stats: { ...state.stats, points: Math.max(0, state.stats.points + value) } })),
  spendPoints: (value) => {
    let success = false;
    set((state) => {
      success = state.stats.points >= value;
      return success ? { stats: { ...state.stats, points: state.stats.points - value } } : state;
    });
    return success;
  },
  setHealth: (value) => set((state) => ({ stats: { ...state.stats, health: clamp(value) } })),
  decay: () =>
    set((state) => ({
      stats: {
        ...state.stats,
        food: clamp(state.stats.food - 2),
        mood: clamp(state.stats.mood - 1),
        health: clamp(state.stats.health - (state.stats.food < 25 ? 2 : 0))
      }
    }))
}));
