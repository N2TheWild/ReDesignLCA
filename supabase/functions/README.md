# Server functions (not deployed yet)

These are kept for later and are not deployed to the ReDesign LCA Supabase project. The app hides behind
`VITE_ENABLE_SERVER_FUNCTIONS` (in `.env`); while it's unset, checkout, the billing portal, the Material Advisor and
the Questions form show a "not available yet" message instead of calling these.

| Function | Used by | Needs secrets |
|---|---|---|
| create-checkout | Pricing page (upgrade) | STRIPE_SECRET_KEY, SITE_URL |
| customer-portal | Profile page (manage billing) | STRIPE_SECRET_KEY, SITE_URL |
| stripe-webhook | Stripe (sets premium on profiles) | STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET |
| material-advisor | Material Advisor page | AI_API_URL, AI_API_KEY, AI_MODEL |
| send-question | Questions page | RESEND_API_KEY, SITE_URL |

To turn them on later:
1. `npx supabase secrets set NAME=value ...` for the secrets above.
2. `npx supabase functions deploy --use-api`
3. Set `VITE_ENABLE_SERVER_FUNCTIONS=true` in `.env` (and in the hosting provider's environment variables).
