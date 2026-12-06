# ReDesign LCA

Role: You are an expert Sustainable Product Design Engineer.

Goal: Build a "Material LCA Calculator" for product designers to validate the environmental impact of their material choices.

1. Data Library: Use this initial dataset for calculations (sourced from ICE and IDEMAT 2026):

Aluminum (Primary): GWP: 12.5 kg CO2e/kg | Energy: 155 MJ/kg | Water: 85 L/kg | Toxicity: 0.004 CTUh

Aluminum (Recycled): GWP: 0.6 kg CO2e/kg | Energy: 12 MJ/kg | Water: 10 L/kg | Toxicity: 0.0005 CTUh

Steel (Stainless): GWP: 4.5 kg CO2e/kg | Energy: 75 MJ/kg | Water: 50 L/kg | Toxicity: 0.002 CTUh

PET Plastic (Virgin): GWP: 2.3 kg CO2e/kg | Energy: 80 MJ/kg | Water: 40 L/kg | Toxicity: 0.001 CTUh

Bamboo: GWP: -1.2 kg CO2e/kg (Carbon Negative) | Energy: 5 MJ/kg | Water: 25 L/kg | Toxicity: 0.0001 CTUh

2. Core Features:

Input Form: Allow users to select a material from a dropdown and enter its weight in kilograms (kg).

Live Dashboard: As they enter weight, show 4 visual "Indicator Cards" for GHG (Global Warming), Energy, Water, and Toxicity.

Comparison Tool: Include a "What If?" feature. If they select a high-impact material (like Primary Aluminum), suggest a low-impact alternative (Recycled Aluminum) and show the % savings.

Visuals: Use Recharts to show a bar chart comparing the chosen material's impact vs. an industry average.

3. Design Vibe:

Clean, minimalist "Industrial Design" aesthetic. Use a "Sage Green" and "Slate Gray" color palette.

Use Lucide-React icons for the indicators (Leaf for GHG, Bolt for Energy, Droplet for Water).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://redesignlca.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/65e04d71-bc09-4f95-a44d-cacdba08f146).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
