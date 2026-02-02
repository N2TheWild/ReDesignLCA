import { create } from 'zustand';

export type SubscriptionPlan = 'free' | 'monthly' | 'annual';

interface UserState {
  subscriptionPlan: SubscriptionPlan;
  setSubscriptionPlan: (plan: SubscriptionPlan) => void;
  isPremium: () => boolean;
  hasEarlyAccess: () => boolean;
}

export const useUserStore = create<UserState>((set, get) => ({
  subscriptionPlan: 'free',
  setSubscriptionPlan: (plan) => set({ subscriptionPlan: plan }),
  isPremium: () => get().subscriptionPlan !== 'free',
  hasEarlyAccess: () => get().subscriptionPlan === 'annual',
}));
