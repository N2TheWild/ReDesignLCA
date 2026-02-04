export type MaterialCategory = 
  | 'metals'
  | 'plastics'
  | 'bio-based'
  | 'ceramics-glass'
  | 'electronics'
  | 'coatings';

// Data quality levels for LCA data confidence
// high: Primary source data (ICE Database, IDEMAT, verified EPDs)
// medium: Interpolated from similar materials or older datasets
// low: Estimated based on category benchmarks or derived from related materials
export type DataQuality = 'high' | 'medium' | 'low';

export interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  gwp: number; // kg CO2e/kg
  energy: number; // MJ/kg
  water: number; // L/kg
  toxicity: number; // CTUh
  impactLevel: 'high-impact' | 'low-impact' | 'neutral';
  dataQuality: DataQuality; // Confidence level of LCA data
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

export const dataQualityLabels: Record<DataQuality, string> = {
  'high': 'Verified',
  'medium': 'Interpolated', 
  'low': 'Estimated',
};
