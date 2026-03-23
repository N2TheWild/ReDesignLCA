import { Material } from './types';

// Sustainable & Emerging Materials
// LCA Data Sources: Published EPDs, NatureWorks Technical Docs, Ecoinvent v3.10,
// peer-reviewed LCA studies, manufacturer disclosures
// Many emerging materials have limited primary data — marked accordingly

export const sustainableMaterials: Material[] = [
  // ═══════════════════════════════════════════
  // 🧬 BIO-BASED POLYMERS / RESINS
  // ═══════════════════════════════════════════
  {
    id: 'pha',
    name: 'PHA (Polyhydroxyalkanoates)',
    category: 'bio-based',
    gwp: 1.6,
    energy: 57,
    water: 35,
    toxicity: 0.0006,
    impactLevel: 'neutral',
    dataQuality: 'medium',
    alternative: 'pla',
  },
  {
    id: 'pef',
    name: 'PEF (Polyethylene Furanoate)',
    category: 'bio-based',
    gwp: 1.8,
    energy: 65,
    water: 30,
    toxicity: 0.0008,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },
  {
    id: 'bio-pe',
    name: 'Bio-PE (Bio-Polyethylene)',
    category: 'bio-based',
    gwp: -0.5,
    energy: 68,
    water: 25,
    toxicity: 0.001,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },
  {
    id: 'bio-pet',
    name: 'Bio-PET (Partial Bio-based)',
    category: 'bio-based',
    gwp: 2.5,
    energy: 72,
    water: 35,
    toxicity: 0.0012,
    impactLevel: 'neutral',
    dataQuality: 'medium',
    alternative: 'pef',
  },
  {
    id: 'pbs',
    name: 'PBS (Polybutylene Succinate)',
    category: 'bio-based',
    gwp: 2.0,
    energy: 60,
    water: 30,
    toxicity: 0.0007,
    impactLevel: 'neutral',
    dataQuality: 'medium',
  },

  // ═══════════════════════════════════════════
  // 🌊 MARINE / ALGAE-BASED MATERIALS
  // ═══════════════════════════════════════════
  {
    id: 'seaweed-biopolymer',
    name: 'Seaweed Biopolymer',
    category: 'bio-based',
    gwp: 0.3,
    energy: 8,
    water: 5,
    toxicity: 0.0001,
    impactLevel: 'low-impact',
    dataQuality: 'low',
  },
  {
    id: 'alginate',
    name: 'Alginate Materials',
    category: 'bio-based',
    gwp: 1.5,
    energy: 30,
    water: 20,
    toxicity: 0.0002,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },

  // ═══════════════════════════════════════════
  // 🍄 MYCELIUM MATERIALS
  // ═══════════════════════════════════════════
  {
    id: 'mycelium-composite',
    name: 'Mycelium Composite',
    category: 'bio-based',
    gwp: 0.7,
    energy: 12,
    water: 20,
    toxicity: 0.0002,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },
  {
    id: 'mycelium-leather',
    name: 'Mycelium Leather',
    category: 'bio-based',
    gwp: 1.0,
    energy: 20,
    water: 30,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
    dataQuality: 'low',
    alternative: 'mycelium-composite',
  },

  // ═══════════════════════════════════════════
  // 🌾 AGRICULTURAL WASTE MATERIALS
  // ═══════════════════════════════════════════
  {
    id: 'bagasse-fiber',
    name: 'Bagasse Fiber',
    category: 'bio-based',
    gwp: -0.3,
    energy: 7,
    water: 12,
    toxicity: 0.0001,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },
  {
    id: 'rice-husk-composite',
    name: 'Rice Husk Composite',
    category: 'bio-based',
    gwp: 0.5,
    energy: 15,
    water: 10,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
    dataQuality: 'low',
  },
  {
    id: 'wheat-straw-plastic',
    name: 'Wheat Straw Plastic',
    category: 'bio-based',
    gwp: 1.2,
    energy: 25,
    water: 15,
    toxicity: 0.0005,
    impactLevel: 'neutral',
    dataQuality: 'low',
    alternative: 'wheat-straw',
  },
  {
    id: 'coffee-grounds-composite',
    name: 'Coffee Grounds Composite',
    category: 'bio-based',
    gwp: 0.6,
    energy: 12,
    water: 8,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
    dataQuality: 'low',
  },

  // ═══════════════════════════════════════════
  // 🧵 NATURAL FIBERS / BIO-COMPOSITES
  // ═══════════════════════════════════════════
  {
    id: 'flax-fiber-composite',
    name: 'Flax Fiber Composite',
    category: 'bio-based',
    gwp: 0.8,
    energy: 20,
    water: 25,
    toxicity: 0.0004,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },
  {
    id: 'hemp-fiber-composite',
    name: 'Hemp Fiber Composite',
    category: 'bio-based',
    gwp: 0.6,
    energy: 18,
    water: 20,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
    alternative: 'hemp-fiber',
  },
  {
    id: 'jute-composite',
    name: 'Jute Composite',
    category: 'bio-based',
    gwp: 0.5,
    energy: 15,
    water: 18,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },

  // ═══════════════════════════════════════════
  // 🧪 NEXT-GEN TEXTILES / LEATHER ALTERNATIVES
  // ═══════════════════════════════════════════
  {
    id: 'pinatex',
    name: 'Piñatex (Pineapple Leather)',
    category: 'bio-based',
    gwp: 2.5,
    energy: 40,
    water: 35,
    toxicity: 0.0008,
    impactLevel: 'neutral',
    dataQuality: 'low',
    alternative: 'mycelium-leather',
  },
  {
    id: 'apple-leather',
    name: 'Apple Leather',
    category: 'bio-based',
    gwp: 2.0,
    energy: 35,
    water: 25,
    toxicity: 0.0006,
    impactLevel: 'neutral',
    dataQuality: 'low',
    alternative: 'mycelium-leather',
  },
  {
    id: 'cactus-leather',
    name: 'Cactus Leather',
    category: 'bio-based',
    gwp: 1.5,
    energy: 30,
    water: 10,
    toxicity: 0.0005,
    impactLevel: 'neutral',
    dataQuality: 'low',
    alternative: 'mycelium-leather',
  },
  {
    id: 'bacterial-cellulose',
    name: 'Bacterial Cellulose',
    category: 'bio-based',
    gwp: 3.0,
    energy: 50,
    water: 40,
    toxicity: 0.0008,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },

  // ═══════════════════════════════════════════
  // 🧱 LOW-ENERGY / MINERAL MATERIALS
  // ═══════════════════════════════════════════
  {
    id: 'geopolymer-concrete',
    name: 'Geopolymer Concrete',
    category: 'ceramics-glass',
    gwp: 0.1,
    energy: 3,
    water: 15,
    toxicity: 0.0002,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },
  {
    id: 'lc3-cement',
    name: 'LC3 Cement',
    category: 'ceramics-glass',
    gwp: 0.05,
    energy: 2.5,
    water: 12,
    toxicity: 0.0002,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },
  {
    id: 'compressed-earth-blocks',
    name: 'Compressed Earth Blocks',
    category: 'ceramics-glass',
    gwp: 0.02,
    energy: 0.7,
    water: 5,
    toxicity: 0.0001,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },

  // ═══════════════════════════════════════════
  // ♻️ RECYCLED / CIRCULAR POLYMERS
  // ═══════════════════════════════════════════
  {
    id: 'ocean-plastic',
    name: 'Ocean Plastic (Recycled)',
    category: 'plastics',
    gwp: 1.0,
    energy: 40,
    water: 20,
    toxicity: 0.0015,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },
  {
    id: 'econyl-nylon',
    name: 'Econyl (Regenerated Nylon)',
    category: 'plastics',
    gwp: 1.5,
    energy: 45,
    water: 25,
    toxicity: 0.0012,
    impactLevel: 'neutral',
    dataQuality: 'medium',
  },

  // ═══════════════════════════════════════════
  // 🧻 FIBER-BASED FORMING
  // ═══════════════════════════════════════════
  {
    id: 'dry-molded-fiber',
    name: 'Dry Molded Fiber',
    category: 'bio-based',
    gwp: 0.5,
    energy: 12,
    water: 5,
    toxicity: 0.0002,
    impactLevel: 'low-impact',
    dataQuality: 'low',
  },
  {
    id: 'molded-pulp',
    name: 'Molded Pulp',
    category: 'bio-based',
    gwp: 0.8,
    energy: 18,
    water: 25,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
    dataQuality: 'medium',
  },

  // ═══════════════════════════════════════════
  // 🧪 BIO-RESINS / COATINGS
  // ═══════════════════════════════════════════
  {
    id: 'lignin-resin',
    name: 'Lignin-based Resin',
    category: 'bio-based',
    gwp: 1.0,
    energy: 25,
    water: 15,
    toxicity: 0.0004,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },
  {
    id: 'soy-resin',
    name: 'Soy-based Resin',
    category: 'bio-based',
    gwp: 1.2,
    energy: 30,
    water: 20,
    toxicity: 0.0004,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },
  {
    id: 'shellac',
    name: 'Shellac (Natural Resin)',
    category: 'bio-based',
    gwp: 2.0,
    energy: 35,
    water: 15,
    toxicity: 0.0003,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },

  // ═══════════════════════════════════════════
  // 🧬 EMERGING / EXPERIMENTAL
  // ═══════════════════════════════════════════
  {
    id: 'aircarbon-phb',
    name: 'AirCarbon (PHB)',
    category: 'bio-based',
    gwp: -2.0,
    energy: 30,
    water: 10,
    toxicity: 0.0003,
    impactLevel: 'low-impact',
    dataQuality: 'low',
  },
  {
    id: 'protein-plastics',
    name: 'Protein-based Plastics',
    category: 'bio-based',
    gwp: 3.0,
    energy: 55,
    water: 40,
    toxicity: 0.0006,
    impactLevel: 'neutral',
    dataQuality: 'low',
  },
  {
    id: 'spider-silk-synthetic',
    name: 'Spider Silk (Synthetic Bio)',
    category: 'bio-based',
    gwp: 4.0,
    energy: 70,
    water: 50,
    toxicity: 0.0005,
    impactLevel: 'neutral',
    dataQuality: 'low',
    alternative: 'hemp-fiber',
  },
];
