import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  userId: string;
  name: string;
  pin: string | null;
  isLocked: boolean;
  setPin: (pin: string | null) => void;
  unlock: () => void;
  lock: () => void;
  setName: (name: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      userId: '00000000-0000-0000-0000-000000000001', // Default single user ID
      name: 'Mary',
      pin: null, // No pin by default
      isLocked: false,
      setPin: (pin) => set({ pin }),
      unlock: () => set({ isLocked: false }),
      lock: () => set((state) => ({ isLocked: !!state.pin })), // Only lock if a pin is set
      setName: (name) => set({ name }),
    }),
    {
      name: 'mary-user-storage',
    }
  )
);
