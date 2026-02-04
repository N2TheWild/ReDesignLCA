/**
 * Finishing/Coating Impact Data
 * Sources: UL SPOT EPDs, CEPE LCI Public Data, ICE Database v2.0
 * Functional unit: per m² of coated surface
 */

export interface FinishingCoating {
  id: string;
  name: string;
  category: 'powder' | 'liquid' | 'electrochemical' | 'specialty';
  // Impact factors per m² of applied finish
  gwp: number; // kg CO₂e/m²
  water: number; // L/m²
  toxicity: number; // CTUh/m²
  energy: number; // MJ/m²
  vocContent?: number; // g/L (informational)
  description: string;
}

export const finishingCoatings: FinishingCoating[] = [
  // Powder Coatings (Zero VOC, most eco-friendly)
  {
    id: 'powder-coating-standard',
    name: 'Powder Coating (Standard)',
    category: 'powder',
    gwp: 0.35,
    water: 0.8,
    toxicity: 0.000008,
    energy: 4.5,
    vocContent: 0,
    description: 'Electrostatically applied dry powder, cured with heat. Zero VOC.',
  },
  {
    id: 'powder-coating-textured',
    name: 'Powder Coating (Textured)',
    category: 'powder',
    gwp: 0.42,
    water: 1.0,
    toxicity: 0.000010,
    energy: 5.2,
    vocContent: 0,
    description: 'Textured finish powder coat for enhanced aesthetics and durability.',
  },

  // Liquid Coatings - Waterborne (Low VOC)
  {
    id: 'waterborne-acrylic-coating',
    name: 'Waterborne Acrylic',
    category: 'liquid',
    gwp: 0.28,
    water: 2.5,
    toxicity: 0.000012,
    energy: 3.8,
    vocContent: 50,
    description: 'Low VOC acrylic coating, ideal for indoor applications.',
  },
  {
    id: 'waterborne-polyurethane',
    name: 'Waterborne Polyurethane',
    category: 'liquid',
    gwp: 0.38,
    water: 3.0,
    toxicity: 0.000015,
    energy: 4.8,
    vocContent: 75,
    description: 'Durable water-based PU for furniture and woodwork.',
  },
  {
    id: 'latex-paint',
    name: 'Latex Paint (Interior)',
    category: 'liquid',
    gwp: 0.22,
    water: 2.0,
    toxicity: 0.000008,
    energy: 3.2,
    vocContent: 30,
    description: 'Standard interior wall paint with very low VOC.',
  },

  // Liquid Coatings - Solventborne (Higher Impact)
  {
    id: 'solventborne-alkyd',
    name: 'Solventborne Alkyd',
    category: 'liquid',
    gwp: 0.65,
    water: 4.5,
    toxicity: 0.000045,
    energy: 8.5,
    vocContent: 350,
    description: 'Traditional oil-based coating. Higher durability but high VOC.',
  },
  {
    id: 'epoxy-2k',
    name: 'Epoxy 2-Part',
    category: 'liquid',
    gwp: 0.55,
    water: 3.8,
    toxicity: 0.000035,
    energy: 7.2,
    vocContent: 250,
    description: 'High-performance industrial coating for metal surfaces.',
  },
  {
    id: 'polyurethane-2k',
    name: 'Polyurethane 2-Part',
    category: 'liquid',
    gwp: 0.72,
    water: 4.2,
    toxicity: 0.000050,
    energy: 9.0,
    vocContent: 400,
    description: 'Premium automotive-grade finish with excellent durability.',
  },

  // Electrochemical Coatings
  {
    id: 'anodizing-clear',
    name: 'Anodizing (Clear)',
    category: 'electrochemical',
    gwp: 0.85,
    water: 25.0,
    toxicity: 0.000080,
    energy: 12.0,
    vocContent: 0,
    description: 'Electrochemical aluminum oxide layer. High water use.',
  },
  {
    id: 'anodizing-dyed',
    name: 'Anodizing (Dyed)',
    category: 'electrochemical',
    gwp: 1.05,
    water: 32.0,
    toxicity: 0.000120,
    energy: 15.0,
    vocContent: 0,
    description: 'Colored anodized finish. Additional dye processing.',
  },
  {
    id: 'electroplating-chrome',
    name: 'Chrome Plating',
    category: 'electrochemical',
    gwp: 2.50,
    water: 85.0,
    toxicity: 0.000850,
    energy: 35.0,
    vocContent: 0,
    description: 'Decorative chrome. Very high toxicity from hexavalent chromium.',
  },
  {
    id: 'electroplating-nickel',
    name: 'Nickel Plating',
    category: 'electrochemical',
    gwp: 1.80,
    water: 55.0,
    toxicity: 0.000350,
    energy: 25.0,
    vocContent: 0,
    description: 'Corrosion-resistant nickel layer.',
  },
  {
    id: 'electroplating-zinc',
    name: 'Zinc Plating (Galvanizing)',
    category: 'electrochemical',
    gwp: 0.95,
    water: 18.0,
    toxicity: 0.000065,
    energy: 10.0,
    vocContent: 0,
    description: 'Cost-effective corrosion protection for steel.',
  },

  // Specialty Coatings
  {
    id: 'e-coat',
    name: 'E-Coat (Electrocoating)',
    category: 'specialty',
    gwp: 0.48,
    water: 8.0,
    toxicity: 0.000025,
    energy: 6.5,
    vocContent: 20,
    description: 'Automotive primer with excellent coverage and low waste.',
  },
  {
    id: 'pvd-coating',
    name: 'PVD (Physical Vapor Deposition)',
    category: 'specialty',
    gwp: 1.20,
    water: 5.0,
    toxicity: 0.000040,
    energy: 45.0,
    vocContent: 0,
    description: 'Thin-film metallic finish. High energy, zero VOC.',
  },
  {
    id: 'ceramic-coating',
    name: 'Ceramic Coating',
    category: 'specialty',
    gwp: 0.68,
    water: 4.5,
    toxicity: 0.000030,
    energy: 8.0,
    vocContent: 50,
    description: 'High-temperature resistant coating for industrial use.',
  },
  {
    id: 'none',
    name: 'No Finish',
    category: 'specialty',
    gwp: 0,
    water: 0,
    toxicity: 0,
    energy: 0,
    vocContent: 0,
    description: 'Raw material surface, no finishing applied.',
  },
];

export const finishingCategoryLabels: Record<FinishingCoating['category'], string> = {
  powder: 'Powder Coatings',
  liquid: 'Liquid Coatings',
  electrochemical: 'Electrochemical',
  specialty: 'Specialty Finishes',
};

export const finishingCategoryOrder: FinishingCoating['category'][] = [
  'powder',
  'liquid',
  'electrochemical',
  'specialty',
];

export const getFinishingById = (id: string): FinishingCoating | undefined => {
  return finishingCoatings.find((f) => f.id === id);
};

export const getFinishingsByCategory = (category: FinishingCoating['category']): FinishingCoating[] => {
  return finishingCoatings.filter((f) => f.category === category);
};

/**
 * Calculate finishing impact for a given surface area
 * Formula: I_finishing = Surface Area (m²) × Coating Impact Factor
 */
export const calculateFinishingImpact = (
  coatingId: string | null | undefined,
  surfaceAreaM2: number
): { gwp: number; water: number; toxicity: number; energy: number } => {
  if (!coatingId || surfaceAreaM2 <= 0) {
    return { gwp: 0, water: 0, toxicity: 0, energy: 0 };
  }

  const coating = getFinishingById(coatingId);
  if (!coating) {
    return { gwp: 0, water: 0, toxicity: 0, energy: 0 };
  }

  return {
    gwp: coating.gwp * surfaceAreaM2,
    water: coating.water * surfaceAreaM2,
    toxicity: coating.toxicity * surfaceAreaM2,
    energy: coating.energy * surfaceAreaM2,
  };
};
