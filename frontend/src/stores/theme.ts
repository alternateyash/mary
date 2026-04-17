import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'rose' | 'lavender' | 'mint' | 'peach' | 'sky';

interface ThemeState {
  theme: Theme;
  isDarkMode: boolean;
  setTheme: (theme: Theme) => void;
  toggleDarkMode: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'rose',
      isDarkMode: false,
      setTheme: (theme) => set({ theme }),
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
    }),
    {
      name: 'mary-theme-storage',
    }
  )
);
