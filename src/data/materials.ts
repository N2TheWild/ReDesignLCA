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

export const materials: Material[] = [
  // METALS
  {
    id: 'aluminum-primary',
    name: 'Aluminum (Primary)',
    category: 'metals',
    gwp: 12.5,
    energy: 155,
    water: 85,
    toxicity: 0.004,
    impactLevel: 'high-impact',
    alternative: 'aluminum-recycled',
  },
  {
    id: 'aluminum-recycled',
    name: 'Aluminum (Recycled)',
    category: 'metals',
    gwp: 0.6,
    energy: 12,
    water: 10,
    toxicity: 0.0005,
    impactLevel: 'low-impact',
  },
  {
    id: 'steel-stainless-304',
    name: 'Steel (Stainless 304)',
    category: 'metals',
    gwp: 4.5,
    energy: 75,
    water: 50,
    toxicity: 0.0022,
    impactLevel: 'neutral',
    alternative: 'steel-mild',
  },
  {
    id: 'steel-mild',
    name: 'Steel (Mild/Low Carbon)',
    category: 'metals',
    gwp: 2.1,
    energy: 30,
    water: 25,
    toxicity: 0.001,
    impactLevel: 'low-impact',
  },
  {
    id: 'copper-primary',
    name: 'Copper (Primary)',
    category: 'metals',
    gwp: 3.8,
    energy: 45,
    water: 120,
    toxicity: 0.015,
    impactLevel: 'high-impact',
    alternative: 'copper-recycled',
  },
  {
    id: 'copper-recycled',
    name: 'Copper (Secondary/Recycled)',
    category: 'metals',
    gwp: 0.8,
    energy: 10,
    water: 15,
    toxicity: 0.002,
    impactLevel: 'low-impact',
  },
  {
    id: 'brass',
    name: 'Brass',
    category: 'metals',
    gwp: 3.2,
    energy: 40,
    water: 80,
    toxicity: 0.008,
    impactLevel: 'neutral',
  },
  {
    id: 'magnesium',
    name: 'Magnesium',
    category: 'metals',
    gwp: 18.0,
    energy: 240,
    water: 60,
    toxicity: 0.005,
    impactLevel: 'high-impact',
    alternative: 'aluminum-recycled',
  },
  {
    id: 'titanium',
    name: 'Titanium',
    category: 'metals',
    gwp: 25.0,
    energy: 350,
    water: 140,
    toxicity: 0.007,
    impactLevel: 'high-impact',
    alternative: 'aluminum-recycled',
  },
  {
    id: 'zinc-diecast',
    name: 'Zinc (Die-cast)',
    category: 'metals',
    gwp: 3.5,
    energy: 50,
    water: 45,
    toxicity: 0.012,
    impactLevel: 'neutral',
  },

  // PLASTICS & POLYMERS
  {
    id: 'abs',
    name: 'ABS (Acrylonitrile Butadiene Styrene)',
    category: 'plastics',
    gwp: 3.5,
    energy: 100,
    water: 45,
    toxicity: 0.0025,
    impactLevel: 'neutral',
    alternative: 'rpet',
  },
  {
    id: 'polycarbonate',
    name: 'Polycarbonate (PC)',
    category: 'plastics',
    gwp: 6.2,
    energy: 115,
    water: 65,
    toxicity: 0.003,
    impactLevel: 'high-impact',
    alternative: 'rpet',
  },
  {
    id: 'polypropylene',
    name: 'Polypropylene (PP)',
    category: 'plastics',
    gwp: 1.9,
    energy: 75,
    water: 25,
    toxicity: 0.001,
    impactLevel: 'low-impact',
  },
  {
    id: 'hdpe',
    name: 'Polyethylene (HDPE)',
    category: 'plastics',
    gwp: 1.8,
    energy: 78,
    water: 30,
    toxicity: 0.001,
    impactLevel: 'low-impact',
  },
  {
    id: 'ldpe',
    name: 'Polyethylene (LDPE)',
    category: 'plastics',
    gwp: 2.0,
    energy: 82,
    water: 35,
    toxicity: 0.001,
    impactLevel: 'neutral',
  },
  {
    id: 'pet-virgin',
    name: 'PET (Virgin)',
    category: 'plastics',
    gwp: 2.3,
    energy: 72,
    water: 40,
    toxicity: 0.0015,
    impactLevel: 'neutral',
    alternative: 'rpet',
  },
  {
    id: 'rpet',
    name: 'rPET (Recycled)',
    category: 'plastics',
    gwp: 0.4,
    energy: 15,
    water: 8,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
  },
  {
    id: 'pvc-rigid',
    name: 'PVC (Rigid)',
    category: 'plastics',
    gwp: 2.5,
    energy: 65,
    water: 40,
    toxicity: 0.006,
    impactLevel: 'neutral',
  },
  {
    id: 'nylon-6',
    name: 'Nylon 6 (PA6)',
    category: 'plastics',
    gwp: 8.5,
    energy: 140,
    water: 110,
    toxicity: 0.003,
    impactLevel: 'high-impact',
    alternative: 'polypropylene',
  },
  {
    id: 'nylon-66',
    name: 'Nylon 6,6 (PA66)',
    category: 'plastics',
    gwp: 9.1,
    energy: 155,
    water: 130,
    toxicity: 0.0035,
    impactLevel: 'high-impact',
    alternative: 'polypropylene',
  },
  {
    id: 'hips',
    name: 'Polystyrene (HIPS)',
    category: 'plastics',
    gwp: 3.2,
    energy: 95,
    water: 40,
    toxicity: 0.002,
    impactLevel: 'neutral',
  },
  {
    id: 'tpu',
    name: 'TPU (Thermoplastic Polyurethane)',
    category: 'plastics',
    gwp: 5.5,
    energy: 110,
    water: 70,
    toxicity: 0.002,
    impactLevel: 'neutral',
  },
  {
    id: 'pom',
    name: 'POM (Acetal)',
    category: 'plastics',
    gwp: 4.0,
    energy: 105,
    water: 55,
    toxicity: 0.002,
    impactLevel: 'neutral',
  },
  {
    id: 'silicone',
    name: 'Silicone',
    category: 'plastics',
    gwp: 5.0,
    energy: 120,
    water: 80,
    toxicity: 0.001,
    impactLevel: 'neutral',
  },
  {
    id: 'pmma',
    name: 'PMMA (Acrylic)',
    category: 'plastics',
    gwp: 4.8,
    energy: 110,
    water: 50,
    toxicity: 0.002,
    impactLevel: 'neutral',
  },

  // BIO-BASED & NATURAL
  {
    id: 'bamboo',
    name: 'Bamboo',
    category: 'bio-based',
    gwp: -1.2,
    energy: 5,
    water: 20,
    toxicity: 0.0001,
    impactLevel: 'low-impact',
  },
  {
    id: 'cork',
    name: 'Cork',
    category: 'bio-based',
    gwp: -0.8,
    energy: 4,
    water: 10,
    toxicity: 0.0001,
    impactLevel: 'low-impact',
  },
  {
    id: 'hemp-fiber',
    name: 'Hemp Fiber',
    category: 'bio-based',
    gwp: -0.5,
    energy: 10,
    water: 30,
    toxicity: 0.0002,
    impactLevel: 'low-impact',
  },
  {
    id: 'hardwood',
    name: 'Hardwood (Oak/Maple)',
    category: 'bio-based',
    gwp: -1.1,
    energy: 15,
    water: 40,
    toxicity: 0.0002,
    impactLevel: 'low-impact',
  },
  {
    id: 'softwood',
    name: 'Softwood (Pine)',
    category: 'bio-based',
    gwp: -1.3,
    energy: 10,
    water: 30,
    toxicity: 0.0002,
    impactLevel: 'low-impact',
  },
  {
    id: 'pla',
    name: 'PLA (Bioplastic)',
    category: 'bio-based',
    gwp: 0.5,
    energy: 55,
    water: 45,
    toxicity: 0.0008,
    impactLevel: 'low-impact',
  },
  {
    id: 'natural-rubber',
    name: 'Natural Rubber',
    category: 'bio-based',
    gwp: 1.2,
    energy: 45,
    water: 100,
    toxicity: 0.001,
    impactLevel: 'neutral',
  },
  {
    id: 'plywood',
    name: 'Plywood',
    category: 'bio-based',
    gwp: -0.7,
    energy: 25,
    water: 45,
    toxicity: 0.001,
    impactLevel: 'low-impact',
  },
  {
    id: 'mdf',
    name: 'MDF',
    category: 'bio-based',
    gwp: -0.5,
    energy: 30,
    water: 50,
    toxicity: 0.0015,
    impactLevel: 'low-impact',
  },
  {
    id: 'cardboard-recycled',
    name: 'Cardboard (Recycled)',
    category: 'bio-based',
    gwp: 0.8,
    energy: 20,
    water: 15,
    toxicity: 0.0005,
    impactLevel: 'low-impact',
  },

  // CERAMICS & GLASS
  {
    id: 'glass-soda-lime',
    name: 'Glass (Soda-lime)',
    category: 'ceramics-glass',
    gwp: 1.2,
    energy: 15,
    water: 10,
    toxicity: 0.0005,
    impactLevel: 'low-impact',
  },
  {
    id: 'glass-borosilicate',
    name: 'Glass (Borosilicate)',
    category: 'ceramics-glass',
    gwp: 2.5,
    energy: 45,
    water: 25,
    toxicity: 0.0008,
    impactLevel: 'neutral',
  },
  {
    id: 'ceramic-porcelain',
    name: 'Ceramic (Porcelain)',
    category: 'ceramics-glass',
    gwp: 1.5,
    energy: 35,
    water: 30,
    toxicity: 0.0012,
    impactLevel: 'neutral',
  },
  {
    id: 'concrete',
    name: 'Concrete (Standard)',
    category: 'ceramics-glass',
    gwp: 0.15,
    energy: 1.5,
    water: 5,
    toxicity: 0.0005,
    impactLevel: 'low-impact',
  },
  {
    id: 'carbon-fiber',
    name: 'Carbon Fiber (Epoxy)',
    category: 'ceramics-glass',
    gwp: 25.0,
    energy: 450,
    water: 180,
    toxicity: 0.008,
    impactLevel: 'high-impact',
    alternative: 'hemp-fiber',
  },

  // ELECTRONIC COMPONENTS
  {
    id: 'pcb-fr4',
    name: 'Printed Circuit Board (FR4)',
    category: 'electronics',
    gwp: 18.0,
    energy: 250,
    water: 300,
    toxicity: 0.025,
    impactLevel: 'high-impact',
  },
  {
    id: 'lcd-panel',
    name: 'LCD Display Panel',
    category: 'electronics',
    gwp: 45.0,
    energy: 850,
    water: 500,
    toxicity: 0.035,
    impactLevel: 'high-impact',
  },
  {
    id: 'li-ion-battery',
    name: 'Lithium-Ion Battery (NMC)',
    category: 'electronics',
    gwp: 15.0,
    energy: 220,
    water: 400,
    toxicity: 0.045,
    impactLevel: 'high-impact',
  },
  {
    id: 'gold-plating',
    name: 'Gold (Plating)',
    category: 'electronics',
    gwp: 18000,
    energy: 250000,
    water: 1000000,
    toxicity: 15.0,
    impactLevel: 'high-impact',
  },
  {
    id: 'silver-plating',
    name: 'Silver (Plating)',
    category: 'electronics',
    gwp: 250,
    energy: 2500,
    water: 10000,
    toxicity: 1.5,
    impactLevel: 'high-impact',
  },
  {
    id: 'neodymium-magnet',
    name: 'Neodymium Magnet',
    category: 'electronics',
    gwp: 25.0,
    energy: 350,
    water: 600,
    toxicity: 0.08,
    impactLevel: 'high-impact',
  },
  {
    id: 'epoxy-resin',
    name: 'Epoxy Resin',
    category: 'electronics',
    gwp: 6.5,
    energy: 140,
    water: 90,
    toxicity: 0.004,
    impactLevel: 'neutral',
  },
  {
    id: 'solder',
    name: 'Solder (Tin/Silver)',
    category: 'electronics',
    gwp: 12.0,
    energy: 150,
    water: 200,
    toxicity: 0.03,
    impactLevel: 'high-impact',
  },
  {
    id: 'silicon-wafer',
    name: 'Silicon (Wafer grade)',
    category: 'electronics',
    gwp: 85.0,
    energy: 2200,
    water: 1500,
    toxicity: 0.015,
    impactLevel: 'high-impact',
  },
  {
    id: 'ferrite-core',
    name: 'Ferrite Core',
    category: 'electronics',
    gwp: 3.0,
    energy: 45,
    water: 20,
    toxicity: 0.002,
    impactLevel: 'neutral',
  },

  // COATINGS & PAINTS
  // Data sources: ICE Database v2.0, EPiC Database (University of Melbourne), 
  // UL SPOT EPDs, Federal LCA Commons. Functional unit: 1 liter of paint (~1.3 kg)
  {
    id: 'waterborne-acrylic',
    name: 'Waterborne Acrylic Paint',
    category: 'coatings',
    gwp: 3.3, // 2.54 kg CO2e/kg * 1.3 kg/L = 3.3 kg CO2e/L
    energy: 77, // 59 MJ/kg * 1.3 kg/L
    water: 25, // Estimated from EPiC database
    toxicity: 0.0008,
    impactLevel: 'low-impact',
    vocContent: 50, // g/L - Low VOC waterborne
    eutrophication: 0.0018, // kg PO4-eq/L
    functionalUnit: 'per liter',
  },
  {
    id: 'waterborne-latex',
    name: 'Waterborne Latex Paint',
    category: 'coatings',
    gwp: 3.0, // Lower GWP for latex
    energy: 72,
    water: 22,
    toxicity: 0.0006,
    impactLevel: 'low-impact',
    vocContent: 30, // g/L - Very low VOC
    eutrophication: 0.0015,
    functionalUnit: 'per liter',
  },
  {
    id: 'solventborne-alkyd',
    name: 'Solventborne Alkyd Paint',
    category: 'coatings',
    gwp: 4.9, // 3.76 kg CO2e/kg * 1.3 kg/L
    energy: 126, // 97 MJ/kg * 1.3 kg/L
    water: 35,
    toxicity: 0.0025,
    impactLevel: 'high-impact',
    alternative: 'waterborne-acrylic',
    vocContent: 350, // g/L - High VOC solvent-based
    eutrophication: 0.0035,
    functionalUnit: 'per liter',
  },
  {
    id: 'epoxy-coating',
    name: 'Epoxy Coating (2-Part)',
    category: 'coatings',
    gwp: 5.5,
    energy: 140,
    water: 45,
    toxicity: 0.0022,
    impactLevel: 'neutral',
    alternative: 'waterborne-epoxy',
    vocContent: 250, // g/L
    eutrophication: 0.0028,
    functionalUnit: 'per liter',
  },
  {
    id: 'waterborne-epoxy',
    name: 'Waterborne Epoxy Coating',
    category: 'coatings',
    gwp: 4.2,
    energy: 95,
    water: 30,
    toxicity: 0.0015,
    impactLevel: 'low-impact',
    vocContent: 100, // g/L - Lower VOC waterborne epoxy
    eutrophication: 0.0020,
    functionalUnit: 'per liter',
  },
  {
    id: 'powder-coating',
    name: 'Powder Coating',
    category: 'coatings',
    gwp: 4.0,
    energy: 85,
    water: 15,
    toxicity: 0.0010,
    impactLevel: 'low-impact',
    vocContent: 0, // Zero VOC
    eutrophication: 0.0012,
    functionalUnit: 'per liter',
  },
  {
    id: 'polyurethane-coating',
    name: 'Polyurethane Coating',
    category: 'coatings',
    gwp: 5.8,
    energy: 130,
    water: 50,
    toxicity: 0.0028,
    impactLevel: 'high-impact',
    alternative: 'waterborne-acrylic',
    vocContent: 400, // g/L - High VOC
    eutrophication: 0.0032,
    functionalUnit: 'per liter',
  },
  {
    id: 'zero-voc-interior',
    name: 'Zero VOC Interior Paint',
    category: 'coatings',
    gwp: 2.8,
    energy: 65,
    water: 20,
    toxicity: 0.0004,
    impactLevel: 'low-impact',
    vocContent: 0, // g/L - Zero VOC
    eutrophication: 0.0010,
    functionalUnit: 'per liter',
  },
  {
    id: 'architectural-primer',
    name: 'Architectural Primer (Waterborne)',
    category: 'coatings',
    gwp: 2.5,
    energy: 58,
    water: 18,
    toxicity: 0.0005,
    impactLevel: 'low-impact',
    vocContent: 50, // g/L
    eutrophication: 0.0012,
    functionalUnit: 'per liter',
  },
];

// Calculate industry averages from all materials
const calculateAverages = () => {
  const positiveGWP = materials.filter(m => m.gwp > 0);
  return {
    gwp: positiveGWP.reduce((sum, m) => sum + m.gwp, 0) / positiveGWP.length,
    energy: materials.reduce((sum, m) => sum + m.energy, 0) / materials.length,
    water: materials.reduce((sum, m) => sum + m.water, 0) / materials.length,
    toxicity: materials.reduce((sum, m) => sum + m.toxicity, 0) / materials.length,
  };
};

export const industryAverages = calculateAverages();

export const getMaterialById = (id: string): Material | undefined => {
  return materials.find((m) => m.id === id);
};

export const getMaterialsByCategory = (category: MaterialCategory): Material[] => {
  return materials.filter((m) => m.category === category);
};

export const searchMaterials = (query: string): Material[] => {
  const lowerQuery = query.toLowerCase();
  return materials.filter((m) => 
    m.name.toLowerCase().includes(lowerQuery) ||
    categoryLabels[m.category].toLowerCase().includes(lowerQuery)
  );
};
