# ReDesign LCA

Environmental impact assessment tool for designers and engineers: material, coating, process and subassembly
libraries, a product bill-of-materials dashboard, and side-by-side material comparison.

**Live:** https://redesignlca.com

Originally built with Lovable; the last Lovable version is kept on the `lovable-final` branch.

## Stack
- React 18 + Vite + TypeScript, Tailwind CSS and shadcn/ui
- Supabase (project `pxlzqabtjwwhkrdizeir`): auth, Postgres database, file storage
- Hosted on Vercel (team N2TheWild, project `redesignlca`); pushes to `main` deploy to production

## Where things live
- `src/pages/`: one file per page (Dashboard, libraries, Compare Materials, Advisor, Pricing, ...)
- `src/data/`: material, coating, process, finishing, transport, grid-intensity and end-of-life data
- `supabase/migrations/`: database tables and security rules
- `supabase/seed.sql`: the subassembly library (77 records, also in `supabase/data/subassemblies.csv`)
- `supabase/functions/`: server functions, kept but **not deployed yet** (see the README there)

## Run locally
```sh
npm install
npm run dev -- --port 8080     # http://localhost:8080
```
`.env` holds the public Supabase URL and publishable key. `VITE_ENABLE_SERVER_FUNCTIONS=true` turns on checkout,
billing portal, Material Advisor and Questions once the functions are deployed. `.env.example` lists every setting.

## Database changes
```sh
npx supabase migration new <name>     # write SQL in the new file
npx supabase db push --remote         # apply to the live project
```

## Plans
Free accounts are limited to 10 project edits; any `subscription_plan` other than `free` is premium.
Stripe (via `supabase/functions/stripe-webhook`) will set plans once payments are turned on.
