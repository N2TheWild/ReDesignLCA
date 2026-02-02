export interface Material {
  id: string;
  name: string;
  gwp: number; // kg CO2e/kg
  energy: number; // MJ/kg
  water: number; // L/kg
  toxicity: number; // CTUh
  category: 'high-impact' | 'low-impact' | 'neutral';
  alternative?: string; // ID of suggested alternative
}

export const materials: Material[] = [
  {
    id: 'aluminum-primary',
    name: 'Aluminum (Primary)',
    gwp: 12.5,
    energy: 155,
    water: 85,
    toxicity: 0.004,
    category: 'high-impact',
    alternative: 'aluminum-recycled',
  },
  {
    id: 'aluminum-recycled',
    name: 'Aluminum (Recycled)',
    gwp: 0.6,
    energy: 12,
    water: 10,
    toxicity: 0.0005,
    category: 'low-impact',
  },
  {
    id: 'steel-stainless',
    name: 'Steel (Stainless)',
    gwp: 4.5,
    energy: 75,
    water: 50,
    toxicity: 0.002,
    category: 'neutral',
    alternative: 'aluminum-recycled',
  },
  {
    id: 'pet-virgin',
    name: 'PET Plastic (Virgin)',
    gwp: 2.3,
    energy: 80,
    water: 40,
    toxicity: 0.001,
    category: 'neutral',
    alternative: 'bamboo',
  },
  {
    id: 'bamboo',
    name: 'Bamboo',
    gwp: -1.2,
    energy: 5,
    water: 25,
    toxicity: 0.0001,
    category: 'low-impact',
  },
];

// Industry averages for comparison
export const industryAverages = {
  gwp: 4.14, // Average of all materials
  energy: 65.4,
  water: 42,
  toxicity: 0.0015,
};

export const getMaterialById = (id: string): Material | undefined => {
  return materials.find((m) => m.id === id);
};
