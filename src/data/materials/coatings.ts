import { Material } from './types';

// LCA Data Sources: ICE Database v2.0, EPiC Database (University of Melbourne), 
// UL SPOT EPDs, Federal LCA Commons. Functional unit: 1 liter of paint (~1.3 kg)
export const coatingsMaterials: Material[] = [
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
