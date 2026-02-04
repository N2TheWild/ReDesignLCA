export type MaterialCategory = 
  | 'metals'
  | 'plastics'
  | 'bio-based'
  | 'ceramics-glass'
  | 'electronics'
  | 'coatings';

export interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  gwp: number; // kg CO2e/kg
  energy: number; // MJ/kg
  water: number; // L/kg
  toxicity: number; // CTUh
  impactLevel: 'high-impact' | 'low-impact' | 'neutral';
  alternative?: string; // ID of suggested alternative
  // Coating-specific properties (optional)
  vocContent?: number; // g/L - Volatile Organic Compound content
  eutrophication?: number; // kg PO4-eq/kg - Eutrophication Potential
  functionalUnit?: string; // e.g., "per liter", "per kg"
}

export const categoryLabels: Record<MaterialCategory, string> = {
  'metals': 'Metals',
  'plastics': 'Plastics & Polymers',
  'bio-based': 'Bio-Based & Natural',
  'ceramics-glass': 'Ceramics & Glass',
  'electronics': 'Electronic Components',
  'coatings': 'Coatings & Paints',
};

export const categoryOrder: MaterialCategory[] = [
  'metals',
  'plastics',
  'bio-based',
  'ceramics-glass',
  'electronics',
  'coatings',
];
