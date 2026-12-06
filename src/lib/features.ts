// Server functions (Stripe checkout and billing portal, Material Advisor AI, question emails) live in
// supabase/functions but are not deployed yet. Set VITE_ENABLE_SERVER_FUNCTIONS=true once they are.
export const serverFunctionsEnabled = import.meta.env.VITE_ENABLE_SERVER_FUNCTIONS === "true";

export const notAvailableYet = (feature: string) => `${feature} isn't available yet. It's coming soon.`;
