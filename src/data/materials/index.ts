// Re-export types
export * from './types';

// Import all material categories
import { metalMaterials } from './metals';
import { plasticMaterials } from './plastics';
import { bioBased } from './bio-based';
import { ceramicsGlassMaterials } from './ceramics-glass';
import { sustainableMaterials } from './sustainable';
import { electronicsMaterials } from './electronics';
import { coatingsMaterials } from './coatings';
import { footwearMaterials, footwearMaterialIds } from './footwear';
import { Material, MaterialCategory, categoryLabels, DataQuality, dataQualityLabels } from './types';

// Re-export footwear material IDs for use in UI
export { footwearMaterialIds };

// Combine all materials into a single array
export const materials: Material[] = [
  ...metalMaterials,
  ...plasticMaterials,
  ...bioBased,
  ...ceramicsGlassMaterials,
  ...electronicsMaterials,
  ...coatingsMaterials,
  ...footwearMaterials,
  ...sustainableMaterials,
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

// Check if a material is footwear-relevant
export const isFootwearMaterial = (materialId: string): boolean => {
  return footwearMaterialIds.includes(materialId);
};
