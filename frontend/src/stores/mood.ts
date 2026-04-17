import { create } from 'zustand';

interface MoodState {
  todayMood: any | null;
  history: any[];
  setTodayMood: (mood: any) => void;
  setHistory: (history: any[]) => void;
}

export const useMoodStore = create<MoodState>((set) => ({
  todayMood: null,
  history: [],
  setTodayMood: (todayMood) => set({ todayMood }),
  setHistory: (history) => set({ history }),
}));
