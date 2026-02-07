import { create } from 'zustand';

export type SubscriptionPlan = 'free' | 'monthly' | 'annual';

export const FREE_EDIT_LIMIT = 10;

interface UserState {
  subscriptionPlan: SubscriptionPlan;
  editCount: number;
  setSubscriptionPlan: (plan: SubscriptionPlan) => void;
  setEditCount: (count: number) => void;
  isPremium: () => boolean;
  hasEarlyAccess: () => boolean;
  hasReachedEditLimit: () => boolean;
  getEditsRemaining: () => number;
}

export const useUserStore = create<UserState>((set, get) => ({
  subscriptionPlan: 'free',
  editCount: 0,
  setSubscriptionPlan: (plan) => set({ subscriptionPlan: plan }),
  setEditCount: (count) => set({ editCount: count }),
  isPremium: () => get().subscriptionPlan !== 'free',
  hasEarlyAccess: () => get().subscriptionPlan === 'annual',
  hasReachedEditLimit: () => {
    const state = get();
    return state.subscriptionPlan === 'free' && state.editCount >= FREE_EDIT_LIMIT;
  },
  getEditsRemaining: () => {
    const state = get();
    if (state.subscriptionPlan !== 'free') return Infinity;
    return Math.max(0, FREE_EDIT_LIMIT - state.editCount);
  },
}));
