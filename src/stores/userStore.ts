import { create } from 'zustand';

interface UserState {
  isPremium: boolean;
  setIsPremium: (isPremium: boolean) => void;
}

export const useUserStore = create<UserState>((set) => ({
  isPremium: false,
  setIsPremium: (isPremium) => set({ isPremium }),
}));
